// Reuse the single embedded logo instead of storing the same image three times.
const __siteLogoSrc = document.getElementById("siteLogo")?.src || "";
if (__siteLogoSrc) document.querySelectorAll("[data-logo-copy]").forEach(img => { img.src = __siteLogoSrc; });
// Only show the hero video once it actually has playable data.
const heroVideo = document.querySelector(".hero-video");
if (heroVideo) {
  const markReady = () => heroVideo.classList.add("is-ready");
  heroVideo.addEventListener("loadeddata", markReady);
  heroVideo.addEventListener("canplay", markReady);
}
const PUBLIC_API_URL = "";
const AI_CHAT_API = "/api/chat";
const INQUIRY_API = "/api/inquiry";

let publishedProjects = [];

async function loadPublishedProjects() {
  const grid = document.getElementById("grid");
  grid.innerHTML = '<p style="color:var(--muted)">Loading works...</p>';
  try {
    const res = await fetch(`${PUBLIC_API_URL}/api/projects`);
    if (!res.ok) throw new Error("Failed to load projects");
    const data = await res.json();
    publishedProjects = (data.projects || []).map(p => ({
      ...p,
      images: (p.media || []).map(m => `${PUBLIC_API_URL}/media/${m.id}`)
    }));
    const showcaseEl = document.getElementById("heroShowcase");
    if (showcaseEl) showcaseEl.hidden = name !== "sample-design";
    renderGrid();
    renderHeroShowcase();
  } catch (err) {
    grid.innerHTML = '<p style="color:var(--muted)">Sample works will appear once this site is connected to its server. You can contact us directly from the Contact tab.</p>';
    const staticSlide = document.querySelector("#spSlidesWrap .sp-slide");
    if (staticSlide) staticSlide.classList.add("is-center");
  }
}

const navTabsEl = document.querySelector(".nav-tabs");
document.getElementById("menuToggle").addEventListener("click", () => {
  const open = navTabsEl.classList.toggle("open");
  const menuButton = document.getElementById("menuToggle");
  menuButton.textContent = open ? "✕" : "☰";
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
});

function triggerStagger(container) {
  if (!container) return;
  const items = container.querySelectorAll(
    ".hero, .spotlight-showcase, .section-head > div, .pillar, .srv-card, .proc-step, .card, .vm-card, .value-card, .why-item, .plan, .addon-bar, .faq-item, .contact-card"
  );
  items.forEach((el, idx) => {
    el.classList.remove("anim-reveal");
    el.style.setProperty("--delay", `${Math.min(idx * 55, 420)}ms`);
    void el.offsetWidth;
    el.classList.add("anim-reveal");
  });
}


const TAB_ROUTES = {
  "home": { path: "/", title: "iDea Thit Digital Solution — Fresh Ideas. Smart Systems." },
  "services": { path: "/services", title: "Digital Services in Myanmar | iDea Thit" },
  "sample-design": { path: "/design", title: "Graphic Design Portfolio | Creative Designs by iDea Thit" },
  "demo-website": { path: "/website", title: "Website Design & Development Portfolio | iDea Thit" },
  "ai-chatbot": { path: "/ai", title: "AI Chatbot & Business Automation | iDea Thit" },
  "about": { path: "/about", title: "About iDea Thit Digital Solutions | Our Vision & Mission" },
  "faq": { path: "/faq", title: "Frequently Asked Questions | iDea Thit Digital Solutions" },
  "contact": { path: "/contact", title: "Contact iDea Thit | Digital Solutions Myanmar" }
};

function tabFromPath(pathname) {
  const clean = (pathname || "/").replace(/\/+$|\.html$/gi, "") || "/";
  if (clean === "/" || clean === "/index") return "home";
  for (const [tab, cfg] of Object.entries(TAB_ROUTES)) {
    if (cfg.path === clean) return tab;
  }
  const aliases = {
    "/sample-design": "sample-design",
    "/demo-website": "demo-website",
    "/ai-chatbot": "ai-chatbot"
  };
  return aliases[clean] || null;
}

