(() => {
  "use strict";
  const tools = [
    {id:"voice-studio",name:"AI Voice Studio",sub:"Text to speech · Speech to text",icon:"🎙",desc:"Create natural voiceovers or turn audio into editable transcripts.",state:"Existing voice features",kind:"voice"},
    {id:"thumbnail-creator",name:"Thumbnail Creator",sub:"AI thumbnail concepts",icon:"🖼",desc:"Build attention-grabbing YouTube thumbnail artwork from a prompt.",state:"Interface ready · AI connection next",kind:"prompt"},
    {id:"auto-subtitles",name:"Auto Subtitle Generator",sub:"Video/audio to subtitles",icon:"💬",desc:"Upload a recording, generate a transcript, then prepare subtitle files.",state:"Interface ready · Export connection next",kind:"upload"},
    {id:"channel-growth",name:"Channel Growth Assistant",sub:"Ideas · SEO · Strategy",icon:"📈",desc:"Plan a channel strategy, discover content opportunities and improve video packaging.",state:"Interface ready · AI connection next",kind:"growth"},
    {id:"script-video",name:"Script to Video Planner",sub:"Script · Scenes · Storyboard",icon:"🎬",desc:"Turn a script into a scene-by-scene production plan with visual and voiceover notes.",state:"Interface ready · Workflow connection next",kind:"script"},
    {id:"image-editor",name:"AI Image Editor",sub:"Edit · Enhance · Remove background",icon:"✨",desc:"Prepare an image editing request and preview the changes you want.",state:"Interface ready · Editing service needed",kind:"image"}
  ];
  const $ = (s,r=document) => r.querySelector(s);
  function init(){
    const nav=$("#toolTabs"),panes=$(".tool-panes");
    if(!nav||!panes||$("#tab-voice-studio"))return;
    const section=document.createElement("span");section.className="nav-section-label nav-section-label-spaced ck-new-tools-heading";section.textContent="AI Creator Studio";nav.append(section);
    tools.forEach(t=>{
      const tab=document.createElement("button");
      tab.type="button";tab.className="tool-tab ck-new-tool-tab";tab.id="tab-"+t.id;tab.dataset.tool=t.id;
      tab.setAttribute("role","tab");tab.setAttribute("aria-selected","false");tab.setAttribute("aria-controls","panel-"+t.id);tab.tabIndex=-1;
      tab.innerHTML='<span class="tool-tab-icon">'+t.icon+'</span><span class="tool-tab-text"><strong>'+t.name+'</strong><small>'+t.sub+'</small></span>';
      nav.append(tab);
      const panel=document.createElement("section");
      panel.className="tool-pane ck-feature-pane";panel.id="panel-"+t.id;panel.hidden=true;panel.setAttribute("role","tabpanel");panel.setAttribute("aria-labelledby",tab.id);
      panel.innerHTML=panelMarkup(t);
      panes.append(panel);
      tab.addEventListener("click",()=>activate(t.id));
    });
    document.addEventListener("click",e=>{
      const link=e.target.closest('[data-open-tool]');
      if(link){const id=link.dataset.openTool;if(tools.some(t=>t.id===id)){e.preventDefault();activate(id);$("#studio")?.scrollIntoView({behavior:"smooth",block:"start"});}}
    });
    $("#toolTabs").addEventListener("keydown",e=>{
      const current=e.target.closest(".ck-new-tool-tab");if(!current)return;
      if(!["ArrowRight","ArrowLeft","ArrowDown","ArrowUp","Home","End"].includes(e.key))return;
      const tabs=Array.from(nav.querySelectorAll(".tool-tab"));const i=tabs.indexOf(current);let n=i;
      if(e.key==="Home")n=0;else if(e.key==="End")n=tabs.length-1;else if(e.key==="ArrowRight"||e.key==="ArrowDown")n=(i+1)%tabs.length;else n=(i-1+tabs.length)%tabs.length;
      e.preventDefault();activate(tabs[n].dataset.tool);tabs[n].focus();
    });
    document.addEventListener("click",e=>{
      const b=e.target.closest("[data-ck-preview-action]");
      if(!b)return;
      const note=b.closest(".ck-feature-pane")?.querySelector(".ck-feature-feedback");
      if(note)note.textContent="This interface is ready. The next step is connecting its AI processing service; no credits were used.";
    });
    document.addEventListener("click",e=>{if(!e.target.closest("[data-ck-open-voice]"))return;activate("ai-studio");document.querySelector("#panel-ai-studio .ck-voice-studio")?.scrollIntoView({behavior:"smooth",block:"start"});});
  }
  function panelMarkup(t){
    let form="";
    if(t.kind==="prompt")form='<label>What should the thumbnail show?<textarea rows="4" placeholder="Example: A shocked creator looking at a huge 100 DAYS text..."></textarea></label><label>Style<select><option>High-impact YouTube thumbnail</option><option>Clean and minimal</option><option>3D cinematic</option></select></label><button class="btn btn-primary" type="button" data-ck-preview-action>Prepare thumbnail request</button>';
    if(t.kind==="upload")form='<label>Choose video or audio<input type="file" accept="video/*,audio/*"></label><label>Subtitle language<select><option>Auto detect</option><option>Hindi</option><option>English</option><option>Hinglish</option></select></label><button class="btn btn-primary" type="button" data-ck-preview-action>Prepare subtitle job</button>';
    if(t.kind==="growth")form='<label>Channel or niche<input placeholder="Example: Minecraft gaming in Hinglish"></label><label>Main goal<select><option>Grow views and reach</option><option>Improve click-through rate</option><option>Build a consistent upload plan</option></select></label><label>What do you need?<select><option>7-day channel growth plan</option><option>Video ideas and SEO</option><option>Content strategy</option></select></label><button class="btn btn-primary" type="button" data-ck-preview-action>Prepare growth brief</button>';
    if(t.kind==="script")form='<label>Paste your video script<textarea rows="5" placeholder="Paste your script or describe your video idea..."></textarea></label><label>Video format<select><option>YouTube long video</option><option>YouTube Shorts</option><option>Instagram Reel</option></select></label><button class="btn btn-primary" type="button" data-ck-preview-action>Create scene plan</button>';
    if(t.kind==="image")form='<label>Upload an image<input type="file" accept="image/png,image/jpeg,image/webp"></label><label>Describe the edit<textarea rows="4" placeholder="Example: Remove the background but keep the person exactly unchanged."></textarea></label><button class="btn btn-primary" type="button" data-ck-preview-action>Prepare edit request</button>';
    if(t.kind==="voice")form='<div class="ck-feature-existing-note"><strong>Your voice tools are already available in AI Studio.</strong><p>Open the existing voice workspace for text-to-speech and speech-to-text.</p><button class="btn btn-primary" type="button" data-ck-open-voice>Open Voice Studio</button></div>';
    return '<div class="ck-feature-intro"><span class="ck-home-kicker">CREATORKIT CREATOR TOOLS</span><h2>'+t.name+'</h2><p>'+t.desc+'</p></div><div class="ck-feature-card"><div class="ck-feature-card-head"><span class="ck-feature-icon">'+t.icon+'</span><div><strong>'+t.name+'</strong><small>'+t.sub+'</small></div></div><div class="ck-feature-pane-body">'+form+'</div><p class="ck-feature-status">'+t.state+'</p><p class="ck-feature-feedback" role="status" aria-live="polite"></p></div>';
  }
  function activate(id){
    const tab=$("#tab-"+id),panel=$("#panel-"+id);if(!tab||!panel)return;
    document.querySelectorAll(".tool-tab").forEach(x=>{const on=x===tab;x.classList.toggle("is-active",on);x.setAttribute("aria-selected",String(on));x.tabIndex=on?0:-1;});
    document.querySelectorAll(".tool-pane").forEach(x=>{const on=x===panel;x.hidden=!on;x.classList.toggle("is-active",on);});
    const name=$("#activeToolName");if(name)name.textContent=tools.find(t=>t.id===id)?.name||"Creator Tools";
    if(tab.parentElement?.scrollWidth>tab.parentElement?.clientWidth)tab.scrollIntoView({block:"nearest",inline:"center"});
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();