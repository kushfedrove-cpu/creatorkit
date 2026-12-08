'use strict';

/*
 * CreatorKit
 * A local-first creator toolkit built with vanilla JavaScript.
 * All generators are template-based. No AI, API keys, network calls or backend.
 */

(() => {
  // Apply the JavaScript-enabled class from this CSP-allowed external file.
  document.documentElement.classList.add('js');
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const STORAGE_KEY = 'creatorkit.planner.v1';
  const MAX_IDEAS = 100;
  const PLANNER_TOOL = 'planner';

  const generated = {
    titles: [],
    description: '',
    hashtags: [],
    tags: [],
    thumbnails: []
  };

  const toolNames = {
    titles: 'Title Generator',
    description: 'Description Generator',
    hashtags: 'Hashtag Generator',
    tags: 'Tags Generator',
    thumbnails: 'Thumbnail Generator',
    planner: 'Content Planner'
  };

  const copyTimeouts = new WeakMap();
  const copyLabels = new WeakMap();
  const toastTimeouts = new WeakSet();

  let plannerIdeas = [];
  let storageAvailable = true;
  let clearCompletedArmed = false;
  let clearCompletedTimer = null;

  /* ------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------ */

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }

  function init() {
    initHeader();
    initMobileMenu();
    initToolTabs();
    initToolLinks();
    initCounters();
    initExamples();
    initReveal();
    initCopyActions();
    initFieldErrorHandling();
    initTitleGenerator();
    initDescriptionGenerator();
    initHashtagGenerator();
    initTagGenerator();
    initThumbnailGenerator();
    initPlanner();
    initFaqBehaviour();
    initFooterYear();
  }


  /* Output language: English, Hindi and Hinglish */
  const OUTPUT_LANGUAGE_KEY = 'creatorkit.output-language';
  const OUTPUT_TRANSLATIONS = {
    hi: [
      ['A Practical Guide','एक आसान गाइड'],['What I Wish I Knew Sooner','जो मुझे पहले पता होना चाहिए था'],['The Truth About','की सच्चाई'],['What Actually Matters','असल में क्या मायने रखता है'],['A Realistic Look at','पर एक वास्तविक नज़र'],['Start to Finish','शुरुआत से अंत तक'],['7 Tips for','के लिए 7 टिप्स'],['Stop Overcomplicating','इसे मुश्किल बनाना बंद करें'],['Common Mistakes to Avoid','इन आम गलतियों से बचें'],['Explained Simply','आसान भाषा में समझाया गया'],['What Nobody Tells You About','जो आपको कोई नहीं बताता'],['Lessons From My First Attempt','मेरी पहली कोशिश से सीख'],['My Honest Thoughts on','पर मेरी सच्ची राय'],['for People Who Feel Behind','उन लोगों के लिए जो पीछे महसूस करते हैं'],['I Tried','मैंने आज़माया'],['Everything I’d Do Differently','वे चीज़ें जो मैं अलग करता'],['The Honest Version','बिना किसी दिखावे के'],['The Parts That Actually Matter','वे बातें जो सच में मायने रखती हैं'],['The Beginner’s Guide to','शुरुआती लोगों के लिए गाइड'],['The 10-Minute Guide to','10 मिनट में समझें'],['What I Learned From','से मैंने क्या सीखा'],['What to Do First','सबसे पहले क्या करें'],['Step-by-Step','स्टेप-बाय-स्टेप'],['Even If You’re Starting From Zero','भले ही आप बिल्कुल शुरुआत कर रहे हों'],['7 Mistakes to Avoid','इन 7 गलतियों से बचें'],['The Fastest Way to Learn','सीखने का सबसे तेज़ तरीका'],['A Simple Framework','एक आसान तरीका'],['Watch This Before You Try','आज़माने से पहले यह देखें'],['Complete Beginners','बिल्कुल नए लोगों के लिए'],['A Better Starting Point','शुरुआत करने का बेहतर तरीका'],['My Honest Advice on','पर मेरी सच्ची सलाह'],
      ['In this video, we explore','इस वीडियो में हम जानेंगे'],['Whether you are starting from scratch or looking for a better approach, this walkthrough is built around practical ideas you can use right away.','चाहे आप शुरुआत कर रहे हों या बेहतर तरीका ढूंढ रहे हों, इस वीडियो में ऐसे आसान और काम के तरीके हैं जिन्हें आप तुरंत अपना सकते हैं।'],['WHAT YOU’LL LEARN','इस वीडियो में आप सीखेंगे'],['A practical look at','के बारे में आसान जानकारी'],['The core idea behind','का मुख्य विचार'],['A simple process you can follow','एक आसान प्रक्रिया जिसे आप अपना सकते हैं'],['Common mistakes to avoid','वे आम गलतियाँ जिनसे बचना चाहिए'],['How to adapt this to your own setup','इसे अपने तरीके से कैसे अपनाएं'],['Where to go next after this video','इस वीडियो के बाद आगे क्या करें'],['SUGGESTED CHAPTERS (edit these to match your video)','सुझाए गए चैप्टर्स (अपने वीडियो के अनुसार बदलें)'],['Final thoughts','आखिरी बातें'],['The big picture','पूरी तस्वीर'],['A simple walkthrough','आसान तरीका'],['Common mistakes','आम गलतियाँ'],['Next steps','अगले कदम'],['RESOURCES & LINKS','संसाधन और लिंक'],['Add the main resource or link mentioned in this video','इस वीडियो में बताए गए मुख्य लिंक या संसाधन जोड़ें'],['Add any tools, templates or references here','यहाँ टूल्स, टेम्पलेट या रेफरेंस जोड़ें'],['Add your social links here','यहाँ अपने सोशल लिंक जोड़ें'],['CONNECT','जुड़ें'],['Subscribe for more practical creator content: [add your channel link]','ऐसे ही काम के क्रिएटर कंटेंट के लिए सब्सक्राइब करें: [अपने चैनल का लिंक जोड़ें]'],['If this video helped, leave a like and share it with someone working on the same thing.','अगर यह वीडियो मददगार लगा हो, तो लाइक करें और इसे ऐसे व्यक्ति के साथ शेयर करें जो इसी पर काम कर रहा है।'],['HASHTAGS','हैशटैग'],
      ['The bold statement','दमदार बात'],['The honest close-up','सच्चाई के करीब'],['The split decision','पहले और बाद में'],['The number hook','नंबर वाला हुक'],['The clean setup','साफ-सुथरा सेटअप'],['Deep navy-to-violet gradient with a soft spotlight behind the subject and a subtle grain texture.','गहरे नेवी से वायलेट रंग का ग्रेडिएंट रखें, सब्जेक्ट के पीछे हल्की रोशनी और थोड़ा ग्रेन टेक्सचर जोड़ें।'],['Subject on the right third. Large two-line text on the left with one accent word in electric blue. Keep the edges dark and uncluttered.','सब्जेक्ट को दाईं ओर रखें। बाईं तरफ बड़ा दो-लाइन टेक्स्ट और एक शब्द इलेक्ट्रिक ब्लू में रखें। किनारों को डार्क और साफ रखें।'],['Moody charcoal backdrop with a blue rim light from the left and a faint atmospheric haze.','चारकोल रंग का बैकग्राउंड रखें, बाईं ओर से नीली रिम लाइट और हल्की धुंध जोड़ें।'],['Tight crop of a face or hands, focused expression, small text block in the top-left with a thin underline. Add one circled detail.','चेहरे या हाथों का क्लोज़-अप रखें। ऊपर बाईं ओर छोटा टेक्स्ट और पतली अंडरलाइन दें। एक खास डिटेल को सर्कल करें।'],['Muted slate on the left, saturated blue-violet on the right, divided by a crisp 4px white line.','बाईं ओर हल्का स्लेट और दाईं ओर चमकदार ब्लू-वायलेट रखें, बीच में साफ सफेद लाइन लगाएं।'],['Duplicate the subject on both sides in a matching pose. Two small labels, plus one arrow or bracket pointing to the key improvement.','दोनों तरफ सब्जेक्ट को एक जैसी पोज़ में दिखाएं। दो छोटे लेबल और मुख्य बदलाव की ओर इशारा करता एक ऐरो लगाएं।'],['Almost-black background with a giant outlined number and soft blue light streaks in the lower corner.','लगभग काला बैकग्राउंड रखें, बड़ा आउटलाइन नंबर और नीचे कोने में हल्की नीली लाइट स्ट्रीक्स जोड़ें।'],['Oversized number behind the subject. Subject on the right half. Keep the top-left clear for the text and use one bright accent shape.','सब्जेक्ट के पीछे बड़ा नंबर रखें और सब्जेक्ट को दाईं तरफ रखें। ऊपर बाईं जगह टेक्स्ट के लिए खाली रखें और एक चमकदार शेप जोड़ें।'],['Deep navy flat-lay surface with two or three relevant props and one diagonal band of warm light.','गहरे नेवी रंग की फ्लैट-ले सतह पर दो या तीन काम की चीज़ें और तिरछी गर्म रोशनी रखें।'],['Overhead shot with objects arranged on a diagonal. Put the text in the upper third and highlight one item with a circular outline.','ऊपर से लिया गया शॉट रखें, चीज़ों को तिरछे सजाएं। टेक्स्ट ऊपर रखें और एक चीज़ को गोल आउटलाइन से हाइलाइट करें।'],['Text','टेक्स्ट'],['Background','बैकग्राउंड'],['Composition','डिज़ाइन'],['MADE SIMPLE','आसान बनाया'],['THE HONEST TRUTH','पूरी सच्चाई'],['BEFORE / AFTER','पहले / बाद में'],['5 THINGS','5 ज़रूरी बातें'],['THE',''],['SETUP','सेटअप'],['Suggested text:','सुझाया गया टेक्स्ट:'],['Background:','बैकग्राउंड:'],['Composition:','डिज़ाइन:'],['Palette:','कलर पैलेट:']
    ],
    hinglish: [
      ['A Practical Guide','Easy Guide'],['What I Wish I Knew Sooner','Kaash Ye Pehle Pata Hota'],['The Truth About','Ki Asli Sachchai'],['What Actually Matters','Asal Mein Kya Zaroori Hai'],['A Realistic Look at','Par Ek Real Nazar'],['Start to Finish','Shuruaat Se End Tak'],['7 Tips for','Ke Liye 7 Tips'],['Stop Overcomplicating','Isse Mushkil Banana Band Karo'],['Common Mistakes to Avoid','In Common Mistakes Se Bacho'],['Explained Simply','Easy Language Mein Samjhaya'],['What Nobody Tells You About','Jo Aapko Koi Nahi Batata'],['Lessons From My First Attempt','Meri First Try Se Seekh'],['My Honest Thoughts on','Par Meri Honest Rai'],['for People Who Feel Behind','Un Logon Ke Liye Jo Peeche Feel Karte Hain'],['I Tried','Maine Try Kiya'],['Everything I’d Do Differently','Jo Main Alag Tarike Se Karta'],['The Honest Version','Bina Fake Hype Ke'],['The Parts That Actually Matter','Jo Sach Mein Matter Karta Hai'],['The Beginner’s Guide to','Beginners Ke Liye Guide'],['The 10-Minute Guide to','10 Minutes Mein Samjho'],['What I Learned From','Se Maine Kya Seekha'],['What to Do First','Sabse Pehle Kya Karein'],['Step-by-Step','Step-by-Step'],['Even If You’re Starting From Zero','Agar Aap Zero Se Start Kar Rahe Ho Tab Bhi'],['7 Mistakes to Avoid','In 7 Mistakes Se Bacho'],['The Fastest Way to Learn','Seekhne Ka Fastest Tarika'],['A Simple Framework','Ek Simple Tarika'],['Watch This Before You Try','Try Karne Se Pehle Ye Dekho'],['Complete Beginners','Bilkul New Beginners Ke Liye'],['A Better Starting Point','Start Karne Ka Better Tarika'],['My Honest Advice on','Par Meri Honest Advice'],
      ['In this video, we explore','Is video mein hum jaanenge'],['Whether you are starting from scratch or looking for a better approach, this walkthrough is built around practical ideas you can use right away.','Chahe aap scratch se start kar rahe ho ya better approach chahte ho, is video mein practical ideas hain jinhe aap turant use kar sakte ho.'],['WHAT YOU’LL LEARN','IS VIDEO MEIN AAP SEEKHOGE'],['A practical look at','Ke baare mein practical jaankari'],['The core idea behind','Ka main idea'],['A simple process you can follow','Ek simple process jise aap follow kar sakte ho'],['Common mistakes to avoid','Common mistakes jinse bachna hai'],['How to adapt this to your own setup','Ise apne setup ke hisaab se kaise use karein'],['Where to go next after this video','Is video ke baad next kya karein'],['SUGGESTED CHAPTERS (edit these to match your video)','SUGGESTED CHAPTERS (apne video ke hisaab se edit karein)'],['Final thoughts','Last baatein'],['The big picture','Overall picture'],['A simple walkthrough','Simple walkthrough'],['Common mistakes','Common mistakes'],['Next steps','Next steps'],['RESOURCES & LINKS','RESOURCES & LINKS'],['Add the main resource or link mentioned in this video','Video mein bataya main resource ya link add karein'],['Add any tools, templates or references here','Yahan tools, templates ya references add karein'],['Add your social links here','Yahan apne social links add karein'],['CONNECT','CONNECT'],['Subscribe for more practical creator content: [add your channel link]','Aise hi practical creator content ke liye subscribe karein: [apna channel link add karein]'],['If this video helped, leave a like and share it with someone working on the same thing.','Agar video helpful laga, like karein aur kisi aise person ke saath share karein jo isi par kaam kar raha hai.'],['HASHTAGS','HASHTAGS'],
      ['The bold statement','Bold Statement'],['The honest close-up','Honest Close-up'],['The split decision','Before / After'],['The number hook','Number Hook'],['The clean setup','Clean Setup'],['Deep navy-to-violet gradient with a soft spotlight behind the subject and a subtle grain texture.','Deep navy-to-violet gradient rakhein, subject ke peeche soft spotlight aur halka grain texture add karein.'],['Subject on the right third. Large two-line text on the left with one accent word in electric blue. Keep the edges dark and uncluttered.','Subject ko right side rakhein. Left mein bada two-line text aur ek accent word electric blue mein rakhein. Edges dark aur clean rakhein.'],['Moody charcoal backdrop with a blue rim light from the left and a faint atmospheric haze.','Charcoal backdrop rakhein, left side se blue rim light aur halki atmospheric haze add karein.'],['Tight crop of a face or hands, focused expression, small text block in the top-left with a thin underline. Add one circled detail.','Face ya hands ka close-up rakhein. Top-left mein small text aur thin underline dein. Ek important detail ko circle karein.'],['Muted slate on the left, saturated blue-violet on the right, divided by a crisp 4px white line.','Left mein muted slate aur right mein bright blue-violet rakhein, beech mein clean white line add karein.'],['Duplicate the subject on both sides in a matching pose. Two small labels, plus one arrow or bracket pointing to the key improvement.','Subject ko dono sides par same pose mein dikhayein. Do small labels aur main improvement ki taraf arrow lagayein.'],['Almost-black background with a giant outlined number and soft blue light streaks in the lower corner.','Almost-black background par giant outlined number aur lower corner mein soft blue light streaks rakhein.'],['Oversized number behind the subject. Subject on the right half. Keep the top-left clear for the text and use one bright accent shape.','Subject ke peeche oversized number rakhein. Subject right half mein ho. Top-left text ke liye clear rakhein aur ek bright accent shape use karein.'],['Deep navy flat-lay surface with two or three relevant props and one diagonal band of warm light.','Deep navy flat-lay surface par 2-3 relevant props aur warm light ki diagonal beam rakhein.'],['Overhead shot with objects arranged on a diagonal. Put the text in the upper third and highlight one item with a circular outline.','Overhead shot lein aur objects diagonal arrange karein. Text upper third mein rakhein aur ek item ko circle se highlight karein.'],['Text','Text'],['Background','Background'],['Composition','Composition'],['MADE SIMPLE','Easy Banaya'],['THE HONEST TRUTH','Asli Sachchai'],['BEFORE / AFTER','Pehle / Baad Mein'],['5 THINGS','5 Zaroori Baatein'],['Suggested text:','Suggested text:'],['Background:','Background:'],['Composition:','Composition:'],['Palette:','Color Palette:']
    ]
  };
  function detectInputLanguage(inputText) {
    const text = String(inputText || '').toLowerCase();
    if (/[\\u0900-\\u097f]/.test(text)) return 'hi';
    const hinglishWords = /\\b(hai|hain|ho|hu|haan|nahi|nahin|kya|kaise|kyu|kyun|kyunki|mera|meri|mere|tera|teri|tum|aap|hum|mein|main|mujhe|tujhe|ka|ki|ke|ko|se|par|aur|batao|banao|banaye|karo|karein|chahiye|wala|wali|liye|accha|acha|bhai|yaar|matlab|abhi|kal|aaj|video|youtube)\\b/i;
    return hinglishWords.test(text) ? 'hinglish' : 'en';
  }
  function getOutputLanguage(inputText) {
    const control = $('#outputLanguage');
    const selected = control ? control.value : 'auto';
    return selected === 'auto' ? detectInputLanguage(inputText) : selected;
  }
  function localizeOutput(value, inputText) {
    const language = getOutputLanguage(inputText);
    if (language === 'en' || value == null) return value;
    const pairs = OUTPUT_TRANSLATIONS[language] || [];
    const replaceText = (input) => {
      let result = String(input);
      pairs.forEach(([from, to]) => { result = result.split(from).join(to); });
      if (language === 'hi') {
        result = result.replace(/\b(tips|tutorial|guide|beginners|beginner|youtube|video|setup)\b/gi, (word) => ({tips:'टिप्स',tutorial:'ट्यूटोरियल',guide:'गाइड',beginners:'शुरुआती',beginner:'शुरुआती',youtube:'यूट्यूब',video:'वीडियो',setup:'सेटअप'}[word.toLowerCase()] || word));
      } else {
        result = result.replace(/\b(tips|tutorial|guide|beginners|beginner|youtube|video|setup)\b/gi, (word) => ({tips:'Tips',tutorial:'Tutorial',guide:'Guide',beginners:'Beginners',beginner:'Beginner',youtube:'YouTube',video:'Video',setup:'Setup'}[word.toLowerCase()] || word));
      }
      return result;
    };
    if (Array.isArray(value)) {
      return value.map((item) => item && typeof item === 'object'
        ? Object.fromEntries(Object.entries(item).map(([key, val]) => [key, Array.isArray(val) ? val : typeof val === 'string' ? replaceText(val) : val]))
        : replaceText(item));
    }
    return replaceText(value);
  }
  function initOutputLanguage() {
    const control = $('#outputLanguage');
    if (!control) return;
    try { control.value = localStorage.getItem(OUTPUT_LANGUAGE_KEY) || 'auto'; } catch (error) {}
    control.addEventListener('change', () => {
      try { localStorage.setItem(OUTPUT_LANGUAGE_KEY, control.value); } catch (error) {}
      showToast(control.value === 'auto' ? 'Auto Detect is on. Suggestions will match your topic language.' : 'Output language updated. Generate again to apply it.');
    });
  }

  /* ------------------------------------------------------------------
     Small helpers
     ------------------------------------------------------------------ */

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  function makeElement(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function makeIcon(name, className = '') {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', `icon ${className}`.trim());
    svg.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', `#i-${name}`);
    svg.appendChild(use);
    return svg;
  }

  function cleanTopic(value) {
    return value.replace(/\s+/g, ' ').trim();
  }

  function capitalizeFirst(value) {
    return value ? value.charAt(0).toUpperCase() + value.slice(1) : value;
  }

  function shuffle(items) {
    const copy = items.slice();
    for (let index = copy.length - 1; index > 0; index -= 1) {
      const randomIndex = Math.floor(Math.random() * (index + 1));
      [copy[index], copy[randomIndex]] = [copy[randomIndex], copy[index]];
    }
    return copy;
  }

  function fitTitle(title, maxLength = 100) {
    if (title.length <= maxLength) return title;
    const trimmed = title.slice(0, maxLength - 1).replace(/\s+\S*$/, '').replace(/[.,;:!?\-–—]+$/, '');
    return `${trimmed}…`;
  }

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /* ------------------------------------------------------------------
     Header + mobile navigation
     ------------------------------------------------------------------ */

  function initHeader() {
    const header = $('#siteHeader');
    if (!header) return;

    let ticking = false;
    const updateHeader = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 10);
      ticking = false;
    };

    updateHeader();
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(updateHeader);
    }, { passive: true });
  }

  function initMobileMenu() {
    const toggle = $('#menuToggle');
    const menu = $('#mobileMenu');
    const header = $('#siteHeader');
    if (!toggle || !menu) return;

    const desktopQuery = window.matchMedia('(min-width: 1041px)');

    const setMenuOpen = (open) => {
      toggle.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      menu.classList.toggle('is-open', open);
      document.body.classList.toggle('menu-open', open);
      if (header) header.classList.toggle('menu-open', open);
    };

    toggle.addEventListener('click', () => {
      setMenuOpen(!menu.classList.contains('is-open'));
    });

    $$('a', menu).forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menu.classList.contains('is-open')) {
        setMenuOpen(false);
        toggle.focus();
      }
    });

    document.addEventListener('click', (event) => {
      if (!menu.classList.contains('is-open')) return;
      if (menu.contains(event.target) || toggle.contains(event.target)) return;
      setMenuOpen(false);
    });

    const handleDesktopChange = (event) => {
      if (event.matches) setMenuOpen(false);
    };

    if (desktopQuery.addEventListener) {
      desktopQuery.addEventListener('change', handleDesktopChange);
    } else if (desktopQuery.addListener) {
      desktopQuery.addListener(handleDesktopChange);
    }
  }

  /* ------------------------------------------------------------------
     Studio tabs
     ------------------------------------------------------------------ */

  function getToolTabs() {
    return $$('.tool-tab');
  }

  function getToolPanels() {
    return $$('.tool-pane');
  }

  function switchTool(tool, options = {}) {
    const tabs = getToolTabs();
    const panels = getToolPanels();
    const targetTab = tabs.find((tab) => tab.dataset.tool === tool);
    const targetPanel = panels.find((panel) => panel.id === `panel-${tool}`);
    if (!targetTab || !targetPanel) return false;

    tabs.forEach((tab) => {
      const selected = tab === targetTab;
      tab.classList.toggle('is-active', selected);
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });

    panels.forEach((panel) => {
      const selected = panel === targetPanel;
      panel.hidden = !selected;
      panel.classList.toggle('is-active', selected);
    });

    const activeToolName = $('#activeToolName');
    if (activeToolName) activeToolName.textContent = toolNames[tool] || 'Creative Studio';

    const tabScroller = targetTab.parentElement;
    if (tabScroller && tabScroller.scrollWidth > tabScroller.clientWidth + 1) {
      const tabRect = targetTab.getBoundingClientRect();
      const scrollerRect = tabScroller.getBoundingClientRect();
      const targetLeft = tabScroller.scrollLeft
        + (tabRect.left - scrollerRect.left)
        - ((tabScroller.clientWidth - tabRect.width) / 2);

      tabScroller.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: 'auto'
      });
    }

    if (options.focusTab) {
      targetTab.focus({ preventScroll: true });
    }

    return true;
  }

  function initToolTabs() {
    const tabs = getToolTabs();
    if (!tabs.length) return;

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => {
        switchTool(tab.dataset.tool);
      });

      tab.addEventListener('keydown', (event) => {
        const keys = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End'];
        if (!keys.includes(event.key)) return;
        event.preventDefault();

        let nextIndex = index;
        if (event.key === 'Home') nextIndex = 0;
        else if (event.key === 'End') nextIndex = tabs.length - 1;
        else if (event.key === 'ArrowRight' || event.key === 'ArrowDown') nextIndex = (index + 1) % tabs.length;
        else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') nextIndex = (index - 1 + tabs.length) % tabs.length;

        switchTool(tabs[nextIndex].dataset.tool, { focusTab: true });
      });
    });
  }

  function initToolLinks() {
    $$('[data-open-tool]').forEach((link) => {
      link.addEventListener('click', () => {
        const tool = link.dataset.openTool;
        if (tool) switchTool(tool);
      });
    });
  }

  /* ------------------------------------------------------------------
     Counters + example chips
     ------------------------------------------------------------------ */

  function updateCounter(input) {
    if (!input || !input.id) return;
    const counter = $(`[data-count-for="${input.id}"]`);
    if (!counter) return;
    const max = Number(input.maxLength) > 0 ? input.maxLength : 120;
    counter.textContent = `${input.value.length} / ${max}`;
  }

  function initCounters() {
    $$('input[maxlength], textarea[maxlength]').forEach((input) => {
      updateCounter(input);
      input.addEventListener('input', () => updateCounter(input));
    });
  }

  function initExamples() {
    $$('[data-example-target]').forEach((button) => {
      button.addEventListener('click', () => {
        const input = document.getElementById(button.dataset.exampleTarget);
        if (!input) return;
        input.value = button.dataset.example || '';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.focus();
      });
    });
  }

  /* ------------------------------------------------------------------
     Scroll reveal
     ------------------------------------------------------------------ */

  function initReveal() {
    const elements = $$('.reveal');
    if (!elements.length) return;

    if (!('IntersectionObserver' in window) || prefersReducedMotion()) {
      elements.forEach((element) => element.classList.add('is-visible'));
      return;
    }

    elements.forEach((element, index) => {
      if (element.classList.contains('feature-card')) {
        element.style.setProperty('--reveal-delay', `${(index % 3) * 70}ms`);
      }
    });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -7% 0px' });

    elements.forEach((element) => observer.observe(element));
  }

  /* ------------------------------------------------------------------
     Toasts
     ------------------------------------------------------------------ */

  function showToast(message, type = 'success') {
    const region = $('#toastRegion');
    if (!region) return;

    while (region.children.length >= 3) {
      region.removeChild(region.firstElementChild);
    }

    const toast = makeElement('div', `toast${type === 'error' ? ' toast-error' : ''}`);
    toast.setAttribute('role', 'status');

    const iconWrap = makeElement('span', 'toast-icon');
    iconWrap.appendChild(makeIcon(type === 'error' ? 'alert' : 'check'));
    toast.append(iconWrap, makeElement('span', 'toast-message', message));
    region.appendChild(toast);

    const removeToast = () => {
      if (!toast.isConnected || toastTimeouts.has(toast)) return;
      toastTimeouts.add(toast);
      toast.classList.add('is-leaving');
      window.setTimeout(() => toast.remove(), 260);
    };

    window.setTimeout(removeToast, 3200);
    toast.addEventListener('click', removeToast);
  }

  /* ------------------------------------------------------------------
     Clipboard
     ------------------------------------------------------------------ */

  function initCopyActions() {
    document.addEventListener('click', async (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;

      const copyAllButton = target.closest('[data-copy-all]');
      if (copyAllButton) {
        event.preventDefault();
        const kind = copyAllButton.dataset.copyAll;
        const text = getCopyAllText(kind);
        if (!text) {
          showToast('Nothing to copy yet. Generate a result first.', 'error');
          return;
        }
        await handleCopy(copyAllButton, text);
        return;
      }

      const copyButton = target.closest('[data-copy-text]');
      if (copyButton) {
        event.preventDefault();
        const text = copyButton.dataset.copyText || '';
        if (!text) {
          showToast('Nothing to copy yet. Generate a result first.', 'error');
          return;
        }
        await handleCopy(copyButton, text);
      }
    });
  }

  function getCopyAllText(kind) {
    switch (kind) {
      case 'titles':
        return generated.titles.join('\n');
      case 'description':
        return generated.description;
      case 'hashtags':
        return generated.hashtags.join(' ');
      case 'tags':
        return generated.tags.join(', ');
      case 'thumbnails':
        return generated.thumbnails.map((concept, index) => {
          return [
            `${index + 1}. ${concept.name}`,
            `Suggested text: ${concept.text}`,
            `Background: ${concept.background}`,
            `Composition: ${concept.composition}`,
            `Palette: ${concept.palette.join(', ')}`
          ].join('\n');
        }).join('\n\n');
      default:
        return '';
    }
  }

  async function handleCopy(button, text) {
    const copied = await copyTextToClipboard(text);
    if (!copied) {
      showToast('Copy failed. Select the text and copy it manually.', 'error');
      return;
    }

    showToast('Copied to clipboard.');
    markCopied(button);
  }

  async function copyTextToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (error) {
        // Fall through to the legacy method below.
      }
    }

    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.top = '-9999px';
      textarea.style.left = '-9999px';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      textarea.setSelectionRange(0, textarea.value.length);
      const success = document.execCommand('copy');
      textarea.remove();
      return success;
    } catch (error) {
      return false;
    }
  }

  function markCopied(button) {
    resetCopiedState(button);
    button.classList.add('is-copied');

    let label = null;
    if (button.classList.contains('copy-all-btn')) {
      label = button.querySelector('span');
      if (label) {
        if (!copyLabels.has(button)) copyLabels.set(button, label.textContent);
        label.textContent = 'Copied';
      }
    }

    const timeout = window.setTimeout(() => {
      button.classList.remove('is-copied');
      if (label && copyLabels.has(button)) label.textContent = copyLabels.get(button);
      copyLabels.delete(button);
      copyTimeouts.delete(button);
    }, 1700);

    copyTimeouts.set(button, timeout);
  }

  function resetCopiedState(button) {
    if (!button) return;
    const existing = copyTimeouts.get(button);
    if (existing) window.clearTimeout(existing);
    button.classList.remove('is-copied');
    if (copyLabels.has(button)) {
      const label = button.querySelector('span');
      if (label) label.textContent = copyLabels.get(button);
      copyLabels.delete(button);
    }
    copyTimeouts.delete(button);
  }

  /* ------------------------------------------------------------------
     Field validation + generation shell
     ------------------------------------------------------------------ */

  function setFieldError(input, errorElement, message) {
    if (input) {
      input.classList.add('has-error');
      input.setAttribute('aria-invalid', 'true');
    }
    if (errorElement) {
      errorElement.textContent = message;
      errorElement.classList.add('is-visible');
    }
  }

  function clearFieldError(input, errorElement) {
    if (input) {
      input.classList.remove('has-error');
      input.removeAttribute('aria-invalid');
    }
    if (errorElement) {
      errorElement.textContent = '';
      errorElement.classList.remove('is-visible');
    }
  }

  function validateTopic(input, errorElement) {
    const topic = cleanTopic(input.value);

    if (topic.length < 2) {
      setFieldError(input, errorElement, 'Please enter a topic with at least 2 characters.');
      input.focus();
      return '';
    }

    if (topic.length > 120) {
      setFieldError(input, errorElement, 'Please keep the topic to 120 characters or fewer.');
      input.focus();
      return '';
    }

    if (!/[\p{L}\p{N}]/u.test(topic)) {
      setFieldError(input, errorElement, 'Please include a word or number so there is something to work with.');
      input.focus();
      return '';
    }

    if (input.value !== topic) {
      input.value = topic;
      updateCounter(input);
    }

    clearFieldError(input, errorElement);
    return topic;
  }

  function showSkeleton(output, rows = 6) {
    const stack = makeElement('div', 'skeleton-stack');
    stack.setAttribute('aria-hidden', 'true');

    for (let index = 0; index < rows; index += 1) {
      const row = makeElement('div', 'skeleton-row');
      row.append(
        makeElement('span', 'skeleton-block skeleton-index'),
        makeElement('span', 'skeleton-block'),
        makeElement('span', 'skeleton-block skeleton-copy')
      );
      stack.appendChild(row);
    }

    output.replaceChildren(stack);
  }

  function showOutputError(output, message) {
    const wrapper = makeElement('div', 'output-error');
    const iconWrap = makeElement('span', 'output-error-icon');
    iconWrap.appendChild(makeIcon('alert'));
    const title = makeElement('h4', '', 'This draft hit a snag.');
    const text = makeElement('p', '', message);
    wrapper.append(iconWrap, title, text);
    output.replaceChildren(wrapper);
  }

  async function runGeneration(config) {
    const {
      button,
      output,
      panel,
      copyKind,
      outputLabel,
      loadingLabel,
      resultLabel,
      skeletonRows = 6,
      task,
      render,
      errorMessage = 'Something went wrong while building this draft. Please try again.'
    } = config;

    if (!formElementsExist([button, output, panel])) return;
    if (button.disabled) return;
    const creditCosts = {titles:2,description:3,hashtags:1,tags:2,thumbnails:4,planner:4};
    const creditCost = Number(config.creditCost) || creditCosts[copyKind] || 2;
    if (window.CKCredits && !window.CKCredits.consume(creditCost)) return;

    const label = button.querySelector('.btn-label');
    const originalLabel = label ? label.textContent : '';
    const copyButton = copyKind ? $(`[data-copy-all="${copyKind}"]`) : null;

    button.disabled = true;
    button.classList.add('is-loading');
    button.setAttribute('aria-busy', 'true');
    if (label) label.textContent = loadingLabel;
    panel.setAttribute('aria-busy', 'true');

    if (copyButton) {
      resetCopiedState(copyButton);
      copyButton.hidden = true;
    }

    showSkeleton(output, skeletonRows);

    try {
      await sleep(680 + Math.random() * 290);
      const data = task();
      if (outputLabel) {
        outputLabel.textContent = typeof resultLabel === 'function' ? resultLabel(data) : resultLabel;
      }
      render(data);
      panel.setAttribute('aria-busy', 'false');
      if (copyButton) copyButton.hidden = false;
    } catch (error) {
      console.error('CreatorKit generation error:', error);
      showOutputError(output, errorMessage);
      if (outputLabel) outputLabel.textContent = 'Unable to generate';
      panel.setAttribute('aria-busy', 'false');
      if (copyButton) copyButton.hidden = true;
    } finally {
      button.disabled = false;
      button.classList.remove('is-loading');
      button.setAttribute('aria-busy', 'false');
      if (label) label.textContent = originalLabel;
    }
  }

  function formElementsExist(elements) {
    return elements.every((element) => element instanceof HTMLElement);
  }

  /* ------------------------------------------------------------------
     Topic analysis helpers
     ------------------------------------------------------------------ */

  const STOP_WORDS = new Set([
    'a', 'an', 'and', 'are', 'as', 'at', 'be', 'but', 'by', 'can', 'could', 'did', 'do',
    'does', 'for', 'from', 'get', 'got', 'had', 'has', 'have', 'how', 'i', 'if', 'in',
    'into', 'is', 'it', 'its', 'just', 'me', 'more', 'my', 'of', 'on', 'or', 'our', 'out',
    'should', 'so', 'that', 'the', 'their', 'them', 'then', 'there', 'these', 'they', 'this',
    'to', 'up', 'was', 'we', 'were', 'what', 'when', 'where', 'which', 'who', 'why', 'will',
    'with', 'would', 'you', 'your'
  ]);

  function getTopicWords(topic) {
    return topic.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
  }

  function getMeaningfulWords(topic) {
    return getTopicWords(topic)
      .filter((word) => word.length > 1 && !STOP_WORDS.has(word))
      .filter((word, index, list) => list.indexOf(word) === index);
  }

  function pascalCase(value) {
    return value
      .split(/\s+/)
      .filter(Boolean)
      .map((part) => capitalizeFirst(part))
      .join('');
  }

  function parseKeywords(value) {
    return value
      .split(/[,;\n]+/)
      .map(cleanTopic)
      .filter(Boolean)
      .filter((keyword, index, list) => list.findIndex((item) => item.toLowerCase() === keyword.toLowerCase()) === index)
      .slice(0, 6);
  }

  /* ------------------------------------------------------------------
     Title generator
     ------------------------------------------------------------------ */

  const GENERIC_TITLE_TEMPLATES = [
    (topic) => `${topic}: A Practical Guide`,
    (topic) => `${topic} — What I Wish I Knew Sooner`,
    (topic) => `The Truth About ${topic}`,
    (topic) => `${topic} in 2026: What Actually Matters`,
    (topic) => `A Realistic Look at ${topic}`,
    (topic) => `${topic}: Start to Finish`,
    (topic) => `7 Tips for ${topic}`,
    (topic) => `Stop Overcomplicating ${topic}`,
    (topic) => `${topic}: Common Mistakes to Avoid`,
    (topic) => `${topic} — Explained Simply`,
    (topic) => `What Nobody Tells You About ${topic}`,
    (topic) => `${topic}: 5 Lessons From My First Attempt`,
    (topic) => `My Honest Thoughts on ${topic}`,
    (topic) => `${topic} for People Who Feel Behind`,
    (topic) => `I Tried ${topic} for a Week`,
    (topic) => `${topic}: Everything I’d Do Differently`,
    (topic) => `${topic}: The Honest Version`,
    (topic) => `${topic} — The Parts That Actually Matter`,
    (topic) => `The Beginner’s Guide to ${topic}`,
    (topic) => `The 10-Minute Guide to ${topic}`,
    (topic) => `What I Learned From ${topic}`,
    (topic) => `${topic}: What to Do First`
  ];

  const HOW_TO_TITLE_TEMPLATES = [
    (topic) => `${topic}: Step-by-Step`,
    (topic) => `${topic} — Even If You’re Starting From Zero`,
    (topic) => `${topic}: 7 Mistakes to Avoid`,
    (topic) => `The Fastest Way to Learn: ${topic}`,
    (topic) => `A Realistic Look at ${topic}`,
    (topic) => `${topic} — What I Wish I Knew Sooner`,
    (topic) => `${topic}: A Simple Framework`,
    (topic) => `Stop Overcomplicating: ${topic}`,
    (topic) => `The Truth About ${topic}`,
    (topic) => `${topic} in 2026`,
    (topic) => `Watch This Before You Try: ${topic}`,
    (topic) => `${topic}: Common Mistakes to Avoid`,
    (topic) => `${topic} — Explained in Plain English`,
    (topic) => `The 10-Minute Version of ${topic}`,
    (topic) => `${topic}: What Nobody Tells You`,
    (topic) => `How I’d Approach ${topic}`,
    (topic) => `${topic} for Complete Beginners`,
    (topic) => `${topic} — The Parts That Matter`,
    (topic) => `${topic}: A Better Starting Point`,
    (topic) => `My Honest Advice on ${topic}`
  ];

  function generateTitles(topic) {
    const cleaned = capitalizeFirst(topic.replace(/[.!?]+$/, '').trim());
    const startsLikeQuestion = /^(how|what|why|when|where|who|which|can|should|is|are|do|does|did|will|would|could)\b/i.test(cleaned);
    const templates = shuffle(startsLikeQuestion ? HOW_TO_TITLE_TEMPLATES : GENERIC_TITLE_TEMPLATES);
    const titles = [];
    const seen = new Set();

    templates.forEach((template) => {
      if (titles.length >= 10) return;
      const title = fitTitle(template(cleaned));
      const key = title.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      titles.push(title);
    });

    return titles;
  }

  function initTitleGenerator() {
    const form = $('#titleForm');
    if (!form) return;

    const input = $('#titleTopic');
    const error = $('#titleTopicError');
    const output = $('#titlesOutput');
    const panel = $('#titlesOutputPanel');
    const outputLabel = $('#titlesOutputLabel');
    const button = $('.generate-btn', form);

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const topic = validateTopic(input, error);
      if (!topic) return;

      await runGeneration({
        button,
        output,
        panel,
        copyKind: 'titles',
        outputLabel,
        loadingLabel: 'Generating titles…',
        resultLabel: '10 title ideas ready to edit',
        skeletonRows: 7,
        task: () => localizeOutput(generateTitles(topic), topic), 
        render: (titles) => {
          generated.titles = titles;
          renderTitleResults(output, titles);
        }
      });
    });
  }

  function renderTitleResults(output, titles) {
    const list = makeElement('ol', 'title-list');

    titles.forEach((title, index) => {
      const item = makeElement('li', 'title-item');
      const indexLabel = makeElement('span', 'title-index', String(index + 1).padStart(2, '0'));
      const text = makeElement('p', 'title-copy', title);
      const copyButton = makeElement('button', 'copy-icon-btn');
      copyButton.type = 'button';
      copyButton.dataset.copyText = title;
      copyButton.setAttribute('aria-label', `Copy title ${index + 1}: ${title}`);
      copyButton.title = 'Copy title';
      copyButton.append(makeIcon('copy', 'copy-icon'), makeIcon('check', 'check-icon'));
      item.append(indexLabel, text, copyButton);
      list.appendChild(item);
    });

    output.replaceChildren(list);
  }

  /* ------------------------------------------------------------------
     Description generator
     ------------------------------------------------------------------ */

  function generateDescription(topic, keywords) {
    const displayTopic = capitalizeFirst(topic.replace(/[.!?]+$/, ''));
    const keywordList = keywords.length ? keywords : [];
    const hashtags = generateHashtags(`${topic} ${keywordList.join(' ')}`, 5);

    const learningPoints = [];
    if (keywordList.length) {
      keywordList.slice(0, 4).forEach((keyword) => {
        learningPoints.push(`• A practical look at ${keyword}`);
      });
    } else {
      learningPoints.push(
        `• The core idea behind ${displayTopic.toLowerCase()}`,
        '• A simple process you can follow',
        '• Common mistakes to avoid',
        '• How to adapt this to your own setup'
      );
    }
    learningPoints.push('• Where to go next after this video');

    const chapterSubjects = keywordList.length
      ? ['Intro', ...keywordList.slice(0, 4).map(capitalizeFirst), 'Final thoughts']
      : ['Intro', 'The big picture', 'A simple walkthrough', 'Common mistakes', 'Next steps', 'Final thoughts'];
    const chapterTimes = ['00:00', '00:45', '02:15', '04:00', '06:30', '08:45', '10:30'];
    const chapters = chapterSubjects.map((subject, index) => {
      return `${chapterTimes[index] || `${String(index * 2).padStart(2, '0')}:00`} — ${subject}`;
    });

    const paragraphs = [
      `In this video, we explore ${displayTopic}.`,
      'Whether you are starting from scratch or looking for a better approach, this walkthrough is built around practical ideas you can use right away.',
      '',
      'WHAT YOU’LL LEARN',
      ...learningPoints,
      '',
      'SUGGESTED CHAPTERS (edit these to match your video)',
      ...chapters,
      '',
      'RESOURCES & LINKS',
      '• Add the main resource or link mentioned in this video',
      '• Add any tools, templates or references here',
      '• Add your social links here',
      '',
      'CONNECT',
      'Subscribe for more practical creator content: [add your channel link]',
      '',
      'If this video helped, leave a like and share it with someone working on the same thing.',
      '',
      'HASHTAGS',
      hashtags.join(' ')
    ];

    return paragraphs.join('\n');
  }

  function initDescriptionGenerator() {
    const form = $('#descriptionForm');
    if (!form) return;

    const topicInput = $('#descriptionTopic');
    const keywordsInput = $('#descriptionKeywords');
    const error = $('#descriptionTopicError');
    const output = $('#descriptionOutput');
    const panel = $('#descriptionOutputPanel');
    const outputLabel = $('#descriptionOutputLabel');
    const button = $('.generate-btn', form);

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const topic = validateTopic(topicInput, error);
      if (!topic) return;
      const keywords = parseKeywords(keywordsInput.value);

      await runGeneration({
        button,
        output,
        panel,
        copyKind: 'description',
        outputLabel,
        loadingLabel: 'Writing description…',
        resultLabel: 'Structured description draft',
        skeletonRows: 7,
        task: () => localizeOutput(generateDescription(topic, keywords), topic + ' ' + keywords), 
        render: (description) => {
          generated.description = description;
          renderDescription(output, description);
          if (outputLabel) {
            outputLabel.textContent = `Description draft • ${description.length.toLocaleString()} characters`;
          }
        }
      });
    });
  }

  function renderDescription(output, description) {
    const layout = makeElement('div', 'description-layout');
    const preview = makeElement('div', 'description-preview', description);
    const meta = makeElement('div', 'description-meta');
    meta.append(
      makeElement('span', '', 'Editable plain-text draft'),
      makeElement('span', '', `${description.length.toLocaleString()} / 5,000 chars`)
    );
    layout.append(preview, meta);
    output.replaceChildren(layout);
  }

  /* ------------------------------------------------------------------
     Hashtag generator
     ------------------------------------------------------------------ */

  const HASHTAG_FALLBACKS = [
    'YouTube', 'YouTubeTips', 'CreatorTips', 'ContentCreator', 'VideoCreator',
    'Tutorial', 'HowTo', 'LearnOnYouTube', 'ContentStrategy', 'CreativeProcess',
    'YouTubeChannel', 'VideoTips', 'CreatorEconomy', 'MakeBetterVideos', 'CreatorCommunity'
  ];

  function normalizeHashtag(value) {
    const parts = value
      .trim()
      .split(/\s+/)
      .map((part) => part.replace(/[^\p{L}\p{N}]/gu, ''))
      .filter(Boolean);

    if (!parts.length) return '';

    const camelCase = parts
      .map((part, index) => (index === 0 ? capitalizeFirst(part) : capitalizeFirst(part.toLowerCase())))
      .join('');

    if (camelCase.length < 3) return '';
    const tag = `#${camelCase}`;
    return tag.length <= 32 ? tag : '';
  }

  function generateHashtags(topic, count = 15) {
    const words = getTopicWords(topic);
    const meaningful = getMeaningfulWords(topic);
    const candidates = [];

    const add = (raw) => {
      const tag = normalizeHashtag(raw);
      if (!tag) return;
      if (candidates.some((item) => item.toLowerCase() === tag.toLowerCase())) return;
      candidates.push(tag);
    };

    if (meaningful.length) {
      add(meaningful.slice(0, 4).join(' '));
      meaningful.slice(0, 5).forEach((word) => add(word));

      for (let index = 0; index < Math.min(meaningful.length - 1, 4); index += 1) {
        add(`${meaningful[index]} ${meaningful[index + 1]}`);
      }

      const firstTwo = meaningful.slice(0, 2).join(' ');
      add(`${firstTwo} tips`);
      add(`${firstTwo} tutorial`);
    }

    if (!meaningful.length && words.length) {
      add(words.slice(0, 3).join(' '));
    }

    HASHTAG_FALLBACKS.forEach(add);

    return candidates.slice(0, count);
  }

  function initHashtagGenerator() {
    const form = $('#hashtagsForm');
    if (!form) return;

    const input = $('#hashtagsTopic');
    const error = $('#hashtagsTopicError');
    const output = $('#hashtagsOutput');
    const panel = $('#hashtagsOutputPanel');
    const outputLabel = $('#hashtagsOutputLabel');
    const button = $('.generate-btn', form);

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const topic = validateTopic(input, error);
      if (!topic) return;

      await runGeneration({
        button,
        output,
        panel,
        copyKind: 'hashtags',
        outputLabel,
        loadingLabel: 'Building hashtags…',
        resultLabel: '15 hashtags ready to copy',
        skeletonRows: 6,
        task: () => localizeOutput(generateHashtags(topic, 15), topic), 
        render: (hashtags) => {
          generated.hashtags = hashtags;
          renderHashtags(output, hashtags);
          if (outputLabel) outputLabel.textContent = `${hashtags.length} hashtags ready to copy`;
        }
      });
    });
  }

  function renderHashtags(output, hashtags) {
    const cloud = makeElement('div', 'chip-cloud');

    hashtags.forEach((hashtag) => {
      const chip = makeElement('button', 'hashtag-chip');
      chip.type = 'button';
      chip.dataset.copyText = hashtag;
      chip.setAttribute('aria-label', `Copy hashtag ${hashtag}`);
      chip.title = `Copy ${hashtag}`;
      chip.appendChild(makeElement('span', '', hashtag));
      chip.append(makeIcon('copy', 'copy-icon'), makeIcon('check', 'check-icon'));
      cloud.appendChild(chip);
    });

    output.replaceChildren(cloud);
  }

  /* ------------------------------------------------------------------
     YouTube tag generator
     ------------------------------------------------------------------ */

  function generateTags(topic) {
    const base = cleanTopic(topic).replace(/[.!?]+$/, '').toLowerCase();
    const meaningful = getMeaningfulWords(topic);
    const candidates = [];

    const add = (raw) => {
      const tag = cleanTopic(String(raw).toLowerCase());
      if (tag.length < 2 || tag.length > 60) return;
      if (candidates.some((item) => item.toLowerCase() === tag)) return;
      candidates.push(tag);
    };

    add(base);
    if (!/^how\b/i.test(base)) add(`how to ${base}`);
    add(`${base} tutorial`);
    add(`${base} tips`);
    add(`${base} for beginners`);
    add(`${base} guide`);
    add(`${base} 2026`);
    add(`${base} step by step`);
    add(`${base} explained`);
    add(`${base} mistakes`);
    add(`best ${base}`);
    add(`${base} ideas`);

    if (meaningful.length) {
      add(meaningful.join(' '));
      add(meaningful.slice(0, 2).join(' '));
      meaningful.slice(0, 4).forEach((word) => add(word));
      add(`${meaningful.slice(0, 2).join(' ')} tutorial`);
      add(`${meaningful.slice(0, 2).join(' ')} tips`);
    }

    [
      'youtube', 'youtube tutorial', 'youtube tips', 'creator tips', 'content creator',
      'video tutorial', 'learn on youtube', 'video creator', 'content creation',
      'creative workflow', 'youtube creator', 'make better videos'
    ].forEach(add);

    const selected = [];
    let characterCount = 0;

    for (const tag of candidates) {
      const addition = (selected.length ? 2 : 0) + tag.length;
      if (characterCount + addition > 500) continue;
      selected.push(tag);
      characterCount += addition;
      if (selected.length >= 28) break;
    }

    return selected;
  }

  function initTagGenerator() {
    const form = $('#tagsForm');
    if (!form) return;

    const input = $('#tagsTopic');
    const error = $('#tagsTopicError');
    const output = $('#tagsOutput');
    const panel = $('#tagsOutputPanel');
    const outputLabel = $('#tagsOutputLabel');
    const button = $('.generate-btn', form);

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const topic = validateTopic(input, error);
      if (!topic) return;

      await runGeneration({
        button,
        output,
        panel,
        copyKind: 'tags',
        outputLabel,
        loadingLabel: 'Building tag set…',
        resultLabel: 'Search tags ready to copy',
        skeletonRows: 6,
        task: () => localizeOutput(generateTags(topic), topic), 
        render: (tags) => {
          generated.tags = tags;
          renderTags(output, tags);
          const chars = tags.join(', ').length;
          if (outputLabel) outputLabel.textContent = `${tags.length} search tags • ${chars} / 500 characters`;
        }
      });
    });
  }

  function renderTags(output, tags) {
    const cloud = makeElement('div', 'chip-cloud');
    tags.forEach((tag) => {
      const chip = makeElement('span', 'tag-chip', tag);
      cloud.appendChild(chip);
    });

    const combined = tags.join(', ');
    const percentage = Math.min(100, (combined.length / 500) * 100);
    const summary = makeElement('div', 'tag-summary');
    const row = makeElement('div', 'tag-summary-row');
    row.append(
      makeElement('span', '', `${tags.length} tags • comma-separated`),
      makeElement('span', '', `${combined.length} / 500 characters`)
    );

    const meter = makeElement('div', 'tag-meter');
    const meterFill = makeElement('span');
    meterFill.style.width = `${percentage}%`;
    meter.appendChild(meterFill);
    summary.append(row, meter);

    output.replaceChildren(cloud, summary);
  }

  /* ------------------------------------------------------------------
     Thumbnail concept generator
     ------------------------------------------------------------------ */

  function generateThumbnails(topic) {
    const meaningful = getMeaningfulWords(topic);
    const subject = (meaningful.slice(0, 2).join(' ') || 'YOUR TOPIC').toUpperCase();
    const primary = (meaningful[0] || 'IDEA').toUpperCase();

    return [
      {
        name: 'The bold statement',
        text: `${subject} MADE SIMPLE`,
        background: 'Deep navy-to-violet gradient with a soft spotlight behind the subject and a subtle grain texture.',
        composition: 'Subject on the right third. Large two-line text on the left with one accent word in electric blue. Keep the edges dark and uncluttered.',
        palette: ['#080b18', '#6a8dff', '#b56cff', '#f5f7ff'],
        theme: 1
      },
      {
        name: 'The honest close-up',
        text: 'THE HONEST TRUTH',
        background: 'Moody charcoal backdrop with a blue rim light from the left and a faint atmospheric haze.',
        composition: 'Tight crop of a face or hands, focused expression, small text block in the top-left with a thin underline. Add one circled detail.',
        palette: ['#111420', '#314d8f', '#8ba5ff', '#f2f5ff'],
        theme: 2
      },
      {
        name: 'The split decision',
        text: 'BEFORE / AFTER',
        background: 'Muted slate on the left, saturated blue-violet on the right, divided by a crisp 4px white line.',
        composition: 'Duplicate the subject on both sides in a matching pose. Two small labels, plus one arrow or bracket pointing to the key improvement.',
        palette: ['#272b38', '#40507a', '#8b5cf6', '#ffffff'],
        theme: 3
      },
      {
        name: 'The number hook',
        text: '5 THINGS',
        background: 'Almost-black background with a giant outlined number and soft blue light streaks in the lower corner.',
        composition: 'Oversized number behind the subject. Subject on the right half. Keep the top-left clear for the text and use one bright accent shape.',
        palette: ['#05070d', '#1c2a57', '#6a8dff', '#a56bff'],
        theme: 4
      },
      {
        name: 'The clean setup',
        text: `THE ${primary} SETUP`,
        background: 'Deep navy flat-lay surface with two or three relevant props and one diagonal band of warm light.',
        composition: 'Overhead shot with objects arranged on a diagonal. Put the text in the upper third and highlight one item with a circular outline.',
        palette: ['#0b1022', '#1b3b68', '#6a8dff', '#ef7ac8'],
        theme: 5
      }
    ];
  }

  function formatThumbnailConcept(concept, index) {
    return [
      `${index + 1}. ${concept.name}`,
      `Suggested text: ${concept.text}`,
      `Background: ${concept.background}`,
      `Composition: ${concept.composition}`,
      `Palette: ${concept.palette.join(', ')}`
    ].join('\n');
  }

  function initThumbnailGenerator() {
    const form = $('#thumbnailsForm');
    if (!form) return;

    const input = $('#thumbnailsTopic');
    const error = $('#thumbnailsTopicError');
    const output = $('#thumbnailsOutput');
    const panel = $('#thumbnailsOutputPanel');
    const outputLabel = $('#thumbnailsOutputLabel');
    const button = $('.generate-btn', form);

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const topic = validateTopic(input, error);
      if (!topic) return;

      await runGeneration({
        button,
        output,
        panel,
        copyKind: 'thumbnails',
        outputLabel,
        loadingLabel: 'Sketching concepts…',
        resultLabel: '5 visual directions ready',
        skeletonRows: 5,
        task: () => localizeOutput(generateThumbnails(topic), topic), 
        render: (concepts) => {
          generated.thumbnails = concepts;
          renderThumbnails(output, concepts);
          if (outputLabel) outputLabel.textContent = '5 visual directions ready';
        }
      });
    });
  }

  function renderThumbnails(output, concepts) {
    const list = makeElement('div', 'thumb-concept-list');

    concepts.forEach((concept, index) => {
      const card = makeElement('article', 'thumb-card');

      const visual = makeElement('div', `thumb-visual thumb-theme-${concept.theme}`);
      visual.appendChild(makeElement('span', '', concept.text));

      const info = makeElement('div', 'thumb-info');
      const head = makeElement('div', 'thumb-info-head');
      const title = makeElement('strong', '', `${String(index + 1).padStart(2, '0')} · ${concept.name}`);

      const copyButton = makeElement('button', 'copy-icon-btn');
      copyButton.type = 'button';
      copyButton.dataset.copyText = formatThumbnailConcept(concept, index);
      copyButton.setAttribute('aria-label', `Copy thumbnail concept ${index + 1}: ${concept.name}`);
      copyButton.title = 'Copy concept';
      copyButton.append(makeIcon('copy', 'copy-icon'), makeIcon('check', 'check-icon'));
      head.append(title, copyButton);

      const details = document.createElement('dl');
      details.className = 'thumb-details';

      const detailRows = [
        ['Text', concept.text],
        ['Background', concept.background],
        ['Composition', concept.composition]
      ];

      detailRows.forEach(([label, value]) => {
        const row = makeElement('div', 'thumb-detail');
        row.append(makeElement('dt', '', label), makeElement('dd', '', value));
        details.appendChild(row);
      });

      const palette = makeElement('div', 'thumb-palette');
      palette.setAttribute('aria-label', 'Suggested color palette');
      concept.palette.forEach((color) => {
        const swatch = makeElement('span');
        swatch.style.backgroundColor = color;
        swatch.title = color;
        palette.appendChild(swatch);
      });

      info.append(head, details, palette);
      card.append(visual, info);
      list.appendChild(card);
    });

    output.replaceChildren(list);
  }

  /* ------------------------------------------------------------------
     Planner
     ------------------------------------------------------------------ */

  function createPlannerId() {
    return `idea_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  }

  function initFieldErrorHandling() {
    document.addEventListener('input', (event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      if (!target.matches('input, textarea')) return;

      const field = target.closest('.field');
      if (!field) return;

      const describedBy = target.getAttribute('aria-describedby') || '';
      const errorId = describedBy.split(/\s+/).find((id) => id.endsWith('Error'));
      const errorElement = errorId ? document.getElementById(errorId) : field.querySelector('.field-error');

      if (errorElement && errorElement.classList.contains('is-visible')) {
        clearFieldError(target, errorElement);
      }
    });
  }

  function initPlanner() {
    const form = $('#plannerForm');
    const list = $('#plannerList');
    const titleInput = $('#plannerTitle');
    const notesInput = $('#plannerNotes');
    const titleError = $('#plannerTitleError');
    const clearButton = $('#clearCompletedBtn');
    if (!form || !list || !titleInput) return;

    storageAvailable = detectStorage();
    applyStorageState();

    plannerIdeas = loadPlanner();
    renderPlanner();
    updatePlannerSavedLabel(plannerIdeas.length ? 'Loaded from this browser' : 'Ready');

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const title = cleanTopic(titleInput.value);

      if (title.length < 3) {
        setFieldError(titleInput, titleError, 'Give your idea a title with at least 3 characters.');
        titleInput.focus();
        return;
      }

      if (plannerIdeas.length >= MAX_IDEAS) {
        showToast(`Your planner is full (${MAX_IDEAS} ideas). Delete one before adding another.`, 'error');
        return;
      }

      if (plannerIdeas.some((idea) => idea.title.toLowerCase() === title.toLowerCase())) {
        setFieldError(titleInput, titleError, 'That idea is already in your planner.');
        titleInput.focus();
        return;
      }

      clearFieldError(titleInput, titleError);

      plannerIdeas.unshift({
        id: createPlannerId(),
        title: title.slice(0, 100),
        notes: cleanTopic(notesInput ? notesInput.value : '').slice(0, 240),
        done: false,
        createdAt: Date.now()
      });

      persistPlanner();
      renderPlanner();
      resetClearCompletedButton();

      form.reset();
      updateCounter(titleInput);
      if (notesInput) updateCounter(notesInput);
      titleInput.focus();
      showToast('Idea added to your planner.');

      if (list.scrollTop > 0) list.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    });

    titleInput.addEventListener('input', () => {
      if (titleInput.classList.contains('has-error')) clearFieldError(titleInput, titleError);
    });

    if (clearButton) {
      clearButton.addEventListener('click', handleClearCompleted);
    }

    list.addEventListener('change', (event) => {
      const checkbox = event.target;
      if (!(checkbox instanceof HTMLInputElement)) return;
      if (checkbox.dataset.action !== 'toggle') return;

      const item = checkbox.closest('.planner-item');
      if (!item) return;
      const idea = plannerIdeas.find((entry) => entry.id === item.dataset.id);
      if (!idea) return;

      idea.done = checkbox.checked;
      persistPlanner();
      renderPlanner();
      resetClearCompletedButton();

      const restoredItem = $$('.planner-item', list).find((element) => element.dataset.id === idea.id);
      const restoredCheckbox = restoredItem ? $('input[data-action="toggle"]', restoredItem) : null;
      if (restoredCheckbox) restoredCheckbox.focus({ preventScroll: true });
    });

    list.addEventListener('click', (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;
      const deleteButton = target.closest('[data-action="delete"]');
      if (!deleteButton) return;

      const item = deleteButton.closest('.planner-item');
      const idea = item ? plannerIdeas.find((entry) => entry.id === item.dataset.id) : null;
      if (!idea) return;

      plannerIdeas = plannerIdeas.filter((entry) => entry.id !== idea.id);
      persistPlanner();
      renderPlanner();
      resetClearCompletedButton();
      showToast('Idea removed from your planner.');
    });

    window.addEventListener('storage', (event) => {
      if (event.key !== null && event.key !== STORAGE_KEY) return;
      storageAvailable = detectStorage();
      applyStorageState();
      plannerIdeas = loadPlanner();
      renderPlanner();
      updatePlannerSavedLabel('Synced from another tab');
    });
  }

  function detectStorage() {
    try {
      const testKey = '__creatorkit_storage_test__';
      window.localStorage.setItem(testKey, '1');
      window.localStorage.removeItem(testKey);
      return true;
    } catch (error) {
      return false;
    }
  }

  function loadPlanner() {
    let raw = null;

    try {
      raw = window.localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      storageAvailable = false;
      applyStorageState();
      return [];
    }

    if (!raw) return [];

    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];

      const normalized = [];
      parsed.slice(0, MAX_IDEAS).forEach((entry) => {
        const idea = normalizePlannerIdea(entry);
        if (idea) normalized.push(idea);
      });
      return normalized;
    } catch (error) {
      // Ignore malformed saved data rather than breaking the planner.
      return [];
    }
  }

  function normalizePlannerIdea(raw) {
    if (!raw || typeof raw !== 'object') return null;

    const title = typeof raw.title === 'string' ? cleanTopic(raw.title).slice(0, 100) : '';
    if (!title) return null;

    const notes = typeof raw.notes === 'string' ? cleanTopic(raw.notes).slice(0, 240) : '';
    const createdAtValue = Number(raw.createdAt);

    return {
      id: typeof raw.id === 'string' && raw.id ? raw.id : createPlannerId(),
      title,
      notes,
      done: raw.done === true || raw.completed === true,
      createdAt: Number.isFinite(createdAtValue) && createdAtValue > 0 ? createdAtValue : Date.now()
    };
  }

  function persistPlanner() {
    if (!storageAvailable) {
      updatePlannerSavedLabel('Not saved — storage unavailable');
      return false;
    }

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(plannerIdeas));
      updatePlannerSavedLabel();
      return true;
    } catch (error) {
      storageAvailable = false;
      applyStorageState();
      updatePlannerSavedLabel('Not saved — storage unavailable');
      showToast('Browser storage is full or unavailable. This idea will last until you close the tab.', 'error');
      return false;
    }
  }

  function applyStorageState() {
    const warning = $('#plannerStorageWarning');
    if (warning) warning.hidden = storageAvailable;
  }

  function updatePlannerSavedLabel(text) {
    const label = $('#plannerUpdatedLabel');
    if (!label) return;

    if (typeof text === 'string' && text) {
      label.textContent = text;
      return;
    }

    label.textContent = `Saved ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  }

  function renderPlanner() {
    const list = $('#plannerList');
    if (!list) return;

    const total = plannerIdeas.length;
    const done = plannerIdeas.filter((idea) => idea.done).length;
    const active = total - done;

    const totalLabel = $('#plannerTotal');
    const activeLabel = $('#plannerActive');
    const doneLabel = $('#plannerDone');
    const sidebarCount = $('#plannerSidebarCount');

    if (totalLabel) totalLabel.textContent = String(total);
    if (activeLabel) activeLabel.textContent = String(active);
    if (doneLabel) doneLabel.textContent = String(done);
    if (sidebarCount) sidebarCount.textContent = String(total);

    const empty = $('#plannerEmpty');
    if (empty) empty.hidden = total > 0;

    const existingItems = $('.planner-items', list);
    if (existingItems) existingItems.remove();

    if (total > 0) {
      const container = makeElement('div', 'planner-items');
      plannerIdeas.forEach((idea) => container.appendChild(createPlannerItem(idea)));
      list.appendChild(container);
    }

    const clearButton = $('#clearCompletedBtn');
    if (clearButton) clearButton.hidden = done === 0;
  }

  function createPlannerItem(idea) {
    const item = makeElement('article', `planner-item${idea.done ? ' is-done' : ''}`);
    item.dataset.id = idea.id;

    const checkLabel = makeElement('label', 'planner-check');
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = idea.done;
    checkbox.dataset.action = 'toggle';
    checkbox.setAttribute('aria-label', idea.done ? `Mark "${idea.title}" as in progress` : `Mark "${idea.title}" complete`);
    const box = makeElement('span');
    box.setAttribute('aria-hidden', 'true');
    checkLabel.append(checkbox, box);

    const main = makeElement('div', 'planner-item-main');
    main.appendChild(makeElement('span', 'planner-item-title', idea.title));

    if (idea.notes) {
      main.appendChild(makeElement('p', 'planner-item-notes', idea.notes));
    }

    const meta = makeElement('div', 'planner-item-meta');
    meta.append(
      makeElement('span', '', idea.done ? 'Completed' : 'In progress'),
      makeElement('span', '', formatIdeaDate(idea.createdAt))
    );
    main.appendChild(meta);

    const deleteButton = makeElement('button', 'planner-delete');
    deleteButton.type = 'button';
    deleteButton.dataset.action = 'delete';
    deleteButton.setAttribute('aria-label', `Delete idea: ${idea.title}`);
    deleteButton.title = 'Delete idea';
    deleteButton.appendChild(makeIcon('trash'));

    item.append(checkLabel, main, deleteButton);
    return item;
  }

  function formatIdeaDate(timestamp) {
    const date = new Date(timestamp);
    if (Number.isNaN(date.getTime())) return 'Added recently';

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const startOfDate = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
    const daysAgo = Math.round((startOfToday - startOfDate) / 86400000);

    if (daysAgo <= 0) return 'Added today';
    if (daysAgo === 1) return 'Added yesterday';
    return `Added ${date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`;
  }

  function handleClearCompleted() {
    const completedCount = plannerIdeas.filter((idea) => idea.done).length;
    if (!completedCount) {
      showToast('There are no completed ideas to clear.', 'error');
      resetClearCompletedButton();
      return;
    }

    if (!clearCompletedArmed) {
      clearCompletedArmed = true;
      const button = $('#clearCompletedBtn');
      const label = $('#clearCompletedLabel');
      if (button) button.classList.add('is-confirming');
      if (label) label.textContent = `Clear ${completedCount}? Click again`;
      clearCompletedTimer = window.setTimeout(resetClearCompletedButton, 4200);
      return;
    }

    plannerIdeas = plannerIdeas.filter((idea) => !idea.done);
    resetClearCompletedButton();
    persistPlanner();
    renderPlanner();
    showToast(`${completedCount} completed ${completedCount === 1 ? 'idea' : 'ideas'} cleared.`);
  }

  function resetClearCompletedButton() {
    if (clearCompletedTimer) {
      window.clearTimeout(clearCompletedTimer);
      clearCompletedTimer = null;
    }
    clearCompletedArmed = false;

    const button = $('#clearCompletedBtn');
    const label = $('#clearCompletedLabel');
    if (button) button.classList.remove('is-confirming');
    if (label) label.textContent = 'Clear completed';
  }

  /* ------------------------------------------------------------------
     FAQ + footer
     ------------------------------------------------------------------ */

  function initFaqBehaviour() {
    const items = $$('.faq-item');
    if (!items.length) return;

    items.forEach((item) => {
      item.addEventListener('toggle', () => {
        if (!item.open) return;
        items.forEach((other) => {
          if (other !== item && other.open) other.open = false;
        });
      });
    });
  }

  function initFooterYear() {
    const year = $('#currentYear');
    if (!year) return;
    year.textContent = String(new Date().getFullYear());
  }