function switchTab(name, updateHistory = true) {
  if (name === "works") name = "sample-design";
  document.body.dataset.activeTab = name;
  const isWorkTab = name === "sample-design" || name === "demo-website";
  document.querySelectorAll(".nav-tab").forEach(t => t.classList.toggle("active", t.dataset.tab === name));
  let activePanel = null;
  document.querySelectorAll(".tab-panel").forEach(p => {
    const targetId = isWorkTab ? "panel-works" : `panel-${name}`;
    p.hidden = p.id !== targetId;
    if (!p.hidden) activePanel = p;
  });
  if (isWorkTab) {
    activeType = name === "sample-design" ? "ads-design" : "demo-website";
    activeCategory = "";
    document.getElementById("worksTitle").textContent = name === "sample-design"
      ? (lang === "mm" ? "Design နမူနာများ (Concept & Brand Design)" : "Sample Design")
      : (lang === "mm" ? "Website နှင့် System နမူနာများ" : "Website & System Demos");
    document.getElementById("worksSub").textContent = name === "sample-design"
      ? (lang === "mm"
          ? "သင့်လုပ်ငန်းရဲ့ Brand ပုံရိပ်နဲ့ အလိုက်ဖက်ဆုံး ဖြစ်မယ့် ဒီဇိုင်းတွေကို သီးသန့် ဖန်တီးပေးပါတယ်။ အောက်မှာ လုပ်ငန်းအမျိုးအစားအလိုက် ဖန်တီးထားတဲ့ နမူနာတွေကို ရွေးချယ်ကြည့်ရှုနိုင်ပါတယ်။"
          : "We craft custom designs tailored to your business's unique Brand Identity. Browse our concept designs and sample works by Business Model below.")
      : (lang === "mm"
          ? "သင့်လုပ်ငန်းပုံစံနဲ့ ကိုက်ညီမည့် Website နှင့် လုပ်ငန်းသုံးစနစ် (System Prototype) နမူနာများကို လုပ်ငန်းအမျိုးအစားအလိုက် ဝင်ရောက်ကြည့်ရှုနိုင်ပါတယ်။"
          : "Explore interactive Website and System Prototype demos tailored to fit different Business Models.");
    renderGrid();
  }
  triggerStagger(activePanel);
  navTabsEl.classList.remove("open");
  document.getElementById("menuToggle").textContent = "☰";
  document.getElementById("menuToggle").setAttribute("aria-expanded", "false");
  document.getElementById("menuToggle").setAttribute("aria-label", "Open navigation menu");
  const routeInfo = TAB_ROUTES[name];
  if (routeInfo) {
    document.title = routeInfo.title;
    if (updateHistory && window.location.protocol !== "file:") {
      const currentClean = (window.location.pathname || "/").replace(/\/+$/, "") || "/";
      if (currentClean !== routeInfo.path) {
        try { history.pushState({ tab: name }, "", routeInfo.path); } catch {}
      }
    }
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll("[data-tab]").forEach(btn => btn.addEventListener("click", () => switchTab(btn.dataset.tab)));
document.querySelectorAll("[data-go]").forEach(btn => btn.addEventListener("click", () => {
  const targetSvc = btn.dataset.selectService;
  switchTab(btn.dataset.go);
  if (targetSvc) {
    const sel = document.getElementById("inqService");
    if (sel) sel.value = targetSvc;
  }
}));

let activeType = "ads-design", activeCategory = "", lbProject = null, lbIdx = 0, lang = "en";
function matchesActiveType(project) {
  if (activeType === "demo-website") return ["business-system", "ecommerce"].includes(project.project_type);
  return project.project_type === activeType;
}

const copy = {
  en: {
    pvTitle:'Turning Ideas Into <span>Digital Experiences.</span>',
    pvSub:'We help small businesses, startups, and growing brands build a stronger digital presence through creative design, modern websites, practical business systems, and AI-powered automation.',
    enterSiteBtn:'Enter Studio Experience ↗', enterWorksBtn:'Explore Our Services',
    tHome:"Home", tServices:"Services", tSampleDesign:"Design", tDemoWebsite:"Website Demo", tAbout:"About", tFaq:"FAQ", tContact:"Contact", navCta:"Start Project",
    heroEyebrow:"TURNING IDEAS INTO DIGITAL EXPERIENCES.",
    heroTitle:'We <span class="hero-accent">Build</span><br>Creative<br><span class="hero-accent">Designs</span><br><span class="hero-rot-line"><span class="hero-anim-word" id="heroRotWord">Smarter Digital Solutions</span></span>',
    heroSub:"We help businesses, startups, and growing brands build a stronger digital presence through creative design, modern websites, practical business systems, and AI-powered automation. From your first idea to a working digital solution, let's build something meaningful together.",
    tAiChatbot:"AI Chat Bot",
    heroBtn1:"Our Services", heroBtn2:"Sample Designs", heroBtn3:"Website Demos", heroBtn4:"AI Chat Bot", hl1:"Bilingual MM / EN", hl2:"Custom Systems", hl3:"24/7 AI Support", hl4:"Fast Delivery", homeCtaText:"Ready to elevate your digital presence?", homeCtaBtn:"Start Your Project →", homeTag:"Fresh Ideas. Smart Systems.",
    aiTabTitle:"AI Chat Bot & Workflow Automation",
    aiTabSub:"Automate customer replies 24/7 in Myanmar & English, answer product/pricing FAQs instantly, and receive real-time order inquiries directly on Telegram.",
    aiCard1T:"24/7 Bilingual Customer Support Bot",
    aiCard1P:"Trained on your business services, product catalog, and pricing so customers get instant, accurate answers day and night without waiting.",
    aiCard2T:"Telegram Bot & Instant Lead Alerts",
    aiCard2P:"Automatically collect customer inquiries, bookings, and order details and push instant notifications straight to your Telegram or Google Sheets.",
    aiTgBtn:"Try Live Telegram Bot ↗", aiQuoteBtn:"Request AI Bot Setup",
    pil1T:"Visuals That Make Your Brand Stand Out.", pil1P:"Social Media Ads, Product Advertisements, Promotional Graphics, and Branding Visuals crafted for clarity and engagement.",
    pil2T:"Your Business, Online and Accessible.", pil2P:"Business Websites, Landing Pages, and E-Commerce Websites built mobile-friendly and fast for modern customers.",
    pil3T:"Make Daily Operations Easier.", pil3P:"CRM, POS, LMS, and Order Management Systems designed and built around your real daily workflow.",
    pil4T:"Work Smarter With Technology.", pil4P:"AI Customer Chatbots, Telegram Bots, and Inquiry Automation solutions that save repetitive manual effort.",
    srvTitle:"Our Services & Capabilities",
    srvSub:"From creative visuals to web applications and workflow automation, we help you turn ideas into practical digital tools step by step.",
    s1T:"Creative Design & Branding", s1Tag:"Make Your Brand More Memorable.",
    s2T:"Website Development", s2Tag:"Build Your Digital Home.",
    s3T:"Business Systems", s3Tag:"Organize Your Business Better.",
    s4T:"AI & Automation", s4Tag:"Let Technology Handle Repetitive Tasks.",
    procTitle:"Simple Steps. Clear Communication.",
    p1T:"Discover", p1P:"We learn about your business, goals, and requirements.",
    p2T:"Plan", p2P:"We discuss the project scope, ideas, timeline, and budget.",
    p3T:"Design", p3P:"We prepare the visual direction or system structure.",
    p4T:"Develop", p4P:"We build, test, and refine the solution carefully.",
    p5T:"Deliver", p5P:"We hand over the completed work and discuss ongoing support.",
    aboutTitle:"A Small Studio With Big Ideas.",
    aboutBio:"iDea Thit Digital Solution is a creative digital studio focused on combining design, technology, and practical business solutions. We believe that every business deserves a digital presence that reflects its identity and tools that make everyday work easier. Our approach is simple: understand your needs, explore the right ideas, and create solutions that fit your goals and budget.",
    visTitle:"Making Digital Solutions More Accessible.", visBody:"To help businesses of all sizes embrace creative digital experiences and practical technology.",
    misTitle:"Ideas Into Practical Solutions.", misBody:"To create useful, creative, and accessible digital solutions that support business growth and improve everyday workflows.",
    valHead:"Our Core Values",
    v1T:"Creativity", v1P:"Every project deserves thoughtful ideas and a unique approach—never copy-paste.",
    v2T:"Practicality", v2P:"We focus on solutions that serve real business needs and genuinely save time.",
    v3T:"Transparency", v3P:"Clear communication, honest expectations, and straightforward processes.",
    v4T:"Continuous Learning", v4P:"We keep exploring new tools and technologies to improve what we create.",
    whyHead:"Why Work With Us?",
    planTitle:"Flexible Packages & Custom Quotations",
    planSub:"Every project is different. Our pricing depends on the project scope, features, design requirements, and ongoing support. Contact us to discuss your project and receive a suitable quotation.",
    faqTitle:"Frequently Asked Questions",
    fq1Q:"Do you work with small businesses and startups?", fq1A:"Yes! We welcome inquiries from small businesses, startups, entrepreneurs, and established companies. We tailor our solutions to match your current stage and budget.",
    fq2Q:"Can I request only a design service without a website?", fq2A:"Absolutely. You can request individual social media ad designs, promotional graphics, or branding visuals without purchasing other services.",
    fq3Q:"Can I request a custom website or business system?", fq3A:"Yes. We discuss your preferred design, pages, features, and daily workflow before preparing a clear project plan and prototype.",
    fq4Q:"How can I get a quotation?", fq4A:"Send us your project details through the Contact Form or message us directly on Telegram (@ideathit_ai_bot). We'll review your requirements and provide a suitable quotation.",
    fq5Q:"Do you provide ongoing support after delivery?", fq5A:"Yes, ongoing technical care, content updates, and maintenance arrangements can be discussed depending on your project's needs.",
    contactTitle:"Start a Conversation",
    cDirectT:"Direct Channels",
    cDirectP:"Whether you're starting a new business, refreshing your brand, building a website, or exploring automation, we'd love to hear about your project.",
    cFormT:"Send an Inquiry", inqBtn:"Start a Conversation ↗"
  },
  mm: {
    pvTitle:'Turning Ideas Into <span>Digital Experiences.</span>',
    pvSub:'သင့်လုပ်ငန်း အွန်လိုင်းမှာ လူသိများပြီး ရောင်းအားတက်ဖို့ ကြော်ငြာဒီဇိုင်းတွေကအစ Website၊ E-Commerce နဲ့ နေ့စဉ်အလုပ်တွေ သက်သာစေမယ့် POS၊ CRM နဲ့ AI Chatbot စနစ်တွေအထိ တစ်နေရာတည်းမှာ စိတ်တိုင်းကျ ဖန်တီးပေးနေပါတယ်။',
    enterSiteBtn:'Website သို့ ဝင်ရောက်ရန် ↗', enterWorksBtn:'ဝန်ဆောင်မှုများ ကြည့်ရန်',
    tHome:"ပင်မစာမျက်နှာ", tServices:"ဝန်ဆောင်မှုများ", tSampleDesign:"Design နမူနာ", tDemoWebsite:"Website နမူနာ", tAbout:"ကျွန်ုပ်တို့အကြောင်း", tFaq:"မေးခွန်းများ", tContact:"ဆက်သွယ်ရန်", navCta:"စတင်ဆွေးနွေးမည်",
    heroEyebrow:"TURNING IDEAS INTO DIGITAL EXPERIENCES.",
    heroTitle:'We <span class="hero-accent">Build</span><br>Creative<br><span class="hero-accent">Designs</span><br><span class="hero-rot-line"><span class="hero-anim-word" id="heroRotWord">Smarter Digital Solutions</span></span>',
    heroSub:'လုပ်ငန်းတိုင်းအတွက် Online မှာ ပိုမိုထင်ပေါ်လာစေဖို့ Creative Design၊ Modern Website၊ လုပ်ငန်းသုံးစနစ်များနဲ့ AI Automation တွေကို ဖန်တီးပေးပါတယ်။ သင့်ရဲ့ စိတ်ကူးတစ်ခုကနေ လက်တွေ့အသုံးဝင်တဲ့ စနစ်တစ်ခု ဖြစ်လာသည်အထိ အတူတူ အကောင်အထည်ဖော်ကြရအောင်။',
    tAiChatbot:"AI Chat Bot",
    heroBtn1:"ဝန်ဆောင်မှုများ", heroBtn2:"Design နမူနာများ", heroBtn3:"Website နမူနာများ", heroBtn4:"AI Chat Bot", hl1:"မြန်မာ / English ၂ ဘာသာ", hl2:"လုပ်ငန်းသုံး စနစ်များ", hl3:"24/7 AI အကူအညီ", hl4:"မြန်ဆန်တိကျသော ဝန်ဆောင်မှု", homeCtaText:"သင့်လုပ်ငန်းရဲ့ ဒစ်ဂျစ်တယ်ပုံရိပ်ကို အဆင့်မြှင့်ဖို့ အဆင်သင့်ဖြစ်ပြီလား?", homeCtaBtn:"ပရောဂျက် စတင်ရန် →", homeTag:"ဆန်းသစ်တဲ့ အိုင်ဒီယာ၊ ထိရောက်တဲ့ စနစ်များ",
    aiTabTitle:"AI Chat Bot & Automation ဝန်ဆောင်မှု",
    aiTabSub:"Customer မေးသမျှ မြန်မာ / English နှစ်ဘာသာဖြင့် ၂၄ နာရီ အလိုအလျောက် ပြန်ဖြေပေးပြီး အော်ဒါနှင့် စုံစမ်းမှုများကို Telegram သို့ တိုက်ရိုက်ပို့ဆောင်ပေးမည့် စနစ်ဖြစ်ပါသည်။",
    aiCard1T:"၂၄ နာရီ အလိုအလျောက် ဖြေကြားပေးမည့် AI Chatbot",
    aiCard1P:"လုပ်ငန်းရဲ့ ကုန်ပစ္စည်းအချက်အလက်၊ ဈေးနှုန်းနဲ့ ဝန်ဆောင်မှုတွေကို သင်ကြားပေးထားတာကြောင့် ဝယ်သူမေးသမျှ ချက်ချင်း တိတိကျကျ ပြန်ဖြေပေးနိုင်ပါတယ်။",
    aiCard2T:"Telegram Bot & Instant Inquiry Alerts",
    aiCard2P:"Customer များရဲ့ အော်ဒါနဲ့ ဆက်သွယ်မေးမြန်းမှုတွေကို အလိုအလျောက် စုစည်းပြီး လုပ်ငန်းရှင်ရဲ့ Telegram နဲ့ Google Sheets ထဲသို့ ချက်ချင်း ပို့ပေးပါတယ်။",
    aiTgBtn:"Telegram Bot တွင် စမ်းသုံးရန် ↗", aiQuoteBtn:"AI Chat Bot တပ်ဆင်ရန် ဆွေးနွေးမည်",
    pil1T:"မိမိ Brandကို မှတ်မိစေမယ့် ဒီဇိုင်းများ", pil1P:"Brand Identity နဲ့ ကိုက်ညီမယ့် Logo များ Facebook/TikTok ကြော်ငြာပုံများ၊ Product ဒီဇိုင်းများကို ဝယ်သူစိတ်ဝင်စားအောင် ဖန်တီးပေးပါတယ်။",
    pil2T:"၂၄ နာရီ ဖွင့်ထားတဲ့ Online Platform", pil2P:"လုပ်ငန်းသုံး Website တွေနဲ့ အွန်လိုင်းစတိုး (E-Commerce) တွေကို ဖုန်းနဲ့ကြည့်ရ လွယ်ကူမြန်ဆန်အောင် တည်ဆောက်ပေးပါတယ်။",
    pil3T:"စာရင်းဇယား ရှုပ်ထွေးမှုတွေကို လျှော့ချပေးမယ့် စနစ်", pil3P:"ဆိုင်သုံး POS (Point Of Sale)၊ အော်ဒါစီမံခန့်ခွဲမှု OMS (Order Management System) နဲ့ Customer မှတ်တမ်း CRM (Customer Relationship Management) စနစ်တွေကို လုပ်ငန်းနဲ့ ကိုက်ညီအောင် ရေးဆွဲပေးပါတယ်။",
    pil4T:"အချိန်ကုန်သက်သာစေမယ့် AI Chatbot Service", pil4P:"Customer မေးသမျှ ၂၄ နာရီ ပြန်ဖြေပေးမယ့် AI Chatbot နဲ့ Telegram Bot စနစ်တွေ တပ်ဆင်ပေးပါတယ်။",
    srvTitle:"ကျွန်ုပ်တို့၏ ဝန်ဆောင်မှုများ",
    srvSub:"Design ဖန်တီးမှုကနေ Website နဲ့ လုပ်ငန်းသုံး Automation စနစ်တွေအထိ သင့်လုပ်ငန်း လိုအပ်ချက်အလိုက် တစ်ဆင့်ချင်း အကောင်အထည်ဖော်ပေးပါတယ်။",
    s1T:"Creative Design & Branding", s1Tag:"သင့် Brand ကို လူအများ ပိုမိုမှတ်မိစေခြင်း",
    s2T:"Website Development", s2Tag:"သင့်လုပ်ငန်းအတွက် ယုံကြည်စိတ်ချရတဲ့ Online Website",
    s3T:"Business Systems", s3Tag:"လုပ်ငန်းလည်ပတ်မှုကို စနစ်တကျ စီမံခန့်ခွဲခြင်း",
    s4T:"AI & Automation", s4Tag:"ထပ်ခါတလဲလဲ အလုပ်တွေကို နည်းပညာနဲ့ ဖြေရှင်းခြင်း",
    procTitle:"ရိုးရှင်းတဲ့ အဆင့်တွေနဲ့ ပွင့်လင်းမြင်သာစွာ လက်တွဲလုပ်ဆောင်ခြင်း",
    p1T:"Discover", p1P:"သင့်လုပ်ငန်းရဲ့ လိုအပ်ချက်နဲ့ ရည်မှန်းချက်တွေကို သေချာနားလည်အောင် ဆွေးနွေးပေးပါတယ်။",
    p2T:"Plan", p2P:"လုပ်ဆောင်မယ့် အတိုင်းအတာ၊ အချိန်ဇယားနဲ့ Budget ကို ရှင်းလင်းစွာ သတ်မှတ်ပေးပါတယ်။",
    p3T:"Design", p3P:"Brand နဲ့ ကိုက်ညီမယ့် ဒီဇိုင်းပုံစံ သို့မဟုတ် စနစ်ဖွဲ့စည်းပုံကို ပြင်ဆင်ပေးပါတယ်။",
    p4T:"Develop", p4P:"စနစ်တကျ ရေးဆွဲတည်ဆောက်ပြီး အသေးစိတ် စမ်းသပ်စစ်ဆေးပေးပါတယ်။",
    p5T:"Deliver", p5P:"အပြီးသတ် လွှဲပြောင်းပေးအပ်ပြီး ရေရှည် Support အတွက် ဆွေးနွေးပေးပါတယ်။",
    aboutTitle:"iDea ကောင်းတွေကို လက်တွေ့အကောင်အထည်ဖော်ပေးမယ့် Digital Studio",
    aboutBio:"iDea Thit Digital Solution ဆိုတာ ဒီဇိုင်းဖန်တီးမှုနဲ့ ခေတ်မီနည်းပညာစနစ်တွေကို ပေါင်းစပ်ပြီး လုပ်ငန်းရှင်တွေရဲ့ နေ့စဉ်အလုပ်တွေကို ပိုလွယ်ကူစေဖို့ ဖန်တီးပေးနေတဲ့ Digital Studio တစ်ခုပါ။ ကျွန်ုပ်တို့ အလုပ်လုပ်ပုံက ရိုးရှင်းပါတယ် — သင့်လုပ်ငန်း လိုအပ်ချက်ကို သေချာနားထောင်မယ်၊ အသင့်တော်ဆုံး အိုင်ဒီယာကို အကြံပေးမယ်၊ ပြီးရင် သင့် Budget နဲ့ အကိုက်ညီဆုံး ဖြစ်အောင် တည်ဆောက်ပေးပါမယ်။",
    visTitle:"Digital Solutions တွေကို လုပ်ငန်းတိုင်း လက်လှမ်းမီစေရန်", visBody:"လုပ်ငန်းအရွယ်အစားမရွေး ခေတ်မီဒီဇိုင်းနဲ့ လက်တွေ့အသုံးဝင်တဲ့ နည်းပညာစနစ်တွေကို လွယ်ကူစွာ အသုံးချနိုင်စေရန်။",
    misTitle:"စိတ်ကူးသစ်တွေကနေ လက်တွေ့အသုံးဝင်တဲ့ စနစ်များဆီသို့", misBody:"လုပ်ငန်းတိုးတက်မှုကို အထောက်အကူပြုပြီး နေ့စဉ်လုပ်ငန်းဆောင်တာတွေကို ပိုမိုလွယ်ကူမြန်ဆန်စေမယ့် Digital Solutions တွေ တည်ဆောက်ပေးရန်။",
    valHead:"ကျွန်ုပ်တို့၏ အခြေခံတန်ဖိုး ၄ ရပ် (Core Values)",
    v1T:"Creativity", v1P:"ပုံသေကားချပ် copy-paste မလုပ်ဘဲ လုပ်ငန်းတစ်ခုချင်းစီနဲ့ ကိုက်ညီတဲ့ ဖန်တီးမှုအသစ်တွေကိုသာ ပေးအပ်ခြင်း။",
    v2T:"Practicality", v2P:"လှပရုံသက်သက်မဟုတ်ဘဲ အမှန်တကယ် အလုပ်တွင်ကျယ်ပြီး အကျိုးရှိစေမယ့် စနစ်တွေကိုသာ ဦးစားပေးခြင်း။",
    v3T:"Transparency", v3P:"ဈေးနှုန်း၊ အချိန်ဇယားနဲ့ လုပ်ငန်းစဉ်တွေကို နားလည်လွယ်အောင် ပွင့်ပွင့်လင်းလင်း ဆွေးနွေးခြင်း။",
    v4T:"Continuous Learning", v4P:"နည်းပညာအသစ်တွေကို အမြဲစူးစမ်းလေ့လာပြီး ပိုကောင်းတဲ့ ဝန်ဆောင်မှုတွေ ပေးနိုင်အောင် ကြိုးစားခြင်း။",
    whyHead:"ဘာကြောင့် ကျွန်ုပ်တို့နဲ့ လက်တွဲသင့်သလဲ?",
    planTitle:"သင့်လိုအပ်ချက်နဲ့ ကိုက်ညီမယ့် ဝန်ဆောင်မှုနှုန်းထားများ",
    planSub:"Project တစ်ခုနဲ့တစ်ခု လိုအပ်ချက်၊ လုပ်ဆောင်ရမယ့် အတိုင်းအတာနဲ့ Feature တွေ မတူညီနိုင်ပါဘူး။ သင့်လုပ်ငန်း လိုအပ်ချက်နဲ့ Budget ကို ဆွေးနွေးပြီး အသင့်တော်ဆုံး Quotation ကို ရယူနိုင်ပါတယ်။",
    faqTitle:"မေးလေ့ရှိသော မေးခွန်းများ (FAQ)",
    fq1Q:"လုပ်ငန်းငယ်တွေနဲ့ Startup Business တွေအတွက်လည်း ဝန်ဆောင်မှုပေးပါသလား?", fq1A:"ဟုတ်ကဲ့၊ လုပ်ငန်းငယ်တွေ၊ Startup တွေ၊ စွန့်ဦးတီထွင်သူတွေနဲ့ ကုမ္ပဏီတွေအားလုံး လိုအပ်ချက်နဲ့ Budget အလိုက် ဆက်သွယ်မေးမြန်းနိုင်ပါတယ်။",
    fq2Q:"Website မပါဘဲ ဒီဇိုင်းတစ်ခုတည်း သီးသန့် အပ်နှံလို့ရပါသလား?", fq2A:"ရပါတယ်။ Social Media ကြော်ငြာဒီဇိုင်းတွေ သို့မဟုတ် Branding Visual တွေကို သီးခြားအပ်နှံနိုင်ပါတယ်။",
    fq3Q:"ကိုယ်ပိုင်စိတ်ကြိုက် Website သို့မဟုတ် လုပ်ငန်းသုံးစနစ် တည်ဆောက်လို့ရပါသလား?", fq3A:"ရပါတယ်။ လိုအပ်တဲ့ ဒီဇိုင်း၊ စာမျက်နှာတွေနဲ့ လုပ်ငန်းစဉ် (Workflow) တွေကို အရင်ဆွေးနွေးပြီး Project Plan နဲ့ Prototype ပြင်ဆင်တည်ဆောက်ပေးပါတယ်။",
    fq4Q:"ဈေးနှုန်း (Quotation) ဘယ်လိုမေးမြန်းနိုင်ပါသလဲ?", fq4A:"Contact Form သို့မဟုတ် Telegram (@ideathit_ai_bot) ကနေ Project အကြောင်းအရာကို ပေးပို့ပြီး ဈေးနှုန်းမေးမြန်းနိုင်ပါတယ်။",
    fq5Q:"Project အပြီးသတ်ပြီးနောက် Support ပေးပါသလား?", fq5A:"ဟုတ်ကဲ့၊ လုပ်ငန်းလိုအပ်ချက်အပေါ် မူတည်ပြီး ရေရှည် Technical Support နဲ့ ပြင်ဆင်ထိန်းသိမ်းမှု (Maintenance) တွေကို ဆွေးနွေးစီစဉ်ပေးပါတယ်။",
    contactTitle:"iDea အသစ် တစ်ခု ရှိနေပြီလား? အတူတူ ဆွေးနွေးကြည့်ရအောင်",
    cDirectT:"တိုက်ရိုက် ဆက်သွယ်ရန်",
    cDirectP:"လုပ်ငန်းအသစ် စတင်မှာပဲဖြစ်ဖြစ်၊ Brand ပုံရိပ် အသစ်ပြောင်းချင်တာပဲဖြစ်ဖြစ်၊ Website နဲ့ AI စနစ်တွေ သုံးချင်တာပဲဖြစ်ဖြစ် အားမနာတမ်း လာရောက်ဆွေးနွေးနိုင်ပါတယ်။",
    cFormT:"Project အကြောင်း ပေးပို့ရန်", inqBtn:"အခုပဲ ဆွေးနွေးမယ် ↗"
  }
};

function renderCategoryFilters() {
  const typeList = publishedProjects.filter(matchesActiveType);
  const cats = [...new Set(typeList.map(p => p.category_name).filter(Boolean))];
  const wrap = document.getElementById("catFilters");
  if (!cats.length) {
    wrap.hidden = true;
    wrap.innerHTML = "";
    activeCategory = "";
    return;
  }
  if (!activeCategory || activeCategory === "all" || !cats.includes(activeCategory)) {
    activeCategory = cats[0];
  }
  wrap.hidden = false;
  wrap.innerHTML = cats
    .map(c => `<button class="cat-pill ${activeCategory === c ? "active" : ""}" data-cat="${c}">${c}</button>`)
    .join("");
}

function renderGrid() {
  renderCategoryFilters();
  const list = publishedProjects.filter(p =>
    matchesActiveType(p) &&
    (!activeCategory || p.category_name === activeCategory)
  );
  const grid = document.getElementById("grid");
  if (!list.length) {
    grid.innerHTML = '<p style="color:var(--muted)">Sample works will appear here once this site is connected to its server. You can contact us directly from the Contact tab.</p>';
    return;
  }
  grid.innerHTML = list.map((p, idx) => {
    const thumbSrc = p.images[0] || "";
    const statusLabel = p.project_type === "ads-design" ? "Concept Design" : "System Prototype";
    return `
    <article class="card anim-reveal" style="--delay:${Math.min(idx * 60, 420)}ms">
      <div class="thumb" data-open="${publishedProjects.indexOf(p)}">
        ${thumbSrc ? `<img src="${thumbSrc}" alt="" loading="lazy">` : '<span style="color:var(--muted);font-size:12px">No preview image</span>'}
      </div>
      <div class="card-body">
        <div class="badge-row">
          <span class="badge">${p.category_name || p.project_type}</span>
          <span class="badge tag-concept">${statusLabel}</span>
        </div>
        <h3>${p.title}</h3>
        <p>${p.summary || ""}</p>
        <div class="card-foot">
          <span>${p.images.length} image(s)</span>
          ${p.demo_url ? `<a class="demo-link" href="${p.demo_url}" target="_blank">Live Demo ↗</a>` : `<button class="icon-btn" data-open="${publishedProjects.indexOf(p)}" style="padding:4px 10px;font-size:11px">Preview</button>`}
        </div>
      </div>
    </article>`;
  }).join("");
}

function openLightbox(idx) {
  lbProject = publishedProjects[idx];
  if (!lbProject || !lbProject.images.length) return;
  lbIdx = 0; updateLightbox(); document.getElementById("lightbox").showModal();
}
function updateLightbox() {
  document.getElementById("lbTitle").textContent = lbProject.title;
  document.getElementById("lbImg").src = lbProject.images[lbIdx];
  document.getElementById("lbDesc").textContent = `${lbProject.summary || ""} (${lbIdx + 1}/${lbProject.images.length})`;
  const demo = document.getElementById("lbDemo");
  if (lbProject.demo_url) { demo.href = lbProject.demo_url; demo.hidden = false; } else { demo.hidden = true; }
}

document.getElementById("grid").addEventListener("click", e => { const el = e.target.closest("[data-open]"); if (el) openLightbox(Number(el.dataset.open)); });
document.getElementById("lbClose").onclick = () => document.getElementById("lightbox").close();
document.getElementById("lbPrev").onclick = () => { lbIdx = (lbIdx - 1 + lbProject.images.length) % lbProject.images.length; updateLightbox(); };
document.getElementById("lbNext").onclick = () => { lbIdx = (lbIdx + 1) % lbProject.images.length; updateLightbox(); };
document.getElementById("catFilters").addEventListener("click", e => {
  const btn = e.target.closest("[data-cat]");
  if (!btn) return;
  activeCategory = btn.dataset.cat;
  renderGrid();
});

function updateLangBadges() {
  const html = lang === "en"
    ? '🇬🇧 <span class="lang-active">EN</span> <span class="lang-sep">/</span> 🇲🇲 မြန်မာ'
    : '🇲🇲 <span class="lang-active">မြန်မာ</span> <span class="lang-sep">/</span> 🇬🇧 EN';
  const navLbl = document.getElementById("navLangLabel");
  if (navLbl) navLbl.innerHTML = html;
}


// Services Page V2 EN/MM copy overlay & jump-tab smooth scroll
Object.assign(copy.en, {
  sv2CrumbCur: "Services",
  svTab1: "Social Media & Design",
  svTab2: "Website & SEO",
  svTab3: "POS, CRM & Web Apps",
  svTab4: "AI Chat Bot",
  sr1Tag: "Creative & Marketing",
  sr1Desc: "Social Media Marketing, Monthly Content Calendars, Reels Videos, and Ads Design tailored to grow your brand — starting from $10 (~50,000 MMK).",
  sr1Btn: "Get Started", sr1Link: "See Design Samples →",
  sr2Tag: "Web & E-Commerce",
  sr2Desc: "Modern CMS & E-Commerce Websites with clean Front-End UI/UX, responsive Web Design, and SEO structure built to turn visitors into customers.",
  sr2Btn: "Get Started", sr2Link: "See Website Demos →",
  sr3Tag: "Business Systems",
  sr3Desc: "Custom Web Apps for POS, CRM, and LMS — complete with API calling and database integration so you can track sales, inventory, and customers in real time.",
  sr3Btn: "Get Started", sr3Link: "See System Demos →",
  sr4Tag: "AI & Automation",
  sr4Desc: "Smart AI Chat Bots connected to Facebook Messenger, Telegram, and TikTok — answering customer questions instantly in Burmese & English.",
  sr4Btn: "Get Started", sr4Link: "Try AI Chat Bot →",
  svBenTag: "Digital Services in Myanmar for Growing Businesses",
  svBenSub: "Choose the right digital solution to improve efficiency, customer experience, and business growth.",
  bn1T: "Professional Design", bn1P: "Create a strong digital presence with modern designs that reflect your brand.",
  bn2T: "Sales Growth", bn2P: "Provide customers with a smoother buying experience and increase sales.",
  bn3T: "Secure Systems", bn3P: "Protect data with reliable hosting, API integration, and clean database setups.",
  bn4T: "Mobile Friendly", bn4P: "Access websites, stores, and management tools smoothly across all devices.",
  bn5T: "Ongoing Support", bn5P: "Receive assistance, updates, and guidance whenever you need help.",
  bn6T: "Flexible Budget", bn6P: "Start practical projects from $10 (~50,000 MMK) with transparent scope.",
  svWhyTag: "Why Choose iDea Thit",
  wy1T: "Complete Digital Solutions", wy1P: "From social media & websites to POS, CRM, and AI bots",
  wy2T: "Built for Local Businesses", wy2P: "Starting from $10 (~50,000 MMK) with bilingual MM/EN support",
  wy3T: "Reliable Support & Automation", wy3P: "Guidance before, during, and after your launch",
  procSub: "A clear process that turns ideas into practical digital solutions.",
  p1T: "Free Consultation", p1P: "Tell us about your business, goals, and budget starting from $10 (~50,000 MMK).",
  p2T: "Strategy & Planning", p2P: "We recommend the right solution, features, and project roadmap.",
  p3T: "Build & Launch", p3P: "We design, develop, connect APIs/databases, test, and launch cleanly.",
  p4T: "Support & Growth", p4P: "Receive ongoing support, updates, and improvements as you grow.",
  svFaqSub: "Quick answers to common questions about our services and pricing.",
  sfq1: "1. How much does it cost to start a project?",
  sfa1: "Projects can start from $10 (~50,000 MMK) for simple creative or starter tasks. For websites, POS/CRM systems, or AI chatbots, we provide a clear custom quotation after a Free Consultation.",
  sfq2: "2. Which service is right for my business?",
  sfa2: "Tell us your goals during a Free Consultation and we'll recommend the most practical option — whether social media marketing, a website, a business system, or an AI chatbot.",
  sfq3: "3. Can I start with one service and upgrade later?",
  sfa3: "Yes. Many clients start with design or a landing page and later add e-commerce, POS/CRM systems, or AI automation as their business grows.",
  sfq4: "4. Do your websites and systems work on mobile devices?",
  sfa4: "Yes — every website, e-commerce storefront, and POS/CRM web app is built mobile-first and responsive across phones, tablets, and desktops.",
  sfq5: "5. Do you provide support after launch?",
  sfa5: "Yes, we provide handover guidance, updates, and ongoing support options after your project goes live.",
  svCtaFree: "Free Consultation", svCtaNow: "Contact Us Now"
});

Object.assign(copy.mm, {
  sv2CrumbCur: "ဝန်ဆောင်မှုများ",
  svTab1: "Social Media & Design",
  svTab2: "Website & SEO",
  svTab3: "POS, CRM & Web Apps",
  svTab4: "AI Chat Bot",
  sr1Tag: "Creative & Marketing",
  sr1Desc: "Social Media Marketing၊ Monthly Content Calendar၊ Reels Video နဲ့ ကြော်ငြာဒီဇိုင်းတွေကို $10 (၅၀,၀၀၀ ကျပ်ဝန်းကျင်) မှ စတင်အပ်နှံနိုင်ပါတယ်။",
  sr1Btn: "စတင်ဆွေးနွေးမည်", sr1Link: "Design နမူနာကြည့်ရန် →",
  sr2Tag: "Web & E-Commerce",
  sr2Desc: "CMS နဲ့ E-Commerce Website တွေ၊ Front-End UI/UX၊ Web Design နဲ့ SEO တို့ကို မြန်ဆန်သပ်ရပ်စွာ တည်ဆောက်ပေးပါတယ်။",
  sr2Btn: "စတင်ဆွေးနွေးမည်", sr2Link: "Website Demo ကြည့်ရန် →",
  sr3Tag: "Business Systems",
  sr3Desc: "POS, CRM, LMS Web App တွေနဲ့ API Calling၊ Database ချိတ်ဆက်မှုတွေကို လုပ်ငန်းလိုအပ်ချက်အတိုင်း ဖန်တီးပေးပါတယ်။",
  sr3Btn: "စတင်ဆွေးနွေးမည်", sr3Link: "System Demo ကြည့်ရန် →",
  sr4Tag: "AI & Automation",
  sr4Desc: "Facebook Messenger, Telegram နဲ့ TikTok မှာ ၂၄ နာရီ မြန်မာ/အင်္ဂလိပ် အလိုအလျောက်ပြန်ဖြေပေးမယ့် AI Chat Bot များ။",
  sr4Btn: "စတင်ဆွေးနွေးမည်", sr4Link: "AI Demo စမ်းရန် →",
  svBenTag: "မြန်မာလုပ်ငန်းများအတွက် ဒစ်ဂျစ်တယ်ဝန်ဆောင်မှုများ",
  svBenSub: "သင့်လုပ်ငန်းရဲ့ စွမ်းဆောင်ရည်နဲ့ Customer အတွေ့အကြုံ တိုးတက်စေမယ့် ဝန်ဆောင်မှုကို ရွေးချယ်လိုက်ပါ။",
  bn1T: "Professional Design", bn1P: "Brand ပုံရိပ်ကို ပေါ်လွင်စေမယ့် ခေတ်မီဒီဇိုင်းများ",
  bn2T: "Sales Growth", bn2P: "ဝယ်ယူရလွယ်ကူပြီး အရောင်းတက်စေမယ့် အတွေ့အကြုံ",
  bn3T: "Secure Systems", bn3P: "စိတ်ချရတဲ့ Hosting၊ API နဲ့ Database ချိတ်ဆက်မှု",
  bn4T: "Mobile Friendly", bn4P: "ဖုန်း၊ Tablet နဲ့ ကွန်ပျူတာအားလုံးမှာ အဆင်ပြေစွာ သုံးနိုင်ခြင်း",
  bn5T: "Ongoing Support", bn5P: "အကူအညီလိုအပ်တိုင်း ဆက်လက်ပံ့ပိုးပေးခြင်း",
  bn6T: "Flexible Budget", bn6P: "$10 (၅၀,၀၀၀ ကျပ်ဝန်းကျင်) မှ စတင်အပ်နှံနိုင်ခြင်း",
  svWhyTag: "ဘာကြောင့် iDea Thit ကို ရွေးသင့်လဲ",
  wy1T: "Complete Digital Solutions", wy1P: "Social Media, Website ကနေ POS, CRM, AI Bot အထိ တစ်နေရာတည်း",
  wy2T: "Built for Local Businesses", wy2P: "$10 (၅၀,၀၀၀ ကျပ်ဝန်းကျင်) မှ စတင်ပြီး မြန်မာ/အင်္ဂလိပ် ၂ ဘာသာ ပံ့ပိုးမှု",
  wy3T: "Reliable Support & Automation", wy3P: "မစခင်၊ လုပ်နေတုန်းနဲ့ ပြီးသွားတဲ့အထိ စိတ်ချစွာ တိုင်ပင်နိုင်ခြင်း",
  procSub: "အိုင်ဒီယာကနေ လက်တွေ့အသုံးဝင်တဲ့ စနစ်ဖြစ်လာအောင် ရှင်းလင်းတဲ့ အဆင့် ၄ ဆင့်",
  p1T: "Free Consultation", p1P: "သင့်လုပ်ငန်း၊ ရည်မှန်းချက်နဲ့ Budget ($10 / ၅၀,၀၀၀ ကျပ်မှ စတင်) ကို အခမဲ့ ဆွေးနွေးပါ။",
  p2T: "Strategy & Planning", p2P: "အသင့်တော်ဆုံး နည်းလမ်းနဲ့ Project Roadmap ကို စီစဉ်ပေးပါတယ်။",
  p3T: "Build & Launch", p3P: "Design, Development, API/Database ချိတ်ဆက်မှုနဲ့ စမ်းသပ်ပြီး Launch လုပ်ပေးပါတယ်။",
  p4T: "Support & Growth", p4P: "လုပ်ငန်းတိုးတက်လာတာနဲ့အမျှ Update နဲ့ Support ဆက်ပေးပါတယ်။",
  svFaqSub: "ဝန်ဆောင်မှုနဲ့ ဈေးနှုန်းဆိုင်ရာ မေးလေ့ရှိတဲ့ မေးခွန်းများ",
  sfq1: "၁။ Project တစ်ခုစဖို့ အနည်းဆုံး ဘယ်လောက်ကုန်ကျမလဲ?",
  sfa1: "ဒီဇိုင်းနဲ့ အခြေခံ Starter task တွေကို $10 (မြန်မာကျပ် ၅၀,၀၀၀ ဝန်းကျင်) မှ စတင်နိုင်ပါတယ်။ Website, POS/CRM နဲ့ AI Chatbot အတွက် Free Consultation ပြီးမှ တိကျတဲ့ ဈေးနှုန်း တွက်ပေးပါတယ်။",
  sfq2: "၂။ ကျွန်တော့်လုပ်ငန်းအတွက် ဘယ်ဝန်ဆောင်မှုက အသင့်တော်ဆုံးလဲ?",
  sfa2: "Free Consultation မှာ လုပ်ငန်းအကြောင်း ပြောပြရုံနဲ့ အသင့်တော်ဆုံး နည်းလမ်းကို အကြံပြုပေးပါတယ်။",
  sfq3: "၃။ ဝန်ဆောင်မှုတစ်ခုတည်း အရင်စပြီး နောက်မှ ထပ်တိုးလို့ရလား?",
  sfa3: "ရပါတယ်။ အစပိုင်းမှာ Design သို့မဟုတ် Website အရင်လုပ်ပြီး နောက်မှ E-commerce, POS/CRM သို့မဟုတ် AI Automation ထပ်ချဲ့လို့ရပါတယ်။",
  sfq4: "၄။ Website နဲ့ စနစ်တွေက ဖုန်းနဲ့ သုံးလို့ရလား?",
  sfa4: "ရပါတယ်။ Website, E-Commerce နဲ့ POS/CRM Web App အားလုံးက ဖုန်း၊ Tablet နဲ့ ကွန်ပျူတာအားလုံးမှာ အဆင်ပြေအောင် လုပ်ပေးပါတယ်။",
  sfq5: "၅။ ပြီးသွားပြီးနောက်ပိုင်း Support ပေးပါသလား?",
  sfa5: "ပေးပါတယ်။ လွှဲပြောင်းပြီးတဲ့နောက်ပိုင်း Update နဲ့ Ongoing Support အမြဲ ဆက်သွယ်မေးမြန်းနိုင်ပါတယ်။",
  svCtaFree: "Free Consultation", svCtaNow: "ဆက်သွယ်ဆွေးနွေးမည်"
});

// Rich HTML headlines for Services V2
copy.en.srvTitle = 'Simple, yet <span class="sv2-accent">powerful</span> solutions';
copy.mm.srvTitle = 'ရိုးရှင်းပြီး <span class="sv2-accent">ထိရောက်တဲ့</span> Solutions';
copy.en.srvSub = 'iDea Thit provides practical digital services in Myanmar — starting from <b>$10 (~50,000 MMK)</b> with a <b>Free Consultation</b>.';
copy.mm.srvSub = 'မြန်မာလုပ်ငန်းများအတွက် <b>$10 (မြန်မာကျပ် ၅၀,၀၀၀ ဝန်းကျင်)</b> မှ စတင်ပြီး <b>Free Consultation</b> ဖြင့် အပ်နှံနိုင်ပါတယ်။';
copy.en.sr1Title = 'Content Built to <span class="sv2-accent">Stop the Scroll</span>';
copy.mm.sr1Title = 'လူစိတ်ဝင်စားမယ့် <span class="sv2-accent">Content &amp; Reels</span>';
copy.en.sr2Title = 'Websites Built to <span class="sv2-accent">Earn Trust</span>';
copy.mm.sr2Title = 'ယုံကြည်မှုတည်ဆောက်မယ့် <span class="sv2-accent">Websites</span>';
copy.en.sr3Title = '<span class="sv2-accent">Manage</span> your business anywhere';
copy.mm.sr3Title = 'လုပ်ငန်းကို <span class="sv2-accent">နေရာတိုင်းကနေ</span> စီမံပါ';
copy.en.sr4Title = 'Reply 24/7. <span class="sv2-accent">Never Miss a Lead</span>';
copy.mm.sr4Title = '၂၄ နာရီ <span class="sv2-accent">အလိုအလျောက်ဖြေပေးမယ့်</span> AI';
copy.en.svBenTitle = '<span class="sv2-accent">Solutions</span> tailored to your business\'s needs';
copy.mm.svBenTitle = 'သင့်လုပ်ငန်းအတွက် <span class="sv2-accent">အသင့်တော်ဆုံး</span> Solutions';
copy.en.svWhyTitle = 'Scale your business.<br>Results <span class="sv2-accent">today</span>.';
copy.mm.svWhyTitle = 'လုပ်ငန်းတိုးချဲ့ပါ။<br><span class="sv2-accent">လက်တွေ့ရလဒ်</span> ရယူပါ။';
copy.en.procTitle = 'Our <span class="sv2-accent">step-by-step</span> approach';
copy.mm.procTitle = 'ကျွန်ုပ်တို့၏ <span class="sv2-accent">အလုပ်လုပ်ပုံ</span> အဆင့်ဆင့်';
copy.en.svFaqTitle = '<span class="sv2-accent">Got a question?</span><br>Get your answer';
copy.mm.svFaqTitle = '<span class="sv2-accent">မေးခွန်းရှိလား?</span><br>ဒီမှာ အဖြေကြည့်ပါ';
copy.en.svCtaTitle = '<span class="sv2-accent">We help</span> ambitious<br>businesses achieve more';
copy.mm.svCtaTitle = 'သင့်လုပ်ငန်း <span class="sv2-accent">ပိုတိုးတက်အောင်</span><br>အတူတူ တည်ဆောက်ကြမယ်';

// Smooth-scroll handler for Services V2 jump tabs
document.querySelectorAll(".sv2-jtab").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".sv2-jtab").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    const target = document.getElementById(btn.dataset.svTarget);
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

function applyLanguage() {
  const c = copy[lang];
  for (const [id, val] of Object.entries(c)) {
    const el = document.getElementById(id);
    if (!el) continue;
    if (id === "heroTitle" || id === "pvTitle" || id === "srvTitle" || id === "srvSub" || id === "sr1Title" || id === "sr2Title" || id === "sr3Title" || id === "sr4Title" || id === "svBenTitle" || id === "svWhyTitle" || id === "procTitle" || id === "svFaqTitle" || id === "svCtaTitle") el.innerHTML = val;
    else el.textContent = val;
  }
  updateLangBadges();
  if (!document.getElementById("panel-works").hidden) {
    switchTab(activeType === "ads-design" ? "sample-design" : "demo-website");
  }
}

document.getElementById("langToggle").onclick = () => { lang = lang === "en" ? "mm" : "en"; applyLanguage(); };

const chatBox = document.getElementById("chatBox");
const chatLog = document.getElementById("chatLog");
chatBox.style.display = "none";
document.getElementById("aiToggle").onclick = () => {
  const open = chatBox.style.display === "none";
  chatBox.style.display = open ? "flex" : "none";
  chatBox.hidden = !open;
};
document.getElementById("chatClose").onclick = () => { chatBox.style.display = "none"; chatBox.hidden = true; };

function appendMsg(text, isUser) {
  const div = document.createElement("div");
  div.style.cssText = isUser
    ? "align-self:flex-end;background:var(--orange);color:#1b100b;padding:8px 11px;border-radius:10px;font-weight:600;max-width:85%"
    : "align-self:flex-start;background:var(--panel2);color:var(--text);padding:8px 11px;border-radius:10px;max-width:88%";
  div.textContent = text;
  chatLog.appendChild(div);
  chatLog.scrollTop = chatLog.scrollHeight;
}

document.getElementById("chatForm").addEventListener("submit", async e => {
  e.preventDefault();
  const input = document.getElementById("chatInput");
  const msg = input.value.trim();
  if (!msg) return;
  input.value = "";
  appendMsg(msg, true);
  if (AI_CHAT_API) {
    try {
      const res = await fetch(AI_CHAT_API, { method:"POST", headers:{"content-type":"application/json"}, body:JSON.stringify({ message: msg }) });
      const data = await res.json();
      appendMsg(data.reply || data.message || "Thank you! Our team will respond shortly.", false);
      return;
    } catch {}
  }
  const lower = msg.toLowerCase();
  if (lower.includes("price") || lower.includes("ဈေး") || lower.includes("quote") || lower.includes("plan")) {
    appendMsg("Project တစ်ခုချင်းစီရဲ့ လိုအပ်ချက်နဲ့ Feature ပေါ်မူတည်ပြီး Custom Quotation တွက်ချက်ပေးပါတယ်။ Telegram @ideathit_ai_bot သို့မဟုတ် Contact Form မှတစ်ဆင့် အသေးစိတ် ဆွေးနွေးမေးမြန်းနိုင်ပါတယ်။", false);
  } else {
    appendMsg("ကျေးဇူးတင်ပါတယ်! အသေးစိတ် ဆွေးနွေးဖို့ Telegram @ideathit_ai_bot သို့မဟုတ် Contact tab မှတစ်ဆင့် စာပို့နိုင်ပါတယ်။", false);
  }
});

document.getElementById("inquiryForm").addEventListener("submit", async e => {
  e.preventDefault();
  const msgEl = document.getElementById("formMsg");
  const btn = document.getElementById("inqBtn");
  btn.disabled = true;
  msgEl.hidden = true;
  const nameVal = document.getElementById("inqName").value.trim();
  const bizVal = document.getElementById("inqBiz").value.trim();
  const emailVal = document.getElementById("inqEmail").value.trim();
  const budgetVal = document.getElementById("inqBudget").value;
  const detailsVal = document.getElementById("inqMsg").value.trim();
  const combinedService = `[${document.getElementById("inqService").value}]${bizVal ? ` Biz: ${bizVal} |` : ""}${emailVal ? ` Email: ${emailVal} |` : ""} Budget: ${budgetVal} — ${detailsVal}`.slice(0, 600);
  try {
    const res = await fetch(INQUIRY_API, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: nameVal,
        phone: document.getElementById("inqPhone").value.trim(),
        service: combinedService,
        website: ""
      })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) throw new Error(data.error || "Unable to send inquiry.");
    msgEl.style.color = "var(--green)";
    msgEl.textContent = lang === "mm"
      ? "ဆက်သွယ်ပေးတဲ့အတွက် ကျေးဇူးတင်ပါတယ်။ သင့်ရဲ့ မေးမြန်းမှုကို လက်ခံရရှိပြီး မကြာမီ ပြန်လည်ဆက်သွယ်ပေးပါမယ်။"
      : "Thank you for reaching out! We've received your inquiry and will get back to you soon.";
    msgEl.hidden = false;
    e.target.reset();
  } catch (err) {
    msgEl.style.color = "var(--text)";
    msgEl.textContent = "ဆာဗာချိတ်ဆက်မှု မရနိုင်သေးပါ။ ကျေးဇူးပြုပြီး အောက်က လင့်ခ်ကနေ တိုက်ရိုက် ပို့ပေးပါခင်ဗျာ — ";
    const mailLink = document.createElement("a");
    mailLink.href = "mailto:ideathit.digital@gmail.com?subject=" + encodeURIComponent("Website inquiry - " + nameVal)
      + "&body=" + encodeURIComponent("Name: " + nameVal + "\nPhone: " + document.getElementById("inqPhone").value.trim() + "\n" + combinedService);
    mailLink.textContent = "✉ Email ဖြင့်ပို့ရန်";
    mailLink.style.color = "var(--orange)";
    mailLink.style.fontWeight = "700";
    msgEl.appendChild(mailLink);
    const tgLink = document.createElement("a");
    tgLink.href = "https://t.me/ideathit_ai_bot";
    tgLink.target = "_blank";
    tgLink.rel = "noopener noreferrer";
    tgLink.textContent = "  |  Telegram ကနေ ပို့ရန် ↗";
    tgLink.style.color = "var(--orange)";
    tgLink.style.fontWeight = "700";
    msgEl.appendChild(tgLink);
    msgEl.hidden = false;
  } finally {
    btn.disabled = false;
  }
});

