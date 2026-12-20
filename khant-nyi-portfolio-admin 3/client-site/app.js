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
const miniChatHistory = [];
const tabChatHistory = [];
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
    if (showcaseEl) showcaseEl.hidden = false;
    const designCtaEl = document.getElementById("designCtaBand");
    if (designCtaEl) designCtaEl.hidden = false;
    renderDesignMasonry();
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
  "portfolio": { path: "/portfolio", title: "Portfolio — Creative Designs & Website Demos | iDea Thit" },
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
  if (typeof syncServiceVideos === "function") syncServiceVideos(name);
  const scrollTarget = name === "sample-design" ? "pfDesignSection" : (name === "demo-website" ? "pfWebSection" : null);
  const isWorkTab = name === "portfolio" || name === "sample-design" || name === "demo-website";
  const navActiveTab = isWorkTab ? "portfolio" : name;
  document.querySelectorAll(".nav-tab").forEach(t => t.classList.toggle("active", t.dataset.tab === navActiveTab));
  let activePanel = null;
  document.querySelectorAll(".tab-panel").forEach(p => {
    const targetId = isWorkTab ? "panel-works" : `panel-${name}`;
    p.hidden = p.id !== targetId;
    if (!p.hidden) activePanel = p;
  });
  if (isWorkTab) {
    activeType = "demo-website";
    const showcaseEl = document.getElementById("heroShowcase");
    if (showcaseEl) showcaseEl.hidden = false;
    const designCtaEl = document.getElementById("designCtaBand");
    if (designCtaEl) designCtaEl.hidden = false;
    const subEl = document.getElementById("worksSub");
    if (subEl) subEl.textContent = lang === "mm"
      ? "သင့်လုပ်ငန်းအတွက် သီးသန့်ဖန်တီးထားတဲ့ Brand Design၊ Social Ads၊ Website နဲ့ POS/CRM/LMS System နမူနာများကို တစ်နေရာတည်းမှာ စုစည်းကြည့်ရှုနိုင်ပါတယ်။"
      : "Custom brand visuals, social ad creatives, interactive websites, and smart business systems crafted to help your brand stand out and sell better.";
    const dSub = document.getElementById("pfDesignSub");
    if (dSub) dSub.textContent = lang === "mm"
      ? "ပုံတစ်ခုချင်းစီကို နှိပ်ပြီး အကြီးချဲ့ကြည့်ရှုနိုင်ပါတယ်။"
      : "Tap any artwork to preview it in full resolution.";
    const wSub = document.getElementById("pfWebSub");
    if (wSub) wSub.textContent = lang === "mm"
      ? "E-Commerce၊ CMS Website၊ POS၊ CRM နဲ့ LMS လုပ်ငန်းသုံးစနစ် နမူနာများကို စမ်းသပ်ကြည့်ရှုနိုင်ပါတယ်။"
      : "Explore interactive website and business system prototypes built for E-Commerce, CMS, POS, CRM, and LMS workflows.";
    const ctaSub = document.getElementById("designCtaSub");
    const ctaBtn = document.getElementById("designCtaBtn");
    if (ctaSub) ctaSub.textContent = lang === "mm"
      ? "Social Media Ads ကနေစပြီး Website၊ POS/CRM နဲ့ AI Chatbot အထိ သင့်လုပ်ငန်းအတွက် တိုင်ပင်ဆွေးနွေးနိုင်ပါတယ်။"
      : "From scroll-stopping social ads to full websites, POS/CRM systems, and AI chatbots — tell us about your idea.";
    if (ctaBtn) ctaBtn.textContent = lang === "mm" ? "Project စတင်ရန် ဆက်သွယ်မယ် →" : "Start Your Project →";
    const jdBtn = document.getElementById("pfJumpDesignBtn");
    if (jdBtn) jdBtn.textContent = lang === "mm" ? "Designs ကြည့်ရှုမယ် ↓" : "Explore Designs ↓";
    const jwBtn = document.getElementById("pfJumpWebBtn");
    if (jwBtn) jwBtn.textContent = lang === "mm" ? "Live Demos ကြည့်ရှုမယ် ↓" : "Live Demos ↓";
    if (typeof updateGalleryToggleLabel === "function") updateGalleryToggleLabel();
    renderDesignMasonry();
    renderGrid();
  }
  if (name === "ai-chatbot" && typeof syncAiCopy === "function") syncAiCopy();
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
  if (scrollTarget) {
    setTimeout(() => {
      const el = document.getElementById(scrollTarget);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 120);
  } else {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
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
    aboutBio:"We turn ideas into sharp designs, reliable websites, and smart business systems. No jargon, no templates—just practical digital work built around your goals and budget.",
    abFounderTag:"THE PERSON BEHIND IDEA THIT",
    abFounderName:"Khant Nyi Thit",
    abFounderBio:"I started iDea Thit Digital Solution with one simple goal—making sharp branding, modern websites, business systems, and practical AI tools accessible for growing businesses. Every project is crafted directly with care, clear communication, and real-world usability in mind.",
    abFounderQuote:"“Fresh ideas only matter when they actually help your business grow.”",
    abFounderCta:"Start a Project",
    visBody:"To help businesses of all sizes embrace creative digital experiences and practical technology.",
    misBody:"To create useful, creative, and accessible digital solutions that support business growth and improve everyday workflows.",
    v1T:"Creativity", v1P:"Every project deserves thoughtful ideas and a unique approach—never copy-paste.",
    v2T:"Practicality", v2P:"We focus on solutions that serve real business needs and genuinely save time.",
    v3T:"Transparency", v3P:"Clear communication, honest expectations, and straightforward processes.",
    v4T:"Continuous Learning", v4P:"We keep exploring new tools and technologies to improve what we create.",
    planTitle:"Flexible Packages & Custom Quotations",
    planSub:"Every project is different. Our pricing depends on the project scope, features, design requirements, and ongoing support. Contact us to discuss your project and receive a suitable quotation.",
    faqTitle:"Frequently Asked Questions",
    fq1Q:"Do you work with small businesses and startups?", fq1A:"Yes! We welcome inquiries from small businesses, startups, entrepreneurs, and established companies. We tailor our solutions to match your current stage and budget.",
    fq2Q:"Can I request only a design service without a website?", fq2A:"Absolutely. You can request individual social media ad designs, promotional graphics, or branding visuals without purchasing other services.",
    fq3Q:"Can I request a custom website or business system?", fq3A:"Yes. We discuss your preferred design, pages, features, and daily workflow before preparing a clear project plan and prototype.",
    fq4Q:"How can I get a quotation?", fq4A:"Send us your project details through the Contact Form or message us directly on Telegram (@ideathit_ai_bot). We'll review your requirements and provide a suitable quotation.",
    fq5Q:"Do you provide ongoing support after delivery?", fq5A:"Yes, ongoing technical care, content updates, and maintenance arrangements can be discussed depending on your project's needs.",
    contactSub:"Ready to launch a fresh brand, fast website, custom system, or 24/7 AI bot? Tell us your idea—we'll map the smartest plan for your goals and budget.",
    cDirectT:"Direct Channels",
    cDirectP:"Reach out on the channel that's easiest for you — we reply quickly and keep every discussion simple and friendly.",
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
    aboutBio:"သင့်လုပ်ငန်းအတွက် Brand Design၊ Website၊ POS/CRM စနစ်နဲ့ AI Chatbot တွေကို ရိုးရှင်းပြီး လက်တွေ့အသုံးဝင်အောင် ဖန်တီးပေးနေတဲ့ Digital Studio ပါ။ ရှုပ်ထွေးတဲ့နည်းပညာစကားတွေမပါဘဲ လိုအပ်ချက်နဲ့ Budget ကိုက်အောင် အတူတူတည်ဆောက်ပေးပါတယ်။",
    abFounderTag:"IDEA THIT နောက်ကွယ်က လူ",
    abFounderName:"Khant Nyi Thit (ခန့်ညီသစ်)",
    abFounderBio:"ဒီဇိုင်းကောင်းကောင်း၊ Website သပ်သပ်ရပ်ရပ်နဲ့ လုပ်ငန်းမှာ တကယ်သုံးလို့အဆင်ပြေမယ့် System၊ AI Chatbot တွေကို စျေးနှုန်းသင့်တင့်ပြီး လွယ်လွယ်ကူကူ သုံးနိုင်အောင် iDea Thit ကို စလုပ်ဖြစ်ပါတယ်။ ဘယ်လို Project ပဲဖြစ်ဖြစ် ရှုပ်ရှုပ်ထွေးထွေးမလုပ်ဘဲ Client လိုချင်တဲ့အတိုင်း အတူတူတိုင်ပင်ပြီး အကောင်းဆုံးဖြစ်အောင် ဖန်တီးပေးမှာပါ။",
    abFounderQuote:"“ဒီဇိုင်းလှရုံတင်မကဘူး — လုပ်ငန်းမှာ တကယ်အလုပ်ဖြစ်ဖို့က အဓိကပါ။”",
    abFounderCta:"Project စတင်ဆွေးနွေးမယ်",
    visBody:"လုပ်ငန်းအရွယ်အစားမရွေး ခေတ်မီဒီဇိုင်းနဲ့ လက်တွေ့အသုံးဝင်တဲ့ နည်းပညာစနစ်တွေကို လွယ်ကူစွာ အသုံးချနိုင်စေရန်။",
    misBody:"လုပ်ငန်းတိုးတက်မှုကို အထောက်အကူပြုပြီး နေ့စဉ်လုပ်ငန်းဆောင်တာတွေကို ပိုမိုလွယ်ကူမြန်ဆန်စေမယ့် Digital Solutions တွေ တည်ဆောက်ပေးရန်။",
    v1T:"Creativity", v1P:"ပုံသေကားချပ် copy-paste မလုပ်ဘဲ လုပ်ငန်းတစ်ခုချင်းစီနဲ့ ကိုက်ညီတဲ့ ဖန်တီးမှုအသစ်တွေကိုသာ ပေးအပ်ခြင်း။",
    v2T:"Practicality", v2P:"လှပရုံသက်သက်မဟုတ်ဘဲ အမှန်တကယ် အလုပ်တွင်ကျယ်ပြီး အကျိုးရှိစေမယ့် စနစ်တွေကိုသာ ဦးစားပေးခြင်း။",
    v3T:"Transparency", v3P:"ဈေးနှုန်း၊ အချိန်ဇယားနဲ့ လုပ်ငန်းစဉ်တွေကို နားလည်လွယ်အောင် ပွင့်ပွင့်လင်းလင်း ဆွေးနွေးခြင်း။",
    v4T:"Continuous Learning", v4P:"နည်းပညာအသစ်တွေကို အမြဲစူးစမ်းလေ့လာပြီး ပိုကောင်းတဲ့ ဝန်ဆောင်မှုတွေ ပေးနိုင်အောင် ကြိုးစားခြင်း။",
    planTitle:"သင့်လိုအပ်ချက်နဲ့ ကိုက်ညီမယ့် ဝန်ဆောင်မှုနှုန်းထားများ",
    planSub:"Project တစ်ခုနဲ့တစ်ခု လိုအပ်ချက်၊ လုပ်ဆောင်ရမယ့် အတိုင်းအတာနဲ့ Feature တွေ မတူညီနိုင်ပါဘူး။ သင့်လုပ်ငန်း လိုအပ်ချက်နဲ့ Budget ကို ဆွေးနွေးပြီး အသင့်တော်ဆုံး Quotation ကို ရယူနိုင်ပါတယ်။",
    faqTitle:"မေးလေ့ရှိသော မေးခွန်းများ (FAQ)",
    fq1Q:"လုပ်ငန်းငယ်တွေနဲ့ Startup Business တွေအတွက်လည်း ဝန်ဆောင်မှုပေးပါသလား?", fq1A:"ဟုတ်ကဲ့၊ လုပ်ငန်းငယ်တွေ၊ Startup တွေ၊ စွန့်ဦးတီထွင်သူတွေနဲ့ ကုမ္ပဏီတွေအားလုံး လိုအပ်ချက်နဲ့ Budget အလိုက် ဆက်သွယ်မေးမြန်းနိုင်ပါတယ်။",
    fq2Q:"Website မပါဘဲ ဒီဇိုင်းတစ်ခုတည်း သီးသန့် အပ်နှံလို့ရပါသလား?", fq2A:"ရပါတယ်။ Social Media ကြော်ငြာဒီဇိုင်းတွေ သို့မဟုတ် Branding Visual တွေကို သီးခြားအပ်နှံနိုင်ပါတယ်။",
    fq3Q:"ကိုယ်ပိုင်စိတ်ကြိုက် Website သို့မဟုတ် လုပ်ငန်းသုံးစနစ် တည်ဆောက်လို့ရပါသလား?", fq3A:"ရပါတယ်။ လိုအပ်တဲ့ ဒီဇိုင်း၊ စာမျက်နှာတွေနဲ့ လုပ်ငန်းစဉ် (Workflow) တွေကို အရင်ဆွေးနွေးပြီး Project Plan နဲ့ Prototype ပြင်ဆင်တည်ဆောက်ပေးပါတယ်။",
    fq4Q:"ဈေးနှုန်း (Quotation) ဘယ်လိုမေးမြန်းနိုင်ပါသလဲ?", fq4A:"Contact Form သို့မဟုတ် Telegram (@ideathit_ai_bot) ကနေ Project အကြောင်းအရာကို ပေးပို့ပြီး ဈေးနှုန်းမေးမြန်းနိုင်ပါတယ်။",
    fq5Q:"Project အပြီးသတ်ပြီးနောက် Support ပေးပါသလား?", fq5A:"ဟုတ်ကဲ့၊ လုပ်ငန်းလိုအပ်ချက်အပေါ် မူတည်ပြီး ရေရှည် Technical Support နဲ့ ပြင်ဆင်ထိန်းသိမ်းမှု (Maintenance) တွေကို ဆွေးနွေးစီစဉ်ပေးပါတယ်။",
    contactSub:"Brand အသစ်၊ Website၊ Business System နဲ့ 24/7 AI Bot တွေအတွက် သင့်အိုင်ဒီယာကို ပြောပြပေးပါ — Goal နဲ့ Budget အလိုက် အကောင်းဆုံး စီစဉ်ပေးပါမယ်။",
    cDirectT:"တိုက်ရိုက် ဆက်သွယ်ရန်",
    cDirectP:"အဆင်ပြေတဲ့ Channel ကနေ တိုက်ရိုက်ဆက်သွယ်နိုင်ပါတယ် — မြန်မြန်ဆန်ဆန်နဲ့ ရိုးရိုးရှင်းရှင်း ဆွေးနွေးပေးပါတယ်။",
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
  if (activeType === "ads-design") {
    if (activeCategory && activeCategory !== "all" && !cats.includes(activeCategory)) {
      activeCategory = "all";
    }
    if (!activeCategory) activeCategory = "all";
    wrap.hidden = false;
    const allLabel = lang === "mm" ? "All Designs" : "All Designs";
    wrap.innerHTML = [
      `<button class="cat-pill ${activeCategory === "all" ? "active" : ""}" data-cat="all">${allLabel}</button>`,
      ...cats.map(c => `<button class="cat-pill ${activeCategory === c ? "active" : ""}" data-cat="${c}">${c}</button>`)
    ].join("");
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
  const isDesign = activeType === "ads-design";
  const list = publishedProjects.filter(p =>
    matchesActiveType(p) &&
    (!activeCategory || activeCategory === "all" || p.category_name === activeCategory)
  );
  const grid = document.getElementById("grid");
  grid.classList.toggle("design-masonry", isDesign);
  if (!list.length) {
    grid.innerHTML = '<p style="color:var(--muted)">Sample works will appear here once this site is connected to its server. You can contact us directly from the Contact tab.</p>';
    return;
  }
  if (isDesign) {
    const tiles = [];
    list.forEach(p => {
      const pIdx = publishedProjects.indexOf(p);
      const imgs = p.images && p.images.length ? p.images : [];
      imgs.forEach((src, imgIdx) => {
        tiles.push({ p, pIdx, src, imgIdx, total: imgs.length });
      });
    });
    if (!tiles.length) {
      grid.innerHTML = '<p style="color:var(--muted)">No design artworks found in this category yet.</p>';
      return;
    }
    grid.innerHTML = tiles.map((item, idx) => `
      <figure class="mz-item anim-reveal" style="--delay:${Math.min(idx * 35, 360)}ms" data-open="${item.pIdx}" data-img-idx="${item.imgIdx}">
        <img src="${item.src}" alt="${item.p.title}" loading="lazy">
        ${item.total > 1 ? `<span class="mz-count">${item.imgIdx + 1}/${item.total}</span>` : ""}
        <figcaption class="mz-overlay">
          <span class="mz-cat">${item.p.category_name || "Concept Design"}</span>
          <strong class="mz-title">${item.p.title}</strong>
        </figcaption>
      </figure>
    `).join("");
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

function openLightbox(idx, startImgIdx = 0) {
  lbProject = publishedProjects[idx];
  if (!lbProject || !lbProject.images.length) return;
  lbIdx = Math.max(0, Math.min(startImgIdx, lbProject.images.length - 1));
  updateLightbox(); document.getElementById("lightbox").showModal();
}
function updateLightbox() {
  document.getElementById("lbTitle").textContent = lbProject.title;
  document.getElementById("lbImg").src = lbProject.images[lbIdx];
  document.getElementById("lbDesc").textContent = `${lbProject.summary || ""} (${lbIdx + 1}/${lbProject.images.length})`;
  const demo = document.getElementById("lbDemo");
  if (lbProject.demo_url) { demo.href = lbProject.demo_url; demo.hidden = false; } else { demo.hidden = true; }
}

document.getElementById("grid").addEventListener("click", e => { const el = e.target.closest("[data-open]"); if (el) openLightbox(Number(el.dataset.open), Number(el.dataset.imgIdx || 0)); });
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


// Services Page V2 EN/MM copy overlay (100% original iDea Thit voice) & jump-tab scroll
Object.assign(copy.en, {
  sv2CrumbCur: "Services",
  svTab1: "Social Media & Design",
  svTab2: "Website & SEO",
  svTab3: "Systems & APIs",
  svTab4: "AI Chat Bot",
  sr1Tag: "01 · Creative & Content",
  sr1Desc: "We plan your monthly content calendar, produce scroll-ready Reels videos, and design sharp social media ads so your page stays active, consistent, and memorable. Starter tasks begin at $10 (~50,000 MMK).",
  sr1Btn: "Book Free Consultation", sr1Link: "Browse Design Work →",
  sr2Tag: "02 · Web & Storefronts",
  sr2Desc: "From easy-to-edit CMS sites to full e-commerce storefronts, we craft responsive front-end UI/UX and SEO-ready web pages that load quickly on Myanmar mobile networks and look sharp everywhere.",
  sr2Btn: "Book Free Consultation", sr2Link: "Explore Live Demos →",
  sr3Tag: "03 · Custom Web Apps",
  sr3Desc: "Replace messy spreadsheets with custom POS, CRM, and LMS web apps — properly connected with REST API calling and structured databases so your team can work faster from any device.",
  sr3Btn: "Book Free Consultation", sr3Link: "Preview System Demos →",
  sr4Tag: "04 · AI Automation",
  sr4Desc: "Connect smart AI chat bots directly to Facebook Messenger, Telegram, and TikTok — greeting buyers, answering FAQs in Burmese or English, and capturing leads even while you sleep.",
  sr4Btn: "Book Free Consultation", sr4Link: "Test AI Chat Bot →",
  svBenTag: "Built Around Real Businesses",
  svBenSub: "Practical craft, honest budgets, and clear communication from first chat to final handover.",
  bn1T: "Creative First", bn1P: "Custom visuals and layouts crafted for your brand personality — never generic copy-paste.",
  bn2T: "Real Sales Focus", bn2P: "Every reel, page, and checkout flow is designed to guide visitors toward messaging or buying.",
  bn3T: "Clean Code & APIs", bn3P: "Structured databases, smooth API calling, and reliable hosting that won't let you down.",
  bn4T: "Ready for Any Screen", bn4P: "Smooth mobile-first layouts across phones, tablets, and desktops for both buyers and staff.",
  bn5T: "Friendly Support", bn5P: "Talk directly with the builder — updates, tweaks, and help in Burmese or English.",
  bn6T: "Starts From $10", bn6P: "Flexible budgets starting around 50,000 MMK so small brands can launch step by step.",
  svWhyTag: "All-In-One Creative Studio",
  wy1T: "Design, Reels & Campaigns", wy1P: "Keep your social channels sharp every single month",
  wy2T: "Websites, POS & Connected Apps", wy2P: "CMS, E-Commerce, CRM, LMS with API & database setup",
  wy3T: "24/7 AI Chat & Lead Capture", wy3P: "Automated replies across Facebook, Telegram & TikTok",
  procSub: "Four simple steps with zero guesswork and clear updates at every stage.",
  p1T: "Free Chat", p1P: "Share your idea and budget — starter projects open from $10 (~50,000 MMK).",
  p2T: "Map It Out", p2P: "We align on scope, features, timeline, and a clear no-surprise quotation.",
  p3T: "Create & Wire", p3P: "Design, build, connect APIs or databases, and test smoothly on real devices.",
  p4T: "Launch & Care", p4P: "Go live with full handover plus optional updates and support whenever needed.",
  svFaqSub: "Honest details about pricing, timelines, and how we work together.",
  sfq1: "1. What is the minimum budget to start a project?",
  sfa1: "Simple creative or starter tasks begin at $10 (around 50,000 MMK). Larger CMS websites, e-commerce stores, POS/CRM systems, and AI bots are quoted transparently after a Free Consultation.",
  sfq2: "2. Is the first consultation really free?",
  sfa2: "Yes! Tell us about your business goals via Contact or Telegram — we'll suggest the best approach and rough budget with zero obligation.",
  sfq3: "3. Can I bundle social media, website, and AI bot together?",
  sfa3: "Definitely. You can start with one piece today and connect the rest later, or bundle them into a unified plan for your brand.",
  sfq4: "4. Can you connect external APIs and custom databases?",
  sfa4: "Yes — we handle API calling, database integration, and clean dashboards for custom web apps, POS, CRM, and LMS workflows.",
  sfq5: "5. Do you support both Burmese and English?",
  sfa5: "Yes, we build bilingual MM / EN websites, ad copy, and AI chatbots for Facebook, Telegram, and TikTok.",
  svCtaFree: "Free Consultation", svCtaNow: "Start a Project"
});

Object.assign(copy.mm, {
  sv2CrumbCur: "ဝန်ဆောင်မှုများ",
  svTab1: "Social Media & Design",
  svTab2: "Website & SEO",
  svTab3: "Systems & APIs",
  svTab4: "AI Chat Bot",
  sr1Tag: "01 · Creative & Content",
  sr1Desc: "Monthly Content Calendar၊ Reels ဗီဒီယိုနဲ့ ကြော်ငြာဒီဇိုင်းတွေကို တစ်နေရာတည်း စီစဉ်ဖန်တီးပေးပါတယ်။ $10 (မြန်မာကျပ် ၅၀,၀၀၀ ဝန်းကျင်) မှ စတင်အပ်နိုင်ပါတယ်။",
  sr1Btn: "Free Consultation ဆွေးနွေးမည်", sr1Link: "Design နမူနာကြည့်ရန် →",
  sr2Tag: "02 · Web & Storefronts",
  sr2Desc: "ပြင်ဆင်ရလွယ်တဲ့ CMS Website၊ E-Commerce ဆိုင်ခွဲတွေ၊ Front-End UI/UX နဲ့ SEO ပြည့်စုံတဲ့ Web Design တွေကို ဖုန်းနဲ့ ကွန်ပျူတာအားလုံးမှာ မြန်မြန်ဆန်ဆန် ပွင့်အောင် တည်ဆောက်ပေးပါတယ်။",
  sr2Btn: "Free Consultation ဆွေးနွေးမည်", sr2Link: "Website Demo ကြည့်ရန် →",
  sr3Tag: "03 · Custom Web Apps",
  sr3Desc: "Excel ဇယားရှုပ်နေတာတွေအစား POS, CRM, LMS Web App တွေကို API Calling နဲ့ Database စနစ်တကျ ချိတ်ဆက်ပြီး နေရာတိုင်းကနေ သုံးနိုင်အောင် ဖန်တီးပေးပါတယ်။",
  sr3Btn: "Free Consultation ဆွေးနွေးမည်", sr3Link: "System Demo ကြည့်ရန် →",
  sr4Tag: "04 · AI Automation",
  sr4Desc: "Facebook Messenger, Telegram နဲ့ TikTok မှာ AI Chat Bot ချိတ်ထားပြီး မြန်မာ/အင်္ဂလိပ် ၂ ဘာသာနဲ့ ၂၄ နာရီလုံး Customer တွေကို မြန်မြန်ဆန်ဆန် ပြန်ဖြေပေးနိုင်ပါတယ်။",
  sr4Btn: "Free Consultation ဆွေးနွေးမည်", sr4Link: "AI Chat Bot စမ်းရန် →",
  svBenTag: "လက်တွေ့လုပ်ငန်းများအတွက် ဖန်တီးမှု",
  svBenSub: "ပထမဆုံး ဆွေးနွေးချိန်ကနေ Launch လုပ်ပြီးတဲ့အထိ ပွင့်လင်းမြင်သာတဲ့ လုပ်ဆောင်ချက်။",
  bn1T: "Creative First", bn1P: "Copy-paste မလုပ်ဘဲ သင့် Brand ပုံရိပ်နဲ့ အလိုက်ဖက်ဆုံး ဒီဇိုင်းကို သီးသန့်ဖန်တီးပေးပါတယ်။",
  bn2T: "Real Sales Focus", bn2P: "Reels, Post နဲ့ Website တိုင်းက Customer ဆက်သွယ်ဝယ်ယူချင်အောင် ရည်ရွယ်ပါတယ်။",
  bn3T: "Clean Code & APIs", bn3P: "Database နဲ့ API ချိတ်ဆက်မှုတွေကို စနစ်တကျ၊ စိတ်ချရအောင် တည်ဆောက်ပေးပါတယ်။",
  bn4T: "Ready for Any Screen", bn4P: "ဖုန်း၊ Tablet နဲ့ ကွန်ပျူတာအားလုံးမှာ သပ်ရပ်မြန်ဆန်စွာ သုံးနိုင်ပါတယ်။",
  bn5T: "Friendly Support", bn5P: "မြန်မာ/အင်္ဂလိပ် ၂ ဘာသာနဲ့ တိုက်ရိုက် တိုင်ပင်ဆွေးနွေး ပြင်ဆင်နိုင်ပါတယ်။",
  bn6T: "Starts From $10", bn6P: "မြန်မာကျပ် ၅၀,၀၀၀ ဝန်းကျင်မှ စတင်အပ်နှံနိုင်လို့ လုပ်ငန်းငယ်တွေလည်း အဆင်ပြေပါတယ်။",
  svWhyTag: "တစ်နေရာတည်း စုံလင်တဲ့ Studio",
  wy1T: "Design, Reels & Campaigns", wy1P: "လစဉ် Social Media အကြောင်းအရာနဲ့ ကြော်ငြာများ",
  wy2T: "Websites, POS & Connected Apps", wy2P: "CMS, E-Commerce, CRM, LMS နဲ့ API / Database",
  wy3T: "24/7 AI Chat & Lead Capture", wy3P: "Facebook, Telegram & TikTok အလိုအလျောက်ဖြေပေးခြင်း",
  procSub: "အစကနေ Launch ပြီးတဲ့အထိ ရှင်းလင်းလွယ်ကူတဲ့ အဆင့် ၄ ဆင့်။",
  p1T: "Free Chat", p1P: "အိုင်ဒီယာနဲ့ Budget ($10 / ၅၀,၀၀၀ ကျပ်မှ စတင်) ကို အခမဲ့ တိုင်ပင်ပါ။",
  p2T: "Map It Out", p2P: "Scope, Feature နဲ့ ကြာချိန်ကို ညှိနှိုင်းပြီး တိကျတဲ့ Quotation ပေးပါမယ်။",
  p3T: "Create & Wire", p3P: "Design, Code, API/Database ချိတ်ဆက်မှုနဲ့ စမ်းသပ်ခြင်းများ ပြုလုပ်ပါမယ်။",
  p4T: "Launch & Care", p4P: "အပြီးအစီး လွှဲပြောင်းပေးပြီး လိုအပ်ရင် Support ဆက်လက်ပေးပါမယ်။",
  svFaqSub: "ဈေးနှုန်း၊ ကြာချိန်နဲ့ အလုပ်လုပ်ပုံဆိုင်ရာ အမေးများတဲ့ မေးခွန်းများ။",
  sfq1: "၁။ Project တစ်ခုစဖို့ အနည်းဆုံး ဘယ်လောက်လောက် ရှိရမလဲ?",
  sfa1: "ဒီဇိုင်းနဲ့ Starter task တွေကို $10 (မြန်မာကျပ် ၅၀,၀၀၀ ဝန်းကျင်) မှ စတင်နိုင်ပါတယ်။ Website, POS/CRM နဲ့ AI Bot တွေကို Free Consultation ပြီးမှ တိတိကျကျ တွက်ပေးပါတယ်။",
  sfq2: "၂။ ပထမဆုံး တိုင်ပင်ဆွေးနွေးတာ တကယ် အခမဲ့လား?",
  sfa2: "ဟုတ်ပါတယ် — Free Consultation အခမဲ့ပါ။ Contact သို့မဟုတ် Telegram ကနေ ဆက်သွယ်မေးမြန်းနိုင်ပါတယ်။",
  sfq3: "၃။ Social Media, Website နဲ့ AI Bot ကို တွဲအပ်လို့ရလား?",
  sfa3: "ရပါတယ်။ တစ်ခုချင်းစီ အရင်စပြီး နောက်မှ ထပ်ချိတ်လို့ရသလို တစ်ခါတည်း ပေါင်းစပ်ပြီးလည်း အပ်လို့ရပါတယ်။",
  sfq4: "၄။ API နဲ့ Database ချိတ်ဆက်တာတွေ လုပ်ပေးလား?",
  sfa4: "လုပ်ပေးပါတယ်။ Web App, POS, CRM နဲ့ LMS စနစ်တွေအတွက် API Calling နဲ့ Database Setup ပါ ဆောင်ရွက်ပေးပါတယ်။",
  sfq5: "၅။ မြန်မာ / English ၂ ဘာသာလုံး ရလား?",
  sfa5: "ရပါတယ်။ Website, Ad Copy နဲ့ Facebook / Telegram / TikTok AI Bot အားလုံး ၂ ဘာသာလုံး ဖန်တီးပေးပါတယ်။",
  svCtaFree: "Free Consultation", svCtaNow: "ပရောဂျက် စတင်မည်"
});

// Rich HTML headlines (100% original iDea Thit)
copy.en.srvTitle = 'Fresh Ideas. <span class="sv2-accent">Built to Work.</span>';
copy.mm.srvTitle = 'Fresh Ideas. <span class="sv2-accent">Built to Work.</span>';
copy.en.srvSub = 'Everything your brand needs under one roof — creative content, modern websites, custom systems, and 24/7 AI bots. Kick off from <b>$10 (~50,000 MMK)</b> with a <b>Free Consultation</b>.';
copy.mm.srvSub = 'သင့် Brand လိုအပ်သမျှ တစ်နေရာတည်း — Content, Website, Business System နဲ့ 24/7 AI Bot တွေကို <b>$10 (မြန်မာကျပ် ၅၀,၀၀၀ ဝန်းကျင်)</b> မှ စတင်ပြီး <b>Free Consultation</b> နဲ့ ဆွေးနွေးနိုင်ပါတယ်။';
copy.en.sr1Title = 'Stories &amp; Visuals That <span class="sv2-accent">Catch Every Eye</span>';
copy.mm.sr1Title = 'Stories &amp; Visuals That <span class="sv2-accent">Catch Every Eye</span>';
copy.en.sr2Title = 'Fast, Clean Websites <span class="sv2-accent">Ready to Rank</span>';
copy.mm.sr2Title = 'Fast, Clean Websites <span class="sv2-accent">Ready to Rank</span>';
copy.en.sr3Title = 'Smart Systems <span class="sv2-accent">Wired for Daily Work</span>';
copy.mm.sr3Title = 'Smart Systems <span class="sv2-accent">Wired for Daily Work</span>';
copy.en.sr4Title = 'Instant Replies, <span class="sv2-accent">Day and Night</span>';
copy.mm.sr4Title = 'Instant Replies, <span class="sv2-accent">Day and Night</span>';
copy.en.svBenTitle = 'Why Brands Work With <span class="sv2-accent">iDea Thit</span>';
copy.mm.svBenTitle = 'Why Brands Work With <span class="sv2-accent">iDea Thit</span>';
copy.en.svWhyTitle = 'One Studio.<br>Every <span class="sv2-accent">Digital Piece</span>.';
copy.mm.svWhyTitle = 'One Studio.<br>Every <span class="sv2-accent">Digital Piece</span>.';
copy.en.procTitle = 'From First Idea to <span class="sv2-accent">Live Launch</span>';
copy.mm.procTitle = 'From First Idea to <span class="sv2-accent">Live Launch</span>';
copy.en.svFaqTitle = 'Quick Answers<br><span class="sv2-accent">Before You Start</span>';
copy.mm.svFaqTitle = 'Quick Answers<br><span class="sv2-accent">Before You Start</span>';
copy.en.svCtaTitle = 'Have an idea? Let\'s turn it<br>into <span class="sv2-accent">something real.</span>';
copy.mm.svCtaTitle = 'Have an idea? Let\'s turn it<br>into <span class="sv2-accent">something real.</span>';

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

document.getElementById("langToggle").onclick = () => { lang = lang === "en" ? "mm" : "en";
  if (typeof syncAiCopy === "function") syncAiCopy(); applyLanguage(); };

const chatBox = document.getElementById("chatBox");
const chatLog = document.getElementById("chatLog");
chatBox.style.display = "none";
document.getElementById("aiToggle").onclick = () => {
  const open = chatBox.style.display === "none";
  chatBox.style.display = open ? "flex" : "none";
  chatBox.hidden = !open;
};
document.getElementById("chatClose").onclick = () => { chatBox.style.display = "none"; chatBox.hidden = true; };

// Safe chat message renderer (clickable URLs, emails, Telegram handles + preserves newlines)
function renderChatContent(el, text) {
  el.textContent = "";
  const str = String(text || "");
  const tokenRe = /(https?:\/\/[^\s<>"]+|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}|@ideathit_ai_bot|@ideathitdigital)/g;
  let last = 0;
  let match;
  while ((match = tokenRe.exec(str)) !== null) {
    if (match.index > last) {
      el.appendChild(document.createTextNode(str.slice(last, match.index)));
    }
    let raw = match[0];
    let trailing = "";
    if (/^https?:\/\//.test(raw)) {
      while (raw.length > 0 && /[.,;:!?)'"\]၊။]+$/.test(raw)) {
        trailing = raw.slice(-1) + trailing;
        raw = raw.slice(0, -1);
      }
    }
    const a = document.createElement("a");
    a.className = "chat-link";
    a.rel = "noopener noreferrer";
    a.target = "_blank";
    if (/^https?:\/\//.test(raw)) {
      a.href = raw;
    } else if (raw.includes("@") && !raw.startsWith("@")) {
      a.href = "mailto:" + raw;
      a.removeAttribute("target");
    } else if (raw === "@ideathit_ai_bot") {
      a.href = "https://t.me/ideathit_ai_bot";
    } else if (raw === "@ideathitdigital") {
      a.href = "https://www.tiktok.com/@ideathitdigital";
    }
    a.textContent = raw;
    el.appendChild(a);
    if (trailing) el.appendChild(document.createTextNode(trailing));
    last = match.index + match[0].length;
  }
  if (last < str.length) {
    el.appendChild(document.createTextNode(str.slice(last)));
  }
}

function bindChatComposer(textareaId, formId, maxH) {
  const ta = document.getElementById(textareaId);
  const form = document.getElementById(formId);
  if (!ta || !form) return;
  const resize = () => {
    ta.style.height = "auto";
    ta.style.height = Math.min(ta.scrollHeight, maxH) + "px";
  };
  ta.addEventListener("input", resize);
  ta.addEventListener("keydown", e => {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      if (ta.value.trim()) form.requestSubmit();
    }
  });
  form.addEventListener("submit", () => {
    setTimeout(() => { ta.style.height = "auto"; }, 0);
  });
}

function appendMsg(text, isUser) {
  const div = document.createElement("div");
  div.style.cssText = isUser
    ? "align-self:flex-end;background:var(--orange);color:#1b100b;padding:8px 11px;border-radius:10px;font-weight:600;max-width:85%"
    : "align-self:flex-start;background:var(--panel2);color:var(--text);padding:8px 11px;border-radius:10px;max-width:88%";
  div.style.whiteSpace = "pre-wrap";
  div.style.wordBreak = "break-word";
  renderChatContent(div, text);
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
      const res = await fetch(AI_CHAT_API, { method:"POST", headers:{"content-type":"application/json"}, body:JSON.stringify({ message: msg, history: miniChatHistory.slice(-10) }) });
      const data = await res.json();
      const reply = data.reply || data.message || "Thank you! Our team will respond shortly.";
      miniChatHistory.push({ role: "user", content: msg }, { role: "assistant", content: reply });
      if (miniChatHistory.length > 20) miniChatHistory.splice(0, miniChatHistory.length - 20);
      appendMsg(reply, false);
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
  const welcome = document.getElementById("gxWelcome");
  const resetBtn = document.getElementById("aiClearChatBtn");
  const gxApp = document.getElementById("gxApp");
  if (welcome) welcome.hidden = true;
  if (resetBtn) resetBtn.hidden = false;
  if (gxApp) gxApp.classList.add("has-chat");
  tabChatLog.hidden = false;

  const div = document.createElement("div");
  div.className = isUser ? "gx-msg-user" : "gx-msg-ai";
  renderChatContent(div, text);
  tabChatLog.appendChild(div);

  const stage = document.getElementById("gxStage");
  if (stage) stage.scrollTo({ top: stage.scrollHeight, behavior: "smooth" });
}

async function sendTabChatQuestion(msg) {
  if (!msg) return;
  appendTabChatMsg(msg, true);
  if (AI_CHAT_API) {
    try {
      const res = await fetch(AI_CHAT_API, { method:"POST", headers:{"content-type":"application/json"}, body:JSON.stringify({ message: msg, history: tabChatHistory.slice(-10) }) });
      const data = await res.json();
      const reply = data.reply || data.message || "Thank you! Our team will respond shortly.";
      tabChatHistory.push({ role: "user", content: msg }, { role: "assistant", content: reply });
      if (tabChatHistory.length > 20) tabChatHistory.splice(0, tabChatHistory.length - 20);
      appendTabChatMsg(reply, false);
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

// Play Services V2 mascot videos smoothly when Services tab is visible
function syncServiceVideos(activeTabName) {
  const videos = document.querySelectorAll("video.sv2-video");
  if (!videos.length) return;
  const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  videos.forEach(v => {
    v.muted = true;
    v.defaultMuted = true;
    if (activeTabName === "services" && !prefersReduced) {
      const p = v.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    } else {
      if (!v.paused) v.pause();
    }
  });
}

(function initServiceVideos() {
  const videos = document.querySelectorAll("video.sv2-video");
  if (!videos.length) return;
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const v = entry.target;
        const srvPanel = document.getElementById("panel-services");
        if (srvPanel && !srvPanel.hidden && entry.isIntersecting) {
          v.muted = true;
          v.defaultMuted = true;
          const p = v.play();
          if (p && typeof p.catch === "function") p.catch(() => {});
        } else if (!entry.isIntersecting && !v.paused) {
          v.pause();
        }
      });
    }, { threshold: 0.1 });
    videos.forEach(v => io.observe(v));
  }
  syncServiceVideos(document.body.dataset.activeTab || document.body.dataset.initialTab || "home");
})();

const dwBrowseEl = document.getElementById("dwBrowseBtn");
if (dwBrowseEl) {
  dwBrowseEl.addEventListener("click", () => {
    const target = document.getElementById("catFilters")?.hidden
      ? document.getElementById("grid")
      : document.getElementById("catFilters");
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

// === Portfolio V2: Collapsible Design Masonry & Jump Buttons ===
let activeDesignCategory = "all";
let isDesignGalleryOpen = false;
let totalDesignArtworks = 0;

function updateGalleryToggleLabel() {
  const lbl = document.getElementById("pfToggleGalleryLabel");
  const btn = document.getElementById("pfToggleGalleryBtn");
  if (!lbl) return;
  const countStr = totalDesignArtworks ? ` (${totalDesignArtworks})` : "";
  if (isDesignGalleryOpen) {
    lbl.textContent = lang === "mm" ? "Designs ပြန်ပိတ်မယ် ↑" : "Hide Designs ↑";
  } else {
    lbl.textContent = lang === "mm" ? `Design အားလုံးကြည့်မယ်${countStr} ↓` : `View All Designs${countStr} ↓`;
  }
  if (btn) btn.setAttribute("aria-expanded", String(isDesignGalleryOpen));
}

function renderDesignMasonry() {
  const designProjects = publishedProjects.filter(p => p.project_type === "ads-design");
  const cats = [...new Set(designProjects.map(p => p.category_name).filter(Boolean))];
  const catWrap = document.getElementById("designCatFilters");
  const grid = document.getElementById("designGrid");
  if (!grid) return;

  // Update total count across all design artworks
  totalDesignArtworks = designProjects.reduce((sum, p) => sum + ((p.images && p.images.length) || 0), 0);
  updateGalleryToggleLabel();

  if (catWrap) {
    if (!cats.length) {
      catWrap.hidden = true;
      catWrap.innerHTML = "";
      activeDesignCategory = "all";
    } else {
      if (activeDesignCategory !== "all" && !cats.includes(activeDesignCategory)) {
        activeDesignCategory = "all";
      }
      catWrap.hidden = false;
      catWrap.innerHTML = [
        `<button class="cat-pill ${activeDesignCategory === "all" ? "active" : ""}" data-dcat="all">All Designs</button>`,
        ...cats.map(c => `<button class="cat-pill ${activeDesignCategory === c ? "active" : ""}" data-dcat="${c}">${c}</button>`)
      ].join("");
    }
  }

  const filtered = designProjects.filter(p =>
    activeDesignCategory === "all" || p.category_name === activeDesignCategory
  );
  const tiles = [];
  filtered.forEach(p => {
    const pIdx = publishedProjects.indexOf(p);
    const imgs = p.images && p.images.length ? p.images : [];
    imgs.forEach((src, imgIdx) => {
      tiles.push({ p, pIdx, src, imgIdx, total: imgs.length });
    });
  });

  if (!tiles.length) {
    grid.innerHTML = '<p style="color:var(--muted); text-align:center">No design artworks found in this category yet.</p>';
    return;
  }

  grid.innerHTML = tiles.map((item, idx) => `
    <figure class="mz-item anim-reveal" style="--delay:${Math.min(idx * 30, 320)}ms" data-open="${item.pIdx}" data-img-idx="${item.imgIdx}">
      <img src="${item.src}" alt="${item.p.title}" loading="lazy">
      ${item.total > 1 ? `<span class="mz-count">${item.imgIdx + 1}/${item.total}</span>` : ""}
      <figcaption class="mz-overlay">
        <span class="mz-cat">${item.p.category_name || "Concept Design"}</span>
        <strong class="mz-title">${item.p.title}</strong>
      </figcaption>
    </figure>
  `).join("");
}

const pfToggleBtn = document.getElementById("pfToggleGalleryBtn");
if (pfToggleBtn) {
  pfToggleBtn.addEventListener("click", () => {
    const wrap = document.getElementById("pfGalleryCollapse");
    if (!wrap) return;
    isDesignGalleryOpen = !isDesignGalleryOpen;
    wrap.hidden = !isDesignGalleryOpen;
    updateGalleryToggleLabel();
    if (isDesignGalleryOpen) {
      renderDesignMasonry();
      setTimeout(() => {
        wrap.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 60);
    }
  });
}

const designCatFiltersEl = document.getElementById("designCatFilters");
if (designCatFiltersEl) {
  designCatFiltersEl.addEventListener("click", e => {
    const btn = e.target.closest("[data-dcat]");
    if (!btn) return;
    activeDesignCategory = btn.dataset.dcat;
    renderDesignMasonry();
  });
}

const designGridEl = document.getElementById("designGrid");
if (designGridEl) {
  designGridEl.addEventListener("click", e => {
    const el = e.target.closest("[data-open]");
    if (el) openLightbox(Number(el.dataset.open), Number(el.dataset.imgIdx || 0));
  });
}

const pfJumpDesignBtn = document.getElementById("pfJumpDesignBtn");
if (pfJumpDesignBtn) {
  pfJumpDesignBtn.addEventListener("click", () => {
    const el = document.getElementById("pfDesignSection");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

const pfJumpWebBtn = document.getElementById("pfJumpWebBtn");
if (pfJumpWebBtn) {
  pfJumpWebBtn.addEventListener("click", () => {
    const el = document.getElementById("pfWebSection");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

// === AI Chat Bot V2: Jump Button & Bilingual Copy ===
const aiJumpDemoBtn = document.getElementById("aiJumpDemoBtn");
if (aiJumpDemoBtn) {
  aiJumpDemoBtn.addEventListener("click", () => {
    const el = document.getElementById("aiLiveDemo");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

function syncAiCopy() {
  const isMm = lang === "mm";
  const setText = (id, en, mm) => {
    const el = document.getElementById(id);
    if (el) el.textContent = isMm ? mm : en;
  };
  setText(
    "aiTabSub",
    "Answer every customer question instantly—day or night—in Myanmar & English. From prices, stock, and delivery fees to booking details, turn late-night messages into real orders automatically.",
    "ဈေးနှုန်း၊ Stock၊ ပို့ခ၊ ဆိုင်လိပ်စာနဲ့ Booking မေးခွန်းတွေအားလုံးကို မြန်မာ/အင်္ဂလိပ် ၂ ဘာသာနဲ့ ၂၄ နာရီ ချက်ချင်းပြန်ဖြေပေးပြီး Customer တိုင်းကို Order အဖြစ် ပြောင်းလဲပေးနိုင်ပါတယ်။"
  );
  setText("aiTgBtn", "✦ Try Telegram Bot ↗", "✦ Telegram Bot စမ်းကြည့်မယ် ↗");
  setText("aiCard1T", "Instant Q&A 24/7", "Instant Q&A 24/7");
  setText("aiCard2T", "Telegram Lead Alerts", "Telegram Lead Alerts");
  setText("aiCard3T", "TikTok Auto-Reply", "TikTok Auto-Reply");
  setText(
    "aiCard1P",
    "Trained on your exact products, prices, stock, location, and delivery rules so customers get clear, accurate answers 24/7 in Myanmar & English—without waiting for you to wake up.",
    "သင့်ဆိုင်ရဲ့ ကုန်ပစ္စည်း၊ ဈေးနှုန်း၊ Stock၊ လိပ်စာနဲ့ ပို့ခ စည်းကမ်းတွေကို သင်ပေးထားတဲ့အတွက် ညဘက်ကြီး Customer မေးလာလည်း အမှားအယွင်းမရှိ ချက်ချင်းပြန်ဖြေပေးပါမယ်။"
  );
  setText(
    "aiCard2P",
    "Collects customer names, phone numbers, bookings, and order details automatically, then pushes instant alerts straight to your Telegram or Google Sheets.",
    "ဝယ်ချင်/အပ်ချင်တဲ့ Customer ရဲ့ နာမည်၊ ဖုန်းနံပါတ်နဲ့ Order အသေးစိတ်တွေကို စုပြီး သင့် Telegram ဒါမှမဟုတ် Google Sheets ဆီ ချက်ချင်းပို့ပေးပါမယ်။"
  );
  setText(
    "aiCard3P",
    "Responds to TikTok and Facebook post comments & DMs within seconds—catching shoppers while they're still interested before they scroll away.",
    "TikTok နဲ့ Facebook Post Comment / DM တွေကို Customer စိတ်မပျက်ခင် စက္ကန့်ပိုင်းအတွင်း အလိုအလျောက် ပြန်ဖြေပေးပါမယ်။"
  );
  setText(
    "aiStep1P",
    "Share your price list, FAQs, delivery details, and common buyer questions—we teach the AI your exact voice.",
    "သင့်လုပ်ငန်းရဲ့ ဈေးနှုန်းစာရင်း၊ ပို့ခနဲ့ မေးလေ့ရှိတဲ့ မေးခွန်းတွေ ပေးရုံနဲ့ AI ကို သင်ပေးလိုက်ပါမယ်။"
  );
  setText(
    "aiStep2P",
    "Link your Facebook Page, Website, Telegram Bot, or TikTok workflow with real-time notifications.",
    "Facebook Page၊ Website၊ Telegram Bot နဲ့ TikTok တို့မှာ အသင့်ချိတ်ဆက်ပေးပါမယ်။"
  );
  setText(
    "aiStep3P",
    "Customers get instant answers anytime while every hot lead lands straight in your Telegram inbox.",
    "Customer တွေ ၂၄ နာရီ ချက်ချင်းအဖြေရပြီး အရေးကြီး Order တွေ သင့် Telegram ဆီ တိုက်ရိုက်ရောက်လာပါမယ်။"
  );
  setText(
    "aiCtaSub",
    "Tell us which channels you use and what questions your customers ask most—we'll show you the best AI setup for your business.",
    "သင့်လုပ်ငန်းသုံးနေတဲ့ Channel တွေနဲ့ Customer အမေးများဆုံး မေးခွန်းတွေ ပြောပြပေးပါ — အကိုက်ညီဆုံး AI setup ကို တိုင်ပင်ပေးပါမယ်။"
  );
  setText("aiQuoteBtn", "Request AI Bot Setup →", "AI Bot တပ်ဆင်ရန် ဆက်သွယ်မယ် →");
  const inp = document.getElementById("tabChatInput");
  if (inp) inp.placeholder = isMm ? "iDea Thit အကြောင်း သိချင်တာ မေးနိုင်ပါတယ်..." : "Ask anything about iDea Thit...";
}

// === AI Chat App V5: Reset back to calm welcome greeting ===
const gxResetBtn = document.getElementById("aiClearChatBtn");
if (gxResetBtn) {
  gxResetBtn.addEventListener("click", () => {
    const log = document.getElementById("tabChatLog");
    const welcome = document.getElementById("gxWelcome");
    const gxApp = document.getElementById("gxApp");
    tabChatHistory.length = 0;
    if (log) {
      log.innerHTML = "";
      log.hidden = true;
    }
    if (welcome) welcome.hidden = false;
    if (gxApp) gxApp.classList.remove("has-chat");
    gxResetBtn.hidden = true;
  });
}

// === AI Chat Bot V4: Smooth auto-scroll on #tabChatLog ===
const tabChatLogObserverTarget = document.getElementById("tabChatLog");
if (tabChatLogObserverTarget && typeof MutationObserver !== "undefined") {
  const aiScrollObs = new MutationObserver(() => {
    tabChatLogObserverTarget.scrollTo({
      top: tabChatLogObserverTarget.scrollHeight,
      behavior: "smooth"
    });
  });
  aiScrollObs.observe(tabChatLogObserverTarget, { childList: true, subtree: true });
}

// === AI Chat App V6: Left Sidebar Quick Questions & New Chat ===
document.querySelectorAll(".gx-sidebar [data-q]").forEach(btn => {
  btn.addEventListener("click", () => {
    const q = btn.getAttribute("data-q");
    if (q && typeof sendTabChatQuestion === "function") {
      sendTabChatQuestion(q);
      const stage = document.getElementById("gxStage");
      if (stage) stage.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  });
});
const gxSideNewBtn = document.getElementById("gxSideNewBtn");
if (gxSideNewBtn) {
  gxSideNewBtn.addEventListener("click", () => {
    const resetBtn = document.getElementById("aiClearChatBtn");
    if (resetBtn) resetBtn.click();
  });
}

bindChatComposer("chatInput", "chatForm", 96);
bindChatComposer("tabChatInput", "tabChatForm", 160);
