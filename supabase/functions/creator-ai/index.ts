import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405);

  try {
    const authorization = req.headers.get("Authorization") || "";
    if (!authorization.startsWith("Bearer ")) return json({ error: "Please sign in first." }, 401);

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const openaiKey = Deno.env.get("OPENAI_API_KEY");
    if (!supabaseUrl || !supabaseAnonKey) return json({ error: "Supabase auth is not configured." }, 500);

    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authorization } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return json({ error: "Your session is invalid. Please log in again." }, 401);



    const contentType = req.headers.get("Content-Type") || "";
    const isMultipart = contentType.includes("multipart/form-data");
    let action = "";
    let requestBody: Record<string, unknown> = {};
    let audioFile: File | null = null;
    if (isMultipart) {
      const form = await req.formData();
      action = String(form.get("action") || "");
      const candidate = form.get("file");
      if (candidate instanceof File) audioFile = candidate;
      requestBody.language_code = String(form.get("language_code") || "");
    } else {
      requestBody = await req.json();
      action = String(requestBody.action || "");
    }
    if (action === "image") {
      const prompt = String(requestBody.prompt || "").trim().slice(0, 2048);
      const steps = Math.max(4, Math.min(8, Number(requestBody.steps) || 4));
      if (prompt.length < 3) return json({ error: "Please enter an image prompt (at least 3 characters)." }, 400);
      const cloudflareAccountId = Deno.env.get("CLOUDFLARE_ACCOUNT_ID");
      const cloudflareApiToken = Deno.env.get("CLOUDFLARE_API_TOKEN");
      if (!cloudflareAccountId || !cloudflareApiToken) {
        return json({ error: "Cloudflare Workers AI secrets are missing from Supabase." }, 500);
      }
      const imageResponse = await fetch(
        "https://api.cloudflare.com/client/v4/accounts/" + encodeURIComponent(cloudflareAccountId) + "/ai/run/@cf/black-forest-labs/flux-1-schnell",
        {
          method: "POST",
          headers: {
            "Authorization": "Bearer " + cloudflareApiToken,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ prompt, steps }),
        }
      );
      const imageResult = await imageResponse.json();
      if (!imageResponse.ok || imageResult?.success === false) {
        const detail = imageResult?.errors?.[0]?.message || imageResult?.error || "Cloudflare image generation failed.";
        return json({ error: String(detail).slice(0, 500) }, imageResponse.status === 429 ? 429 : 502);
      }
      const image = imageResult?.result?.image || imageResult?.image;
      if (!image || typeof image !== "string") return json({ error: "Cloudflare did not return an image. Please try again." }, 502);
      return json({ image, content_type: "image/jpeg" });
    }

    const elevenLabsKey = Deno.env.get("ELEVENLABS_API_KEY");
    if (["voices", "tts", "transcribe"].includes(action)) {
      if (!elevenLabsKey) return json({ error: "ElevenLabs key is missing from Supabase Secrets." }, 500);
      if (action === "voices") {
        const response = await fetch("https://api.elevenlabs.io/v2/voices?page_size=100&voice_type=default", {
          headers: { "xi-api-key": elevenLabsKey }
        });
        const result = await response.json();
        if (!response.ok) return json({ error: result?.detail?.message || result?.detail || "Could not load ElevenLabs voices." }, 502);
        return json({ voices: (result.voices || []).map((voice: any) => ({
          voice_id: voice.voice_id, name: voice.name, category: voice.category,
          preview_url: voice.preview_url || null
        })) });
      }
      if (action === "tts") {
        const voiceId = String(requestBody.voice_id || "").trim();
        const text = String(requestBody.text || "").trim();
        if (!voiceId || !text || text.length > 5000) return json({ error: "Choose a voice and enter text (up to 5,000 characters)." }, 400);
        const response = await fetch("https://api.elevenlabs.io/v1/text-to-speech/" + encodeURIComponent(voiceId) + "?output_format=mp3_44100_128", {
          method: "POST",
          headers: { "xi-api-key": elevenLabsKey, "Content-Type": "application/json", "Accept": "audio/mpeg" },
          body: JSON.stringify({ text, model_id: "eleven_multilingual_v2" })
        });
        if (!response.ok) {
          const detail = await response.text();
          return json({ error: detail.slice(0, 500) || "ElevenLabs voice generation failed." }, response.status === 429 ? 429 : 502);
        }
        const bytes = new Uint8Array(await response.arrayBuffer());
        let binary = "";
        for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
        return json({ audio: btoa(binary), content_type: "audio/mpeg" });
      }
      if (action === "transcribe") {
        if (!audioFile) return json({ error: "Please upload an audio file." }, 400);
        if (audioFile.size > 25 * 1024 * 1024) return json({ error: "Audio file must be 25 MB or smaller." }, 400);
        const form = new FormData();
        form.append("file", audioFile, audioFile.name);
        form.append("model_id", "scribe_v1");
        if (requestBody.language_code) form.append("language_code", String(requestBody.language_code));
        const response = await fetch("https://api.elevenlabs.io/v1/speech-to-text", {
          method: "POST", headers: { "xi-api-key": elevenLabsKey }, body: form
        });
        const result = await response.json();
        if (!response.ok) return json({ error: result?.detail?.message || result?.detail || "Speech transcription failed." }, 502);
        return json({ text: result.text || "", language_code: result.language_code || null });
      }
      return json({ error: "Unknown voice action." }, 400);
    }

    if (!openaiKey) return json({ error: "OpenAI key is missing from Supabase Secrets." }, 500);
    const body = requestBody;
    const task = String(body.task || "youtube-content");
    const topic = String(body.topic || "").trim().slice(0, 3000);
    const audience = String(body.audience || "YouTube viewers").trim().slice(0, 300);
    const language = String(body.language || "Hinglish").slice(0, 30);
    const tone = String(body.tone || "Engaging").slice(0, 60);

    const taskNames: Record<string, string> = {
      titles: "Create 10 catchy, non-misleading YouTube titles with different angles.",
      description: "Write a complete YouTube description with a strong opening, useful sections, relevant keywords, a natural call to action, and optional chapter placeholders. Never invent links or timestamps.",
      script: "Write a well-structured YouTube video script with a strong hook, intro, clear sections, transitions, and outro.",
      shorts: "Create a punchy YouTube Shorts script with a fast hook, concise value, visual directions, and a memorable ending.",
      hashtags: "Suggest 15 highly relevant YouTube hashtags. Avoid unrelated or spammy tags.",
      tags: "Suggest relevant YouTube search tags, mixing broad and specific phrases. Keep the list concise and comma-separated.",
      ideas: "Generate 12 original YouTube video ideas with a one-line angle for each.",
      growth: "Create a practical 7-day YouTube channel growth action plan. Do not promise views or subscribers."
    };
    if (!taskNames[task]) return json({ error: "Unknown AI tool." }, 400);
    if (topic.length < 3) return json({ error: "Please enter a video topic or idea." }, 400);

    const prompt = [
      taskNames[task],
      "",
      "Video topic / context: " + topic,
      "Target audience: " + audience,
      "Output language: " + language + ". If Hinglish is selected, write natural Roman-script Hindi mixed with English.",
      "Tone: " + tone,
      "",
      "Make the output practical, specific, original, easy to copy, and formatted with clear headings or numbered items. Do not claim to have checked live YouTube analytics or competitor data."
    ].join("\n");

    const aiResponse = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + openaiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-6-luna",
        input: [
          { role: "developer", content: "You are CreatorKit, a helpful YouTube content strategist. Give useful, honest, creator-ready content. Avoid clickbait that misrepresents the video." },
          { role: "user", content: prompt }
        ],
        max_output_tokens: 1400
      }),
    });

    const result = await aiResponse.json();
    if (!aiResponse.ok) {
      const message = result?.error?.message || "OpenAI could not generate a response.";
      return json({ error: message }, aiResponse.status === 429 ? 429 : 502);
    }
    const output = (result.output || [])
      .filter((item: any) => item.type === "message")
      .flatMap((item: any) => item.content || [])
      .filter((part: any) => part.type === "output_text")
      .map((part: any) => part.text)
      .join("\n")
      .trim();
    if (!output) return json({ error: "AI returned an empty response. Please try again." }, 502);
    return json({ text: output });
  } catch (error) {
    console.error("CreatorKit AI error:", error);
    return json({ error: "Something went wrong. Please try again." }, 500);
  }
});
