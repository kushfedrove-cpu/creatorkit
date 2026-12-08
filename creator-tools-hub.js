(() => {
  "use strict";
  const SUPABASE_URL = "https://bjnpqatguryhgpeizmsr.supabase.co";
  const SUPABASE_KEY = "sb_publishable_4_OinnziMLA4Orl3_cn9rQ_9HhMyLvP";
  const tools = [
    {id:"voice-studio",name:"AI Voice Studio",sub:"Text to speech · Speech to text",icon:"🎙",desc:"Create natural voiceovers or turn audio into editable transcripts.",state:"Connected to your existing ElevenLabs voice tools",kind:"voice"},
    {id:"thumbnail-creator",name:"Thumbnail Creator",sub:"AI thumbnail concepts",icon:"🖼",desc:"Generate attention-grabbing YouTube thumbnail artwork from a prompt.",state:"Connected to CreatorKit image generation · 4 credits per image",kind:"prompt"},
    {id:"auto-subtitles",name:"Auto Subtitle Generator",sub:"Audio to transcript",icon:"💬",desc:"Upload an audio recording and convert speech into editable text.",state:"Connected to ElevenLabs speech recognition · 2 credits per transcript",kind:"upload"},
    {id:"channel-growth",name:"Channel Growth Assistant",sub:"Ideas · SEO · Strategy",icon:"📈",desc:"Generate channel strategy, content opportunities and growth plans.",state:"Connected to OpenAI · 2 credits per result",kind:"growth"},
    {id:"script-video",name:"Script to Video Planner",sub:"Script · Scenes · Storyboard",icon:"🎬",desc:"Turn a script into a scene-by-scene production plan with visual and voiceover notes.",state:"Connected to OpenAI · 2 credits per plan",kind:"script"},
    {id:"image-editor",name:"AI Image Editor",sub:"Edit · Enhance · Remove background",icon:"✨",desc:"Upload a photo and edit, enhance, change its background or remove an object.",state:"4 credits per successful edit · image upload supported",kind:"image"},
    {id:"ai-design-studio",name:"AI Design Studio",sub:"AI design · Text · Layers · Effects",icon:"🎨",desc:"Generate a design with AI, then edit text, images, shapes, layers and effects on a visual canvas.",state:"AI background generation · editable design canvas · PNG export",kind:"design"}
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
    document.addEventListener("click",handleAction);
    document.addEventListener("click",e=>{if(!e.target.closest("[data-ck-open-voice]"))return;activate("ai-studio");document.querySelector("#panel-ai-studio .ck-voice-studio")?.scrollIntoView({behavior:"smooth",block:"start"});});
  }
  function panelMarkup(t){
    let form="";
    if(t.kind==="prompt")form='<label>What should the thumbnail show?<textarea data-ck-prompt rows="4" maxlength="1800" placeholder="Example: A shocked Minecraft creator, giant 100 DAYS text, dramatic lighting..."></textarea></label><label>Style<select data-ck-style><option>High-impact YouTube thumbnail, bold composition, clear focal point</option><option>Clean and minimal</option><option>3D cinematic</option></select></label><button class="btn btn-primary" type="button" data-ck-preview-action>Generate thumbnail · 4 credits</button><div class="ck-feature-result" data-ck-result></div>';
    if(t.kind==="upload")form='<label>Choose audio file<input data-ck-audio type="file" accept="audio/*"></label><label>Transcript language<select data-ck-language><option value="">Auto detect</option><option value="hi">Hindi</option><option value="en">English</option></select></label><button class="btn btn-primary" type="button" data-ck-preview-action>Transcribe audio · 2 credits</button><div class="ck-feature-result" data-ck-result></div>';
    if(t.kind==="growth")form='<label>Channel or niche<input data-ck-niche maxlength="300" placeholder="Example: Minecraft gaming in Hinglish"></label><label>Main goal<select data-ck-goal><option>Grow views and reach</option><option>Improve click-through rate</option><option>Build a consistent upload plan</option></select></label><label>What do you need?<select data-ck-request><option>7-day channel growth plan</option><option>Video ideas and SEO</option><option>Content strategy</option></select></label><label>Target audience (optional)<input data-ck-audience maxlength="300" placeholder="Example: Hindi-speaking Minecraft fans"></label><button class="btn btn-primary" type="button" data-ck-preview-action>Generate growth plan · 2 credits</button><div class="ck-feature-result" data-ck-result></div>';
    if(t.kind==="script")form='<label>Paste your video script or idea<textarea data-ck-script rows="7" maxlength="5000" placeholder="Paste your script here..."></textarea></label><label>Video format<select data-ck-format><option>YouTube long video</option><option>YouTube Shorts</option><option>Instagram Reel</option></select></label><label>Output language<select data-ck-language><option>Hinglish</option><option>Hindi</option><option>English</option></select></label><button class="btn btn-primary" type="button" data-ck-preview-action>Create scene plan · 2 credits</button><div class="ck-feature-result" data-ck-result></div>';
    if(t.kind==="image")form='<label>Upload image<input data-ck-edit-file type="file" accept="image/png,image/jpeg,image/webp"></label><label>What do you want to do?<select data-ck-edit-mode><option value="edit">AI Edit with prompt</option><option value="background">Change background</option><option value="enhance">Enhance image</option><option value="remove-object">Remove an object</option></select></label><label>Describe the change<textarea data-ck-edit-prompt rows="4" maxlength="1200" placeholder="Example: Replace the background with a cinematic sunset, keep the person unchanged..."></textarea></label><button class="btn btn-primary" type="button" data-ck-preview-action>Edit image · 4 credits</button><div class="ck-feature-result" data-ck-result></div>';
    if(t.kind==="design")form='<div class="ckds-layout"><aside class="ckds-controls"><label>Describe your design<textarea data-ckds-prompt rows="4" maxlength="1800" placeholder="Example: A dramatic gaming thumbnail with a red sports bike, fire and cinematic lighting..."></textarea></label><button class="btn btn-primary" type="button" data-ckds-generate>✨ Generate AI background · 4 credits</button><div class="ckds-divider"></div><strong class="ckds-label">Add elements</strong><div class="ckds-button-row"><button class="btn btn-secondary" type="button" data-ckds-add-text>＋ Text</button><button class="btn btn-secondary" type="button" data-ckds-add-shape>＋ Shape</button></div><label class="ckds-upload">＋ Add image<input type="file" accept="image/*" data-ckds-upload hidden></label><div class="ckds-divider"></div><strong class="ckds-label">Selected layer</strong><label>Text<input type="text" data-ckds-text maxlength="120" placeholder="Select a text layer"></label><div class="ckds-property-grid"><label>Text size<div class="ckds-button-row"><button class="btn btn-secondary" type="button" data-ckds-size-down aria-label="Decrease text size">−</button><input type="number" min="8" max="180" step="2" value="64" data-ckds-size><button class="btn btn-secondary" type="button" data-ckds-size-up aria-label="Increase text size">＋</button></div></label><label>Color<input type="color" value="#ffffff" data-ckds-color></label></div><label>Font<select data-ckds-font><option value="Impact">Impact</option><option value="Anton">Anton</option><option value="Bebas Neue">Bebas Neue</option><option value="Oswald">Oswald</option><option value="Montserrat">Montserrat</option><option value="Poppins">Poppins</option><option value="Orbitron">Orbitron</option><option value="Russo One">Russo One</option><option value="Bangers">Bangers</option><option value="Arial Black">Arial Black</option><option value="Arial">Arial</option><option value="Georgia">Georgia</option><option value="Playfair Display">Playfair Display</option><option value="Trebuchet MS">Trebuchet MS</option></select></label><label>Effect<select data-ckds-effect><option value="none">None</option><option value="shadow">Drop shadow</option><option value="glow">Glow</option><option value="outline">Bold outline</option><option value="neon">Neon glow</option><option value="gradient">Color gradient</option><option value="3d">3D depth</option><option value="stroke">Thick stroke</option><option value="long-shadow">Long shadow</option><option value="fire">Fire</option><option value="chrome">Chrome metal</option><option value="glitch">RGB glitch</option><option value="emboss">Emboss</option><option value="retro">Retro pop</option></select></label><label>Animation preview<select data-ckds-animation><option value="none">None</option><option value="fade">Fade in</option><option value="zoom">Zoom in</option><option value="float">Float</option></select></label><div class="ckds-button-row"><button class="btn btn-secondary" type="button" data-ckds-up>↑ Layer</button><button class="btn btn-secondary" type="button" data-ckds-down>↓ Layer</button><button class="btn btn-secondary" type="button" data-ckds-delete>Delete</button></div><div class="ckds-divider"></div><strong class="ckds-label">Layers</strong><div class="ckds-layers" data-ckds-layers><p class="ckds-muted">Your layers will appear here.</p></div></aside><div class="ckds-workspace"><div class="ckds-toolbar"><span>Canvas · 16:9</span><span>Drag elements to position them</span></div><div class="ckds-stage-wrap"><div class="ckds-stage" data-ckds-stage aria-label="Design canvas"><div class="ckds-empty">Your design appears here<br><small>Generate an AI background or add text</small></div></div></div><div class="ckds-export-row"><button class="btn btn-primary" type="button" data-ckds-export>Download PNG · 1024 × 576</button><span data-ckds-status>Ready to create</span></div><p class="ckds-note">Text, shapes and uploaded images are editable layers. AI background is a single image layer. Video export and advanced keyframe animation are planned for a later update.</p></div></div>';
    if(t.kind==="voice")form='<div class="ck-feature-existing-note"><strong>Your voice tools are already available in AI Studio.</strong><p>Open the existing voice workspace for text-to-speech and speech-to-text.</p><button class="btn btn-primary" type="button" data-ck-open-voice>Open Voice Studio</button></div>';
    return '<div class="ck-feature-intro"><span class="ck-home-kicker">CREATORKIT CREATOR TOOLS</span><h2>'+t.name+'</h2><p>'+t.desc+'</p></div><div class="ck-feature-card"><div class="ck-feature-card-head"><span class="ck-feature-icon">'+t.icon+'</span><div><strong>'+t.name+'</strong><small>'+t.sub+'</small></div></div><div class="ck-feature-pane-body">'+form+'</div><p class="ck-feature-status">'+t.state+'</p><p class="ck-feature-feedback" role="status" aria-live="polite"></p></div>';
  }
  async function getSession(){
    if(!window.supabase)throw new Error("Connection library load nahi hui. Page refresh karo.");
    const client=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
    const {data,error}=await client.auth.getSession();
    const token=data?.session?.access_token;
    if(error||!token)throw new Error("Please log in to CreatorKit first.");
    return {client,token};
  }
  async function callText(task,topic,audience,language,tone){
    const {client,token}=await getSession();
    const {data,error}=await client.functions.invoke("creator-ai",{body:{task,topic,audience:audience||"",language:language||"Hinglish",tone:tone||"Engaging"},headers:{Authorization:"Bearer "+token}});
    if(error){let detail=error.message||"AI request failed.";try{const body=await error.context?.json();if(body?.error)detail=body.error;}catch(_){}throw new Error(detail);}
    if(!data?.text)throw new Error(data?.error||"No result returned. Please try again.");
    return data.text;
  }
  async function callTranscribe(file,language){
    const {token}=await getSession();
    const headers={Authorization:"Bearer "+token,apikey:SUPABASE_KEY};
    const form=new FormData();form.append("action","transcribe");form.append("file",file);
    if(language)form.append("language_code",language);
    const response=await fetch(SUPABASE_URL+"/functions/v1/creator-ai",{method:"POST",headers,body:form});
    const data=await response.json().catch(()=>({}));
    if(!response.ok)throw new Error(data.error||"Transcription failed.");
    if(!data.text)throw new Error("No speech detected in this audio.");
    return data.text;
  }
  function charge(cost){if(window.CKCredits&&!window.CKCredits.consume(cost))throw new Error("Not enough credits. Please check your balance.");}
  function showText(result,text){
    result.textContent=text;
    const copy=document.createElement("button");copy.type="button";copy.className="btn btn-secondary";copy.textContent="Copy result";
    copy.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(text);copy.textContent="Copied!";}catch(_){copy.textContent="Select and copy the text above."; }});
    const download=document.createElement("button");download.type="button";download.className="btn btn-secondary";download.textContent="Download .txt";
    download.addEventListener("click",()=>{const url=URL.createObjectURL(new Blob([text],{type:"text/plain;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="creatorkit-result.txt";a.click();URL.revokeObjectURL(url);});
    result.append(document.createElement("br"),copy,download);
  }
  async function handleAction(e){
    const b=e.target.closest("[data-ck-preview-action]");if(!b)return;
    const panel=b.closest(".ck-feature-pane"),id=panel?.id.replace("panel-",""),feedback=panel?.querySelector(".ck-feature-feedback"),result=panel?.querySelector("[data-ck-result]");
    if(!panel||!feedback)return;
    const original=b.textContent;b.disabled=true;feedback.textContent="Connecting to CreatorKit AI…";if(result)result.textContent="";
    try{
      if(id==="channel-growth"){
        const niche=panel.querySelector("[data-ck-niche]").value.trim();if(niche.length<3)throw new Error("Pehle apna channel ya niche likho.");
        const goal=panel.querySelector("[data-ck-goal]").value,request=panel.querySelector("[data-ck-request]").value,audience=panel.querySelector("[data-ck-audience]").value.trim();
        const text=await callText("growth","Channel niche: "+niche+". Main goal: "+goal+". Requested output: "+request+". Give practical, specific steps, content ideas and measurable actions.",audience,"Hinglish","Actionable and engaging");
        charge(2);showText(result,text);feedback.textContent="Growth plan ready. Review and edit it before using.";
      }else if(id==="script-video"){
        const script=panel.querySelector("[data-ck-script]").value.trim();if(script.length<10)throw new Error("Pehle apna script ya video idea paste karo.");
        const format=panel.querySelector("[data-ck-format]").value,language=panel.querySelector("[data-ck-language]").value;
        const text=await callText("script","Turn this into a production-ready scene-by-scene video plan for "+format+". Include scene number, visuals, on-screen text, voiceover, and suggested transitions. Script/idea:\n"+script,"YouTube viewers",language,"Visual and detailed");
        charge(2);showText(result,text);feedback.textContent="Scene plan ready. Copy or download it.";
      }else if(id==="thumbnail-creator"){
        const prompt=panel.querySelector("[data-ck-prompt]").value.trim();if(prompt.length<3)throw new Error("Pehle thumbnail ka idea likho.");
        const style=panel.querySelector("[data-ck-style]").value;
        const {client,token}=await getSession();
        const {data,error}=await client.functions.invoke("creator-ai",{body:{action:"image",prompt:prompt+". Style: "+style,steps:4},headers:{Authorization:"Bearer "+token}});
        if(error){let detail=error.message||"Image generation failed.";try{const body=await error.context?.json();if(body?.error)detail=body.error;}catch(_){}throw new Error(detail);}
        if(!data?.image)throw new Error(data?.error||"No image returned.");
        const source=new Image();
        source.src="data:"+(data.content_type||"image/jpeg")+";base64,"+data.image;
        await source.decode();
        const sourceRatio=source.naturalWidth/source.naturalHeight,targetRatio=16/9;
        let sx=0,sy=0,sw=source.naturalWidth,sh=source.naturalHeight;
        if(sourceRatio>targetRatio){sw=Math.round(source.naturalHeight*targetRatio);sx=Math.round((source.naturalWidth-sw)/2);}
        else if(sourceRatio<targetRatio){sh=Math.round(source.naturalWidth/targetRatio);sy=Math.round((source.naturalHeight-sh)/2);}
        const canvas=document.createElement("canvas");canvas.width=1024;canvas.height=576;
        const ctx=canvas.getContext("2d");if(!ctx)throw new Error("Could not prepare the 16:9 thumbnail.");
        ctx.drawImage(source,sx,sy,sw,sh,0,0,1024,576);
        const finalImage=canvas.toDataURL("image/jpeg",0.92);
        charge(4);
        const img=document.createElement("img");img.alt="Generated YouTube thumbnail";img.src=finalImage;img.style.cssText="display:block;width:100%;max-width:640px;aspect-ratio:16/9;height:auto;object-fit:cover;border-radius:12px;margin:12px auto";
        const a=document.createElement("a");a.href=finalImage;a.download="creatorkit-thumbnail-16x9.jpg";a.textContent="Download 16:9 thumbnail";a.className="btn btn-secondary";
        result.append(img,a);feedback.textContent="Exact 16:9 thumbnail ready (1024 × 576). You can download it.";
      }else if(id==="image-editor"){
        const file=panel.querySelector("[data-ck-edit-file]").files[0];
        if(!file)throw new Error("Pehle image upload karo.");
        if(!["image/png","image/jpeg","image/webp"].includes(file.type))throw new Error("PNG, JPG ya WebP image upload karo.");
        if(file.size>10*1024*1024)throw new Error("Image 10 MB se chhoti honi chahiye.");
        const mode=panel.querySelector("[data-ck-edit-mode]").value;
        const instruction=panel.querySelector("[data-ck-edit-prompt]").value.trim();
        if(mode!=="enhance"&&instruction.length<3)throw new Error("Image mein kya change karna hai, woh likho.");
        const prepared=await (async()=>{
          let source=null,isBitmap=false;
          if(typeof createImageBitmap==="function"){
            try{source=await createImageBitmap(file);isBitmap=true;}catch(_){}
          }
          if(!source){
            const dataUrl=await new Promise((resolve,reject)=>{
              const reader=new FileReader();
              reader.onload=()=>resolve(reader.result);
              reader.onerror=()=>reject(new Error("Image file read nahi ho paayi."));
              reader.readAsDataURL(file);
            });
            source=await new Promise((resolve,reject)=>{
              const img=new Image();
              img.onload=()=>resolve(img);
              img.onerror=()=>reject(new Error("Browser PNG image decode nahi kar paaya. Dusri JPG/PNG photo try karo."));
              img.src=dataUrl;
            });
          }
          const width=source.width||source.naturalWidth;
          const height=source.height||source.naturalHeight;
          if(!width||!height){if(isBitmap)source.close();throw new Error("Image dimensions read nahi ho paaye.");}
          const scale=Math.min(1,512/Math.max(width,height));
          const canvas=document.createElement("canvas");
          canvas.width=Math.max(1,Math.round(width*scale));
          canvas.height=Math.max(1,Math.round(height*scale));
          const ctx=canvas.getContext("2d");
          if(!ctx){if(isBitmap)source.close();throw new Error("Image prepare nahi ho paayi.");}
          ctx.drawImage(source,0,0,canvas.width,canvas.height);
          if(isBitmap)source.close();
          const blob=await new Promise((resolve,reject)=>{
            canvas.toBlob(blob=>blob?resolve(blob):reject(new Error("Image convert nahi ho paayi.")),"image/jpeg",0.88);
          });
          return {blob,width:canvas.width,height:canvas.height};
        })();
        const prompts={
          edit:"Edit the supplied image according to this instruction: "+instruction+". Preserve the main subject and composition unless asked otherwise.",
          background:"Keep the main subject recognizable and replace only the background. Requested background: "+instruction,
          enhance:"Enhance this image: improve clarity, lighting, detail and color balance. Preserve the original subject, identity, objects and composition. Do not add text or new objects.",
          "remove-object":"Remove the unwanted object described here and naturally reconstruct the area behind it: "+instruction+". Preserve the rest of the image."
        };
        const {client,token}=await getSession();
        const ratio=prepared.width/prepared.height;
        let outputWidth=1024,outputHeight=Math.round(outputWidth/ratio);
        if(outputHeight<256){outputHeight=256;outputWidth=Math.max(256,Math.round(outputHeight*ratio));}
        if(outputHeight>1920){outputHeight=1920;outputWidth=Math.max(256,Math.round(outputHeight*ratio));}
        const form=new FormData();form.append("action","edit_image");form.append("file",prepared.blob,"source.jpg");form.append("prompt",prompts[mode]);form.append("width",String(outputWidth));form.append("height",String(outputHeight));
        const {data,error}=await client.functions.invoke("creator-ai",{body:form,headers:{Authorization:"Bearer "+token}});
        if(error){let detail=error.message||"Image editing failed.";try{const body=await error.context?.json();if(body?.error)detail=body.error;}catch(_){}throw new Error(detail);}
        if(!data?.image)throw new Error(data?.error||"Edited image nahi mili.");
        let base64=String(data.image).trim();
        if(base64.startsWith("data:"))base64=base64.split(",").pop();
        let binary;
        try{binary=atob(base64);}catch(_){throw new Error("AI ne invalid image data return ki. Please retry.");}
        const bytes=new Uint8Array(binary.length);
        for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
        const mime=bytes[0]===0xFF&&bytes[1]===0xD8?"image/jpeg":bytes[0]===0x89&&bytes[1]===0x50&&bytes[2]===0x4E&&bytes[3]===0x47?"image/png":bytes[0]===0x52&&bytes[1]===0x49&&bytes[2]===0x46&&bytes[3]===0x46?"image/webp":(data.content_type||"image/png");
        const imageBlob=new Blob([bytes],{type:mime});
        const imageUrl=URL.createObjectURL(imageBlob);
        const img=document.createElement("img");img.alt="Edited image";img.src=imageUrl;img.style.cssText="display:block;width:100%;max-width:640px;height:auto;border-radius:12px;margin:12px auto";
        img.onerror=()=>{feedback.textContent="Image data mili, lekin browser ise display nahi kar paaya. Please retry.";};
        const a=document.createElement("a");a.href=imageUrl;a.download="creatorkit-edited-image"+(mime==="image/jpeg"?".jpg":mime==="image/webp"?".webp":".png");a.textContent="Download edited image";a.className="btn btn-secondary";
        result.append(img,a);charge(4);feedback.textContent="Edited image ready! Preview dekho aur download kar lo.";
      }else if(id==="auto-subtitles"){
        const file=panel.querySelector("[data-ck-audio]").files[0];if(!file)throw new Error("Pehle audio file choose karo.");
        if(file.size>20*1024*1024)throw new Error("Audio file 20 MB se chhoti honi chahiye.");
        const language=panel.querySelector("[data-ck-language]").value;
        const text=await callTranscribe(file,language);charge(2);showText(result,text);
        feedback.textContent="Transcript ready. Download as text; timestamped SRT export is not available from the current transcription response.";
      }else{return;}
    }catch(error){feedback.textContent=error.message||"Something went wrong. Please try again.";}
    finally{b.disabled=false;b.textContent=original;}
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
