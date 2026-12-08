(() => {
  "use strict";
  const $ = (s, r=document) => r.querySelector(s);
  const tools = [
    ["text-to-image","Text to Image","Create images from a text prompt","✧"],
    ["text-to-voice","Text to Voice","Generate voiceovers with ElevenLabs","◖"],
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
      const cards=[["ai-studio","AI Studio","All your AI creation tools in one place","✦"],["ai-design-studio","AI Design Studio","Design with AI, layers, text and effects","🎨"],...tools,["voice-studio","AI Voice Studio","Text to speech · Speech to text","🎙"],["thumbnail-creator","Thumbnail Creator","AI thumbnail concepts","🖼"],["auto-subtitles","Auto Subtitle Generator","Video and audio captions","💬"],["channel-growth","Channel Growth Assistant","Ideas · SEO · Strategy","📈"],["script-video","Script to Video Planner","Scenes · Storyboard","🎬"],["image-editor","AI Image Editor","Edit · Enhance images","✨"]];
      cards.forEach(([id,name,desc,mark])=>{
        const b=document.createElement("button"); b.type="button"; b.className="ck-home-card"; b.dataset.openTool=id;
        b.innerHTML=icon(mark)+'<span class="ck-home-card-copy"><strong>'+name+'</strong><small>'+desc+'</small></span><span class="ck-home-card-arrow">↗</span>';
        b.addEventListener("click",()=>{if(id==="ai-design-studio"){document.getElementById("tab-ai-design-studio")?.click();}else select(id);}); grid.append(b);
      });
    }
    const homeIntro=$(".ck-home-welcome");
    if(homeIntro) homeIntro.innerHTML='<div><span class="ck-home-kicker">CREATORKIT WORKSPACE</span><h2>Your YouTube creator desk.</h2><p>AI creation lives in AI Studio. Use these focused tools to prepare, publish and manage your channel.</p></div>';
    const homeHead=$(".ck-home-section-head");
    if(homeHead) homeHead.innerHTML='<div><h3>Creator tools</h3><p>Practical utilities for your YouTube workflow.</p></div><span>15 TOOLS</span>';
    const tip=$(".ck-home-tip");
    if(tip) tip.innerHTML='<span>✦</span><div><strong>Quick tip</strong><p>Use AI Studio to create your content, then use the Creator Tools to prepare and publish it.</p></div>';

    // Hide legacy tabs from any other scripts and make the new workspace the default.
    document.querySelectorAll('[data-open-tool="titles"],[data-open-tool="description"],[data-open-tool="hashtags"],[data-open-tool="tags"],[data-open-tool="thumbnails"],[data-open-tool="planner"]').forEach(el=>el.removeAttribute("data-open-tool"));
    select("home");
    wireImage();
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
    if(id==="text-to-image") body='<label>Describe your image<textarea id="ckUtilImagePrompt" maxlength="2048" rows="6" placeholder="Example: A cinematic 3D gaming setup, neon blue and purple lighting, detailed, high quality…"></textarea></label><label>Image quality<select id="ckUtilImageQuality"><option value="4">Standard · 4 credits</option><option value="6">High · 6 credits</option><option value="8">Ultra · 8 credits</option></select></label><button class="btn btn-primary" id="ckUtilImageGenerate" type="button">Generate image · 4 credits</button><img id="ckUtilImagePreview" alt="Your generated CreatorKit image" hidden style="display:none;width:100%;height:auto;border-radius:12px;margin:14px 0"><a id="ckUtilImageDownload" hidden download="creatorkit-image.jpg">Download image</a><p class="ck-util-status" id="ckUtilImageStatus">Choose quality, then generate. Your recent images are saved in this browser.</p><div class="ck-util-image-history"><h4>Image history</h4><div id="ckUtilImageHistory">No generated images saved yet.</div></div>';
    if(id==="text-to-voice") body='<label>Your text<textarea id="ckUtilVoiceText" rows="8" maxlength="5000" placeholder="Paste your YouTube script here..."></textarea></label><label>ElevenLabs voice<select id="ckUtilVoiceSelect"><option value="">Load available voices first…</option></select></label><div class="ck-util-actions"><button class="btn btn-secondary" id="ckUtilLoadVoices" type="button">↻ Load voices</button><button class="btn btn-primary" id="ckUtilGenerate" type="button">Generate voiceover</button></div><audio id="ckUtilAudio" controls hidden></audio><a id="ckUtilDownload" hidden download="creatorkit-voiceover.mp3">Download MP3</a><p class="ck-util-status" id="ckUtilVoiceStatus">Uses your connected ElevenLabs API key and plan quota.</p>';
    if(id==="youtube-chapters") body='<label>Video title <input id="ckChapterTitle" placeholder="My YouTube video"></label><label>Chapters (one per line: timestamp - title)<textarea id="ckChapterInput" rows="8" placeholder="00:00 Intro&#10;01:24 First tip&#10;03:10 Final thoughts"></textarea></label><button class="btn btn-primary" id="ckMakeChapters" type="button">Format chapters</button><div class="ck-util-output" id="ckChapterOutput">Your formatted chapters will appear here.</div>';
    if(id==="thumbnail-preview") body='<label>Choose thumbnail <input id="ckThumbFile" type="file" accept="image/*"></label><div class="ck-thumb-stage" id="ckThumbStage">Upload an image to preview it.</div><p class="ck-util-status" id="ckThumbInfo">Recommended thumbnail: 1280 × 720 px (16:9).</p>';
    if(id==="upload-checklist") body='<p>Tick each item before publishing. Your checklist stays on this page.</p><div class="ck-checklist" id="ckUploadChecks">'+["Title clearly explains the video promise","Thumbnail is readable on a phone","Description and important links are added","Audience setting is correct","Video visibility and schedule are correct","Captions/subtitles have been checked","End screen and cards are added where useful","Copyright and music usage are checked","Pinned comment is ready","Final playback and audio check is complete"].map((x,i)=>'<label><input type="checkbox" data-check="'+i+'"><span>'+x+'</span></label>').join("")+'</div><button class="btn btn-secondary" id="ckResetChecks" type="button">Reset checklist</button><p class="ck-util-status" id="ckCheckCount">0 of 10 completed</p>';
    if(id==="comment-helper") body='<label>Viewer comment<textarea id="ckCommentText" rows="5" placeholder="Paste a viewer comment..."></textarea></label><label>Reply style<select id="ckCommentStyle"><option>Friendly</option><option>Thankful</option><option>Professional</option><option>Funny</option></select></label><button class="btn btn-primary" id="ckDraftReply" type="button">Create reply draft</button><div class="ck-util-output" id="ckReplyOutput">Your reply draft will appear here. Edit it before posting.</div><p class="ck-util-status">Draft helper only — it does not post comments to YouTube.</p>';
    if(id==="video-file-checker") body='<label>Select a video file <input id="ckVideoFile" type="file" accept="video/*"></label><div class="ck-util-output" id="ckVideoInfo">Choose a video to inspect its file details.</div><p class="ck-util-status">Checks local file metadata only; it does not upload or play the video.</p>';
    if(id==="upload-planner") body='<form id="ckPlanForm"><label>Video / idea title <input id="ckPlanTitle" required placeholder="Next Minecraft episode"></label><div class="ck-util-two"><label>Upload date <input id="ckPlanDate" type="date" required></label><label>Format <select id="ckPlanFormat"><option>Long video</option><option>Short</option><option>Live stream</option></select></label></div><label>Notes <textarea id="ckPlanNotes" rows="3" placeholder="Script, thumbnail, collaboration..."></textarea></label><button class="btn btn-primary" type="submit">Save upload plan</button></form><div class="ck-util-output" id="ckPlanList">No uploads planned yet.</div>';
    const cost=id==="text-to-image"? "4–8":2;
    return '<div class="tool-head"><span class="tool-head-icon tool-head-icon-blue">✦</span><div class="tool-head-copy"><h3>'+name+'</h3><p>'+desc+'. Each use costs '+cost+' credits.</p></div><span class="tool-head-badge">'+cost+' credits / use</span></div><div class="ck-util-card">'+body+'</div>';
  }

  function select(id) {
    document.querySelectorAll(".tool-tab").forEach(t=>{const on=t.dataset.tool===id;t.classList.toggle("is-active",on);t.setAttribute("aria-selected",String(on));t.tabIndex=on?0:-1;});
    document.querySelectorAll(".tool-pane").forEach(p=>{const on=p.id==="panel-"+id;p.hidden=!on;p.classList.toggle("is-active",on);});
    const label=$("#activeToolName"); if(label) label.textContent=id==="home"?"Home":id==="ai-studio"?"AI Studio":(tools.find(t=>t[0]===id)?.[1]||id);
  }

  function wireImage() {
    const button=$("#ckUtilImageGenerate"), promptInput=$("#ckUtilImagePrompt");
    if(!button||!promptInput)return;
    const status=$("#ckUtilImageStatus"), preview=$("#ckUtilImagePreview"), download=$("#ckUtilImageDownload");
    const quality=$("#ckUtilImageQuality"), history=$("#ckUtilImageHistory");
    const SUPABASE_URL="https://bjnpqatguryhgpeizmsr.supabase.co";
    const SUPABASE_KEY="sb_publishable_4_OinnziMLA4Orl3_cn9rQ_9HhMyLvP";
    let activeImageUrl="";
    const openHistoryDB=()=>new Promise((resolve,reject)=>{
      if(!window.indexedDB){reject(new Error("Image history is not supported in this browser."));return;}
      const request=indexedDB.open("CreatorKitImageHistory",1);
      request.onupgradeneeded=()=>{const db=request.result;if(!db.objectStoreNames.contains("images"))db.createObjectStore("images",{keyPath:"id",autoIncrement:true});};
      request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);
    });
    const saveHistory=async(item)=>{
      const db=await openHistoryDB();
      await new Promise((resolve,reject)=>{
        const tx=db.transaction("images","readwrite"),store=tx.objectStore("images");
        store.add(item);
        tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);
      });
      const all=await readHistory();
      if(all.length>6)await new Promise((resolve,reject)=>{
        const tx=db.transaction("images","readwrite"),store=tx.objectStore("images");
        all.slice(0,all.length-6).forEach(x=>store.delete(x.id));
        tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);
      });
      db.close();
    };
    const readHistory=async()=>{
      const db=await openHistoryDB();
      const items=await new Promise((resolve,reject)=>{
        const tx=db.transaction("images","readonly"),request=tx.objectStore("images").getAll();
        request.onsuccess=()=>resolve(request.result||[]);request.onerror=()=>reject(request.error);
      });
      db.close();return items.sort((a,b)=>b.createdAt-a.createdAt);
    };
    const showImage=(item)=>{
      activeImageUrl="data:"+(item.contentType||"image/jpeg")+";base64,"+item.image;
      preview.src=activeImageUrl;preview.hidden=false;preview.style.display="block";
      download.href=activeImageUrl;download.hidden=false;
      status.textContent="Image ready! You can download it.";
    };
    const renderHistory=async()=>{
      if(!history)return;
      try{
        const items=await readHistory();
        if(!items.length){history.textContent="No generated images saved yet.";return;}
        history.innerHTML="";
        items.forEach(item=>{
          const wrap=document.createElement("div");wrap.className="ck-util-history-item";
          const img=document.createElement("img");img.src="data:"+(item.contentType||"image/jpeg")+";base64,"+item.image;img.alt=item.prompt||"Generated image";
          const title=document.createElement("span");title.textContent=(item.prompt||"Generated image").slice(0,70);
          const open=document.createElement("button");open.type="button";open.className="btn btn-secondary";open.textContent="View";open.addEventListener("click",()=>showImage(item));
          wrap.append(img,title,open);history.append(wrap);
        });
      }catch(_){history.textContent="Image history is unavailable in this browser.";}
    };
    quality?.addEventListener("change",()=>{button.textContent="Generate image · "+quality.value+" credits";});
    button.addEventListener("click",async()=>{
      const prompt=promptInput.value.trim(),steps=Number(quality?.value||4),cost=steps;
      if(prompt.length<3){status.textContent="Pehle image ka description likho.";return;}
      if(!window.supabase){status.textContent="Connection library load nahi hui. Page refresh karo.";return;}
      button.disabled=true;button.textContent="Generating image…";status.textContent="Creating your image with Cloudflare Workers AI…";
      preview.hidden=true;preview.style.display="none";download.hidden=true;
      try{
        const client=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
        const {data:sessionData,error:sessionError}=await client.auth.getSession();
        const session=sessionData?.session;
        if(sessionError||!session?.access_token)throw new Error("Please log in to CreatorKit first.");
        const {data,error}=await client.functions.invoke("creator-ai",{
          body:{action:"image",prompt,steps},
          headers:{Authorization:"Bearer "+session.access_token}
        });
        if(error){
          let detail=error.message||"Image generation failed.";
          try{const body=await error.context?.json();if(body?.error)detail=body.error;}catch(_){}
          throw new Error(detail);
        }
        if(!data?.image)throw new Error(data?.error||"No image returned. Please try again.");
        if(window.CKCredits&&!window.CKCredits.consume(cost))throw new Error("Image generated, but you don't have enough credits for this quality setting.");
        const item={image:data.image,contentType:data.content_type||"image/jpeg",prompt,steps,createdAt:Date.now()};
        showImage(item);
        try{await saveHistory(item);await renderHistory();status.textContent="Image ready! Saved to your image history.";}
        catch(_){status.textContent="Image ready! History could not be saved in this browser.";}
      }catch(error){status.textContent=error.message||"Something went wrong. Please try again.";}
      finally{button.disabled=false;button.textContent="Generate image · "+cost+" credits";}
    });
    renderHistory();
  }

  function wireVoice() {
    const text=$("#ckUtilVoiceText"), select=$("#ckUtilVoiceSelect"), status=$("#ckUtilVoiceStatus");
    if(!text||!select)return;
    const SUPABASE_URL="https://bjnpqatguryhgpeizmsr.supabase.co";
    const SUPABASE_KEY="sb_publishable_4_OinnziMLA4Orl3_cn9rQ_9HhMyLvP";
    const audio=$("#ckUtilAudio"), download=$("#ckUtilDownload");
    let voices=[], audioUrl="";
    async function request(payload){
      const client=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
      const {data,error}=await client.auth.getSession();
      const token=data?.session?.access_token;
      if(error||!token)throw new Error("Please log in to CreatorKit first.");
      const response=await fetch(SUPABASE_URL+"/functions/v1/creator-ai",{method:"POST",headers:{Authorization:"Bearer "+token,apikey:SUPABASE_KEY,"Content-Type":"application/json"},body:JSON.stringify(payload)});
      const result=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(result.error||"ElevenLabs request failed.");
      return result;
    }
    $("#ckUtilLoadVoices").addEventListener("click",async()=>{
      const b=$("#ckUtilLoadVoices");b.disabled=true;status.textContent="Loading ElevenLabs voices…";
      try{
        const result=await request({action:"voices"});voices=result.voices||[];
        if(!voices.length)throw new Error("No voices returned. Check your ElevenLabs API key permissions.");
        select.innerHTML="";
        voices.forEach(v=>{const o=document.createElement("option");o.value=v.voice_id;o.textContent=v.name+(v.category?" · "+v.category:"");select.append(o);});
        status.textContent=voices.length+" ElevenLabs voices loaded.";
      }catch(e){status.textContent=e.message;}
      finally{b.disabled=false;}
    });
    $("#ckUtilGenerate").addEventListener("click",async()=>{
      const value=text.value.trim();
      if(!value){status.textContent="Pehle apna text paste karo.";return;}
      if(!select.value){status.textContent="Pehle Load voices dabao aur voice select karo.";return;}
      const b=$("#ckUtilGenerate");b.disabled=true;b.textContent="Generating…";status.textContent="ElevenLabs is creating your voiceover…";
      if(window.CKCredits && !window.CKCredits.consume(2))return;
      try{
        const result=await request({action:"tts",voice_id:select.value,text:value});
        const blob=new Blob([Uint8Array.from(atob(result.audio),(c)=>c.charCodeAt(0))],{type:"audio/mpeg"});
        if(audioUrl)URL.revokeObjectURL(audioUrl);
        audioUrl=URL.createObjectURL(blob);audio.src=audioUrl;audio.hidden=false;download.href=audioUrl;download.hidden=false;
        audio.play().catch(()=>{});status.textContent="Voiceover ready. Listen or download your MP3.";
      }catch(e){status.textContent=e.message;}
      finally{b.disabled=false;b.textContent="Generate voiceover";}
    });
  }
  function wireChapters(){
    $("#ckMakeChapters")?.addEventListener("click",()=>{if(window.CKCredits&&!window.CKCredits.consume(2))return;const lines=$("#ckChapterInput").value.split(/\n/).map(x=>x.trim()).filter(Boolean);const valid=lines.filter(x=>/^\d{1,2}:\d{2}(:\d{2})?\s+[-–—:]\s*.+/.test(x));const out=$("#ckChapterOutput");if(!valid.length){out.textContent="Add chapters like 00:00 - Intro. First chapter should start at 00:00.";return;}if(!/^0:00(:00)?\s+[-–—:]/.test(valid[0])){out.textContent="YouTube chapters should start at 00:00. Add an opening chapter first.";return;}out.textContent=valid.join("\n");});
  }
  function wireThumbnail(){
    $("#ckThumbFile")?.addEventListener("change",e=>{const f=e.target.files?.[0];if(!f)return;if(window.CKCredits&&!window.CKCredits.consume(2)){e.target.value="";return;}const url=URL.createObjectURL(f),img=new Image();img.onload=()=>{$("#ckThumbStage").innerHTML='<div class="ck-thumb-preview-wrap"><img src="'+url+'" alt="Thumbnail preview"></div><div class="ck-thumb-phone"><img src="'+url+'" alt="Thumbnail phone preview"></div>';$("#ckThumbInfo").textContent=f.name+" · "+img.naturalWidth+" × "+img.naturalHeight+" px · "+(Math.abs(img.naturalWidth/img.naturalHeight-16/9)<.02?"16:9 ratio":"Check the 16:9 ratio");};img.src=url;});
  }
  function wireChecklist(){
    const boxes=[...document.querySelectorAll("#ckUploadChecks input")], count=$("#ckCheckCount");let charged=false;
    const update=()=>{const n=boxes.filter(x=>x.checked).length;count.textContent=n+" of "+boxes.length+" completed";};
    boxes.forEach(x=>x.addEventListener("change",()=>{if(x.checked&&!charged&&window.CKCredits&&!window.CKCredits.consume(2)){x.checked=false;return;}if(x.checked)charged=true;update();}));
    $("#ckResetChecks")?.addEventListener("click",()=>{boxes.forEach(x=>x.checked=false);update();});
  }
  function wireComments(){
    $("#ckDraftReply")?.addEventListener("click",()=>{if(window.CKCredits&&!window.CKCredits.consume(2))return;const comment=$("#ckCommentText").value.trim(),style=$("#ckCommentStyle").value,out=$("#ckReplyOutput");if(!comment){out.textContent="Pehle viewer ka comment paste karo.";return;}const lead={Friendly:"Thanks for watching! 😊",Thankful:"Thank you so much for your support!",Professional:"Thank you for taking the time to share your feedback.",Funny:"Haha, appreciate you being here! 😄"}[style];out.textContent=lead+" "+(comment.includes("?")?"I'll try to cover this in an upcoming video.":"Really glad you joined the conversation. What would you like to see next?");});
  }
  function wireFileChecker(){
    $("#ckVideoFile")?.addEventListener("change",e=>{const f=e.target.files?.[0];if(!f)return;if(window.CKCredits&&!window.CKCredits.consume(2)){e.target.value="";return;}const size=f.size<1024**3?(f.size/1024**2).toFixed(1)+" MB":(f.size/1024**3).toFixed(2)+" GB";$("#ckVideoInfo").innerHTML="<b>"+esc(f.name)+"</b><p>Size: "+size+"</p><p>Type: "+esc(f.type||"Not reported")+"</p><p>Last modified: "+new Date(f.lastModified).toLocaleString()+"</p>";});
  }
  function wirePlanner(){
    const key="ck.creator.upload-plans.v1", form=$("#ckPlanForm"), out=$("#ckPlanList");
    const read=()=>{try{return JSON.parse(localStorage.getItem(key)||"[]");}catch(_){return[];}};
    const render=()=>{const plans=read().sort((a,b)=>a.date.localeCompare(b.date));out.innerHTML=plans.length?plans.map(p=>'<div class="ck-plan-row"><div><b>'+esc(p.title)+'</b><small>'+esc(p.date)+' · '+esc(p.format)+'</small><p>'+esc(p.notes)+'</p></div><button type="button" data-remove-plan="'+esc(p.id)+'" aria-label="Remove plan">×</button></div>').join(""):"No uploads planned yet.";};
    form?.addEventListener("submit",e=>{e.preventDefault();if(window.CKCredits&&!window.CKCredits.consume(2))return;const plans=read();plans.push({id:String(Date.now()),title:$("#ckPlanTitle").value.trim(),date:$("#ckPlanDate").value,format:$("#ckPlanFormat").value,notes:$("#ckPlanNotes").value.trim()});localStorage.setItem(key,JSON.stringify(plans));form.reset();render();});
    out?.addEventListener("click",e=>{const b=e.target.closest("[data-remove-plan]");if(!b)return;localStorage.setItem(key,JSON.stringify(read().filter(p=>p.id!==b.dataset.removePlan)));render();});
    render();
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();