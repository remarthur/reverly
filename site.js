/* ==========================================================================
   Shared site chrome: header, navigation, account menu, footer, toasts.
   Each page declares <body data-page="home|about|products|contact|login|
   members"> and includes this script after js/backend.js.
   ========================================================================== */

(function () {
  'use strict';

  const S = window.SITE;
  const NW = window.NW;

  /* ---------- Icons (inline SVG, 1.6 stroke) ---------- */

  const ICON = {
    chevronRight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>',
    arrowRight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>',
    grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
    alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5v.01"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5v.01"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10.6 6.2A9.9 9.9 0 0 1 12 6c6.4 0 10 6 10 6a17 17 0 0 1-3.1 3.7M6.6 6.7A16.6 16.6 0 0 0 2 12s3.6 7 10 7a9.7 9.7 0 0 0 4.4-1"/><path d="m2 2 20 20"/></svg>',
    file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 11l5 5 5-5M4 21h16"/></svg>',
    upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17V5M7 9l5-5 5 5M4 21h16"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>',
    inbox: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h5l2 3h4l2-3h5"/><path d="M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"/></svg>',
    folder: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/></svg>',
    settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2 2 2 0 1 1-4 0 1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 15a2 2 0 1 1 0-4 1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 4.6a2 2 0 1 1 4 0 1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 21 11a2 2 0 1 1 0 4Z"/></svg>',
  };

  NW.icon = (name) => ICON[name] || '';

  /* ---------- Brand mark ---------- */

  function brandMark(size) {
    return `<svg class="brand-mark" viewBox="0 0 32 32" fill="none" aria-hidden="true" width="${size || 30}" height="${size || 30}">
      <rect width="32" height="32" rx="6" fill="currentColor"/>
      <path d="M9 22V10l14 12V10" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="23" cy="10" r="2" fill="#7db3e0"/>
    </svg>`;
  }

  /* ---------- Nav definition ---------- */

  const NAV = [
    { id: 'home', href: 'index.html', label: 'Home' },
    { id: 'about', href: 'about.html', label: 'About us' },
    { id: 'products', href: 'products.html', label: 'Products & services' },
    { id: 'contact', href: 'contact.html', label: 'Contact' },
  ];

  const page = document.body.dataset.page || '';

  /* ---------- Header ---------- */

  function renderHeader() {
    const host = document.getElementById('site-header');
    if (!host) return;

    host.className = 'site-header';
    host.innerHTML = `
      <div class="wrap header-inner">
        <a class="brand" href="index.html" aria-label="${S.name} — home">
          ${brandMark()}
          <span>
            <span class="brand-name">${S.name}</span>
            <span class="brand-sub">Building I</span>
          </span>
        </a>

        <nav class="nav" id="primary-nav" aria-label="Primary">
          ${NAV.map((n) => `<a href="${n.href}"${n.id === page ? ' aria-current="page"' : ''}>${n.label}</a>`).join('')}
          <a href="members.html"${page === 'members' ? ' aria-current="page"' : ''} class="nav-members">Members</a>
        </nav>

        <div class="header-actions" id="header-actions-host">
          <div class="header-actions" id="header-actions"></div>
        </div>
        <button class="menu-toggle" id="menu-toggle" aria-label="Open menu" aria-expanded="false" aria-controls="primary-nav">${ICON.menu}</button>
      </div>`;

    const toggle = document.getElementById('menu-toggle');
    const nav = document.getElementById('primary-nav');
    const actions = document.getElementById('header-actions');
    const mobile = window.matchMedia('(max-width: 860px)');

    function syncMobileLayout() {
      if (mobile.matches) {
        nav.appendChild(actions);
        actions.classList.add('is-in-drawer');
      } else {
        const actionsHost = document.getElementById('header-actions-host');
        if (actionsHost && actions.parentElement !== actionsHost) actionsHost.appendChild(actions);
        actions.classList.remove('is-in-drawer');
      }
    }

    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.innerHTML = open ? ICON.close : ICON.menu;
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });

    nav.addEventListener('click', (e) => {
      if (e.target.closest('a') && mobile.matches) {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.innerHTML = ICON.menu;
      }
    });

    mobile.addEventListener('change', syncMobileLayout);
    syncMobileLayout();

    window.addEventListener('scroll', () => {
      host.classList.toggle('is-scrolled', window.scrollY > 8);
    }, { passive: true });
  }

  /* ---------- Auth-aware header actions ---------- */

  function initials(name, email) {
    const source = (name || email || '?').trim();
    const parts = source.split(/[\s@._-]+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return source.slice(0, 2).toUpperCase();
  }

  function renderActions(session) {
    const host = document.getElementById('header-actions');
    if (!host) return;

    if (session && session.user) {
      const u = session.user;
      const display = u.name || (u.email ? u.email.split('@')[0] : 'Member');
      host.innerHTML = `
        <div class="account">
          <button class="account-btn" id="account-btn" aria-haspopup="true" aria-expanded="false">
            <span class="avatar">${initials(u.name, u.email)}</span>
            <span class="account-name">${escapeHtml(display)}</span>
          </button>
          <div class="account-menu" id="account-menu" role="menu">
            <div class="account-menu-head">
              <strong>${escapeHtml(display)}</strong>
              <span>${escapeHtml(u.email || '')}</span>
            </div>
            <a href="members.html" role="menuitem">${ICON.grid} Members area</a>
            <a href="members.html#profile" role="menuitem">${ICON.settings} Account settings</a>
            <button type="button" id="sign-out" role="menuitem">${ICON.logout} Sign out</button>
          </div>
        </div>`;
      const btn = document.getElementById('account-btn');
      const menu = document.getElementById('account-menu');
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const open = menu.classList.toggle('is-open');
        btn.setAttribute('aria-expanded', String(open));
      });
      document.addEventListener('click', () => {
        menu.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
      });
      document.getElementById('sign-out').addEventListener('click', async () => {
        await NW.backend.auth.signOut();
        toast('Signed out.');
        setTimeout(() => { window.location.href = 'index.html'; }, 350);
      });
    } else {
      host.innerHTML = `
        <a class="btn btn-quiet btn-sm" href="login.html">Sign in</a>
        <a class="btn btn-primary btn-sm" href="login.html#create">Create account</a>`;
    }
  }

  /* ---------- Footer ---------- */

  function renderFooter() {
    const host = document.getElementById('site-footer');
    if (!host) return;
    const year = new Date().getFullYear();
    host.className = 'site-footer';
    host.innerHTML = `
      <div class="wrap">
        <div class="footer-top">
          <div class="footer-brand">
            <a class="brand" href="index.html">${brandMark()} <span><span class="brand-name">${S.name}</span><span class="brand-sub">Industrial Automation</span></span></a>
            <p>${S.tagline}. We design, build and support automation systems for manufacturers who cannot afford to stop.</p>
          </div>
          <div class="footer-col">
            <h4>Company</h4>
            <ul>
              <li><a href="about.html">About us</a></li>
              <li><a href="about.html#leadership">Leadership</a></li>
              <li><a href="about.html#history">Our history</a></li>
              <li><a href="contact.html#careers">Careers</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h4>Products</h4>
            <ul>
              <li><a href="products.html#nx200">NX-200 workcells</a></li>
              <li><a href="products.html#sentinel">Sentinel gateway</a></li>
              <li><a href="products.html#services">Engineering services</a></li>
              <li><a href="products.html#support">Support plans</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h4>Contact</h4>
            <ul>
              <li><a href="mailto:${S.email}">${S.email}</a></li>
              <li><a href="tel:${S.phone.replace(/[^+\d]/g, '')}">${S.phone}</a></li>
              <li><a href="contact.html">Request a consultation</a></li>
              <li><a href="login.html">Member sign in</a></li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© ${year} ${S.name}. All rights reserved.</span>
          <ul>
            <li><a href="#">Privacy</a></li>
            <li><a href="#">Terms</a></li>
            <li><a href="#">Accessibility</a></li>
          </ul>
        </div>
      </div>`;
  }

  /* ---------- Toast ---------- */

  let toastHost;
  function toast(message, kind) {
    if (!toastHost) {
      toastHost = document.createElement('div');
      toastHost.className = 'toast-stack';
      toastHost.setAttribute('role', 'status');
      toastHost.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastHost);
    }
    const el = document.createElement('div');
    el.className = 'toast' + (kind ? ' is-' + kind : '');
    el.innerHTML = `${kind === 'error' ? ICON.alert : ICON.check}<span>${escapeHtml(message)}</span>`;
    toastHost.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(6px)';
      el.style.transition = 'opacity .2s ease, transform .2s ease';
      setTimeout(() => el.remove(), 220);
    }, 3800);
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  /* ---------- Demo banner ---------- */

  function renderDemoNotice() {
    if (!NW.isDemo) return;
    const host = document.getElementById('demo-notice');
    if (!host) return;
    host.innerHTML = `
      <div class="wrap">
        <div class="alert alert-warn is-visible" role="status">
          ${ICON.info}
          <span><strong>Demo mode.</strong> No cloud backend is connected yet, so accounts, inquiries and uploads are stored in this browser only. Add your environment keys to <code>js/config.js</code> to switch on real accounts and storage.</span>
        </div>
      </div>`;
    host.style.padding = '16px 0 0';
  }

  /* ---------- Contact inquiry form (EmailJS) ---------- */

  function initInquiryForm() {
    const inquiryForm = document.getElementById('inquiry-form');
    if (!inquiryForm || typeof emailjs === 'undefined') return;

    emailjs.init({ publicKey: 'YOUR_PUBLIC_KEY' });

    const submitBtn = document.getElementById('submit-btn');
    const statusEl = document.getElementById('form-status');

    inquiryForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (submitBtn) submitBtn.disabled = true;
      if (statusEl) statusEl.textContent = 'Sending inquiry...';

      try {
        await emailjs.sendForm('YOUR_SERVICE_ID', 'YOUR_TEMPLATE_ID', inquiryForm);
        if (statusEl) statusEl.textContent = 'Inquiry sent successfully.';
        toast('Inquiry sent successfully.');
        inquiryForm.reset();
      } catch (err) {
        if (statusEl) {
          statusEl.textContent = 'Failed to send inquiry. Check your EmailJS keys or network.';
        }
        toast('Failed to send inquiry.', 'error');
        console.error('EmailJS error:', err);
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }

  /* ---------- Boot ---------- */

  async function boot() {
    renderHeader();
    renderFooter();
    renderDemoNotice();
    initInquiryForm();

    const { data: session } = await NW.backend.auth.getSession();
    NW.session = session;
    renderActions(session);
    NW.backend.auth.onChange((event, s) => {
      NW.session = s;
      renderActions(s);
      document.dispatchEvent(new CustomEvent('nw:auth', { detail: { event, session: s } }));
    });
    document.dispatchEvent(new CustomEvent('nw:ready', { detail: { session } }));
  }

  NW.toast = toast;
  NW.escapeHtml = escapeHtml;
  NW.brandMark = brandMark;
  NW.getSession = async function () {
    const { data } = await NW.backend.auth.getSession();
    NW.session = data;
    return data;
  };
  NW.requireSession = async function () {
    const s = await NW.getSession();
    if (!s) {
      const next = encodeURIComponent(window.location.pathname.split('/').pop() + window.location.hash);
      window.location.href = `login.html?next=${next}`;
      return null;
    }
    return s;
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();