// Keep the original loading screen, then dismiss it after the page loads.
window.addEventListener("load", () => {
  setTimeout(() => {
    const splash = document.getElementById("splashScreen");
    if (splash) splash.classList.add("hide");
  }, 900);
});
// Safety fallback in case the load event is delayed.
setTimeout(() => {
  const splash = document.getElementById("splashScreen");
  if (splash) splash.classList.add("hide");
}, 4000);

// Embedded AI Chat Bot Tab Interactive Demo
const tabChatLog = document.getElementById("tabChatLog");
function appendTabChatMsg(text, isUser) {
  if (!tabChatLog) return;
  const div = document.createElement("div");
  div.style.cssText = isUser
    ? "align-self:flex-end;background:var(--orange);color:#1b100b;padding:9px 13px;border-radius:12px;font-weight:600;max-width:85%"
    : "align-self:flex-start;background:var(--panel2);color:var(--text);padding:10px 13px;border-radius:12px;max-width:90%";
  div.textContent = text;
  tabChatLog.appendChild(div);
  tabChatLog.scrollTop = tabChatLog.scrollHeight;
}

async function sendTabChatQuestion(msg) {
  if (!msg) return;
  appendTabChatMsg(msg, true);
  if (AI_CHAT_API) {
    try {
      const res = await fetch(AI_CHAT_API, { method:"POST", headers:{"content-type":"application/json"}, body:JSON.stringify({ message: msg }) });
      const data = await res.json();
      appendTabChatMsg(data.reply || data.message || "Thank you! Our team will respond shortly.", false);
      return;
    } catch {}
  }
  const lower = msg.toLowerCase();
  if (lower.includes("price") || lower.includes("ဈေး") || lower.includes("quote")) {
    appendTabChatMsg("Project တစ်ခုချင်းစီရဲ့ လိုအပ်ချက်နဲ့ Feature ပေါ်မူတည်ပြီး Custom Quotation တွက်ချက်ပေးပါတယ်။ Telegram @ideathit_ai_bot သို့မဟုတ် Contact Form မှတစ်ဆင့် အသေးစိတ် ဆွေးနွေးမေးမြန်းနိုင်ပါတယ်။", false);
  } else if (lower.includes("telegram")) {
    appendTabChatMsg("Telegram Bot ချိတ်ဆက်ထားပါက Customer များ စာပို့လိုက်တာနဲ့ လုပ်ငန်းရှင်ရဲ့ Telegram နဲ့ Google Sheets ထဲကို အလိုအလျောက် Alert ဝင်လာမှာ ဖြစ်ပါတယ်။", false);
  } else {
    appendTabChatMsg("AI Chatbot ဟာ သင့်လုပ်ငန်းရဲ့ ဝန်ဆောင်မှုနဲ့ ဈေးနှုန်းတွေကို ၂၄ နာရီ မြန်မာ / English နှစ်ဘာသာနဲ့ အလိုအလျောက် ပြန်ဖြေပေးနိုင်ပါတယ်။", false);
  }
}

