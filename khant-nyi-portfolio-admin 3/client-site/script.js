document.addEventListener('DOMContentLoaded', () => {
  // 1. Tab Navigation
  const tabTriggers = document.querySelectorAll('[data-tab]');
  const navTabs = document.querySelectorAll('.tabs .tab');
  const panels = document.querySelectorAll('.panel');

  function activateTab(targetName) {
    navTabs.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === targetName);
    });
    panels.forEach(panel => {
      panel.classList.toggle('active', panel.id === `sec-${targetName}`);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  tabTriggers.forEach(el => {
    el.addEventListener('click', (e) => {
      const target = el.dataset.tab;
      if (target) {
        e.preventDefault();
        activateTab(target);
      }
    });
  });

  // 2. Bilingual Toggle (EN / MY)
  const langToggle = document.getElementById('langToggle');
  const htmlEl = document.documentElement;

  langToggle.addEventListener('click', () => {
    const current = htmlEl.getAttribute('data-lang') || 'en';
    const next = current === 'en' ? 'my' : 'en';
    htmlEl.setAttribute('data-lang', next);
  });

  // 3. Portfolio Filter
  const filterBtns = document.querySelectorAll('.filter-btn');
  const workItems = document.querySelectorAll('.work-item');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;

      workItems.forEach(item => {
        if (filter === 'all' || item.dataset.cat === filter) {
          item.style.display = 'block';
        } else {
          item.style.display = 'none';
        }
      });
    });
  });

  // 4. Contact Form Handler
  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const lang = htmlEl.getAttribute('data-lang');
      formStatus.textContent = lang === 'my'
        ? 'ကျေးဇူးတင်ပါတယ်! သင့်အချက်အလက်များကို လက်ခံရရှိပါပြီ။ မကြာမီ ပြန်လည်ဆက်သွယ်ပေးပါမယ်။'
        : 'Thank you! Your inquiry has been received. We will contact you shortly.';
      contactForm.reset();
    });
  }

  // 5. Simple AI Assistant Chat
  const chatToggle = document.getElementById('chatToggle');
  const chatBox = document.getElementById('chatBox');
  const chatClose = document.getElementById('chatClose');
  const chatForm = document.getElementById('chatForm');
  const chatInput = document.getElementById('chatInput');
  const chatMessages = document.getElementById('chatMessages');

  chatToggle.addEventListener('click', () => chatBox.classList.toggle('hidden'));
  chatClose.addEventListener('click', () => chatBox.classList.add('hidden'));

  chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = chatInput.value.trim();
    if (!text) return;

    appendMsg(text, 'user');
    chatInput.value = '';

    setTimeout(() => {
      const q = text.toLowerCase();
      let reply = 'We offer Ad Design, Websites, POS/CRM Systems, and AI Automation. Visit the Contact tab to start your project!';
      if (q.includes('pos') || q.includes('crm') || q.includes('lms')) {
        reply = 'We build custom POS, CRM, and LMS web apps tailored to your business workflow. Check the Custom Package in Pricing!';
      } else if (q.includes('price') || q.includes('cost') || q.includes('package') || q.includes('ဈေး')) {
        reply = 'We have Starter, Growth, and Custom Packages. Click the Pricing tab to compare features.';
      } else if (q.includes('web') || q.includes('ecommerce') || q.includes('shop')) {
        reply = 'We build fast, mobile-responsive websites and e-commerce storefronts with Myanmar & English support.';
      }
      appendMsg(reply, 'bot');
    }, 350);
  });

  function appendMsg(text, sender) {
    const div = document.createElement('div');
    div.className = `msg ${sender}`;
    div.textContent = text;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }
});
