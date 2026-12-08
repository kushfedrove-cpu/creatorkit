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

    const homeTools = $(".feature-grid");
    if (homeTools && !$("#ck-home-ai-studio")) {
      const homeCard = document.createElement("a");
      homeCard.className = "feature-card reveal ck-home-ai-studio-card";
      homeCard.id = "ck-home-ai-studio";
      homeCard.href = "#studio";
      homeCard.dataset.openTool = "ai-studio";
      homeCard.innerHTML = '<div class="feature-card-glow" aria-hidden="true"></div><div class="feature-top"><span class="feature-icon feature-icon-blue">✦</span><span class="feature-index">AI</span></div><div class="feature-body"><div class="feature-meta"><span>OpenAI · ElevenLabs</span><span class="feature-meta-dot"></span><span>Creator workspace</span></div><h3>AI Studio</h3><p>Create YouTube titles, scripts, descriptions, Shorts, voiceovers and transcripts in one place.</p></div><span class="feature-link">Open AI Studio <span aria-hidden="true">→</span></span>';
      homeTools.append(homeCard);
    }

    const aiStyle = document.createElement("style");
    aiStyle.id = "ck-ai-studio-refresh";
    aiStyle.textContent = `
      #panel-ai-studio{--ai-ink:#18233b;--ai-muted:#68758d;--ai-line:#e4eaf4;--ai-accent:#6558e8;color:var(--ai-ink)}
      #panel-ai-studio .ck-ai-intro{padding:26px 28px;margin:0 0 20px;border:1px solid #e7e9ff;border-radius:20px;background:linear-gradient(115deg,#f5f7ff 0%,#f1f7ff 55%,#f8f3ff 100%);position:relative;overflow:hidden}
      #panel-ai-studio .ck-ai-intro:after{content:"✦";position:absolute;right:30px;top:10px;font-size:92px;line-height:1;color:rgba(101,88,232,.08);pointer-events:none}
      #panel-ai-studio .ck-ai-intro .ck-home-kicker{color:#6558e8;font-weight:800;letter-spacing:.12em;font-size:11px}
      #panel-ai-studio .ck-ai-intro h2{color:#18233b;font-size:clamp(25px,3vw,36px);letter-spacing:-.04em;margin:9px 0}
      #panel-ai-studio .ck-ai-intro p{color:#68758d;max-width:650px;line-height:1.65;margin:0}
      #panel-ai-studio .ck-ai-layout{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px;align-items:stretch}
      #panel-ai-studio .ck-ai-form,#panel-ai-studio .ck-ai-result{background:#fff;border:1px solid var(--ai-line);border-radius:18px;padding:22px;box-shadow:0 8px 28px rgba(28,45,82,.055);min-width:0}
      #panel-ai-studio .ck-ai-form{display:flex;flex-direction:column;gap:14px}
      #panel-ai-studio .ck-ai-form label,#panel-ai-studio .ck-voice-card label{display:flex;flex-direction:column;gap:7px;color:#34415a;font-size:13px;font-weight:700}
      #panel-ai-studio .ck-ai-form input,#panel-ai-studio .ck-ai-form textarea,#panel-ai-studio .ck-ai-form select,#panel-ai-studio .ck-voice-card input:not([type=file]),#panel-ai-studio .ck-voice-card textarea,#panel-ai-studio .ck-voice-card select{width:100%;min-width:0;border:1px solid #dce3ef;border-radius:11px;background:#fbfcff;color:#18233b;padding:12px 13px;font:inherit;outline:none;transition:border-color .18s,box-shadow .18s}
      #panel-ai-studio .ck-ai-form textarea{min-height:118px;resize:vertical}
      #panel-ai-studio .ck-ai-form input:focus,#panel-ai-studio .ck-ai-form textarea:focus,#panel-ai-studio .ck-ai-form select:focus,#panel-ai-studio .ck-voice-card input:focus,#panel-ai-studio .ck-voice-card textarea:focus,#panel-ai-studio .ck-voice-card select:focus{border-color:#8278f0;box-shadow:0 0 0 3px rgba(101,88,232,.12)}
      #panel-ai-studio #ckAiGenerate{border-radius:12px;min-height:48px;background:linear-gradient(100deg,#6558e8,#8b5cf6);box-shadow:0 7px 16px rgba(101,88,232,.2);font-weight:800}
      #panel-ai-studio .ck-ai-status{color:#78849a;font-size:12px;line-height:1.5;margin:0}
      #panel-ai-studio .ck-ai-result{display:flex;flex-direction:column;min-height:390px;background:linear-gradient(180deg,#fff,#fbfcff)}
      #panel-ai-studio .ck-ai-result-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding-bottom:14px;border-bottom:1px solid #edf0f6;color:#26334d}
      #panel-ai-studio .ck-ai-result-body{flex:1;min-height:300px;margin-top:14px;padding:16px;border:1px dashed #dce3ef;border-radius:12px;background:#fbfcff;color:#26334d;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.75}
      #panel-ai-studio #ckAiCopy{border-radius:9px}
      #panel-ai-studio .ck-voice-studio{margin-top:24px;padding:22px;border:1px solid #e5eaf3;border-radius:20px;background:#f8faff}
      #panel-ai-studio .ck-voice-heading{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;margin-bottom:18px}
      #panel-ai-studio .ck-voice-heading .ck-home-kicker{color:#6558e8;font-size:11px;font-weight:800;letter-spacing:.1em}
      #panel-ai-studio .ck-voice-heading h3{color:#18233b;font-size:23px;letter-spacing:-.03em;margin:7px 0}
      #panel-ai-studio .ck-voice-heading p{color:#68758d;line-height:1.6;margin:0;max-width:650px}
      #panel-ai-studio .ck-voice-powered{white-space:nowrap;padding:7px 10px;border-radius:99px;background:#eeecff;color:#6558e8;font-size:11px;font-weight:800}
      #panel-ai-studio .ck-voice-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px}
      #panel-ai-studio .ck-voice-card{background:#fff;border:1px solid #e4eaf4;border-radius:16px;padding:19px;display:flex;flex-direction:column;gap:13px;min-width:0}
      #panel-ai-studio .ck-voice-card h4{color:#202d47;font-size:17px;margin:0}
      #panel-ai-studio .ck-voice-card .btn{border-radius:10px}
      #panel-ai-studio .ck-voice-transcript{padding:13px;border:1px dashed #dce3ef;border-radius:11px;background:#fbfcff;color:#526079;min-height:90px;white-space:pre-wrap;overflow-wrap:anywhere}
      #panel-ai-studio audio{width:100%;max-width:100%}
      @media(max-width:760px){#panel-ai-studio .ck-ai-intro{padding:20px;border-radius:15px}#panel-ai-studio .ck-ai-intro:after{font-size:65px;right:14px}#panel-ai-studio .ck-ai-layout,#panel-ai-studio .ck-voice-grid{grid-template-columns:1fr}#panel-ai-studio .ck-ai-form,#panel-ai-studio .ck-ai-result{padding:16px;border-radius:15px}#panel-ai-studio .ck-ai-result{min-height:300px}#panel-ai-studio .ck-ai-result-body{min-height:180px}#panel-ai-studio .ck-voice-studio{padding:15px;border-radius:16px}#panel-ai-studio .ck-voice-heading{flex-direction:column}#panel-ai-studio .ck-voice-heading h3{font-size:20px}#panel-ai-studio .ck-voice-powered{white-space:normal}}
    `;
    document.head.append(aiStyle);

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