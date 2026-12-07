(() => {
  "use strict";
  const SUPABASE_URL = "https://bjnpqatguryhgpeizmsr.supabase.co";
  const SUPABASE_KEY = "sb_publishable_4_OinnziMLA4Orl3_cn9rQ_9HhMyLvP";
  const $ = (s, r = document) => r.querySelector(s);

  function init() {
    const nav = $("#toolTabs");
    const panes = $(".tool-panes");
    if (!nav || !panes || $("#tab-ai-studio")) return;

    const tab = document.createElement("button");
    tab.type = "button";
    tab.className = "tool-tab";
    tab.id = "tab-ai-studio";
    tab.dataset.tool = "ai-studio";
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-selected", "false");
    tab.setAttribute("aria-controls", "panel-ai-studio");
    tab.tabIndex = -1;
    tab.innerHTML = '<span class="tool-tab-icon ck-ai-tab-mark">✦</span><span class="tool-tab-text"><strong>AI Studio</strong><small>Real AI content creator</small></span>';
    nav.prepend(tab);

    const panel = document.createElement("section");
    panel.className = "tool-pane ck-ai-pane";
    panel.id = "panel-ai-studio";
    panel.hidden = true;
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", tab.id);
    panel.innerHTML = `
      <div class="ck-ai-intro">
        <span class="ck-home-kicker">POWERED BY OPENAI</span>
        <h2>Make your next video happen.</h2>
        <p>Generate original YouTube content with AI. Choose a tool, add your idea, and get a result you can edit and copy. Each generation uses 2 credits.</p>
      </div>
      <div class="ck-ai-layout">
        <form class="ck-ai-form" id="ckAiForm">
          <label>What do you want to create?
            <select id="ckAiTask">
              <option value="titles">YouTube Titles</option>
              <option value="description">Video Description</option>
              <option value="script">Full Video Script</option>
              <option value="shorts">YouTube Shorts Script</option>
              <option value="hashtags">Hashtags</option>
              <option value="tags">YouTube Tags</option>
              <option value="ideas">Video Ideas</option>
              <option value="growth">7-Day Growth Plan</option>
            </select>
          </label>
          <label>Video topic or idea
            <textarea id="ckAiTopic" maxlength="3000" required placeholder="Example: Minecraft survival series mein 100 days challenge"></textarea>
          </label>
          <label>Target audience
            <input id="ckAiAudience" maxlength="300" placeholder="Example: Minecraft fans, beginners, students">
          </label>
          <label>Output language
            <select id="ckAiLanguage">
              <option>Hinglish</option><option>Hindi</option><option>English</option>
            </select>
          </label>
          <label>Tone
            <select id="ckAiTone">
              <option>Engaging</option><option>Funny</option><option>Educational</option><option>Professional</option><option>Storytelling</option>
            </select>
          </label>
          <button class="btn btn-primary btn-block" id="ckAiGenerate" type="submit"><span class="btn-label">✦ Generate with AI</span></button>
          <p class="ck-ai-status" id="ckAiStatus" aria-live="polite">AI requests use your OpenAI API balance.</p>
        </form>
        <div class="ck-ai-result">
          <div class="ck-ai-result-head"><strong>Your AI result</strong><button class="btn btn-secondary btn-sm" type="button" id="ckAiCopy" disabled>Copy</button></div>
          <div class="ck-ai-result-body" id="ckAiOutput" aria-live="polite"></div>
        </div>
      </div>

      <section class="ck-voice-studio" aria-labelledby="ckImageHeading">
        <div class="ck-voice-heading"><div><span class="ck-home-kicker">CLOUDFLARE WORKERS AI</span><h3 id="ckImageHeading">Text to Image</h3><p>Describe the image you want. CreatorKit generates one image per request using 4 credits.</p></div><span class="ck-voice-powered">Powered by FLUX.1 schnell</span></div>
        <div class="ck-voice-grid">
          <div class="ck-voice-card">
            <h4>Create an image</h4>
            <label>Describe your image<textarea id="ckImagePrompt" maxlength="2048" rows="5" placeholder="Example: A cinematic 3D gaming setup, neon blue and purple lighting, detailed, high quality…"></textarea></label>
            <button class="btn btn-primary btn-block" type="button" id="ckImageGenerate">Generate image · 4 credits</button>
            <p class="ck-ai-status" id="ckImageStatus" aria-live="polite">One image is generated per request. Cloudflare usage limits may apply.</p>
          </div>
          <div class="ck-voice-card">
            <h4>Your generated image</h4>
            <img id="ckImagePreview" alt="Your generated CreatorKit image" hidden style="display:none;width:100%;height:auto;border-radius:12px;margin:8px 0;">
            <a id="ckImageDownload" class="ck-voice-download" hidden download="creatorkit-image.jpg">Download image</a>
            <p class="ck-ai-status" id="ckImagePlaceholder">Your image will appear here.</p>
          </div>
        </div>
      </section>

      <section class="ck-voice-studio" aria-labelledby="ckVoiceHeading">
        <div class="ck-voice-heading"><div><span class="ck-home-kicker">ELEVENLABS VOICE STUDIO</span><h3 id="ckVoiceHeading">Turn words into voice. Turn audio into text.</h3><p>Browse available voices, generate voiceovers, or transcribe an audio file. Voice generation and transcription each use 2 credits.</p></div><span class="ck-voice-powered">Powered by ElevenLabs</span></div>
        <div class="ck-voice-grid">
          <div class="ck-voice-card">
            <h4>Text to Speech</h4>
            <label>Choose a voice<select id="ckVoiceSelect"><option value="">Load available voices…</option></select></label>
            <div class="ck-voice-actions"><button class="btn btn-secondary btn-sm" type="button" id="ckVoiceRefresh">↻ Load voices</button><button class="btn btn-secondary btn-sm" type="button" id="ckVoicePreview" disabled>▶ Preview</button></div>
            <label>Text to speak<textarea id="ckVoiceText" maxlength="5000" rows="5" placeholder="Apna YouTube script yahan paste karo…"></textarea></label>
            <button class="btn btn-primary btn-block" type="button" id="ckVoiceGenerate">Generate voiceover</button>
            <audio id="ckVoiceAudio" controls hidden></audio>
            <a id="ckVoiceDownload" class="ck-voice-download" hidden download="creatorkit-voiceover.mp3">Download MP3</a>
            <p class="ck-ai-status" id="ckVoiceStatus" aria-live="polite">Voice generation uses your ElevenLabs plan and may consume its quota.</p>
          </div>
          <div class="ck-voice-card">
            <h4>Speech to Text</h4>
            <label>Upload audio file<input id="ckTranscribeFile" type="file" accept="audio/*"></label>
            <label>Language (optional)<input id="ckTranscribeLanguage" maxlength="10" placeholder="hi, en (leave blank for auto-detect)"></label>
            <button class="btn btn-primary btn-block" type="button" id="ckTranscribeButton">Transcribe audio</button>
            <div class="ck-voice-transcript" id="ckTranscribeOutput" aria-live="polite">Your transcript will appear here.</div>
            <button class="btn btn-secondary btn-sm" type="button" id="ckTranscribeCopy" disabled>Copy transcript</button>
            <p class="ck-ai-status" id="ckTranscribeStatus">Upload an audio file to convert speech into text.</p>
          </div>
        </div>
      </section>`;
    panes.append(panel);

    const selectPane = () => {
      document.querySelectorAll(".tool-tab").forEach((item) => {
        const active = item === tab;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-selected", String(active));
        item.tabIndex = active ? 0 : -1;
      });
      document.querySelectorAll(".tool-pane").forEach((item) => {
        const active = item === panel;
        item.hidden = !active;
        item.classList.toggle("is-active", active);
      });
      const title = $("#activeToolName");
      if (title) title.textContent = "AI Studio";
    };
    tab.addEventListener("click", selectPane);
    document.querySelectorAll('[data-open-tool="ai-studio"]').forEach((item) => item.addEventListener("click", selectPane));


    const imageButton = $("#ckImageGenerate");
    const imageStatus = $("#ckImageStatus");
    const imagePreview = $("#ckImagePreview");
    const imageDownload = $("#ckImageDownload");
    const imagePlaceholder = $("#ckImagePlaceholder");
    imageButton.addEventListener("click", async () => {
      const prompt = $("#ckImagePrompt").value.trim();
      if (prompt.length < 3) { imageStatus.textContent = "Pehle image ka description likho."; return; }
      if (!window.supabase) { imageStatus.textContent = "Connection library load nahi hui. Page refresh karo."; return; }
      if (window.CKCredits && !window.CKCredits.consume(4)) return;
      imageButton.disabled = true;
      imageButton.textContent = "Generating image…";
      imageStatus.textContent = "Creating your image with Cloudflare Workers AI…";
      imagePreview.hidden = true;
      imagePreview.style.display = "none";
      imageDownload.hidden = true;
      imagePlaceholder.hidden = false;
      try {
        const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
        const { data: sessionData, error: sessionError } = await client.auth.getSession();
        const session = sessionData?.session;
        if (sessionError || !session?.access_token) throw new Error("Please log in to CreatorKit first.");
        const { data, error } = await client.functions.invoke("creator-ai", {
          body: { action: "image", prompt },
          headers: { Authorization: "Bearer " + session.access_token }
        });
        if (error) {
          let detail = error.message || "Image generation failed.";
          try { const body = await error.context?.json(); if (body?.error) detail = body.error; } catch (_) {}
          throw new Error(detail);
        }
        if (!data?.image) throw new Error(data?.error || "No image returned. Please try again.");
        const imageUrl = "data:" + (data.content_type || "image/jpeg") + ";base64," + data.image;
        imagePreview.src = imageUrl;
        imagePreview.hidden = false;
        imagePreview.style.display = "block";
        imageDownload.href = imageUrl;
        imageDownload.hidden = false;
        imagePlaceholder.hidden = true;
        imageStatus.textContent = "Image ready! You can download it.";
      } catch (error) {
        imageStatus.textContent = error.message || "Something went wrong. Please try again.";
      } finally {
        imageButton.disabled = false;
        imageButton.textContent = "Generate image · 4 credits";
      }
    });

    const voiceSelect = $("#ckVoiceSelect");
    const voiceStatus = $("#ckVoiceStatus");
    const voiceAudio = $("#ckVoiceAudio");
    const voiceDownload = $("#ckVoiceDownload");
    let availableVoices = [];
    let currentAudioUrl = "";
    async function callVoiceApi(payload, file) {
      const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
      const { data: sessionData, error: sessionError } = await client.auth.getSession();
      const token = sessionData?.session?.access_token;
      if (sessionError || !token) throw new Error("Please log in to CreatorKit first.");
      const headers = { Authorization: "Bearer " + token, apikey: SUPABASE_KEY };
      let response;
      if (file) {
        const formData = new FormData();
        formData.append("action", "transcribe");
        formData.append("file", file);
        const lang = $("#ckTranscribeLanguage").value.trim();
        if (lang) formData.append("language_code", lang);
        response = await fetch(SUPABASE_URL + "/functions/v1/creator-ai", { method: "POST", headers, body: formData });
      } else {
        response = await fetch(SUPABASE_URL + "/functions/v1/creator-ai", {
          method: "POST", headers: { ...headers, "Content-Type": "application/json" }, body: JSON.stringify(payload)
        });
      }
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "ElevenLabs request failed.");
      return data;
    }
    async function loadVoices() {
      voiceStatus.textContent = "Loading your available ElevenLabs voices…";
      $("#ckVoiceRefresh").disabled = true;
      try {
        const data = await callVoiceApi({ action: "voices" });
        availableVoices = data.voices || [];
        voiceSelect.innerHTML = "";
        if (!availableVoices.length) throw new Error("No voices were returned for this API key.");
        availableVoices.forEach((voice) => {
          const option = document.createElement("option");
          option.value = voice.voice_id;
          option.textContent = voice.name + (voice.category ? " · " + voice.category : "");
          voiceSelect.append(option);
        });
        $("#ckVoicePreview").disabled = false;
        voiceStatus.textContent = availableVoices.length + " available voices loaded.";
      } catch (error) { voiceStatus.textContent = error.message; }
      finally { $("#ckVoiceRefresh").disabled = false; }
    }
    $("#ckVoiceRefresh").addEventListener("click", loadVoices);
    $("#ckVoicePreview").addEventListener("click", async () => {
      const voice = availableVoices.find((item) => item.voice_id === voiceSelect.value);
      if (!voice?.preview_url) { voiceStatus.textContent = "Preview is not available for this voice."; return; }
      voiceAudio.src = voice.preview_url; voiceAudio.hidden = false; voiceAudio.play().catch(() => {});
      voiceStatus.textContent = "Playing voice sample.";
    });
    $("#ckVoiceGenerate").addEventListener("click", async () => {
      const text = $("#ckVoiceText").value.trim();
      if (text.length < 1) { voiceStatus.textContent = "Pehle text likho."; return; }
      if (!voiceSelect.value) { voiceStatus.textContent = "Pehle voice load karke select karo."; return; }
      if (window.CKCredits && !window.CKCredits.consume(2)) return;
      const button = $("#ckVoiceGenerate"); button.disabled = true; button.textContent = "Generating voice…";
      voiceStatus.textContent = "ElevenLabs is generating your audio…";
      try {
        const data = await callVoiceApi({ action: "tts", voice_id: voiceSelect.value, text });
        const blob = new Blob([Uint8Array.from(atob(data.audio), (ch) => ch.charCodeAt(0))], { type: "audio/mpeg" });
        if (currentAudioUrl) URL.revokeObjectURL(currentAudioUrl);
        currentAudioUrl = URL.createObjectURL(blob);
        voiceAudio.src = currentAudioUrl; voiceAudio.hidden = false;
        voiceDownload.href = currentAudioUrl; voiceDownload.hidden = false;
        voiceAudio.play().catch(() => {});
        voiceStatus.textContent = "Voiceover ready. Listen or download the MP3.";
      } catch (error) { voiceStatus.textContent = error.message; }
      finally { button.disabled = false; button.textContent = "Generate voiceover"; }
    });
    const transcribeButton = $("#ckTranscribeButton");
    const transcribeStatus = $("#ckTranscribeStatus");
    const transcribeOutput = $("#ckTranscribeOutput");
    const transcribeCopy = $("#ckTranscribeCopy");
    transcribeButton.addEventListener("click", async () => {
      const file = $("#ckTranscribeFile").files[0];
      if (!file) { transcribeStatus.textContent = "Pehle audio file choose karo."; return; }
      if (window.CKCredits && !window.CKCredits.consume(2)) return;
      transcribeButton.disabled = true; transcribeButton.textContent = "Transcribing…";
      transcribeStatus.textContent = "Uploading audio securely to ElevenLabs…";
      try {
        const data = await callVoiceApi({}, file);
        transcribeOutput.textContent = data.text || "No speech detected.";
        transcribeCopy.disabled = !data.text;
        transcribeStatus.textContent = "Transcription complete.";
      } catch (error) { transcribeStatus.textContent = error.message; }
      finally { transcribeButton.disabled = false; transcribeButton.textContent = "Transcribe audio"; }
    });
    transcribeCopy.addEventListener("click", async () => {
      await navigator.clipboard.writeText(transcribeOutput.textContent);
      transcribeStatus.textContent = "Transcript copied.";
    });

    const form = $("#ckAiForm");
    const button = $("#ckAiGenerate");
    const status = $("#ckAiStatus");
    const output = $("#ckAiOutput");
    const copy = $("#ckAiCopy");

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const topic = $("#ckAiTopic").value.trim();
      if (topic.length < 3) { status.textContent = "Pehle apna video topic likho."; return; }
      if (!window.supabase) { status.textContent = "Connection library load nahi hui. Page refresh karo."; return; }
      if (window.CKCredits && !window.CKCredits.consume(2)) return;
      button.disabled = true;
      button.querySelector(".btn-label").textContent = "Generating...";
      status.textContent = "AI is creating your content...";
      copy.disabled = true;
      try {
        const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
        const { data: sessionData, error: sessionError } = await client.auth.getSession();
        const session = sessionData?.session;
        if (sessionError || !session?.access_token) throw new Error("Please log in to CreatorKit first.");
        const { data, error } = await client.functions.invoke("creator-ai", {
          body: {
            task: $("#ckAiTask").value,
            topic,
            audience: $("#ckAiAudience").value.trim(),
            language: $("#ckAiLanguage").value,
            tone: $("#ckAiTone").value
          },
          headers: { Authorization: "Bearer " + session.access_token }
        });
        if (error) {
          let detail = error.message || "AI request failed.";
          try { const body = await error.context?.json(); if (body?.error) detail = body.error; } catch (_) {}
          throw new Error(detail);
        }
        if (!data?.text) throw new Error(data?.error || "No result returned. Try again.");
        output.textContent = data.text;
        copy.disabled = false;
        status.textContent = "Done! Review and edit before publishing.";
      } catch (error) {
        status.textContent = error.message || "Something went wrong. Please try again.";
      } finally {
        button.disabled = false;
        button.querySelector(".btn-label").textContent = "✦ Generate with AI";
      }
    });
    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(output.textContent);
        copy.textContent = "Copied";
        setTimeout(() => { copy.textContent = "Copy"; }, 1200);
      } catch (_) { status.textContent = "Copy failed. Select the text and copy it manually."; }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();