document.getElementById("tabChatForm").addEventListener("submit", e => {
  e.preventDefault();
  const inp = document.getElementById("tabChatInput");
  const val = inp.value.trim();
  if (!val) return;
  inp.value = "";
  sendTabChatQuestion(val);
});

document.getElementById("aiQuickChips").addEventListener("click", e => {
  const chip = e.target.closest("[data-q]");
  if (chip) sendTabChatQuestion(chip.dataset.q);
});

// Hero Sample Concept Design Large Frameless Stage (Guaranteed smooth animation on macOS & Mobile)
let spSlides = [];
let spIdx = 0;
let spTimer = null;
let spPaused = false;

function renderHeroShowcase() {
  const designProjects = publishedProjects.filter(p => p.project_type === "ads-design" && p.images && p.images.length);
  spSlides = [];
  for (const proj of designProjects) {
    const pIdx = publishedProjects.indexOf(proj);
    for (const imgUrl of proj.images) {
      spSlides.push({
        src: imgUrl,
        title: proj.title,
        projIndex: pIdx
      });
    }
  }

  if (!spSlides.length) return;

  const wrap = document.getElementById("spSlidesWrap");
  if (!wrap) return;

  wrap.innerHTML = spSlides.map((item, i) => `
    <div class="sp-slide ${i === 0 ? "active" : ""}" data-sp-idx="${i}">
      <img class="sp-artwork" src="${item.src}" alt="${item.title}" loading="lazy">
    </div>
  `).join("");

  spIdx = 0;
  goSpotlightSlide(0, true);
  startSpotlightTimer();
}

