// Auto-generates route HTML files from index.html during Vercel deployment.
// Edit ONLY index.html, styles.css, and app.js — never the generated subpages.
const fs = require("fs");
const path = require("path");

const ROUTES = [
  {
    file: "portfolio.html",
    tab: "portfolio",
    panelId: "panel-works",
    title: "Portfolio — Creative Designs & Website Demos | iDea Thit",
    description:
      "Explore iDea Thit portfolio featuring creative graphic design, social media ads, brand identity, websites, e-commerce and business system demos in Myanmar.",
    keywords:
      "Portfolio, Graphic Design Myanmar, Website Design Portfolio, POS CRM LMS Demo, iDea Thit",
    canonical: "https://www.ideathit.com/portfolio",
  },
  {
    file: "services.html",
    tab: "services",
    panelId: "panel-services",
    title: "Digital Services in Myanmar | iDea Thit",
    description:
      "Explore iDea Thit digital services including creative design, digital marketing, website development, e-commerce, business systems and AI automation in Myanmar.",
    keywords:
      "Digital Services Myanmar, Digital Marketing, Website Development, Graphic Design, E-commerce, Business Automation, iDea Thit",
    canonical: "https://www.ideathit.com/services",
  },
  {
    file: "sample-design.html",
    tab: "sample-design",
    panelId: "panel-works",
    title: "Graphic Design Portfolio | Creative Designs by iDea Thit",
    description:
      "Explore iDea Thit creative design portfolio featuring graphic design, advertising visuals, social media creatives and branding projects for businesses.",
    keywords:
      "Design Portfolio, Advertising Design, Social Media Design, Branding, Creative Design Myanmar, iDea Thit",
    canonical: "https://www.ideathit.com/design",
  },
  {
    file: "demo-website.html",
    tab: "demo-website",
    panelId: "panel-works",
    title: "Website Design & Development Portfolio | iDea Thit",
    description:
      "Discover website design and development projects by iDea Thit, featuring modern business websites, responsive layouts and practical digital solutions.",
    keywords:
      "Website Design Myanmar, Website Development, Business Website, Responsive Website, Web Design Portfolio, iDea Thit",
    canonical: "https://www.ideathit.com/website",
  },
  {
    file: "ai-chatbot.html",
    tab: "ai-chatbot",
    panelId: "panel-ai-chatbot",
    title: "AI Chatbot & Business Automation | iDea Thit",
    description:
      "Discover AI chatbot and business automation solutions by iDea Thit, helping businesses improve customer service, automate workflows and work smarter.",
    keywords:
      "AI Chatbot Myanmar, Business Automation, AI Customer Service, Telegram Bot, Facebook Messenger Bot, AI Solutions, iDea Thit",
    canonical: "https://www.ideathit.com/ai",
  },
  {
    file: "about.html",
    tab: "about",
    panelId: "panel-about",
    title: "About iDea Thit Digital Solutions | Our Vision & Mission",
    description:
      "Learn about iDea Thit Digital Solutions, our vision, creative approach and commitment to helping businesses grow through digital technology and AI automation.",
    keywords:
      "About iDea Thit, Digital Solutions Company Myanmar, Digital Technology, Creative Agency, AI Automation",
    canonical: "https://www.ideathit.com/about",
  },
  {
    file: "faq.html",
    tab: "faq",
    panelId: "panel-faq",
    title: "Frequently Asked Questions | iDea Thit Digital Solutions",
    description:
      "Find answers to common questions about iDea Thit services, including digital marketing, creative design, website development, business systems and AI automation.",
    keywords:
      "iDea Thit FAQ, Digital Services FAQ, Website Development Questions, AI Chatbot Questions, Business Automation",
    canonical: "https://www.ideathit.com/faq",
  },
  {
    file: "contact.html",
    tab: "contact",
    panelId: "panel-contact",
    title: "Contact iDea Thit | Digital Solutions Myanmar",
    description:
      "Contact iDea Thit Digital Solutions to discuss creative design, digital marketing, website development, business systems and AI automation projects in Myanmar.",
    keywords:
      "Contact iDea Thit, Digital Solutions Myanmar, Website Development Contact, Digital Marketing Services, AI Automation",
    canonical: "https://www.ideathit.com/contact",
  },
];

const indexPath = path.join(__dirname, "index.html");
const template = fs.readFileSync(indexPath, "utf8");

function replaceMeta(html, regex, replacement) {
  if (!regex.test(html)) return html;
  return html.replace(regex, () => replacement);
}

for (const route of ROUTES) {
  let html = template;

  // SEO & Social meta tags
  html = replaceMeta(html, /<title>.*?<\/title>/s, `<title>${route.title}</title>`);
  html = replaceMeta(
    html,
    /<meta\b[^>]*name="description"[^>]*>/,
    `<meta name="description" content="${route.description}">`
  );
  html = replaceMeta(
    html,
    /<meta\b[^>]*name="keywords"[^>]*>/,
    `<meta name="keywords" content="${route.keywords}">`
  );
  html = replaceMeta(
    html,
    /<link\b[^>]*rel="canonical"[^>]*>/,
    `<link rel="canonical" href="${route.canonical}">`
  );
  html = replaceMeta(
    html,
    /<meta\b[^>]*property="og:title"[^>]*>/,
    `<meta property="og:title" content="${route.title}">`
  );
  html = replaceMeta(
    html,
    /<meta\b[^>]*property="og:description"[^>]*>/,
    `<meta property="og:description" content="${route.description}">`
  );
  html = replaceMeta(
    html,
    /<meta\b[^>]*property="og:url"[^>]*>/,
    `<meta property="og:url" content="${route.canonical}">`
  );
  html = replaceMeta(
    html,
    /<meta\b[^>]*name="twitter:title"[^>]*>/,
    `<meta name="twitter:title" content="${route.title}">`
  );
  html = replaceMeta(
    html,
    /<meta\b[^>]*name="twitter:description"[^>]*>/,
    `<meta name="twitter:description" content="${route.description}">`
  );

  // Set initial tab & active state so refresh never flashes Home
  html = html.replace(
    /data-initial-tab="[^"]*"/,
    `data-initial-tab="${route.tab}"`
  );

  // Ensure only the route's target panel is visible before JS runs
  html = html.replace(
    /<section class="tab-panel"([^>]*)id="([^"]+)"/g,
    (_m, attrs, id) => {
      const cleanAttrs = attrs.replace(/\s*hidden\b/g, "");
      if (id === route.panelId) {
        return `<section class="tab-panel"${cleanAttrs}id="${id}"`;
      }
      return `<section class="tab-panel" hidden${cleanAttrs}id="${id}"`;
    }
  );

  // Update active nav button before JS runs
  html = html.replace(
    /<button class="nav-tab(\s+active)?"([^>]*)data-tab="([^"]+)"/g,
    (_m, _act, attrs, tab) => {
      const activeCls = tab === route.tab ? " active" : "";
      return `<button class="nav-tab${activeCls}"${attrs}data-tab="${tab}"`;
    }
  );

  const outPath = path.join(__dirname, route.file);
  fs.writeFileSync(outPath, html, "utf8");
  console.log(`Generated ${route.file} -> ${route.canonical}`);
}
