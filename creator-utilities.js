(() => {
  "use strict";
  const $ = (s, r=document) => r.querySelector(s);
  const tools = [
    ["text-to-voice","Text to Voice","Listen to your script with browser voices","◖"],
    ["youtube-chapters","YouTube Chapters","Format timestamps into chapters","☷"],
    ["thumbnail-preview","Thumbnail Preview","Preview artwork at desktop and phone size","▧"],
    ["upload-checklist","Upload Checklist","Prepare every video before publishing","✓"],
    ["comment-helper","Comment Reply Helper","Organize and draft viewer replies","☏"],
    ["video-file-checker","Video File Checker","Inspect video file details locally","▣"],
    ["upload-planner","Upload Planner","Save your upcoming upload schedule","▦"]
  ];
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const icon = mark => '<span class="ck-util-icon" aria-hidden="true">'+mark+'</span>';

  function init() {
    const nav=$("#toolTabs"), panes=$(".tool-panes");
    if (!nav || !panes || !$("#tab-ai-studio") || $("#tab-text-to-voice")) return;

    // Retire the old duplicate generators and keep only Home + AI Studio.
    [...nav.querySelectorAll(".tool-tab")].forEach(tab => {
      if (!["home","ai-studio"].includes(tab.dataset.tool)) tab.remove();
    });
    [...nav.querySelectorAll(".nav-section-label")].forEach(x=>x.remove());
    [...panes.querySelectorAll(".tool-pane")].forEach(panel => {
      if (!["panel-home","panel-ai-studio"].includes(panel.id)) panel.remove();
    });
    $("#ckCreditMeter")?.remove();

    const homeTab=$("#tab-home");
    const aiTab=$("#tab-ai-studio");
    if (homeTab) nav.prepend(homeTab);
    if (aiTab) nav.insertBefore(aiTab, homeTab?.nextSibling || null);

    const section=document.createElement("span");
    section.className="nav-section-label nav-section-label-spaced";
    section.textContent="Creator Tools";
    nav.append(section);

    tools.forEach(([id,name,desc,mark]) => {
      const tab=document.createElement("button");
      tab.type="button"; tab.className="tool-tab"; tab.id="tab-"+id; tab.dataset.tool=id;
      tab.setAttribute("role","tab"); tab.setAttribute("aria-selected","false");
      tab.setAttribute("aria-controls","panel-"+id); tab.tabIndex=-1;
      tab.innerHTML=icon(mark)+'<span class="tool-tab-text"><strong>'+name+'</strong><small>'+desc+'</small></span>';
      nav.append(tab);
      const panel=document.createElement("section");
      panel.className="tool-pane ck-util-pane"; panel.id="panel-"+id; panel.hidden=true;
      panel.setAttribute("role","tabpanel"); panel.setAttribute("aria-labelledby",tab.id);
      panel.innerHTML=panelMarkup(id,name,desc);
      panes.append(panel);
      tab.addEventListener("click",()=>select(id));
    });

    const grid=$("#ckHomeGrid");
    if (grid) {
      grid.innerHTML="";
      const cards=[["ai-studio","AI Studio","All your AI creation tools in one place","✦"],...tools];
      cards.forEach(([id,name,desc,mark])=>{
        const b=document.createElement("button"); b.type="button"; b.className="ck-home-card"; b.dataset.openTool=id;
        b.innerHTML=icon(mark)+'<span class="ck-home-card-copy"><strong>'+name+'</strong><small>'+desc+'</small></span><span class="ck-home-card-arrow">↗</span>';
        b.addEventListener("click",()=>select(id)); grid.append(b);
      });
    }
    const homeIntro=$(".ck-home-welcome");
    if(homeIntro) homeIntro.innerHTML='<div><span class="ck-home-kicker">CREATORKIT WORKSPACE</span><h2>Your YouTube creator desk.</h2><p>AI creation lives in AI Studio. Use these focused tools to prepare, publish and manage your channel.</p></div>';
    const homeHead=$(".ck-home-section-head");
    if(homeHead) homeHead.innerHTML='<div><h3>Creator tools</h3><p>Practical utilities for your YouTube workflow.</p></div><span>8 TOOLS</span>';
    const tip=$(".ck-home-tip");
    if(tip) tip.innerHTML='<span>✦</span><div><strong>Quick tip</strong><p>Use AI Studio to create your content, then use the Creator Tools to prepare and publish it.</p></div>';

    // Hide legacy tabs from any other scripts and make the new workspace the default.
    document.querySelectorAll('[data-open-tool="titles"],[data-open-tool="description"],[data-open-tool="hashtags"],[data-open-tool="tags"],[data-open-tool="thumbnails"],[data-open-tool="planner"]').forEach(el=>el.removeAttribute("data-open-tool"));
    select("home");
    wireVoice();
    wireChapters();
    wireThumbnail();
    wireChecklist();
    wireComments();
    wireFileChecker();
    wirePlanner();
  }

  function panelMarkup(id,name,desc) {
    let body="";
    if(id==="text-to-voice") body='<label>Your text<textarea id="ckVoiceText" rows="8" placeholder="Paste your YouTube script here..."></textarea></label><div class="ck-util-two"><label>Voice<select id="ckVoiceSelect"><option value="">Default device voice</option></select></label><label>Speaking speed <select id="ckVoiceRate"><option value="0.8">Slow</option><option value="1" selected>Normal</option><option value="1.15">Fast</option><option value="1.3">Very fast</option></select></label></div><div class="ck-util-actions"><button class="btn btn-primary" id="ckSpeak" type="button">▶ Play voice</button><button class="btn btn-secondary" id="ckPause" type="button">Pause</button><button class="btn btn-secondary" id="ckStop" type="button">Stop</button></div><p class="ck-util-status" id="ckVoiceStatus">Uses voices available in your browser. Audio is played, not downloaded.</p>';
    if(id==="youtube-chapters") body='<label>Video title <input id="ckChapterTitle" placeholder="My YouTube video"></label><label>Chapters (one per line: timestamp - title)<textarea id="ckChapterInput" rows="8" placeholder="00:00 Intro&#10;01:24 First tip&#10;03:10 Final thoughts"></textarea></label><button class="btn btn-primary" id="ckMakeChapters" type="button">Format chapters</button><div class="ck-util-output" id="ckChapterOutput">Your formatted chapters will appear here.</div>';
    if(id==="thumbnail-preview") body='<label>Choose thumbnail <input id="ckThumbFile" type="file" accept="image/*"></label><div class="ck-thumb-stage" id="ckThumbStage">Upload an image to preview it.</div><p class="ck-util-status" id="ckThumbInfo">Recommended thumbnail: 1280 × 720 px (16:9).</p>';
    if(id==="upload-checklist") body='<p>Tick each item before publishing. Your checklist stays on this page.</p><div class="ck-checklist" id="ckUploadChecks">'+["Title clearly explains the video promise","Thumbnail is readable on a phone","Description and important links are added","Audience setting is correct","Video visibility and schedule are correct","Captions/subtitles have been checked","End screen and cards are added where useful","Copyright and music usage are checked","Pinned comment is ready","Final playback and audio check is complete"].map((x,i)=>'<label><input type="checkbox" data-check="'+i+'"><span>'+x+'</span></label>').join("")+'</div><button class="btn btn-secondary" id="ckResetChecks" type="button">Reset checklist</button><p class="ck-util-status" id="ckCheckCount">0 of 10 completed</p>';
    if(id==="comment-helper") body='<label>Viewer comment<textarea id="ckCommentText" rows="5" placeholder="Paste a viewer comment..."></textarea></label><label>Reply style<select id="ckCommentStyle"><option>Friendly</option><option>Thankful</option><option>Professional</option><option>Funny</option></select></label><button class="btn btn-primary" id="ckDraftReply" type="button">Create reply draft</button><div class="ck-util-output" id="ckReplyOutput">Your reply draft will appear here. Edit it before posting.</div><p class="ck-util-status">Draft helper only — it does not post comments to YouTube.</p>';
    if(id==="video-file-checker") body='<label>Select a video file <input id="ckVideoFile" type="file" accept="video/*"></label><div class="ck-util-output" id="ckVideoInfo">Choose a video to inspect its file details.</div><p class="ck-util-status">Checks local file metadata only; it does not upload or play the video.</p>';
    if(id==="upload-planner") body='<form id="ckPlanForm"><label>Video / idea title <input id="ckPlanTitle" required placeholder="Next Minecraft episode"></label><div class="ck-util-two"><label>Upload date <input id="ckPlanDate" type="date" required></label><label>Format <select id="ckPlanFormat"><option>Long video</option><option>Short</option><option>Live stream</option></select></label></div><label>Notes <textarea id="ckPlanNotes" rows="3" placeholder="Script, thumbnail, collaboration..."></textarea></label><button class="btn btn-primary" type="submit">Save upload plan</button></form><div class="ck-util-output" id="ckPlanList">No uploads planned yet.</div>';
    return '<div class="tool-head"><span class="tool-head-icon tool-head-icon-blue">✦</span><div class="tool-head-copy"><h3>'+name+'</h3><p>'+desc+'.</p></div><span class="tool-head-badge">Creator utility</span></div><div class="ck-util-card">'+body+'</div>';
  }

  function select(id) {
    document.querySelectorAll(".tool-tab").forEach(t=>{const on=t.dataset.tool===id;t.classList.toggle("is-active",on);t.setAttribute("aria-selected",String(on));t.tabIndex=on?0:-1;});
    document.querySelectorAll(".tool-pane").forEach(p=>{const on=p.id==="panel-"+id;p.hidden=!on;p.classList.toggle("is-active",on);});
    const label=$("#activeToolName"); if(label) label.textContent=id==="home"?"Home":id==="ai-studio"?"AI Studio":(tools.find(t=>t[0]===id)?.[1]||id);
  }

  function wireVoice() {
    const text=$("#ckVoiceText"), select=$("#ckVoiceSelect"), status=$("#ckVoiceStatus");
    if(!text||!select)return;
    const synth=window.speechSynthesis;
    function load(){if(!synth)return;const current=select.value;select.innerHTML='<option value="">Default device voice</option>';synth.getVoices().forEach((v,i)=>{const o=document.createElement("option");o.value=String(i);o.textContent=v.name+" ("+v.lang+")";select.append(o);});select.value=current;}
    if(!synth){status.textContent="Speech playback is not supported in this browser.";return;}
    load();synth.onvoiceschanged=load;
    $("#ckSpeak").addEventListener("click",()=>{const value=text.value.trim();if(!value){status.textContent="Pehle apna text paste karo.";return;}synth.cancel();const u=new SpeechSynthesisUtterance(value);const voices=synth.getVoices();if(select.value!==""&&voices[Number(select.value)])u.voice=voices[Number(select.value)];u.rate=Number($("#ckVoiceRate").value)||1;u.onstart=()=>status.textContent="Playing voice preview...";u.onend=()=>status.textContent="Playback finished.";u.onerror=()=>status.textContent="Voice playback could not start.";synth.speak(u);});
    $("#ckPause").addEventListener("click",()=>{if(synth.speaking)synth.pause();});
    $("#ckStop").addEventListener("click",()=>{synth.cancel();status.textContent="Playback stopped.";});
  }
  function wireChapters(){
    $("#ckMakeChapters")?.addEventListener("click",()=>{const lines=$("#ckChapterInput").value.split(/\n/).map(x=>x.trim()).filter(Boolean);const valid=lines.filter(x=>/^\d{1,2}:\d{2}(:\d{2})?\s+[-–—:]\s*.+/.test(x));const out=$("#ckChapterOutput");if(!valid.length){out.textContent="Add chapters like 00:00 - Intro. First chapter should start at 00:00.";return;}if(!/^0:00(:00)?\s+[-–—:]/.test(valid[0])){out.textContent="YouTube chapters should start at 00:00. Add an opening chapter first.";return;}out.textContent=valid.join("\n");});
  }
  function wireThumbnail(){
    $("#ckThumbFile")?.addEventListener("change",e=>{const f=e.target.files?.[0];if(!f)return;const url=URL.createObjectURL(f),img=new Image();img.onload=()=>{$("#ckThumbStage").innerHTML='<div class="ck-thumb-preview-wrap"><img src="'+url+'" alt="Thumbnail preview"></div><div class="ck-thumb-phone"><img src="'+url+'" alt="Thumbnail phone preview"></div>';$("#ckThumbInfo").textContent=f.name+" · "+img.naturalWidth+" × "+img.naturalHeight+" px · "+(Math.abs(img.naturalWidth/img.naturalHeight-16/9)<.02?"16:9 ratio":"Check the 16:9 ratio");};img.src=url;});
  }
  function wireChecklist(){
    const boxes=[...document.querySelectorAll("#ckUploadChecks input")], count=$("#ckCheckCount");
    const update=()=>{const n=boxes.filter(x=>x.checked).length;count.textContent=n+" of "+boxes.length+" completed";};
    boxes.forEach(x=>x.addEventListener("change",update));
    $("#ckResetChecks")?.addEventListener("click",()=>{boxes.forEach(x=>x.checked=false);update();});
  }
  function wireComments(){
    $("#ckDraftReply")?.addEventListener("click",()=>{const comment=$("#ckCommentText").value.trim(),style=$("#ckCommentStyle").value,out=$("#ckReplyOutput");if(!comment){out.textContent="Pehle viewer ka comment paste karo.";return;}const lead={Friendly:"Thanks for watching! 😊",Thankful:"Thank you so much for your support!",Professional:"Thank you for taking the time to share your feedback.",Funny:"Haha, appreciate you being here! 😄"}[style];out.textContent=lead+" "+(comment.includes("?")?"I'll try to cover this in an upcoming video.":"Really glad you joined the conversation. What would you like to see next?");});
  }
  function wireFileChecker(){
    $("#ckVideoFile")?.addEventListener("change",e=>{const f=e.target.files?.[0];if(!f)return;const size=f.size<1024**3?(f.size/1024**2).toFixed(1)+" MB":(f.size/1024**3).toFixed(2)+" GB";$("#ckVideoInfo").innerHTML="<b>"+esc(f.name)+"</b><p>Size: "+size+"</p><p>Type: "+esc(f.type||"Not reported")+"</p><p>Last modified: "+new Date(f.lastModified).toLocaleString()+"</p>";});
  }
  function wirePlanner(){
    const key="ck.creator.upload-plans.v1", form=$("#ckPlanForm"), out=$("#ckPlanList");
    const read=()=>{try{return JSON.parse(localStorage.getItem(key)||"[]");}catch(_){return[];}};
    const render=()=>{const plans=read().sort((a,b)=>a.date.localeCompare(b.date));out.innerHTML=plans.length?plans.map(p=>'<div class="ck-plan-row"><div><b>'+esc(p.title)+'</b><small>'+esc(p.date)+' · '+esc(p.format)+'</small><p>'+esc(p.notes)+'</p></div><button type="button" data-remove-plan="'+esc(p.id)+'" aria-label="Remove plan">×</button></div>').join(""):"No uploads planned yet.";};
    form?.addEventListener("submit",e=>{e.preventDefault();const plans=read();plans.push({id:String(Date.now()),title:$("#ckPlanTitle").value.trim(),date:$("#ckPlanDate").value,format:$("#ckPlanFormat").value,notes:$("#ckPlanNotes").value.trim()});localStorage.setItem(key,JSON.stringify(plans));form.reset();render();});
    out?.addEventListener("click",e=>{const b=e.target.closest("[data-remove-plan]");if(!b)return;localStorage.setItem(key,JSON.stringify(read().filter(p=>p.id!==b.dataset.removePlan)));render();});
    render();
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();