function goSpotlightSlide(nextIdx, immediate = false) {
  if (!spSlides.length) return;
  const len = spSlides.length;
  spIdx = ((nextIdx % len) + len) % len;
  const prevIdx = (spIdx - 1 + len) % len;
  const nextSlideIdx = (spIdx + 1) % len;

  const slideEls = document.querySelectorAll("#spSlidesWrap .sp-slide");
  slideEls.forEach((el, i) => {
    el.classList.remove("is-center", "is-left", "is-right", "active", "exit");
    if (i === spIdx) {
      el.classList.add("is-center", "active");
    } else if (len > 1 && i === prevIdx) {
      el.classList.add("is-left");
    } else if (len > 2 && i === nextSlideIdx) {
      el.classList.add("is-right");
    }
  });
}

const spStageEl = document.getElementById("spStage");
function startSpotlightTimer() {
  if (spTimer) clearInterval(spTimer);
  if (spSlides.length > 1) {
    spTimer = setInterval(() => {
      if (!spPaused) goSpotlightSlide(spIdx + 1);
    }, 4200);
  }
}

document.getElementById("spSlidesWrap").addEventListener("click", e => {
  const slide = e.target.closest(".sp-slide");
  if (!slide || !spSlides.length) return;
  const clickedIdx = Number(slide.dataset.spIdx);
  if (Number.isNaN(clickedIdx)) return;
  if (clickedIdx === spIdx) {
    openLightbox(spSlides[spIdx].projIndex);
  } else {
    e.stopPropagation();
    goSpotlightSlide(clickedIdx);
    startSpotlightTimer();
  }
});

