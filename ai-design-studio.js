(() => {
"use strict";
const URL_BASE="https://bjnpqatguryhgpeizmsr.supabase.co";
const PUBLIC_KEY="sb_publishable_4_OinnziMLA4Orl3_cn9rQ_9HhMyLvP";
const css=String.raw`
#panel-ai-design-studio .ckds-layout{display:grid;grid-template-columns:minmax(220px,270px) minmax(0,1fr);gap:18px;align-items:start}
#panel-ai-design-studio .ckds-controls{display:flex;flex-direction:column;gap:12px;min-width:0}
#panel-ai-design-studio .ckds-controls label{display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600}
#panel-ai-design-studio .ckds-controls input:not([type=file]),#panel-ai-design-studio .ckds-controls textarea,#panel-ai-design-studio .ckds-controls select{width:100%;min-width:0;padding:10px;border:1px solid var(--border);border-radius:9px;background:var(--surface);color:var(--text);font:inherit}
#panel-ai-design-studio .ckds-controls input[type=color]{height:42px;padding:4px}
#panel-ai-design-studio .ckds-button-row{display:flex;gap:7px;flex-wrap:wrap}
#panel-ai-design-studio .ckds-button-row .btn{flex:1;min-width:0;padding:9px 10px}
#panel-ai-design-studio .ckds-label{font-size:13px}
#panel-ai-design-studio .ckds-divider{height:1px;background:var(--border);margin:2px 0}
#panel-ai-design-studio .ckds-property-grid{display:grid;grid-template-columns:1fr 1fr;gap:9px}
#panel-ai-design-studio .ckds-upload{display:block!important;text-align:center;padding:11px;border:1px dashed var(--border);border-radius:9px;cursor:pointer}
#panel-ai-design-studio .ckds-layers{display:flex;flex-direction:column;gap:5px;max-height:220px;overflow:auto}
#panel-ai-design-studio .ckds-layer{width:100%;text-align:left;border:1px solid var(--border);border-radius:8px;padding:9px;background:var(--surface);color:var(--text);cursor:pointer;font-size:12px}
#panel-ai-design-studio .ckds-layer.is-selected{border-color:var(--accent,#777);background:var(--surface-elevated,var(--surface))}
#panel-ai-design-studio .ckds-muted{font-size:12px;color:var(--text-muted)}
#panel-ai-design-studio .ckds-toolbar,#panel-ai-design-studio .ckds-export-row{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;font-size:12px;color:var(--text-muted);margin-bottom:10px}
#panel-ai-design-studio .ckds-stage-wrap{padding:12px;background:var(--surface);border:1px solid var(--border);border-radius:13px;overflow:hidden}
#panel-ai-design-studio .ckds-stage{position:relative;width:100%;aspect-ratio:16/9;overflow:hidden;border-radius:7px;background:linear-gradient(135deg,#243b55,#141e30);background-size:cover;background-position:center;touch-action:none}
#panel-ai-design-studio .ckds-empty{position:absolute;inset:0;display:grid;place-content:center;text-align:center;color:#fff;font-weight:700;text-shadow:0 2px 8px #000}
#panel-ai-design-studio .ckds-empty small{font-weight:400;margin-top:7px}
#panel-ai-design-studio .ckds-object{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);cursor:move;user-select:none;touch-action:none;max-width:90%;white-space:pre-wrap;overflow-wrap:anywhere}
#panel-ai-design-studio .ckds-object.is-selected{outline:2px dashed #38a6ff;outline-offset:5px}
#panel-ai-design-studio .ckds-object.ckds-text{font-weight:900;line-height:1.05;text-align:center;min-width:30px}
#panel-ai-design-studio .ckds-object.ckds-shape{width:150px;height:90px;background:#ff385c;border:2px solid rgba(255,255,255,.85);border-radius:8px}
#panel-ai-design-studio .ckds-object.ckds-image{width:28%;height:auto;max-height:75%;object-fit:contain}
#panel-ai-design-studio .ckds-object.effect-shadow{text-shadow:3px 4px 5px rgba(0,0,0,.9)}
#panel-ai-design-studio .ckds-object.effect-glow{text-shadow:0 0 7px currentColor,0 0 18px currentColor}
#panel-ai-design-studio .ckds-object.effect-outline{-webkit-text-stroke:2px #111;text-shadow:2px 2px 0 #111}
#panel-ai-design-studio .ckds-object.effect-neon{text-shadow:0 0 3px #fff,0 0 8px currentColor,0 0 18px currentColor,0 0 32px currentColor}
#panel-ai-design-studio .ckds-object.effect-gradient{background:linear-gradient(90deg,#ffdf5d,#ff6b6b,#b56bff);-webkit-background-clip:text;background-clip:text;color:transparent!important;-webkit-text-fill-color:transparent}
#panel-ai-design-studio .ckds-object.effect-3d{text-shadow:1px 1px 0 #333,2px 2px 0 #333,3px 3px 0 #333,4px 4px 0 #111,6px 7px 8px rgba(0,0,0,.65)}
#panel-ai-design-studio .ckds-object.effect-stroke{-webkit-text-stroke:3px #111;text-shadow:0 2px 0 #111}
#panel-ai-design-studio .ckds-object.effect-long-shadow{text-shadow:2px 2px 0 #222,4px 4px 0 #222,6px 6px 0 #222,8px 8px 0 #111,10px 10px 14px rgba(0,0,0,.6)}
#panel-ai-design-studio .ckds-object.effect-fire{text-shadow:0 -2px 4px #fff,0 -6px 10px #ff0,0 -12px 18px #ff8c00,0 -20px 28px #f00}
#panel-ai-design-studio .ckds-object.effect-chrome{background:linear-gradient(180deg,#fff 0%,#8b9baa 25%,#fff 45%,#526273 60%,#eef5ff 78%,#667788 100%);-webkit-background-clip:text;background-clip:text;color:transparent!important;-webkit-text-fill-color:transparent}
#panel-ai-design-studio .ckds-object.effect-glitch{text-shadow:3px 0 #ff3158,-3px 0 #00e5ff}
#panel-ai-design-studio .ckds-object.effect-emboss{text-shadow:1px 1px 0 rgba(255,255,255,.8),-2px -2px 0 rgba(0,0,0,.55),3px 4px 5px rgba(0,0,0,.45)}
#panel-ai-design-studio .ckds-object.effect-retro{text-shadow:3px 3px 0 #ff4d6d,6px 6px 0 #5b3cc4,8px 9px 8px rgba(0,0,0,.5)}

#panel-ai-design-studio .ckds-object.anim-fade{animation:ckdsFade 1.5s ease-in-out infinite alternate}
#panel-ai-design-studio .ckds-object.anim-zoom{animation:ckdsZoom 1.8s ease-in-out infinite alternate}
#panel-ai-design-studio .ckds-object.anim-float{animation:ckdsFloat 2s ease-in-out infinite}
@keyframes ckdsFade{from{opacity:.35}to{opacity:1}} @keyframes ckdsZoom{from{scale:.92}to{scale:1.08}} @keyframes ckdsFloat{0%,100%{translate:0 0}50%{translate:0 -10px}}
#panel-ai-design-studio .ckds-export-row{margin-top:12px;margin-bottom:0}
#panel-ai-design-studio .ckds-note{font-size:11px;color:var(--text-muted);margin-top:12px}
@media(max-width:760px){#panel-ai-design-studio .ckds-layout{grid-template-columns:1fr}#panel-ai-design-studio .ckds-controls{order:2}#panel-ai-design-studio .ckds-workspace{order:1}#panel-ai-design-studio .ckds-stage-wrap{padding:6px}}
`;
const panel=()=>document.querySelector("#panel-ai-design-studio");
const state={items:[],selected:null,next:1,bg:null};
const $=(s,r=panel())=>r?.querySelector(s);
function injectCss(){if(document.getElementById("ckds-style"))return;const f=document.createElement("link");f.rel="stylesheet";f.href="https://fonts.googleapis.com/css2?family=Anton&family=Bangers&family=Bebas+Neue&family=Montserrat:wght@400;600;700;800;900&family=Oswald:wght@400;500;600;700&family=Orbitron:wght@400;600;700;800;900&family=Russo+One&family=Playfair+Display:wght@400;700;900&family=Poppins:wght@400;600;700;800;900&display=swap";document.head.append(f);const s=document.createElement("style");s.id="ckds-style";s.textContent=css;document.head.append(s);}
function init(){if(!panel()||panel().dataset.ckdsReady)return;panel().dataset.ckdsReady="1";injectCss();render();}
function stage(){return $("[data-ckds-stage]");}
function add(type,props={}){const item={id:state.next++,type,x:50,y:50,text:type==="text"?"YOUR TEXT":"",size:64,color:"#ffffff",font:"Impact",effect:"shadow",animation:"none",...props};state.items.push(item);select(item.id);return item;}
function select(id){state.selected=id;render();}
function selected(){return state.items.find(x=>x.id===state.selected);}
function render(){
 const s=stage();if(!s)return;s.querySelectorAll(".ckds-object,.ckds-empty").forEach(x=>x.remove());
 s.style.backgroundImage=state.bg?"url('"+state.bg+"')":"linear-gradient(135deg,#243b55,#141e30)";
 if(!state.items.length&&!state.bg){const empty=document.createElement("div");empty.className="ckds-empty";empty.innerHTML="Your design appears here<br><small>Generate an AI background or add text</small>";s.append(empty);}
 state.items.forEach(item=>{let el;if(item.type==="image"){el=document.createElement("img");el.src=item.src;el.alt="Design image layer";el.className="ckds-object ckds-image";}else if(item.type==="shape"){el=document.createElement("div");el.className="ckds-object ckds-shape";el.style.background=item.color||"#ff385c";}else{el=document.createElement("div");el.className="ckds-object ckds-text";el.textContent=item.text;el.style.fontSize=item.size+"px";el.style.color=item.color;el.style.fontFamily='"'+item.font+'", sans-serif';if(item.effect&&item.effect!=="none")el.classList.add("effect-"+item.effect);}
 el.dataset.id=String(item.id);el.style.left=item.x+"%";el.style.top=item.y+"%";if(item.type==="image"){el.style.width=item.width||"28%";el.style.maxHeight="75%";}if(item.animation!=="none")el.classList.add("anim-"+item.animation);if(item.id===state.selected)el.classList.add("is-selected");s.append(el);});
 const layers=$("[data-ckds-layers]");if(layers){layers.textContent="";if(!state.items.length)layers.innerHTML='<p class="ckds-muted">No layers yet.</p>';state.items.slice().reverse().forEach(item=>{const b=document.createElement("button");b.type="button";b.className="ckds-layer"+(item.id===state.selected?" is-selected":"");b.textContent=(item.type==="text"?"T  "+item.text:item.type==="image"?"▧  Image layer":"▰  Shape layer").slice(0,34);b.addEventListener("click",()=>select(item.id));layers.append(b);});}
 const item=selected(),ti=$("[data-ckds-text]"),sz=$("[data-ckds-size]"),co=$("[data-ckds-color]"),fo=$("[data-ckds-font]"),ef=$("[data-ckds-effect]"),an=$("[data-ckds-animation]");
 if(ti)ti.value=item?.type==="text"?item.text:"";if(sz)sz.value=item?.size||64;if(co)co.value=item?.color||"#ffffff";if(fo)fo.value=item?.font||"Impact";if(ef)ef.value=item?.effect||"none";if(an)an.value=item?.animation||"none";if(ti)ti.disabled=!item||item.type!=="text";
}
function setStatus(msg){const el=$("[data-ckds-status]");if(el)el.textContent=msg;}
async function session(){if(!window.supabase)throw new Error("Supabase connection not ready. Refresh the page.");const c=window.supabase.createClient(URL_BASE,PUBLIC_KEY);const {data,error}=await c.auth.getSession();if(error||!data?.session?.access_token)throw new Error("Please log in to CreatorKit first.");return {client:c,token:data.session.access_token};}
async function generate(){
 const prompt=$("[data-ckds-prompt]")?.value.trim();if(!prompt||prompt.length<3)throw new Error("Describe the design first.");
 const b=$("[data-ckds-generate]");b.disabled=true;setStatus("AI is creating your background…");
 try{const {client,token}=await session();const {data,error}=await client.functions.invoke("creator-ai",{body:{action:"image",prompt:prompt+". Create a polished 16:9 YouTube/social media design background. Do not include words, letters, captions, watermarks or typography; leave clear space for editable text.",steps:4},headers:{Authorization:"Bearer "+token}});
 if(error)throw new Error(error.message||"Image generation failed.");if(!data?.image)throw new Error(data?.error||"No image returned.");
 const img=new Image();img.src="data:"+(data.content_type||"image/jpeg")+";base64,"+data.image;await img.decode();
 const c=document.createElement("canvas");c.width=1024;c.height=576;const ctx=c.getContext("2d");await document.fonts.ready;const ratio=16/9;let sx=0,sy=0,sw=img.naturalWidth,sh=img.naturalHeight;if(sw/sh>ratio){sw=Math.round(sh*ratio);sx=Math.round((img.naturalWidth-sw)/2);}else if(sw/sh<ratio){sh=Math.round(sw/ratio);sy=Math.round((img.naturalHeight-sh)/2);}ctx.drawImage(img,sx,sy,sw,sh,0,0,1024,576);
 if(window.CKCredits&&!window.CKCredits.consume(4))throw new Error("Not enough credits. Please check your balance.");state.bg=c.toDataURL("image/jpeg",.92);render();setStatus("AI background ready · editable layers can be added now.");
 }finally{b.disabled=false;}
}
function addUpload(file){if(!file||!file.type.startsWith("image/"))return;const reader=new FileReader();reader.onload=()=>{add("image",{src:String(reader.result),width:"30%"});setStatus("Image added as an editable layer.");};reader.readAsDataURL(file);}
function dragStart(e){const oldEl=e.target.closest(".ckds-object");if(!oldEl)return;const item=state.items.find(x=>x.id===Number(oldEl.dataset.id));if(!item)return;state.selected=item.id;render();const el=stage()?.querySelector('[data-id="'+item.id+'"]');const rect=stage().getBoundingClientRect();const startX=e.clientX,startY=e.clientY,startLeft=item.x,startTop=item.y;const move=ev=>{item.x=Math.max(0,Math.min(100,startLeft+(ev.clientX-startX)/rect.width*100));item.y=Math.max(0,Math.min(100,startTop+(ev.clientY-startY)/rect.height*100));if(el){el.style.left=item.x+"%";el.style.top=item.y+"%";}};const end=()=>{window.removeEventListener("pointermove",move);window.removeEventListener("pointerup",end);};window.addEventListener("pointermove",move);window.addEventListener("pointerup",end);e.preventDefault();}
async function exportPng(){
 const b=$("[data-ckds-export]");b.disabled=true;setStatus("Preparing PNG…");
 try{const c=document.createElement("canvas");c.width=1024;c.height=576;const ctx=c.getContext("2d");ctx.fillStyle="#243b55";ctx.fillRect(0,0,1024,576);if(state.bg){const bg=new Image();bg.src=state.bg;await bg.decode();ctx.drawImage(bg,0,0,1024,576);}
 for(const item of state.items){const x=item.x/100*1024,y=item.y/100*576;if(item.type==="shape"){ctx.fillStyle=item.color||"#ff385c";ctx.fillRect(x-75,y-45,150,90);}else if(item.type==="image"){const im=new Image();im.src=item.src;await im.decode();const w=1024*.3,h=w*im.naturalHeight/im.naturalWidth;ctx.drawImage(im,x-w/2,y-h/2,w,h);}else{ctx.save();ctx.textAlign="center";ctx.textBaseline="middle";await document.fonts.load("900 "+Math.round(item.size*1.8)+"px "+item.font);ctx.font="900 "+item.size*1.8+"px '"+item.font+"', sans-serif";const lines=item.text.split("\n");const lineY=(i)=>y+(i-(lines.length-1)/2)*item.size*1.9;if(item.effect==="shadow"){ctx.shadowColor="rgba(0,0,0,.9)";ctx.shadowBlur=10;ctx.shadowOffsetX=4;ctx.shadowOffsetY=5;}else if(item.effect==="glow"||item.effect==="neon"){ctx.shadowColor=item.color;ctx.shadowBlur=item.effect==="neon"?30:22;}if(item.effect==="outline"||item.effect==="stroke"){ctx.lineWidth=item.effect==="stroke"?9:5;ctx.strokeStyle="#111111";lines.forEach((line,i)=>ctx.strokeText(line,x,lineY(i),900));}if(item.effect==="glitch"){ctx.save();ctx.globalAlpha=.8;ctx.fillStyle="#00e5ff";lines.forEach((line,i)=>ctx.fillText(line,x-4,lineY(i),900));ctx.fillStyle="#ff3158";lines.forEach((line,i)=>ctx.fillText(line,x+4,lineY(i),900));ctx.restore();}if(item.effect==="fire"){ctx.shadowColor="#ff4b00";ctx.shadowBlur=26;ctx.shadowOffsetY=-5;}if(item.effect==="long-shadow"){ctx.shadowColor="#111";ctx.shadowBlur=0;ctx.shadowOffsetX=10;ctx.shadowOffsetY=10;}if(item.effect==="emboss"){ctx.shadowColor="rgba(255,255,255,.8)";ctx.shadowBlur=0;ctx.shadowOffsetX=-2;ctx.shadowOffsetY=-2;}if(item.effect==="retro"){ctx.shadowColor="#5b3cc4";ctx.shadowBlur=0;ctx.shadowOffsetX=7;ctx.shadowOffsetY=7;}if(item.effect==="chrome"){const chrome=ctx.createLinearGradient(x,y-item.size,x,y+item.size);chrome.addColorStop(0,"#ffffff");chrome.addColorStop(.3,"#718096");chrome.addColorStop(.5,"#ffffff");chrome.addColorStop(.7,"#526273");chrome.addColorStop(1,"#eef5ff");ctx.fillStyle=chrome;}if(item.effect==="3d"){ctx.shadowColor="rgba(0,0,0,.7)";ctx.shadowBlur=0;ctx.shadowOffsetX=5;ctx.shadowOffsetY=6;}if(item.effect==="gradient"){const grad=ctx.createLinearGradient(x-220,y-item.size,x+220,y+item.size);grad.addColorStop(0,"#ffdf5d");grad.addColorStop(.5,"#ff6b6b");grad.addColorStop(1,"#b56bff");ctx.fillStyle=grad;}else{ctx.fillStyle=item.color;}lines.forEach((line,i)=>ctx.fillText(line,x,lineY(i),900));ctx.restore();}}
 const a=document.createElement("a");a.href=c.toDataURL("image/png");a.download="creatorkit-design.png";a.click();setStatus("PNG exported · selected font and text effect included · 1024 × 576.");
 }catch(err){setStatus(err.message||"Export failed.");}finally{b.disabled=false;}
}
document.addEventListener("click",e=>{if(!panel())return;if(e.target.closest("[data-ckds-generate]"))generate().catch(err=>setStatus(err.message||"Generation failed."));if(e.target.closest("[data-ckds-add-text]")){add("text");setStatus("Text layer added. Edit it in Selected layer.");}if(e.target.closest("[data-ckds-add-shape]")){add("shape");setStatus("Shape layer added.");}if(e.target.closest("[data-ckds-size-down]")||e.target.closest("[data-ckds-size-up]")){const item=selected();if(item&&item.type==="text"){item.size=Math.max(8,Math.min(180,item.size+(e.target.closest("[data-ckds-size-up]")?4:-4)));render();}}if(e.target.closest("[data-ckds-delete]")){if(state.selected!==null){state.items=state.items.filter(x=>x.id!==state.selected);state.selected=null;render();}}if(e.target.closest("[data-ckds-up]")||e.target.closest("[data-ckds-down]")){const i=state.items.findIndex(x=>x.id===state.selected),d=e.target.closest("[data-ckds-up]")?1:-1,j=i+d;if(i>=0&&j>=0&&j<state.items.length){[state.items[i],state.items[j]]=[state.items[j],state.items[i]];render();}}if(e.target.closest("[data-ckds-export]"))exportPng();});
document.addEventListener("change",async e=>{if(!panel())return;const t=e.target,item=selected();if(t.matches("[data-ckds-upload]"))addUpload(t.files?.[0]);if(!item)return;if(t.matches("[data-ckds-text]"))item.text=t.value;if(t.matches("[data-ckds-size]"))item.size=Math.max(8,Math.min(180,Number(t.value)||64));if(t.matches("[data-ckds-color]"))item.color=t.value;if(t.matches("[data-ckds-font]")){item.font=t.value;try{await document.fonts.load("900 "+item.size+"px "+item.font);}catch(_){}}if(t.matches("[data-ckds-effect]"))item.effect=t.value;if(t.matches("[data-ckds-animation]"))item.animation=t.value;render();});
document.addEventListener("input",e=>{if(!panel())return;const item=selected();if(!item)return;if(e.target.matches("[data-ckds-text]")){item.text=e.target.value;const el=stage()?.querySelector('[data-id="'+item.id+'"]');if(el)el.textContent=item.text;const btn=$("[data-ckds-layers] .is-selected");if(btn)btn.textContent=("T  "+item.text).slice(0,34);}if(e.target.matches("[data-ckds-size]")){item.size=Math.max(8,Math.min(180,Number(e.target.value)||64));const el=stage()?.querySelector('[data-id="'+item.id+'"]');if(el)el.style.fontSize=item.size+"px";}});
document.addEventListener("pointerdown",e=>{if(e.target.closest("#panel-ai-design-studio .ckds-stage"))dragStart(e);});
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();