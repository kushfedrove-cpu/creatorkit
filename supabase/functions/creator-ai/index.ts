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
    if (!openaiKey) return json({ error: "OpenAI key is missing from Supabase Secrets." }, 500);

    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authorization } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return json({ error: "Your session is invalid. Please log in again." }, 401);

    const body = await req.json();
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