if (spStageEl) spStageEl.addEventListener("click", () => {
  if (spSlides.length && spSlides[spIdx]) {
    openLightbox(spSlides[spIdx].projIndex);
  } else {
    switchTab("sample-design");
  }
});

loadPublishedProjects();

// Smooth Animated Hero Text Rotation (Uses Web Animations API + CSS so MacBook Safari/Chrome always animates smoothly)
const heroPhrasesEn = [
  "Smarter Digital Solutions",
  "Modern Websites",
  "Smart POS & CRM",
  "24/7 AI Automation"
];
let kwIdx = 0;
setInterval(() => {
  const homePanel = document.getElementById("panel-home");
  const span = document.getElementById("heroRotWord");
  if (!homePanel || homePanel.hidden || !span) return;
  kwIdx = (kwIdx + 1) % heroPhrasesEn.length;
  if (span.animate) {
    const outAnim = span.animate([
      { opacity: 1, transform: "translateY(0px) scale(1)", filter: "blur(0px)" },
      { opacity: 0, transform: "translateY(-10px) scale(0.97)", filter: "blur(4px)" }
    ], { duration: 240, easing: "ease-in", fill: "forwards" });
    outAnim.onfinish = () => {
      span.textContent = heroPhrasesEn[kwIdx];
      span.animate([
        { opacity: 0, transform: "translateY(14px) scale(0.97)", filter: "blur(5px)" },
        { opacity: 1, transform: "translateY(0px) scale(1)", filter: "blur(0px)" }
      ], { duration: 480, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" });
    };
  } else {
    span.classList.remove("hero-anim-word");
    void span.offsetWidth;
    span.textContent = heroPhrasesEn[kwIdx];
    span.classList.add("hero-anim-word");
  }
}, 2900);

// Sync browser Back/Forward navigation with active tab
window.addEventListener("popstate", (e) => {
  const tab = (e.state && e.state.tab) || tabFromPath(window.location.pathname) || document.body.dataset.initialTab || "home";
  switchTab(tab, false);
});

// Open the tab matching current URL path or <body data-initial-tab="...">
const initialTab = tabFromPath(window.location.pathname) || document.body.dataset.initialTab || "home";
switchTab(initialTab, false);
