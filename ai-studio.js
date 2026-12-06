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
        <p>Generate original YouTube content with AI. Choose a tool, add your idea, and get a result you can edit and copy.</p>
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
      </div>`;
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