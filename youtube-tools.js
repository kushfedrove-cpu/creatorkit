(() => {
  'use strict';
  const TOOLS = [
    ['video-analyzer','Video Analyzer','Review video performance','i-play'],
    ['content-calendar','Content Calendar','Plan your uploads','i-calendar'],
    ['script-writer','AI Script Writer','Build a video script','i-file'],
    ['competitor-analyzer','Competitor Analyzer','Compare channel strategy','i-target'],
    ['shorts-generator','Shorts Generator','Turn ideas into Shorts','i-video'],
    ['thumbnail-checker','Thumbnail Checker','Check image quality','i-image'],
    ['growth-assistant','Channel Growth Assistant','Your next growth steps','i-trending-up']
  ];
  const planName = () => ['free','pro','premium','admin'].includes(document.body?.dataset.ckPlan) ? document.body.dataset.ckPlan : 'free';
  let activePlanKey = planName();
  const creditLimit = (plan) => ({free:40,pro:100,premium:200,admin:400}[plan] || 40);
  let DAILY_CREDITS = creditLimit(activePlanKey);
  const TOOL_COSTS = {'video-analyzer':2,'content-calendar':5,'script-writer':5,'competitor-analyzer':4,'shorts-generator':3,'thumbnail-checker':1,'growth-assistant':4};
  const toolCost = (id) => TOOL_COSTS[id] || 2;
  const $ = (s, r=document) => r.querySelector(s);
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const today = () => { const d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
  const key = () => 'ck.youtube.credits.v5.' + activePlanKey + '.' + today();
  const loadCredits = () => {
    const saved = localStorage.getItem(key());
    const value = saved === null ? DAILY_CREDITS : Number(saved);
    return Number.isFinite(value) && value >= 0 && value <= DAILY_CREDITS ? value : DAILY_CREDITS;
  };
  let credits = loadCredits();
  let activeImage = null;

  function addTools() {
    const nav = $('#toolTabs'), panes = $('.tool-panes');
    if (!nav || !panes || $('#tab-video-analyzer')) return;
    const homeTab = document.createElement('button');
    homeTab.type = 'button'; homeTab.className = 'tool-tab ck-home-tab is-active';
    homeTab.id = 'tab-home'; homeTab.dataset.tool = 'home';
    homeTab.setAttribute('role','tab'); homeTab.setAttribute('aria-selected','true');
    homeTab.setAttribute('aria-controls','panel-home'); homeTab.tabIndex = 0;
    homeTab.innerHTML = '<span class="tool-tab-icon">⌂</span><span class="tool-tab-text"><strong>Home</strong><small>Your creative workspace</small></span>';
    nav.prepend(homeTab);
    homeTab.addEventListener('click', () => select('home'));
    const homePanel = document.createElement('section');
    homePanel.className = 'tool-pane ck-home-pane is-active'; homePanel.id = 'panel-home';
    homePanel.setAttribute('role','tabpanel'); homePanel.setAttribute('aria-labelledby','tab-home');
    homePanel.innerHTML = '<div class="ck-home-welcome"><div><span class="ck-home-kicker">CREATORKIT WORKSPACE</span><h2>What do you want to create?</h2><p>Choose a tool to turn your next YouTube idea into something ready to publish.</p></div><div class="ck-home-credits"><strong id="ckHomeCredits">'+credits+'</strong><span>daily credits left today</span></div></div><div class="ck-home-section-head"><div><h3>Start creating</h3><p id="ckHomeCreditCopy">'+DAILY_CREDITS+' daily credits. Tool costs vary by complexity.</p></div><span>16 TOOLS</span></div><div class="ck-home-grid" id="ckHomeGrid"></div><div class="ck-home-tip"><span>✦</span><div><strong>Creator tip</strong><p>Start with a clear audience and one specific promise. Great videos make it easy for viewers to know why they should watch.</p></div></div>';
    panes.prepend(homePanel);
    const homeGrid = $('#ckHomeGrid');
    const homeTools = [
      ['ai-design-studio','AI Design Studio','Design with AI, layers, text and effects','🎨'],
      ['titles','Titles','Write clickable YouTube titles','✎'],['description','Description','Create a ready-to-edit description','▤'],
      ['hashtags','Hashtags','Find relevant hashtags','＃'],['tags','Tags','Build searchable video tags','⌗'],
      ['thumbnails','Thumbnails','Explore thumbnail concepts','▧'],['planner','Content Planner','Organize your upload ideas','▦'],
      ['ai-studio','AI Studio','Create titles, scripts, voiceovers and more','✦'],
      
      ...TOOLS.map(([id,name,desc]) => [id,name,desc,'✦'])
    ];
    if(!homeTools.some(item=>item[0]==="ai-design-studio")) homeTools.unshift(["ai-design-studio","AI Design Studio","Design with AI, layers, text and effects","🎨"]);
    homeTools.forEach(([id,name,desc,mark]) => {
      const card=document.createElement('button'); card.type='button'; card.className='ck-home-card'; card.dataset.openTool=id;
      card.innerHTML='<span class="ck-home-card-icon">'+mark+'</span><span class="ck-home-card-copy"><strong>'+name+'</strong><small>'+desc+'</small></span><span class="ck-home-card-arrow">↗</span>';
      homeGrid.append(card);
      card.addEventListener('click',()=>{if(id==='ai-design-studio'){const tab=document.getElementById('tab-ai-design-studio');if(tab){tab.click();document.getElementById('panel-ai-design-studio')?.scrollIntoView({behavior:'smooth',block:'start'});}else select(id);}else select(id);});
    });
    const label = document.createElement('span');
    label.className = 'nav-section-label nav-section-label-spaced';
    label.textContent = 'YouTube Growth';
    nav.append(label);
    TOOLS.forEach(([id,name,desc,icon]) => {
      const tab = document.createElement('button');
      tab.type='button'; tab.className='tool-tab'; tab.id='tab-'+id;
      tab.dataset.tool=id; tab.setAttribute('role','tab'); tab.setAttribute('aria-selected','false');
      tab.setAttribute('aria-controls','panel-'+id); tab.tabIndex=-1;
      tab.innerHTML='<span class="tool-tab-icon"><svg class="icon" aria-hidden="true"><use href="#'+icon+'"></use></svg></span><span class="tool-tab-text"><strong>'+name+'</strong><small>'+desc+'</small></span><span class="ck-credit-cost">'+toolCost(id)+' credits</span>';
      nav.append(tab);
      const panel=document.createElement('section');
      panel.className='tool-pane ck-new-pane'; panel.id='panel-'+id; panel.hidden=true;
      panel.setAttribute('role','tabpanel'); panel.setAttribute('aria-labelledby',tab.id); panel.tabIndex=0;
      panel.innerHTML=panelMarkup(id,name,desc);
      panes.append(panel);
      tab.addEventListener('click',()=>select(id));
    });
    const meter=document.createElement('div');
    meter.className='ck-credit-meter'; meter.id='ckCreditMeter';
    meter.innerHTML='<div><strong>Daily credits</strong><span id="ckCreditsValue"></span></div><div class="ck-credit-track"><span id="ckCreditBar"></span></div><small id="ckCreditHelp">'+DAILY_CREDITS+' daily credits · costs vary by tool · resets daily</small>';
    updateMeter();
    installCreditPopup();
    TOOLS.forEach(([id])=>wire(id));
    select('home');
  }
  function panelMarkup(id,name,desc) {
    const fields = {
      'video-analyzer': '<label>Video title<input id="va-title" placeholder="Your video title"></label><label>Views<input id="va-views" type="number" min="0" placeholder="e.g. 12000"></label><label>Likes<input id="va-likes" type="number" min="0" placeholder="e.g. 800"></label><label>Comments<input id="va-comments" type="number" min="0" placeholder="e.g. 45"></label><label>Description / audience / goal<textarea id="va-notes" rows="3" placeholder="Paste description or explain the video goal"></textarea></label>',
      'content-calendar': '<label>Channel niche<input id="cc-niche" placeholder="e.g. Gaming, education, tech"></label><label>First upload date<input id="cc-date" type="date"></label><label>Uploads per week<select id="cc-frequency"><option value="1">1 video</option><option value="2" selected>2 videos</option><option value="3">3 videos</option><option value="4">4 videos</option><option value="5">5 videos</option></select></label><label>Plan length<select id="cc-weeks"><option value="2">2 weeks</option><option value="4" selected>4 weeks</option><option value="8">8 weeks</option></select></label>',
      'script-writer': '<label>Video topic<input id="sw-topic" placeholder="What is your video about?"></label><label>Audience<input id="sw-audience" placeholder="Who is this video for?"></label><label>Video length<select id="sw-length"><option value="short">Short (3–5 min)</option><option value="medium" selected>Medium (6–10 min)</option><option value="long">Long (12–20 min)</option></select></label><label>Tone<select id="sw-tone"><option>Friendly</option><option>Energetic</option><option>Educational</option><option>Storytelling</option></select></label>',
      'competitor-analyzer': '<label>Competitor channel name<input id="ca-name" placeholder="Channel name"></label><label>Typical views per video<input id="ca-views" type="number" min="0" placeholder="e.g. 25000"></label><label>Upload frequency<input id="ca-frequency" placeholder="e.g. 3 videos per week"></label><label>What topics / formats do they use?<textarea id="ca-topics" rows="3" placeholder="List their popular topics, titles or formats"></textarea></label>',
      'shorts-generator': '<label>Video idea or source topic<textarea id="sh-topic" rows="3" placeholder="Describe the long video or idea to turn into a Short"></textarea></label><label>Style<select id="sh-style"><option>Hook-first</option><option>Quick tutorial</option><option>Story / reveal</option><option>Myth vs fact</option></select></label><label>Target duration<select id="sh-duration"><option value="15">15 seconds</option><option value="30" selected>30 seconds</option><option value="45">45 seconds</option><option value="60">60 seconds</option></select></label>',
      'thumbnail-checker': '<label>Upload thumbnail image<input id="tc-file" type="file" accept="image/*"></label><div id="tc-preview" class="ck-thumb-preview">Your image preview will appear here</div><div id="tc-result" class="ck-result-note">Recommended YouTube thumbnail size: 1280 × 720 (16:9)</div>',
      'growth-assistant': '<label>Channel niche<input id="ga-niche" placeholder="e.g. Minecraft gaming"></label><label>Subscribers<input id="ga-subs" type="number" min="0" placeholder="e.g. 1500"></label><label>Average views per upload<input id="ga-views" type="number" min="0" placeholder="e.g. 900"></label><label>Main challenge<select id="ga-challenge"><option>Low views</option><option>Low click-through rate</option><option>Low audience retention</option><option>Inconsistent uploads</option><option>Not gaining subscribers</option></select></label>'
    };
    return '<div class="tool-head"><span class="tool-head-icon tool-head-icon-blue">✦</span><div class="tool-head-copy"><h3>'+name+'</h3><p>'+desc+'. This tool uses '+toolCost(id)+' credits based on its workload.</p></div><span class="tool-head-badge">'+toolCost(id)+' credits</span></div><div class="ck-tool-grid"><form class="panel-card input-panel ck-new-form" id="form-'+id+'"><div class="panel-card-head"><span class="panel-label">Your inputs</span><span class="panel-card-note">No sign-up to a third-party API</span></div>'+fields[id]+'<button class="btn btn-primary btn-block generate-btn" type="submit"><span class="btn-label">'+(id==='thumbnail-checker'?'Check thumbnail':'Generate result')+' · '+toolCost(id)+' credits</span></button><p class="form-footnote">Template-based helper. It does not fetch private YouTube analytics or live competitor data.</p></form><div class="panel-card output-panel"><div class="output-head"><div><span class="panel-label">Your result</span><h4>'+name+' output</h4></div><button class="btn btn-secondary btn-sm ck-copy" type="button" disabled>Copy</button></div><div class="output-body ck-output" id="out-'+id+'"><p>Fill in the details and run this tool. Your result will appear here.</p></div></div></div>';
  }
  function select(id) {
    document.querySelectorAll('.tool-tab').forEach(t=>{const on=t.dataset.tool===id;t.classList.toggle('is-active',on);t.setAttribute('aria-selected',String(on));t.tabIndex=on?0:-1;});
    document.querySelectorAll('.tool-pane').forEach(p=>{const on=p.id==='panel-'+id;p.hidden=!on;p.classList.toggle('is-active',on);});
    const names={home:'Home',...Object.fromEntries(TOOLS.map(([k,n])=>[k,n]))};
    const title=$('#activeToolName'); if(title) title.textContent=names[id]||id;
  }
  function updateMeter() {
    const v=$('#ckCreditsValue'), b=$('#ckCreditBar');
    if(v) v.textContent=credits+' / '+DAILY_CREDITS;
    if(b) b.style.width=(credits/DAILY_CREDITS*100)+'%';
    const home=$('#ckHomeCredits'); if(home) home.textContent=credits;
    const top=$('#ck-top-credits'); if(top) top.textContent='Daily credits '+credits;
    const homeCopy=$('#ckHomeCreditCopy'); if(homeCopy) homeCopy.textContent=DAILY_CREDITS+' daily credits. Tool costs vary by complexity.';
    const help=$('#ckCreditHelp'); if(help) help.textContent=DAILY_CREDITS+' daily credits · costs vary by tool · resets daily';
  }
  function spend(cost=2) {
    if(credits<cost){window.dispatchEvent(new CustomEvent('ck:credits-exhausted'));return false;}
    credits-=cost;localStorage.setItem(key(),String(credits));updateMeter();
    window.dispatchEvent(new CustomEvent('ck:credits-updated',{detail:{credits,limit:DAILY_CREDITS}}));
    return true;
  }
  window.CKCredits = {
    consume: (cost=2) => spend(cost),
    get: () => credits,
    get limit() { return DAILY_CREDITS; }
  };
  const syncPlanCredits = () => {
    const nextPlanKey = planName();
    if (nextPlanKey === activePlanKey) return;
    activePlanKey = nextPlanKey;
    DAILY_CREDITS = creditLimit(activePlanKey);
    credits = loadCredits();
    updateMeter();
    window.dispatchEvent(new CustomEvent('ck:credits-updated',{detail:{credits,limit:DAILY_CREDITS}}));
  };
  new MutationObserver(syncPlanCredits).observe(document.body, { attributes:true, attributeFilter:['data-ck-plan'] });
  syncPlanCredits();
  function installCreditPopup() {
    if(document.getElementById('ck-credit-popup')) return;
    const popup=document.createElement('div');
    popup.id='ck-credit-popup';
    popup.innerHTML='<style>#ck-credit-popup{position:fixed;inset:0;z-index:100050;display:none;place-items:center;padding:18px;background:rgba(20,29,52,.42);backdrop-filter:blur(6px)}#ck-credit-popup.is-open{display:grid}.ck-credit-popup-card{position:relative;width:min(100%,430px);padding:28px;border:1px solid #dfe4f0;border-radius:20px;background:#fff;color:#172033;box-shadow:0 24px 80px rgba(30,42,76,.24)}.ck-credit-popup-card h2{margin:12px 0;font-size:24px}.ck-credit-popup-card p{color:#68748d;line-height:1.6}.ck-credit-popup-close{position:absolute;right:12px;top:10px;border:0;background:transparent;color:#68748d;font-size:25px;cursor:pointer}.ck-credit-popup-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:20px}.ck-credit-popup-actions .btn{text-decoration:none}</style>'+'<div class="ck-credit-popup-card" role="dialog" aria-modal="true" aria-labelledby="ck-credit-popup-title"><button type="button" class="ck-credit-popup-close" aria-label="Close">×</button><span class="ck-home-kicker">DAILY LIMIT REACHED</span><h2 id="ck-credit-popup-title">You have used all your daily credits.</h2><p>Upgrade your CreatorKit plan to request more usage. You can review the available plans and payment instructions.</p><div class="ck-credit-popup-actions"><button type="button" class="btn btn-secondary ck-credit-popup-close-action">Maybe later</button><a class="btn btn-primary" href="#pricing">View plans & buy</a></div></div>';
    document.body.append(popup);
    const close=()=>popup.classList.remove('is-open');
    popup.querySelectorAll('.ck-credit-popup-close,.ck-credit-popup-close-action').forEach(b=>b.addEventListener('click',close));
    popup.querySelector('a[href="#pricing"]').addEventListener('click',(event)=>{event.preventDefault();close();document.getElementById('ck-top-upgrade')?.click();});
    popup.addEventListener('click',e=>{if(e.target===popup)close();});
    window.addEventListener('ck:credits-exhausted',()=>popup.classList.add('is-open'));
  }
  function wire(id) {
    const form=$('#form-'+id); if(!form)return;
    const output=$('#out-'+id), copy=$('.ck-copy',form.parentElement);
    const set=(html)=>{output.innerHTML=html;copy.disabled=false;};
    form.addEventListener('submit',async e=>{
      e.preventDefault();
      if(id==='thumbnail-checker'){if(!activeImage){alert('Pehle thumbnail image upload karo.');return;} if(!spend(toolCost(id)))return; set($('#tc-result').innerHTML); return;}
      const vals=[...form.querySelectorAll('input:not([type=file]),textarea,select')].map(x=>x.value.trim());
      if(!vals.some(Boolean)){alert('Pehle details fill karo.');return;}
      if(!spend(toolCost(id)))return;
      let result='';
      if(id==='video-analyzer'){
        const [title,views,likes,comments,notes]=vals, v=+views||0,l=+likes||0,c=+comments||0, rate=v?((l+c)/v*100):0;
        result='<h4>'+esc(title||'Your video')+'</h4><p><b>Engagement rate:</b> '+rate.toFixed(2)+'% (likes + comments ÷ views)</p><ul><li>'+ (rate>=5?'Strong interaction signal.':'Look for a clearer audience promise and stronger viewer prompts.')+'</li><li>Compare the first 30 seconds with your video promise; remove slow introductions.</li><li>Use one clear next-video suggestion to encourage session time.</li></ul><p><b>Context to review:</b> '+esc(notes||'Add description and audience context next time.')+'</p><small>Based only on the figures you entered, not live YouTube analytics.</small>';
      } else if(id==='content-calendar'){
        const [niche,start,freq,weeks]=vals, date=new Date(start||today()), count=+freq*+weeks, ideas=['Beginner guide','Common mistakes','Step-by-step tutorial','Myth vs fact','Behind the scenes','Best tools / resources','Challenge or experiment','Q&A from comments'], rows=[];
        for(let i=0;i<count;i++){const d=new Date(date);d.setDate(d.getDate()+Math.floor(i*7/+freq));rows.push('<li><b>'+d.toLocaleDateString(undefined,{month:'short',day:'numeric'})+'</b> — '+esc(ideas[i%ideas.length]+' for '+(niche||'your niche'))+'</li>');}
        result='<p>Suggested '+weeks+'-week upload plan</p><ol>'+rows.join('')+'</ol>';
      } else if(id==='script-writer'){
        const [topic,audience,len,tone]=vals;
        result='<h4>'+esc(topic)+'</h4><p><b>Audience:</b> '+esc(audience||'Your target viewers')+' · <b>Tone:</b> '+esc(tone)+'</p><h4>HOOK</h4><p>“Agar aap '+esc(topic)+' mein better results chahte ho, toh ye video aapke liye hai. End tak dekho, kyunki main practical steps share karunga.”</p><h4>INTRO</h4><p>Quickly introduce the problem, who this is for, and what viewers will learn.</p><h4>MAIN SECTIONS</h4><ol><li>Explain the problem and why it matters.</li><li>Show the core process step by step with a real example.</li><li>Share common mistakes and how to avoid them.</li><li>Recap the key takeaways.</li></ol><h4>OUTRO</h4><p>Ask one specific question in the comments and invite viewers to watch the next related video.</p><small>Outline length: '+esc(len)+'. Draft template — personalize with your own examples and facts.</small>';
      } else if(id==='competitor-analyzer'){
        const [name,views,frequency,topics]=vals;
        result='<h4>Channel review: '+esc(name||'Competitor')+'</h4><p><b>Typical views entered:</b> '+esc(views||'Not provided')+' · <b>Cadence:</b> '+esc(frequency||'Not provided')+'</p><p><b>Topics / formats noted:</b> '+esc(topics||'No examples added')+'</p><ol><li>Identify the 3 topics repeated most often in their recent uploads.</li><li>Compare title promise and thumbnail message; note where they reinforce each other.</li><li>Find unanswered beginner questions in the same niche.</li><li>Create a differentiated version using your experience, not a copy of their video.</li></ol><small>Manual strategy worksheet. No live competitor channel data was fetched.</small>';
      } else if(id==='shorts-generator'){
        const [topic,style,duration]=vals;
        result='<h4>Shorts script · '+esc(duration)+' seconds</h4><p><b>Style:</b> '+esc(style)+'</p><p><b>0–3s HOOK:</b> “Stop scrolling — '+esc(topic)+' ke baare mein ye ek cheez jaan lo!”</p><p><b>3–'+Math.max(8,+duration-8)+'s VALUE:</b> Show one surprising fact, quick demonstration, or 3 concise steps. Keep every sentence visual and specific.</p><p><b>Final seconds:</b> Reveal the payoff, then ask viewers to comment their experience or watch the full video.</p><p><b>On-screen text:</b> One short phrase per scene. Add captions and cut pauses.</p>';
      } else if(id==='growth-assistant'){
        const [niche,subs,views,challenge]=vals;
        result='<h4>Growth action plan for '+esc(niche||'your channel')+'</h4><p><b>Current snapshot:</b> '+esc(subs||'—')+' subscribers · '+esc(views||'—')+' average views · focus: '+esc(challenge)+'</p><ol><li>Publish 2–3 tightly related videos so viewers know what your channel is about.</li><li>Make the title promise specific; ensure the thumbnail communicates one idea.</li><li>Study audience-retention dips and tighten the intro / transitions.</li><li>Turn the strongest moment into a Short that points to the full video.</li><li>Review impressions, CTR, retention and returning viewers weekly in YouTube Studio.</li></ol><small>General recommendations from the details you entered, not a live channel audit.</small>';
      }
      set(result);
    });
    if(copy)copy.addEventListener('click',()=>{const text=output.innerText;navigator.clipboard?.writeText(text).then(()=>{copy.textContent='Copied';setTimeout(()=>copy.textContent='Copy',1200);}).catch(()=>alert(text));});
    if(id==='thumbnail-checker') {
      $('#tc-file')?.addEventListener('change',e=>{
        const file=e.target.files?.[0];if(!file)return;
        if(!file.type.startsWith('image/'))return;
        const url=URL.createObjectURL(file),img=new Image();
        img.onload=()=>{
          activeImage={url,w:img.naturalWidth,h:img.naturalHeight};
          const ratio=img.naturalWidth/img.naturalHeight, ok=img.naturalWidth>=1280&&img.naturalHeight>=720&&Math.abs(ratio-16/9)<.02;
          $('#tc-preview').innerHTML='<img src="'+url+'" alt="Thumbnail preview">';
          $('#tc-result').innerHTML='<b>'+img.naturalWidth+' × '+img.naturalHeight+' px</b><p>'+(ok?'Good: close to recommended 16:9 size.':'Needs review: aim for 1280 × 720 pixels and a 16:9 ratio.')+'</p><p>Keep important text large, use strong contrast, and preview at phone size.</p>';
          $('#out-thumbnail-checker').innerHTML='<p>Preview ready. Click <b>Check thumbnail</b> to use 2 daily credits and see the result here.</p>';$('.ck-copy',form.parentElement).disabled=true;
        };img.src=url;
      });
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addTools,{once:true});else addTools();
})();