/* CreatorKit Supabase Authentication — public homepage, gated studio */
async function initCreatorKitAuth() {
  const SUPABASE_URL = 'https://bjnpqatguryhgpeizmsr.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_4_OinnziMLA4Orl3_cn9rQ_9HhMyLvP';

  // Ensure the Supabase SDK is available before wiring any sign-in buttons.
  async function ensureSupabaseLoaded() {
    if (window.supabase) return true;
    const sources = [
      'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2',
      'https://unpkg.com/@supabase/supabase-js@2'
    ];
    for (const src of sources) {
      const loaded = await new Promise((resolve) => {
        const script = document.createElement('script');
        script.src = src;
        script.async = true;
        script.onload = () => resolve(!!window.supabase);
        script.onerror = () => resolve(false);
        document.head.appendChild(script);
      });
      if (loaded && window.supabase) return true;
    }
    return false;
  }

  if (!(await ensureSupabaseLoaded())) {
    console.error('CreatorKit authentication library did not load from the available CDNs.');
    const heroLabel = document.getElementById('ck-hero-cta-label');
    if (heroLabel) heroLabel.textContent = 'Sign-in temporarily unavailable';
    return;
  }

  const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  let currentSession = null;
  let currentPlan = 'free';
  let currentSubscriptionExpires = null;
  let isCreatorKitAdmin = false;
  let signup = false;
  let pendingToolAction = false;

  const navActions = document.querySelector('.nav-actions');
  if (navActions) {
    const authActions = document.createElement('div');
    authActions.className = 'ck-nav-auth';
    authActions.innerHTML = '<button type="button" class="btn btn-ghost btn-sm" id="ck-login-open">Log in</button><button type="button" class="btn btn-primary btn-sm" id="ck-signup-open">Sign up</button>';
    navActions.insertBefore(authActions, navActions.firstChild);
  }

  const authActions = navActions ? navActions.querySelector('.ck-nav-auth') : null;

  const root = document.createElement('div');
  root.id = 'ck-auth-root';
  root.innerHTML = `
    <style>
      .ck-nav-auth{display:flex;align-items:center;gap:8px;margin-right:10px}
      #ck-auth-root{position:fixed;inset:0;z-index:100000;display:none;place-items:center;padding:20px;background:rgba(3,5,12,.78);backdrop-filter:blur(10px);font-family:inherit}
      #ck-auth-root.is-open{display:grid}
      .ck-auth-card{position:relative;width:min(100%,410px);padding:30px;box-sizing:border-box;border:1px solid var(--border, #29334c);border-radius:18px;background:var(--surface, #111827);color:var(--text, #fff);box-shadow:0 24px 80px #0009}
      .ck-auth-card h2{margin:0 0 8px;text-align:center}
      .ck-auth-card p{color:var(--text-muted,#aab4ca);text-align:center}
      .ck-auth-card input{width:100%;padding:13px;margin:8px 0;box-sizing:border-box;border-radius:9px;border:1px solid var(--border,#39445d);background:var(--bg,#080b18);color:inherit}
      .ck-auth-card button{cursor:pointer}
      .ck-oauth-options{display:grid;gap:9px;margin:20px 0 16px}
      .ck-oauth-btn{display:flex;align-items:center;justify-content:center;gap:11px;width:100%;min-height:44px;padding:10px 14px;border:1px solid var(--border,#dbe2ef);border-radius:10px;background:var(--surface-2,#fff);color:var(--text,#182033);font-family:inherit;font-size:14px;font-weight:600;transition:border-color .2s,transform .2s}
      .ck-oauth-btn:hover{border-color:var(--accent,#7c72ff);transform:translateY(-1px)}
      .ck-oauth-mark{display:inline-grid;place-items:center;width:22px;height:22px;font-size:13px;font-weight:800}
      .ck-google-mark{color:#4285f4}.ck-github-mark{font-size:10px;color:inherit}.ck-apple-mark{font-size:18px;color:inherit}.ck-discord-mark{color:#5865f2}
      .ck-auth-divider{display:flex;align-items:center;gap:10px;margin:18px 0;color:var(--text-muted,#8a94a8);font-size:10px;font-weight:700;letter-spacing:.09em}
      .ck-auth-divider:before,.ck-auth-divider:after{content:"";height:1px;flex:1;background:var(--border,#dbe2ef)}
      .ck-auth-card .ck-auth-submit{width:100%;margin-top:12px}
      .ck-auth-close{position:absolute;right:12px;top:10px;border:0;background:transparent;color:inherit;font-size:24px}
      .ck-auth-switch{display:block;width:100%;margin-top:12px;padding:10px;border:0;background:transparent;color:var(--accent,#8da2ff)}
      #ck-auth-message{min-height:20px;font-size:13px}
      body.ck-auth-locked #studio{position:relative}
      .tool-tab[data-ck-locked="true"]{opacity:.62;position:relative}
      .tool-tab .ck-plan-lock{display:inline-flex;align-items:center;gap:4px;margin-left:6px;padding:2px 6px;border-radius:20px;background:rgba(125,110,255,.13);color:#9b8cff;font-size:10px;font-weight:800;letter-spacing:.03em}
      @media(max-width:640px){.ck-nav-auth{gap:5px;margin-right:4px}.ck-nav-auth .btn{padding:8px 10px;font-size:12px}}
    </style>
    <div class="ck-auth-card" role="dialog" aria-modal="true" aria-labelledby="ck-auth-heading">
      <button type="button" class="ck-auth-close" id="ck-auth-close" aria-label="Close">×</button>
      <h2 id="ck-auth-heading">Welcome back</h2>
      <p id="ck-auth-subtitle">Log in to unlock CreatorKit tools.</p>
      <div class="ck-oauth-options">
        <button type="button" class="ck-oauth-btn" data-oauth-provider="google"><span class="ck-oauth-mark ck-google-mark">G</span>Continue with Google</button>
        <button type="button" class="ck-oauth-btn" data-oauth-provider="github"><span class="ck-oauth-mark ck-github-mark">GH</span>Continue with GitHub</button>
        <button type="button" class="ck-oauth-btn" data-oauth-provider="apple"><span class="ck-oauth-mark ck-apple-mark">●</span>Continue with Apple</button>
        <button type="button" class="ck-oauth-btn" data-oauth-provider="discord"><span class="ck-oauth-mark ck-discord-mark">D</span>Continue with Discord</button>
      </div>
      <div class="ck-auth-divider"><span>OR CONTINUE WITH EMAIL</span></div>
      <form id="ck-auth-form">
        <input id="ck-auth-email" type="email" placeholder="Email address" autocomplete="email" required>
        <input id="ck-auth-password" type="password" placeholder="Password (minimum 6 characters)" minlength="6" autocomplete="current-password" required>
        <button class="btn btn-primary ck-auth-submit" id="ck-auth-submit" type="submit">Log in</button>
      </form>
      <button class="ck-auth-switch" id="ck-auth-switch" type="button">New here? Create an account</button>
      <p id="ck-auth-message" aria-live="polite"></p>
    </div>
  `;

  document.body.appendChild(root);

  // Upgrade modal for plan-locked tools.
  const upgradeRoot = document.createElement('div');
  upgradeRoot.id = 'ck-upgrade-root';
  upgradeRoot.innerHTML = `
    <style>
      #ck-upgrade-root{position:fixed;inset:0;z-index:100001;display:none;place-items:center;padding:22px;background:rgba(28,31,57,.58);backdrop-filter:blur(9px);font-family:inherit;overflow-y:auto}
      #ck-upgrade-root.is-open{display:grid}
      .ck-upgrade-card{position:relative;width:min(100%,800px);margin:auto;padding:34px;border:1px solid #e8e4ff;border-radius:26px;background:linear-gradient(145deg,#fff 0%,#faf9ff 58%,#fffaf2 100%);color:#151a35;box-shadow:0 30px 100px rgba(24,19,65,.28);overflow:visible}
      .ck-upgrade-close{position:absolute;right:17px;top:16px;width:38px;height:38px;border:0;border-radius:50%;background:#f0effb;color:#45436a;font-size:24px;cursor:pointer}
      .ck-upgrade-hero{text-align:center;margin:0 auto 25px;max-width:560px}
      .ck-upgrade-crown{display:grid;place-items:center;width:66px;height:66px;margin:0 auto 13px;border-radius:22px;background:linear-gradient(145deg,#eee8ff,#dcd0ff);font-size:36px;box-shadow:0 12px 30px #7650e52b}
      .ck-upgrade-kicker{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:30px;background:#f0eaff;color:#6941d9;font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase}
      .ck-upgrade-hero h2{margin:12px 0 8px;font-size:clamp(25px,4vw,36px);line-height:1.12;letter-spacing:-.04em;color:#171b38}
      .ck-upgrade-hero p{margin:0;color:#626985;font-size:15px;line-height:1.55}
      .ck-upgrade-plans{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
      .ck-upgrade-plan{position:relative;display:flex;flex-direction:column;padding:22px;border:1px solid #ded8ff;border-radius:19px;background:#fff;min-width:0}
      .ck-upgrade-plan.is-pro{border:2px solid #8955f6;background:linear-gradient(150deg,#fff,#f7f2ff)}
      .ck-upgrade-plan.is-premium{border-color:#f3dba9;background:linear-gradient(150deg,#fff,#fffaf0)}
      .ck-upgrade-popular{position:absolute;top:-12px;left:50%;transform:translateX(-50%);white-space:nowrap;padding:5px 12px;border-radius:30px;background:#7738ed;color:white;font-size:11px;font-weight:800}
      .ck-upgrade-plan-head{display:flex;align-items:center;gap:10px;margin-bottom:12px}
      .ck-upgrade-plan-icon{display:grid;place-items:center;width:39px;height:39px;border-radius:50%;background:#eee7ff;color:#713fe2;font-size:20px}
      .is-premium .ck-upgrade-plan-icon{background:#fff0ce;color:#c58313}
      .ck-upgrade-plan h3{margin:0;color:#191d39;font-size:20px}
      .ck-upgrade-plan-sub{margin:2px 0 0;color:#747b92;font-size:12px}
      .ck-upgrade-price{margin:8px 0 16px;color:#171b35;font-size:32px;font-weight:850;letter-spacing:-.04em}
      .ck-upgrade-price small{font-size:13px;font-weight:600;letter-spacing:0;color:#666d83}
      .ck-upgrade-features{display:grid;gap:11px;margin:0 0 20px;padding:0;list-style:none;color:#353c59;font-size:13px}
      .ck-upgrade-features li{display:flex;align-items:flex-start;gap:8px}
      .ck-upgrade-check{color:#7a49e8;font-weight:900}
      .is-premium .ck-upgrade-check{color:#d18b16}
      .ck-upgrade-cta{width:100%;min-height:47px;margin-top:auto;border:0;border-radius:12px;background:linear-gradient(100deg,#6d65f5,#963fe9);color:#fff;font-family:inherit;font-size:14px;font-weight:700;cursor:pointer;box-shadow:0 9px 20px #7d55e533}
      .is-premium .ck-upgrade-cta{background:linear-gradient(100deg,#f0b43c,#d98a0d);box-shadow:0 9px 20px #d99b2633}
      .ck-upgrade-foot{margin:18px 0 0;padding:12px 14px;border-radius:12px;background:#f3f2fa;color:#646b83;text-align:center;font-size:12px;line-height:1.5}
      .ck-upgrade-foot strong{color:#3c4564}
      @media(max-width:620px){#ck-upgrade-root{padding:12px;align-items:start}.ck-upgrade-card{padding:25px 16px 18px;border-radius:20px;margin:12px auto}.ck-upgrade-plans{grid-template-columns:1fr;gap:18px}.ck-upgrade-plan{padding:18px}.ck-upgrade-hero{padding:0 22px}.ck-upgrade-price{font-size:29px}}
    </style>
    <section class="ck-upgrade-card" role="dialog" aria-modal="true" aria-labelledby="ck-upgrade-title">
      <button type="button" class="ck-upgrade-close" aria-label="Close upgrade dialog">×</button>
      <div class="ck-upgrade-hero">
        <div class="ck-upgrade-crown" aria-hidden="true">👑</div>
        <span class="ck-upgrade-kicker">🔒 Plan upgrade</span>
        <h2 id="ck-upgrade-title">Unlock this tool</h2>
        <p id="ck-upgrade-description">This tool is included with a paid plan. Choose the plan that works for you.</p>
      </div>
      <div class="ck-upgrade-plans">
        <article class="ck-upgrade-plan is-pro">
          <span class="ck-upgrade-popular">✦ Most popular</span>
          <div class="ck-upgrade-plan-head"><span class="ck-upgrade-plan-icon">⚡</span><div><h3>Pro</h3><p class="ck-upgrade-plan-sub">For growing creators</p></div></div>
          <div class="ck-upgrade-price">₹199 <small>/ month</small></div>
          <ul class="ck-upgrade-features">
            <li><span class="ck-upgrade-check">✓</span> Unlock Tags and Thumbnail tools</li>
            <li><span class="ck-upgrade-check">✓</span> Access all current Pro tools</li>
            <li><span class="ck-upgrade-check">✓</span> 100 daily credits</li>
            <li><span class="ck-upgrade-check">✓</span> 30 days of plan access after approval</li>
          </ul>
          <button type="button" class="ck-upgrade-cta" data-upgrade-plan="pro">Continue with Pro →</button>
        </article>
        <article class="ck-upgrade-plan is-premium">
          <div class="ck-upgrade-plan-head"><span class="ck-upgrade-plan-icon">◆</span><div><h3>Premium</h3><p class="ck-upgrade-plan-sub">Everything in Pro</p></div></div>
          <div class="ck-upgrade-price">₹499 <small>/ month</small></div>
          <ul class="ck-upgrade-features">
            <li><span class="ck-upgrade-check">✓</span> All current Pro tools</li>
            <li><span class="ck-upgrade-check">✓</span> 200 daily credits</li>
            <li><span class="ck-upgrade-check">✓</span> Support CreatorKit’s development</li>
            <li><span class="ck-upgrade-check">✓</span> 30 days of plan access after approval</li>
          </ul>
          <button type="button" class="ck-upgrade-cta" data-upgrade-plan="premium">Continue with Premium →</button>
        </article>
      </div>
      <p class="ck-upgrade-foot"><strong>🔐 Secure UPI payment</strong> · Submit your transaction reference on the next step. Your plan is activated after manual payment verification.</p>
    </section>
  `;
  document.body.appendChild(upgradeRoot);
  const closeUpgrade = () => upgradeRoot.classList.remove('is-open');
  const openUpgrade = (tool) => {
    const label = ({tags:'Tags Generator',thumbnails:'Thumbnail Generator',credits:'Your daily free credits'})[tool] || 'this tool';
    upgradeRoot.querySelector('#ck-upgrade-title').textContent = tool === 'credits' ? 'Daily limit reached' : 'Unlock this tool';
    upgradeRoot.querySelector('#ck-upgrade-description').textContent = tool === 'credits' ? (document.body.dataset.ckPlan === 'premium' ? 'You have used all 200 Premium credits for today. Your credits will reset tomorrow.' : document.body.dataset.ckPlan === 'pro' ? 'You have used all 100 Pro credits for today. Your credits will reset tomorrow.' : 'You have used all 40 free daily credits. Upgrade your plan to continue creating, or come back tomorrow when your credits reset.') : label + ' is included with a paid plan. Choose Pro or Premium to continue.';
    upgradeRoot.classList.add('is-open');
  };
  upgradeRoot.querySelector('.ck-upgrade-close').addEventListener('click', closeUpgrade);
  upgradeRoot.addEventListener('click', (event) => { if (event.target === upgradeRoot) closeUpgrade(); });
  const paymentRoot = document.createElement('div');
  paymentRoot.id = 'ck-payment-modal';
  paymentRoot.innerHTML = `
    <style>
      #ck-payment-modal{position:fixed;inset:0;z-index:100003;display:none;place-items:center;padding:18px;background:rgba(20,24,45,.62);backdrop-filter:blur(8px);overflow-y:auto}
      #ck-payment-modal.is-open{display:grid}
      .ck-payment-card{position:relative;width:min(100%,540px);max-height:92vh;overflow:auto;padding:28px;border-radius:22px;background:#fff;color:#171b35;box-shadow:0 25px 90px #11182755}
      .ck-payment-card h2{margin:0 0 8px;font-size:25px}.ck-payment-card p{color:#626985;line-height:1.55}
      .ck-payment-close{position:absolute;right:12px;top:10px;border:0;background:transparent;font-size:26px;cursor:pointer;color:#596078}
      .ck-payment-upi{padding:14px;border-radius:12px;background:#f5f2ff;margin:16px 0;color:#34304d}
      .ck-payment-upi strong{font-size:17px}
    </style>
    <section class="ck-payment-card" role="dialog" aria-modal="true" aria-labelledby="ck-payment-title">
      <button type="button" class="ck-payment-close" aria-label="Close">×</button>
      <h2 id="ck-payment-title">Complete your plan upgrade</h2>
      <p id="ck-payment-summary">Pay using any UPI app, then submit your transaction reference below.</p>
      <div class="ck-payment-upi"><strong>UPI ID: kush1881@fam</strong><p style="margin:6px 0 0">Pay the exact plan amount shown above. Your plan activates after manual verification.</p></div>
      <div id="ck-payment-form-slot"></div>
    </section>`;
  document.body.appendChild(paymentRoot);
  const paymentForm = document.getElementById('ck-payment-request');
  const paymentFormHome = paymentForm?.parentElement;
  const paymentFormPlaceholder = paymentForm ? document.createComment('payment form location') : null;
  if (paymentForm && paymentFormPlaceholder) paymentFormHome.insertBefore(paymentFormPlaceholder, paymentForm);
  const closePayment = () => {
    paymentRoot.classList.remove('is-open');
    paymentRoot.style.setProperty('display', 'none', 'important');
    paymentRoot.setAttribute('aria-hidden', 'true');
    if (paymentForm && paymentFormPlaceholder?.parentNode) paymentFormPlaceholder.parentNode.insertBefore(paymentForm, paymentFormPlaceholder);
  };
  paymentRoot.querySelector('.ck-payment-close').addEventListener('click', closePayment);
  paymentRoot.addEventListener('click', (event) => { if (event.target === paymentRoot) closePayment(); });
  const openPaymentForPlan = (plan) => {
    const safePlan = plan === 'premium' ? 'premium' : 'pro';
    const planSelect = document.getElementById('ck-payment-plan');
    if (planSelect) planSelect.value = safePlan;
    const amount = safePlan === 'pro' ? '₹199' : '₹499';
    paymentRoot.querySelector('#ck-payment-title').textContent = safePlan === 'pro' ? 'Continue with Pro · ₹199' : 'Continue with Premium · ₹499';
    paymentRoot.querySelector('#ck-payment-summary').textContent = 'Pay ' + amount + ' using any UPI app, then enter your UPI transaction reference below.';
    if (paymentForm) paymentRoot.querySelector('#ck-payment-form-slot').appendChild(paymentForm);
    closeUpgrade();
    paymentRoot.classList.add('is-open');
    paymentRoot.style.setProperty('display', 'grid', 'important');
    paymentRoot.style.setProperty('visibility', 'visible', 'important');
    paymentRoot.style.setProperty('opacity', '1', 'important');
    paymentRoot.style.setProperty('z-index', '2147483647', 'important');
    paymentRoot.setAttribute('aria-hidden', 'false');
    paymentRoot.querySelector('.ck-payment-card')?.scrollTo(0, 0);
  };
  // Bind directly to each plan CTA so payment opens reliably on every click.
  upgradeRoot.querySelectorAll('[data-upgrade-plan]').forEach((button) => {
    button.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      openPaymentForPlan(button.getAttribute('data-upgrade-plan'));
    });
  });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeUpgrade(); });


  // Signed-in account menu and self-service panel.
  const accountRoot = document.createElement('div');
  accountRoot.id = 'ck-account-root';
  accountRoot.innerHTML = `
    <style>
      .ck-account-wrap{position:relative;display:flex;align-items:center;margin-left:8px;gap:9px}
      .ck-top-upgrade{display:inline-flex;align-items:center;justify-content:center;padding:8px 13px;border:1px solid #ded8ff;border-radius:999px;background:#f5f1ff;color:#7044d5;font-family:inherit;font-size:13px;font-weight:700;line-height:1.2;cursor:pointer;white-space:nowrap;visibility:visible;opacity:1}
      .ck-top-upgrade:hover{background:#ebe3ff}\n      .ck-top-credits{display:inline-flex;align-items:center;padding:7px 10px;border:1px solid #dfe4f0;border-radius:999px;background:#f8f9fd;color:#52617e;font-size:12px;font-weight:800;white-space:nowrap}
      #ck-scroll-upgrade{position:fixed;right:22px;bottom:24px;z-index:999999;display:none;padding:12px 18px;border:0;border-radius:999px;background:#171717;color:#fff;font-family:inherit;font-size:14px;font-weight:700;line-height:1.2;box-shadow:0 8px 28px #0003;cursor:pointer}
      #ck-scroll-upgrade.is-visible{display:block}
      #ck-account-trigger{display:flex;align-items:center;gap:8px;padding:7px 12px;border:1px solid #dfe4f0;border-radius:999px;background:#fff;color:#34415f;font:600 13px inherit;cursor:pointer}
      .ck-account-avatar{display:grid;place-items:center;width:27px;height:27px;border-radius:50%;background:#edf0ff;color:#586fda;font-weight:800}
      #ck-account-menu{position:absolute;right:0;top:calc(100% + 10px);z-index:100010;width:245px;padding:9px;border:1px solid #e0e5f0;border-radius:15px;background:#fff;box-shadow:0 18px 50px rgba(38,51,91,.18);display:none}
      #ck-account-menu.is-open{display:block}
      .ck-account-menu-head{padding:10px 11px 12px;border-bottom:1px solid #edf0f5;margin-bottom:6px;overflow:hidden}
      .ck-account-menu-head strong,.ck-account-menu-head small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .ck-account-menu-head small{margin-top:4px;color:#8993a8;font-size:11px}
      #ck-account-menu button{display:flex;align-items:center;gap:10px;width:100%;padding:10px 11px;border:0;border-radius:9px;background:transparent;color:#46516a;text-align:left;font:600 13px inherit;cursor:pointer}
      #ck-account-menu button:hover{background:#f2f4fc;color:#465dc8}
      #ck-account-menu button.ck-account-logout{color:#c94e68}
      #ck-account-root .ck-account-overlay{position:fixed;inset:0;z-index:100020;display:none;place-items:center;padding:18px;background:rgba(31,41,69,.38);backdrop-filter:blur(7px)}
      #ck-account-root .ck-account-overlay.is-open{display:grid}
      .ck-account-dialog{width:min(100%,540px);max-height:min(88vh,760px);overflow:auto;padding:25px;border:1px solid #e0e5f0;border-radius:20px;background:#fff;color:#172033;box-shadow:0 24px 80px rgba(30,42,76,.22)}
      .ck-account-dialog-head{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:18px}
      .ck-account-dialog-head h2{margin:0;font-size:22px}
      .ck-account-close{width:34px;height:34px;border:0;border-radius:50%;background:#f1f3fa;color:#46516a;font-size:22px;cursor:pointer}
      .ck-account-section{padding:15px;margin:12px 0;border:1px solid #e8ebf3;border-radius:13px;background:#fbfcff}
      .ck-account-section h3{margin:0 0 10px;font-size:14px}
      .ck-account-row{display:flex;justify-content:space-between;gap:12px;padding:7px 0;color:#68748d;font-size:13px}
      .ck-account-row strong{color:#273451;text-align:right;overflow-wrap:anywhere}
      .ck-account-field{display:block;margin:10px 0;color:#53617d;font-size:12px;font-weight:700}
      .ck-account-field input{display:block;width:100%;box-sizing:border-box;margin-top:6px;padding:11px 12px;border:1px solid #dfe4f0;border-radius:9px;background:#fff;color:#172033;font:14px inherit}
      .ck-account-history{display:grid;gap:8px}
      .ck-account-history-item{padding:10px;border:1px solid #edf0f5;border-radius:9px;background:#fff;font-size:12px}
      .ck-account-history-item strong{display:block;color:#34415f;margin-bottom:4px}
      .ck-account-muted{color:#8993a8;font-size:12px}
      #ck-account-message{min-height:18px;color:#586fda;font-size:12px}
      @media(max-width:640px){.ck-account-wrap{margin-left:2px;gap:5px}.ck-account-trigger-label{display:none}#ck-account-trigger{padding:6px}.ck-top-upgrade{padding:7px 9px;font-size:11px}.ck-top-credits{padding:6px 7px;font-size:10px}.ck-account-dialog{padding:18px}}
    </style>
    <div class="ck-account-wrap">
      <button type="button" class="ck-top-upgrade" id="ck-top-upgrade">✦ Upgrade</button><span id="ck-top-credits" class="ck-top-credits">Daily credits 40</span>
      <button type="button" id="ck-account-trigger" aria-expanded="false" aria-haspopup="true"><span class="ck-account-avatar" id="ck-account-avatar">U</span><span class="ck-account-trigger-label">Account</span><span aria-hidden="true">⌄</span></button>
      <div id="ck-account-menu" role="menu">
        <div class="ck-account-menu-head"><strong id="ck-account-menu-email">Your account</strong><small id="ck-account-menu-plan">Free plan</small></div>
        <button type="button" data-account-view="status">◉ Account Status</button>
        <button type="button" data-account-view="plan">♛ My Plan</button>
        <button type="button" data-account-view="settings">⚙ Settings</button>
        <button type="button" data-account-view="history">▤ Payment History</button>
        <button type="button" data-account-view="chats">✦ Your chats</button>
        <button type="button" class="ck-account-logout" id="ck-account-logout">↪ Log Out</button>
      </div>
    </div>
    <div class="ck-account-overlay" id="ck-account-overlay">
      <section class="ck-account-dialog" role="dialog" aria-modal="true" aria-labelledby="ck-account-title">
        <div class="ck-account-dialog-head"><h2 id="ck-account-title">Your Account</h2><button type="button" class="ck-account-close" aria-label="Close">×</button></div>
        <div class="ck-account-section" data-account-panel="status">
          <h3>Account Status</h3>
          <div class="ck-account-row"><span>Sign-in</span><strong id="ck-account-state">Active</strong></div>
          <div class="ck-account-row"><span>Email</span><strong id="ck-account-email">—</strong></div>
        </div>
        <div class="ck-account-section" data-account-panel="plan">
          <h3>My Plan</h3>
          <div class="ck-account-row"><span>Current plan</span><strong id="ck-account-plan">Free</strong></div>
          <div class="ck-account-row"><span>Access expires</span><strong id="ck-account-expiry">No expiry</strong></div>
          <p class="ck-account-muted">Paid plans are activated after manual payment verification.</p>
          <a class="btn btn-primary btn-sm" href="#pricing" id="ck-account-upgrade">View plans</a>
        </div>
        <div class="ck-account-section" data-account-panel="settings">
          <h3>Account Settings</h3>
          <label class="ck-account-field">Email address<input id="ck-account-email-setting" type="email" readonly></label>
          <form id="ck-account-password-form">
            <label class="ck-account-field">New password<input id="ck-account-new-password" type="password" minlength="6" autocomplete="new-password" placeholder="At least 6 characters" required></label>
            <label class="ck-account-field">Confirm new password<input id="ck-account-confirm-password" type="password" minlength="6" autocomplete="new-password" placeholder="Enter it again" required></label>
            <button class="btn btn-primary btn-sm" type="submit" id="ck-account-password-submit">Update Password</button>
          </form>
          <p id="ck-account-message" aria-live="polite"></p>
        </div>
        <div class="ck-account-section" data-account-panel="history">
          <h3>Payment History</h3>
          <div class="ck-account-history" id="ck-account-history"><p class="ck-account-muted">Select Payment History to load your requests.</p></div>
        </div>
        <div class="ck-account-section" data-account-panel="chats">
          <h3>Your chats</h3>
          <div id="ck-account-chat-history" class="ck-account-history"><p class="ck-account-muted">Your saved AI chats will appear here.</p></div>
        </div>
      </section>
    </div>
  `;
  // Keep account controls outside the redesigned navigation containers so they remain visible.
  document.body.appendChild(accountRoot);
  const topUpgrade = accountRoot.querySelector('#ck-top-upgrade');
  // Keep Upgrade inside the signed-in account wrap, immediately before Account.
  const scrollUpgrade = document.createElement('button');
  scrollUpgrade.type = 'button';
  scrollUpgrade.id = 'ck-scroll-upgrade';
  scrollUpgrade.textContent = '✦ Upgrade';
  document.body.appendChild(scrollUpgrade);
  const showUpgrade = () => openUpgrade('credits');
  if (topUpgrade) { topUpgrade.style.display = 'none'; topUpgrade.setAttribute('aria-hidden', 'true'); }
  scrollUpgrade.setAttribute('aria-label', 'Upgrade your CreatorKit plan');
  topUpgrade?.addEventListener('click', showUpgrade);
  document.addEventListener('click', (event) => { if (event.target.closest('#ck-top-upgrade')) { event.preventDefault(); showUpgrade(); } });
  scrollUpgrade.addEventListener('click', showUpgrade);
  const updateScrollUpgrade = () => scrollUpgrade.classList.toggle('is-visible', !!currentSession);
  window.addEventListener('scroll', updateScrollUpgrade, { passive: true });
  window.addEventListener('ck:credits-exhausted', () => {
    if (currentSession) openUpgrade('credits');
  });
  const accountMenu = accountRoot.querySelector('#ck-account-menu');
  const accountTrigger = accountRoot.querySelector('#ck-account-trigger');
  const accountOverlay = accountRoot.querySelector('#ck-account-overlay');
  const closeAccountPanel = () => accountOverlay.classList.remove('is-open');
  const openAccountPanel = async (view) => {
    accountMenu.classList.remove('is-open');
    accountTrigger.setAttribute('aria-expanded', 'false');
    accountRoot.querySelectorAll('[data-account-panel]').forEach((panel) => { panel.hidden = panel.dataset.accountPanel !== view; });
    accountRoot.querySelector('#ck-account-title').textContent = ({status:'Account Status',plan:'My Plan',settings:'Account Settings',history:'Payment History',chats:'Your chats'})[view] || 'Your Account';
    accountOverlay.classList.add('is-open');
    accountRoot.querySelector('#ck-account-email').textContent = currentSession?.user?.email || '—';
    accountRoot.querySelector('#ck-account-email-setting').value = currentSession?.user?.email || '';
    accountRoot.querySelector('#ck-account-plan').textContent = isCreatorKitAdmin ? 'Admin' : currentPlan.charAt(0).toUpperCase() + currentPlan.slice(1);
    accountRoot.querySelector('#ck-account-expiry').textContent = currentSubscriptionExpires ? new Date(currentSubscriptionExpires).toLocaleDateString() : (isCreatorKitAdmin ? 'Admin access' : 'No expiry');
    if (view === 'chats') { window.dispatchEvent(new Event('ck:show-chat-history')); }
    if (view === 'history') {
      const history = accountRoot.querySelector('#ck-account-history');
      history.textContent = 'Loading payment history…';
      const { data, error } = await client.from('ck_payment_requests').select('plan,amount,status,created_at,transaction_reference').eq('user_id', currentSession.user.id).order('created_at', {ascending:false}).limit(20);
      history.replaceChildren();
      if (error) {
        const p=document.createElement('p'); p.className='ck-account-muted'; p.textContent='Could not load payment history right now.'; history.appendChild(p);
      } else if (!data?.length) {
        const p=document.createElement('p'); p.className='ck-account-muted'; p.textContent='No payment requests yet.'; history.appendChild(p);
      } else {
        data.forEach((item) => {
          const row=document.createElement('div'); row.className='ck-account-history-item';
          const title=document.createElement('strong'); title.textContent=(item.plan || 'Plan').toUpperCase()+' · ₹'+item.amount+' · '+(item.status || 'pending').toUpperCase();
          const detail=document.createElement('span'); detail.textContent=new Date(item.created_at).toLocaleString()+' · Ref: '+item.transaction_reference;
          row.append(title,detail); history.appendChild(row);
        });
      }
    }
  };
  accountRoot.querySelector('#ck-account-logout').addEventListener('click', async () => { accountMenu.classList.remove('is-open'); await client.auth.signOut(); });
  accountTrigger.addEventListener('click', () => {
    if (!currentSession) { openAuth(false); return; }
    const open = accountMenu.classList.toggle('is-open');
    accountTrigger.setAttribute('aria-expanded', String(open));
  });
  accountRoot.querySelectorAll('[data-account-view]').forEach((button) => button.addEventListener('click', () => openAccountPanel(button.dataset.accountView)));
  accountRoot.querySelector('.ck-account-close').addEventListener('click', closeAccountPanel);
  accountOverlay.addEventListener('click', (event) => { if (event.target === accountOverlay) closeAccountPanel(); });
  accountRoot.querySelector('#ck-account-upgrade').addEventListener('click', closeAccountPanel);
  document.addEventListener('click', (event) => { if (!accountRoot.contains(event.target)) { accountMenu.classList.remove('is-open'); accountTrigger.setAttribute('aria-expanded','false'); } });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') { accountMenu.classList.remove('is-open'); closeAccountPanel(); } });
  accountRoot.querySelector('#ck-account-password-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const password = accountRoot.querySelector('#ck-account-new-password').value;
    const confirm = accountRoot.querySelector('#ck-account-confirm-password').value;
    const status = accountRoot.querySelector('#ck-account-message');
    const button = accountRoot.querySelector('#ck-account-password-submit');
    if (password.length < 6 || password !== confirm) { status.textContent = password !== confirm ? 'Passwords do not match.' : 'Password must be at least 6 characters.'; return; }
    button.disabled = true; status.textContent = 'Updating password…';
    const { error } = await client.auth.updateUser({ password });
    button.disabled = false;
    status.textContent = error ? error.message : 'Password updated successfully.';
    if (!error) event.target.reset();
  });

  const message = root.querySelector('#ck-auth-message');
  const form = root.querySelector('#ck-auth-form');
  const submit = root.querySelector('#ck-auth-submit');

  function openAuth(makeSignup = false) {
    signup = makeSignup;
    root.classList.add('is-open');
    root.querySelector('#ck-auth-heading').textContent = signup ? 'Create your account' : 'Welcome back';
    root.querySelector('#ck-auth-subtitle').textContent = signup ? 'Sign up to unlock all CreatorKit tools.' : 'Log in to unlock CreatorKit tools.';
    submit.textContent = signup ? 'Create account' : 'Log in';
    root.querySelector('#ck-auth-switch').textContent = signup ? 'Already have an account? Log in' : 'New here? Create an account';
    root.querySelector('#ck-auth-password').autocomplete = signup ? 'new-password' : 'current-password';
    message.textContent = '';
    root.querySelector('#ck-auth-email').focus();
  }
  function closeAuth() { root.classList.remove('is-open'); }

  document.getElementById('ck-login-open')?.addEventListener('click', () => openAuth(false));
  // Handle the hero CTA directly so it never depends on delegated tool-link clicks.
  document.getElementById('ck-hero-cta')?.addEventListener('click', (event) => {
    event.preventDefault();
    if (!currentSession) {
      pendingToolAction = true;
      openAuth(false);
      return;
    }
    switchTool('titles');
    document.querySelector('#studio')?.scrollIntoView({ behavior: 'smooth' });
  });
  document.getElementById('ck-signup-open')?.addEventListener('click', () => openAuth(true));
  root.querySelector('#ck-auth-close').addEventListener('click', closeAuth);
  root.addEventListener('click', (event) => { if (event.target === root) closeAuth(); });
  root.querySelector('#ck-auth-switch').addEventListener('click', () => openAuth(!signup));
  root.querySelectorAll('[data-oauth-provider]').forEach((button) => {
    button.addEventListener('click', async () => {
      const provider = button.dataset.oauthProvider;
      message.textContent = 'Connecting to ' + provider[0].toUpperCase() + provider.slice(1) + '…';
      const { error } = await client.auth.signInWithOAuth({
        provider,
        options: { redirectTo: 'https://creatorkit-sepia.vercel.app/' }
      });
      if (error) message.textContent = error.message;
    });
  });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeAuth(); });

  async function refreshPlanAccess() {
    currentPlan = 'free';
    currentSubscriptionExpires = null;
    isCreatorKitAdmin = false;
    if (currentSession) {
      const [{ data: adminRow }, { data: subscription }] = await Promise.all([
        client.from('ck_admins').select('user_id').eq('user_id', currentSession.user.id).maybeSingle(),
        client.from('ck_subscriptions').select('plan,active_until').eq('user_id', currentSession.user.id).gt('active_until', new Date().toISOString()).maybeSingle()
      ]);
      isCreatorKitAdmin = !!adminRow;
      if (subscription) { currentPlan = subscription.plan; currentSubscriptionExpires = subscription.active_until; }
    }
    const proTools = new Set(['titles', 'description', 'hashtags', 'tags', 'thumbnails', 'planner']);
    document.querySelectorAll('.tool-tab[data-tool]').forEach((tab) => {
      const tool = tab.dataset.tool;
      const locked = !isCreatorKitAdmin && currentPlan === 'free' && ['tags', 'thumbnails'].includes(tool);
      tab.dataset.ckLocked = locked ? 'true' : 'false';
      const oldBadge = tab.querySelector('.ck-plan-lock');
      if (oldBadge) oldBadge.remove();
      if (locked) {
        const badge = document.createElement('span');
        badge.className = 'ck-plan-lock';
        badge.textContent = '🔒 UPGRADE';
        tab.appendChild(badge);
      }
    });
    document.body.dataset.ckPlan = isCreatorKitAdmin ? 'admin' : currentPlan;
    accountRoot.querySelector('#ck-account-menu-plan').textContent = (isCreatorKitAdmin ? 'Admin' : currentPlan.charAt(0).toUpperCase() + currentPlan.slice(1)) + ' plan';
  }

  function canUseTool(tool) {
    if (!currentSession) return false;
    if (isCreatorKitAdmin || currentPlan !== 'free') return true;
    return !['tags', 'thumbnails'].includes(tool);
  }

  document.addEventListener('click', (event) => {
    if (!currentSession) return;
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    const tab = target.closest('.tool-tab[data-tool]');
    const openLink = target.closest('[data-open-tool]');
    const tool = tab?.dataset.tool || openLink?.dataset.openTool;
    if (tool && !canUseTool(tool)) {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      openUpgrade(tool);
    }
  }, true);

  ['tagsForm', 'thumbnailsForm'].forEach((formId) => {
    const tool = formId === 'tagsForm' ? 'tags' : 'thumbnails';
    document.getElementById(formId)?.addEventListener('submit', (event) => {
      if (!canUseTool(tool)) {
        event.preventDefault();
        event.stopImmediatePropagation();
        openUpgrade(tool);
      }
    }, true);
  });

  function updateSession(session) {
    currentSession = session;
    window.dispatchEvent(new CustomEvent('ck:session', { detail: { session } }));
    const heroCtaLabel = document.getElementById('ck-hero-cta-label');
    if (heroCtaLabel) heroCtaLabel.textContent = session ? 'Start Creating' : 'Sign In & Start Creating';
    refreshPlanAccess().catch((error) => console.error('Could not load CreatorKit plan:', error));
    document.body.classList.toggle('ck-auth-locked', !session);
    if (authActions) authActions.style.display = session ? 'none' : 'flex';
    accountRoot.querySelector('.ck-account-wrap').style.display = 'flex';
    if (topUpgrade) topUpgrade.style.display = session ? 'inline-flex' : 'none';
    updateScrollUpgrade();
    if (session) {
      closeAuth();
      accountRoot.querySelector('#ck-account-menu-email').textContent = session.user.email || 'Your account';
      accountRoot.querySelector('#ck-account-avatar').textContent = (session.user.email || 'U').charAt(0).toUpperCase();
    } else {
      accountMenu.classList.remove('is-open');
      closeAccountPanel();
    }
  }

  // Keep the homepage public; require an account only when opening or using the studio.
  document.addEventListener('click', (event) => {
    if (currentSession) return;
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    // Only intercept explicit tool-entry actions. Do not block ordinary
    // clicks on forms, inputs, copy buttons, and controls inside the studio.
    const toolAction = target.closest('[data-open-tool], .tool-tab[data-tool]');
    if (!toolAction) return;
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    pendingToolAction = true;
    openAuth(false);
  }, true);


  if (paymentForm) {
    paymentForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const status = document.getElementById('ck-payment-message');
      const reference = document.getElementById('ck-payment-ref').value.trim();
      const plan = document.getElementById('ck-payment-plan').value;
      if (!currentSession) {
        openAuth(false);
        status.textContent = 'Please log in first, then submit your payment reference.';
        return;
      }
      if (!reference || reference.length < 6) {
        status.textContent = 'Please enter a valid transaction reference.';
        return;
      }
      const button = paymentForm.querySelector('button[type="submit"]');
      button.disabled = true;
      status.textContent = 'Submitting…';
      const { error } = await client.from('ck_payment_requests').insert({
        user_id: currentSession.user.id,
        email: currentSession.user.email,
        plan,
        amount: plan === 'pro' ? 199 : 499,
        transaction_reference: reference
      });
      button.disabled = false;
      if (error) {
        status.textContent = error.code === '23505' ? 'This payment reference was already submitted.' : error.message;
        return;
      }
      status.textContent = 'Request submitted! Your plan will activate after manual payment verification.';
      paymentForm.reset();
    });
  }

  const { data, error } = await client.auth.getSession();
  if (error) console.error('Could not restore CreatorKit session:', error);
  updateSession(data?.session || null);
  client.auth.onAuthStateChange((_event, session) => updateSession(session));

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const email = root.querySelector('#ck-auth-email').value.trim();
    const password = root.querySelector('#ck-auth-password').value;
    submit.disabled = true;
    message.textContent = signup ? 'Creating your account…' : 'Logging in…';
    const result = signup
      ? await client.auth.signUp({ email, password })
      : await client.auth.signInWithPassword({ email, password });
    submit.disabled = false;
    if (result.error) {
      message.textContent = result.error.message;
    } else if (signup && !result.data.session) {
      message.textContent = 'Check your email to confirm your account, then log in.';
    } else {
      message.textContent = 'Success!';
      if (result.data.session) {
        closeAuth();
        if (pendingToolAction) {
          pendingToolAction = false;
          document.querySelector('#studio')?.scrollIntoView({ behavior: 'smooth' });
        }
      }
    }
  });
}


  // Footer scroll reveal (kept in the external script to comply with CSP).
  (() => {
    const footer = document.getElementById("footerScrollReveal");
    if (!footer) return;
    const updateFooterVisibility = () => {
      footer.classList.toggle("is-visible", window.scrollY > 120);
    };
    window.addEventListener("scroll", updateFooterVisibility, { passive: true });
    updateFooterVisibility();
  })();

initCreatorKitAuth();
})();
