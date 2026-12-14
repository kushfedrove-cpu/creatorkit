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

    if (action === "chat") {
      if (!openaiKey) return json({ error: "OpenAI key is missing from Supabase Secrets." }, 500);
      const messages = Array.isArray(requestBody.messages) ? requestBody.messages.slice(-12) : [];
      const safeMessages = messages.filter((m: any) => ["user","assistant"].includes(m?.role) && typeof m?.content === "string").map((m: any) => ({ role:m.role, content:m.content.slice(0,3000) }));
      if (!safeMessages.length) return json({ error: "Write a message first." }, 400);
      const pendingTool = requestBody.pending_tool;
      if (requestBody.approved === true && pendingTool && typeof pendingTool === "object") {
        const name = String((pendingTool as any).name || ""), args = (pendingTool as any).arguments || {};
        if (name === "generate_image") {
          const prompt = String(args.prompt || "").trim().slice(0,2048);
          if (prompt.length < 3) return json({ error:"The image prompt is too short." },400);
          const accountId=Deno.env.get("CLOUDFLARE_ACCOUNT_ID"), apiToken=Deno.env.get("CLOUDFLARE_API_TOKEN");
          if(!accountId||!apiToken)return json({error:"Cloudflare Workers AI secrets are missing."},500);
          const ir=await fetch("https://api.cloudflare.com/client/v4/accounts/"+encodeURIComponent(accountId)+"/ai/run/@cf/black-forest-labs/flux-1-schnell",{method:"POST",headers:{"Authorization":"Bearer "+apiToken,"Content-Type":"application/json"},body:JSON.stringify({prompt,steps:4})});
          const result=await ir.json();if(!ir.ok||result?.success===false)return json({error:result?.errors?.[0]?.message||"Image generation failed."},502);
          const image=result?.result?.image||result?.image;if(!image||typeof image!=="string")return json({error:"No image was returned."},502);
          return json({text:"Your image is ready! You can view it here and download it.",image,content_type:"image/jpeg"});
        }
        if (name === "generate_youtube_content") {
          const task=String(args.task||"script"),topic=String(args.topic||"").trim().slice(0,3000),audience=String(args.audience||"YouTube viewers").slice(0,300),language=String(args.language||"Hinglish").slice(0,30),tone=String(args.tone||"Engaging").slice(0,60);
          const taskNames:Record<string,string>={titles:"Create 10 catchy, non-misleading YouTube titles with different angles.",description:"Write a complete YouTube description with a strong opening, useful sections, relevant keywords and a natural call to action.",script:"Write a complete YouTube video script with a strong hook, intro, clear sections, transitions and outro.",shorts:"Create a punchy YouTube Shorts script with a fast hook, concise value, visual directions and a memorable ending.",hashtags:"Suggest 15 highly relevant YouTube hashtags.",tags:"Suggest relevant YouTube search tags, mixing broad and specific phrases.",ideas:"Generate 12 original YouTube video ideas with a one-line angle for each.",growth:"Create a practical 7-day YouTube channel growth action plan. Do not promise views or subscribers."};
          if(!taskNames[task]||topic.length<3)return json({error:"The requested creator task or topic is invalid."},400);
          const prompt=[taskNames[task],"Topic: "+topic,"Audience: "+audience,"Language: "+language+". If Hinglish, use natural Roman-script Hindi mixed with English.","Tone: "+tone,"Make the result specific, useful and ready to edit. Do not claim to have checked live analytics."].join("\n");
          const gr=await fetch("https://api.openai.com/v1/responses",{method:"POST",headers:{"Authorization":"Bearer "+openaiKey,"Content-Type":"application/json"},body:JSON.stringify({model:"gpt-6-luna",input:[{role:"developer",content:"You are CreatorKit, a practical and honest YouTube creator assistant. Do not invent analytics, links or timestamps."},{role:"user",content:prompt}],max_output_tokens:1800})});
          const generated=await gr.json();if(!gr.ok)return json({error:generated?.error?.message||"Content generation failed."},502);
          const output=(generated.output||[]).filter((x:any)=>x.type==="message").flatMap((x:any)=>x.content||[]).filter((x:any)=>x.type==="output_text").map((x:any)=>x.text).join("\n").trim();
          if(!output)return json({error:"AI returned an empty result."},502);return json({text:output});
        }
        return json({error:"That CreatorKit action is not available yet."},400);
      }
      const tools=[
        {type:"function",name:"generate_image",description:"Generate an image when the user explicitly asks for a picture, illustration, artwork or image. Do not use for ordinary questions.",parameters:{type:"object",properties:{prompt:{type:"string",description:"Detailed visual prompt for image generation."}},required:["prompt"],additionalProperties:false},strict:true},
        {type:"function",name:"generate_youtube_content",description:"Create YouTube titles, descriptions, full scripts, Shorts scripts, hashtags, tags, video ideas or a growth plan when requested.",parameters:{type:"object",properties:{task:{type:"string",enum:["titles","description","script","shorts","hashtags","tags","ideas","growth"]},topic:{type:"string"},audience:{type:"string"},language:{type:"string",enum:["Hinglish","Hindi","English"]},tone:{type:"string",enum:["Engaging","Funny","Educational","Professional","Storytelling"]}},required:["task","topic","audience","language","tone"],additionalProperties:false},strict:true}
      ];
      const attachments=Array.isArray(requestBody.attachments)?requestBody.attachments.slice(0,1):[];
      const lastUserIndex=safeMessages.map((m:any)=>m.role).lastIndexOf("user");
      const aiMessages:any[]=safeMessages.map((m:any)=>({role:m.role,content:m.content}));
      if(attachments.length&&lastUserIndex>=0){
        const f:any=attachments[0],name=String(f.name||"attachment").slice(0,160),type=String(f.type||""),data=String(f.data||"");
        if(data.length>5_600_000||!data.startsWith("data:"))return json({error:"Attachment is too large. Please use a file under 4 MB."},400);
        const parts:any[]=[{type:"input_text",text:safeMessages[lastUserIndex].content}];
        if(type.startsWith("image/")&&["data:image/png;base64,","data:image/jpeg;base64,","data:image/jpg;base64,","data:image/webp;base64,"].some(prefix=>data.startsWith(prefix))){
          parts.push({type:"input_image",image_url:data,detail:"auto"});
        }else if(type==="application/pdf"&&data.startsWith("data:application/pdf;base64,")){
          parts.push({type:"input_file",filename:name,file_data:data});
        }else if(["text/plain","text/markdown","text/csv"].includes(type)||[".txt",".md",".csv"].some(ext=>name.toLowerCase().endsWith(ext))){
          const raw=atob(data.split(",")[1]||"");const bytes=Uint8Array.from(raw,c=>c.charCodeAt(0));const text=new TextDecoder().decode(bytes).slice(0,20000);
          parts.push({type:"input_text",text:"\n\nAttached file: "+name+"\n"+text});
        }else{return json({error:"Unsupported file. Attach an image, PDF, TXT, MD or CSV file."},400);}
        aiMessages[lastUserIndex]={role:"user",content:parts};
      }
      const ar=await fetch("https://api.openai.com/v1/responses",{method:"POST",headers:{"Authorization":"Bearer "+openaiKey,"Content-Type":"application/json"},body:JSON.stringify({model:"gpt-6-luna",instructions:"You are CreatorKit AI, a friendly creator assistant. Reply naturally in the user's language, especially Hinglish, Hindi or English. Answer normal questions directly. Carefully analyze any attached image, PDF or text file and use it as context. You can generate images and YouTube content with available tools. Only call a tool when clearly requested. Never claim a tool ran unless it did. Ask one concise question if unclear. Credit-using actions require user approval.",input:aiMessages,tools,tool_choice:"auto",max_output_tokens:900})});
      const agent=await ar.json();if(!ar.ok)return json({error:agent?.error?.message||"CreatorKit AI could not respond."},502);
      const call=(agent.output||[]).find((x:any)=>x.type==="function_call");
      if(call){let args:any={};try{args=JSON.parse(call.arguments||"{}");}catch(_){return json({error:"AI returned an invalid tool request."},502);}
        const allowed=call.name==="generate_image"||call.name==="generate_youtube_content";if(!allowed)return json({error:"That tool is not available."},400);
        return json({confirmation_required:true,credits:call.name==="generate_image"?4:2,label:call.name==="generate_image"?"Generate image":"Generate YouTube content",pending_tool:{name:call.name,arguments:args}});
      }
      const answer=(agent.output||[]).filter((x:any)=>x.type==="message").flatMap((x:any)=>x.content||[]).filter((x:any)=>x.type==="output_text").map((x:any)=>x.text).join("\n").trim();
      return json({text:answer||"I’m here to help. What would you like to create?"});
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
