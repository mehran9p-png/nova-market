/* Nova Market v2: framework-free, same-origin storefront tailored for AI accounts & Apple subscriptions. */
'use strict';

const $ = s => document.querySelector(s);
const fa = new Intl.NumberFormat('fa-IR');
const fmt = n => fa.format(Number(n) || 0);
const enc = encodeURIComponent;
const date = x => {
  const d = new Date(x);
  return isNaN(d) ? '—' : new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium', timeStyle: 'short' }).format(d);
};

/* Safe DOM builder — user values are always inserted as text nodes, never HTML. */
const D = (tag, attrs = {}, ...children) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === false || v == null) continue;
    if (k === 'class') e.className = v;
    else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v);
    else if (['checked', 'disabled', 'selected', 'required', 'open', 'hidden'].includes(k)) e[k] = !!v;
    else e.setAttribute(k, String(v));
  }
  for (const c of children.flat(Infinity)) {
    if (c !== null && c !== undefined && c !== false) {
      e.append(c instanceof Node ? c : document.createTextNode(String(c)));
    }
  }
  return e;
};

const paths = {
  search: 'M20 20l-5-5 M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0',
  cart: 'M3 4h3l2.2 11h10.3l2-8H7 M10 19h.1 M17 19h.1',
  user: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M4 21c0-5 3.5-8 8-8s8 3 8 8',
  menu: 'M3 6h18M3 12h18M3 18h18',
  sun: 'M12 2v2m0 16v2M2 12h2m16 0h2M4.5 4.5l1.5 1.5m12 12 1.5 1.5m-15 0 1.5-1.5m12-12 1.5-1.5M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0',
  moon: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z',
  arrow: 'm13 5-7 7 7 7M7 12h15',
  grid: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  box: 'm12 2 9 5v10l-9 5-9-5V7z M3 7l9 5 9-5 M12 12v10',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  close: 'M5 5l14 14M19 5 5 19',
  note: 'M5 3h14v18H5z M8 8h8M8 12h8M8 16h5',
  tag: 'M3 3h9l9 9-9 9-9-9zM8 8h.1',
  bag: 'M4 8h16l1 13H3zM8 9V7a4 4 0 0 1 8 0v2',
  ticket: 'M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4z M14 7v2m0 3v2m0 2v1',
  check: 'm4 12 5 5 11-11',
  down: 'm6 9 6 6 6-6',
  lock: 'M4 10h16v11H4z M8 10V7a4 4 0 0 1 8 0v3',
  star: 'm12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
  spark: 'm12 2 2.7 6.8L21 12l-6.3 2.7L12 22l-3.1-7.3L2 12l6.9-3.2z',
  shield: 'M12 2l8 4v6c0 5-3.5 9-8 10-4.5-1-8-5-8-10V6l8-4zm-3 10 2 2 4-4',
  bolt: 'M13 2 4 14h7l-1 8 9-12h-7l1-8z',
  code: 'm8 8-4 4 4 4m8-8 4 4-4 4m-2-10-4 12',
  apple: 'M16.5 3.5c-1 .2-2.2 1-2.8 1.9-.6.8-.9 1.9-.7 2.8 1 .1 2.2-.7 2.8-1.6.6-.9.9-2.1.7-3.1zM19.6 15.8c-.7 1.7-1.6 3.5-2.9 3.6-1.2.1-1.6-.7-3-.7s-1.9.7-3 .7c-1.3 0-2.3-1.9-3-3.6-1.6-3.7-1.2-7.8 1.5-9.2 1.1-.6 2.4-.2 3.2.2.8.4 1.6.4 2.4 0 .9-.4 2.2-.8 3.4-.2 1 .5 1.8 1.3 2.3 2.2-2.1 1.2-1.8 4.2.4 5.2-.4 1-.8 1.6-1.3 2z',
  gift: 'M3 8h18v4H3zm2 4h14v9H5zm7-4v13M12 8c-1.5-3-4-3.5-4.5-1.5S9.5 8 12 8zm0 0c1.5-3 4-3.5 4.5-1.5S14.5 8 12 8z',
  layers: 'm12 3 9 5-9 5-9-5 9-5z m-9 9 9 5 9-5 m-9 4 9 5 9-5',
  image: 'M4 5h16v14H4z m3 11 4-4 3 3 2-2 4 3 M9 9h.01',
  trash: 'M3 6h18M6 6l1 15h10l1-15M9 5V3h6v2',
  edit: 'm4 15 11-11 5 5L9 20l-6 1z',
  compass: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z m4-14-2 6-6 2 2-6 6-2z'
};

function I(name) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const p = document.createElementNS(s.namespaceURI, 'path');
  s.setAttribute('class', 'i');
  s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('aria-hidden', 'true');
  p.setAttribute('d', paths[name] || paths.box);
  s.append(p);
  return s;
}

const catIconMap = {
  ai: 'spark',
  apple: 'apple',
  gift: 'gift',
  code: 'code',
  media: 'image',
  bundle: 'layers'
};

function resolveAsset(path) {
  if (typeof path !== 'string') return '';
  if (globalThis.__NOVA_INLINE_ASSETS__ && Object.hasOwn(globalThis.__NOVA_INLINE_ASSETS__, path)) {
    return globalThis.__NOVA_INLINE_ASSETS__[path];
  }
  return path;
}

const mount = (el, ...children) => el.replaceChildren(...children.flat(Infinity).filter(x => x !== null && x !== undefined && x !== false));
const faPlain = new Intl.NumberFormat('fa-IR', { useGrouping: false });
const btn = (label, fn, cl = 'secondary', icon, attrs = {}) => D('button', { type: 'button', class: 'button ' + cl, onclick: fn, ...attrs }, icon && I(icon), label);
const iconbtn = (label, icon, fn, attrs = {}) => D('button', { type: 'button', class: 'iconbtn', 'aria-label': label, title: label, onclick: fn, ...attrs }, I(icon));
const A = (label, route, cl = '', icon, attrs = {}) => D('a', { href: '#/' + route, class: cl, ...attrs }, icon && I(icon), label);
const E = (t, c, ...x) => D(t, { class: c }, ...x);
const hint = t => E('p', 'hint', t);
const tag = t => E('span', 'tag', t);
const money = n => D('span', { class: 'money' }, D('bdi', { class: 'num' }, fmt(n)), ' تومان');
const head = (k, t, sub) => E('div', 'page-title', k && E('div', 'eyebrow', k), D('h1', {}, t), sub && D('p', {}, sub));
const sect = (t, sub, action) => E('div', 'section-title', D('div', {}, D('h2', {}, t), sub && D('p', {}, sub)), action);
const info = t => E('div', 'info', t);
const loading = () => D('div', { class: 'loading', role: 'status' }, 'در حال دریافت اطلاعات…');
const empty = (msg, act) => E('div', 'empty', D('p', {}, msg), act);
const crumbs = (...xs) => D('nav', { class: 'crumb', 'aria-label': 'مسیر صفحه' }, A('خانه', 'home'), xs.map((x, i) => [' / ', Array.isArray(x) ? A(x[0], x[1]) : D('span', { 'aria-current': i === xs.length - 1 ? 'page' : null }, x)]));

const statuses = {
  pending_payment: 'در انتظار پرداخت',
  paid: 'پرداخت شده',
  processing: 'در حال آماده‌سازی',
  fulfilled: 'تحویل شده',
  cancelled: 'لغو شده',
  open: 'باز',
  answered: 'پاسخ داده شده',
  closed: 'بسته',
  pending: 'در انتظار بررسی',
  approved: 'تأییدشده',
  rejected: 'ردشده'
};
const status = x => E('span', 'status ' + (['paid', 'fulfilled', 'approved'].includes(x) ? 'good' : x === 'cancelled' || x === 'rejected' ? 'bad' : 'wait'), statuses[x] || x || '—');

/* State & storage */
let db = { settings: { brand: 'نوا مارکت' }, categories: [], products: [], articles: [], user: null, csrfToken: '' };
let cart = [];
let epoch = 0;
let timer;
let theme = 'light';
let backTo = 'account';
let checkoutBusy = false;
let previewMode = false;
let activeCleanups = [];

const MAIN = $('#main');
const dlg = $('#dialog');
dlg.className = 'dialog';

const readLocal = (k, d, prefix = 'nova:v1:') => {
  try {
    const raw = localStorage.getItem(prefix + k);
    return raw == null ? d : JSON.parse(raw);
  } catch {
    return d;
  }
};
const saveLocal = (k, v, prefix = 'nova:v1:') => {
  try {
    localStorage.setItem(prefix + k, JSON.stringify(v));
  } catch { }
};

function syncThemeMeta() {
  document.documentElement.dataset.theme = theme;
  const meta = $('#theme-color-meta');
  if (meta) meta.content = theme === 'dark' ? '#0b0c0f' : '#f6f5f1';
}

theme = readLocal('theme', 'light', 'nova:v2:') === 'dark' ? 'dark' : 'light';
syncThemeMeta();

function cleanCart(items) {
  if (!Array.isArray(items)) return [];
  const amounts = new Map();
  for (const row of items) {
    const id = Number(row?.variantId);
    if (!Number.isSafeInteger(id) || id < 1 || !Number.isInteger(row?.quantity) || row.quantity <= 0) continue;
    if (!amounts.has(id) && amounts.size >= 30) continue;
    amounts.set(id, Math.min(20, (amounts.get(id) || 0) + row.quantity));
  }
  return [...amounts].map(([variantId, quantity]) => ({ variantId, quantity }));
}
cart = cleanCart(readLocal('cart', []));

function addCleanup(fn) {
  activeCleanups.push(fn);
}
function runCleanups() {
  while (activeCleanups.length) {
    try { activeCleanups.pop()(); } catch { }
  }
}

function toast(msg, actionLabel, actionRoute) {
  clearTimeout(timer);
  const el = E('div', 'toast', D('span', {}, msg), actionLabel && actionRoute && A(actionLabel, actionRoute));
  $('#toast').replaceChildren(el);
  timer = setTimeout(() => $('#toast').replaceChildren(), 3800);
}

function showDialog(title, ...body) {
  if (dlg.open) dlg.close();
  dlg.replaceChildren(
    E('div', 'dialog-header', D('h2', { id: 'dialog-title' }, title), iconbtn('بستن', 'close', () => dlg.close())),
    E('div', 'dialog-body', ...body)
  );
  dlg.showModal();
}
dlg.addEventListener('click', e => {
  if (e.target === dlg) dlg.close();
});

function ask(title, body, yes, fn) {
  showDialog(title, D('p', {}, body), E('div', 'actions top-space', btn('بازگشت', () => dlg.close()), btn(yes, () => { dlg.close(); fn(); }, 'primary')));
}

function keyId() {
  if (globalThis.crypto?.randomUUID) return crypto.randomUUID();
  const a = new Uint32Array(4);
  crypto.getRandomValues(a);
  return Array.from(a, x => x.toString(16).padStart(8, '0')).join('');
}

function currentPath() {
  const h = location.hash.slice(1).replace(/^\//, '');
  if (h) return h;
  const m = location.pathname.match(/^\/(product|blog)\/([^/]+)\/?$/);
  return m ? (m[1] === 'blog' ? 'article' : 'product') + '/' + m[2] : 'home';
}

function route() {
  const u = currentPath();
  const q = u.indexOf('?');
  const a = (q < 0 ? u : u.slice(0, q)).split('/').filter(Boolean).map(x => {
    try { return decodeURIComponent(x); } catch { return x; }
  });
  return { p: a[0] || 'home', s: a.slice(1), query: new URLSearchParams(q < 0 ? '' : u.slice(q + 1)) };
}

function go(path) {
  const h = '#/' + path;
  if (location.hash === h) render();
  else location.hash = h;
}

function requireUser() {
  if (db.user) return true;
  backTo = currentPath();
  go('login');
  return false;
}

function brand() {
  return D('a', { class: 'brand', href: '#/home', 'aria-label': (db.settings.brand || 'نوا مارکت') + '، صفحه اصلی' },
    D('img', { src: resolveAsset('assets/art/mark.svg'), alt: '', width: 36, height: 36 }),
    D('span', {}, D('strong', {}, db.settings.brand || 'نوا مارکت'), D('small', { class: 'english' }, 'AI & APPLE STORE'))
  );
}

function toggleTheme() {
  theme = theme === 'dark' ? 'light' : 'dark';
  syncThemeMeta();
  saveLocal('theme', theme, 'nova:v2:');
  const tb = $('#theme-toggle-btn');
  if (tb) {
    tb.replaceChildren(I(theme === 'dark' ? 'sun' : 'moon'));
    tb.setAttribute('aria-label', theme === 'dark' ? 'تغییر به حالت روشن' : 'تغییر به حالت تیره');
    tb.title = theme === 'dark' ? 'حالت روشن' : 'حالت تیره';
  }
  toast(theme === 'light' ? 'حالت روشن فعال شد' : 'حالت تیره فعال شد');
}

function updateCartBadge() {
  const link = $('[data-testid="cart-link"]');
  if (!link) return;
  const ct = cart.reduce((n, x) => n + x.quantity, 0);
  link.setAttribute('aria-label', 'سبد خرید، ' + fmt(ct) + ' عدد');
  const existing = link.querySelector('.qtybadge');
  if (ct > 0) {
    if (existing) existing.textContent = fmt(ct);
    else link.append(E('span', 'qtybadge', fmt(ct)));
  } else if (existing) {
    existing.remove();
  }
}

function updateActiveNav() {
  const r = route();
  const catParam = r.query.get('category');
  document.querySelectorAll('.headernav a').forEach(a => {
    const href = a.getAttribute('href') || '';
    const isMatch = (r.p === 'catalog' && !catParam && href === '#/catalog')
      || (r.p === 'sale' && href === '#/sale')
      || (r.p === 'best' && href === '#/best')
      || ((r.p === 'blog' || r.p === 'article') && href === '#/blog')
      || (r.p === 'faq' && href === '#/faq');
    a.classList.toggle('active', isMatch);
  });
  document.querySelectorAll('.catrail .rail a').forEach(a => {
    const href = a.getAttribute('href') || '';
    const isMatch = (r.p === 'catalog' && !catParam && href === '#/catalog')
      || (r.p === 'catalog' && catParam && href === '#/catalog?category=' + enc(catParam));
    a.classList.toggle('active', isMatch);
  });
}

/* Persistent store header, navigation and footer */
function shell() {
  const nav = [
    ['فروشگاه', 'catalog'],
    ['تخفیف‌ها', 'sale'],
    ['پرفروش‌ها', 'best'],
    ['مجله', 'blog'],
    ['راهنما', 'faq']
  ];
  const men = E('nav', 'mobile-nav',
    nav.map(([l, r]) => A(l, r)),
    A('سفارش‌های من', 'orders'),
    A('پشتیبانی', 'tickets'),
    btn(theme === 'dark' ? 'حالت روشن' : 'حالت تیره', toggleTheme, 'secondary', theme === 'dark' ? 'sun' : 'moon')
  );
  men.id = 'mobile-menu';

  const bMenu = iconbtn('منوی اصلی', 'menu', () => {
    const on = men.classList.toggle('open');
    bMenu.setAttribute('aria-expanded', String(on));
  }, { class: 'iconbtn mobile-controls', 'aria-controls': 'mobile-menu', 'aria-expanded': 'false' });

  const ct = cart.reduce((n, x) => n + x.quantity, 0);
  const cartLink = A('', 'cart', 'iconbtn', 'cart', { 'aria-label': 'سبد خرید، ' + fmt(ct) + ' عدد', 'data-testid': 'cart-link' });
  if (ct) cartLink.append(E('span', 'qtybadge', fmt(ct)));

  const accountBtn = A(
    D('span', { class: 'account-label' }, db.user ? db.user.name : 'ورود'),
    db.user ? 'account' : 'login',
    'button secondary',
    'user',
    { 'aria-label': db.user ? 'حساب کاربری' : 'ورود / ثبت‌نام' }
  );

  const searchBtn = D('button', {
    type: 'button',
    class: 'button secondary search-open',
    onclick: searchDialog,
    'aria-label': 'جستجوی سریع در فروشگاه'
  }, E('span', 'search-open-lead', I('search'), E('span', 'wide-label', 'جست‌وجو')), E('span', 'kbd', '⌘K'));

  const themeBtn = iconbtn(theme === 'dark' ? 'تغییر به حالت روشن' : 'تغییر به حالت تیره', theme === 'dark' ? 'sun' : 'moon', toggleTheme, {
    class: 'iconbtn theme-toggle',
    id: 'theme-toggle-btn'
  });

  $('#shell-head').replaceChildren(
    E('header', 'shellhead',
      E('div', 'wrap',
        E('div', 'headrow',
          bMenu,
          brand(),
          D('nav', { class: 'headernav', 'aria-label': 'ناوبری اصلی' }, nav.map(([l, r]) => A(l, r))),
          E('div', 'headtools', searchBtn, themeBtn, accountBtn, cartLink)
        ),
        men
      ),
      E('div', 'catrail',
        D('nav', { class: 'wrap rail', 'aria-label': 'دسته‌بندی محصولات' },
          A('همه محصولات', 'catalog', '', 'grid'),
          db.categories.map(c => A(c.name, 'catalog?category=' + enc(c.id), '', catIconMap[c.icon] || 'box'))
        )
      )
    )
  );

  $('#shell-foot').replaceChildren(
    E('div', 'foot',
      E('div', 'wrap',
        E('div', 'footgrid',
          D('div', {}, brand(), D('p', {}, db.settings.description || 'فروشگاه تخصصی اشتراک‌های هوش مصنوعی و اکوسیستم اپل با تحویل سریع و فعال‌سازی بدون رمز.')),
          D('div', {}, D('h3', {}, 'دسته‌های اصلی'), D('nav', {},
            db.categories.slice(0, 4).map(c => A(c.name, 'catalog?category=' + enc(c.id)))
          )),
          D('div', {}, D('h3', {}, 'حساب و سفارش'), D('nav', {},
            A('حساب کاربری', 'account'),
            A('سفارش‌های من', 'orders'),
            A('تیکت و پشتیبانی', 'tickets'),
            A('سبد خرید', 'cart')
          )),
          D('div', {}, D('h3', {}, 'راهنما و اعتماد'), D('nav', {},
            A('سوالات متداول', 'faq'),
            A('مجله آموزشی', 'blog'),
            A('درباره ما', 'about'),
            A('شرایط و حریم خصوصی', 'terms'),
            A('تماس با پشتیبانی', 'contact')
          ))
        ),
        E('div', 'copyright footer-below',
          D('span', {}, '© ' + faPlain.format(new Date().getFullYear()) + ' ' + (db.settings.brand || 'نوا مارکت') + ' — تمام حقوق محفوظ است.'),
          D('span', 'english', 'NOVA MARKET / V2 EDITORIAL STOREFRONT')
        )
      )
    )
  );
  updateActiveNav();
}

/* Same-origin API, form and accessible feedback helpers */
async function request(path, method = 'GET', body) {
  if (previewMode) {
    if (method === 'GET' && /^products\/[^/]+\/reviews/.test(path)) return { reviews: [], hasMore: false };
    throw Error('این نسخه پیش‌نمایش عمومی فروشگاه است؛ ورود، ثبت سفارش و پرداخت در نسخهٔ متصل به سرور فعال می‌شود.');
  }
  const h = { Accept: 'application/json' };
  if (method !== 'GET') {
    h['Content-Type'] = 'application/json';
    h['X-CSRF-Token'] = db.csrfToken;
  }
  let r;
  try {
    r = await fetch('/api/' + path, {
      method,
      headers: h,
      credentials: 'same-origin',
      cache: 'no-store',
      body: method === 'GET' ? undefined : JSON.stringify(body || {})
    });
  } catch {
    throw Error('ارتباط با فروشگاه برقرار نشد. اینترنت را بررسی و دوباره تلاش کنید.');
  }
  let data;
  try { data = await r.json(); } catch { throw Error('پاسخ سرور قابل خواندن نیست. دوباره تلاش کنید.'); }
  if (!r.ok) {
    const er = Error(typeof data.error === 'string' ? data.error : 'درخواست انجام نشد.');
    er.code = data.code;
    er.status = r.status;
    if (r.status === 401 && db.user) {
      db.user = null;
      shell();
    }
    if (r.status === 403 && ['csrf', 'csrf_failed', 'invalid_csrf'].includes(String(data.code).toLowerCase())) {
      await fetch('/api/session', { credentials: 'same-origin', cache: 'no-store' })
        .then(v => v.json())
        .then(v => {
          if (v.csrfToken) {
            db.csrfToken = v.csrfToken;
            if ((v.user?.id ?? null) !== (db.user?.id ?? null) || v.user?.role !== db.user?.role) {
              db.user = v.user;
              backTo = 'account';
              shell();
              go(db.user ? 'account' : 'login');
              toast('نشست تغییر کرد. حساب فعلی را پیش از ادامه بررسی کنید.');
            }
          }
        }).catch(() => { });
    }
    throw er;
  }
  if (data.csrfToken) db.csrfToken = data.csrfToken;
  return data;
}

async function refresh() {
  if (globalThis.__NOVA_BOOTSTRAP__ && Array.isArray(globalThis.__NOVA_BOOTSTRAP__.products)) {
    previewMode = true;
    db = globalThis.__NOVA_BOOTSTRAP__;
    shell();
    return db;
  }
  try {
    db = await request('bootstrap');
  } catch (e) {
    const r = await fetch('assets/bootstrap-preview.json', { cache: 'no-store' });
    if (!r.ok) throw e;
    const data = await r.json();
    if (!Array.isArray(data.products) || !Array.isArray(data.categories) || !data.settings) throw e;
    previewMode = true;
    db = data;
  }
  shell();
  return db;
}

function errorBox(e, fn) {
  return E('div', 'error', D('p', {}, e.message || 'خطای نامشخص'), fn && btn('تلاش دوباره', fn, 'secondary'));
}

const formErr = f => {
  let e = f.querySelector('.formerr');
  if (!e) { e = D('div', { class: 'formerr', role: 'alert' }); f.append(e); }
  return e;
};

function wireForm(f, fn) {
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (f.dataset.busy === '1' || !f.reportValidity()) return;
    f.dataset.busy = '1';
    const buttons = [...f.querySelectorAll('button[type=submit]')];
    const err = formErr(f);
    err.textContent = '';
    buttons.forEach(b => b.disabled = true);
    try {
      await fn(Object.fromEntries(new FormData(f)), f);
    } catch (er) {
      err.textContent = er.message;
      err.scrollIntoView({ block: 'nearest' });
    } finally {
      buttons.forEach(b => b.disabled = false);
      delete f.dataset.busy;
    }
  });
  return f;
}

const input = (name, attrs = {}) => D('input', { name, ...attrs });
const field = (title, control, help) => D('label', { class: 'field' }, D('span', {}, title), control, help && E('small', 'field-help', help));
const submit = (s, test) => D('button', { type: 'submit', class: 'button primary', 'data-testid': test }, s);
const textArea = (name, val = '', attrs = {}) => D('textarea', { name, ...attrs }, val);
const select = (name, opts, value) => D('select', { name }, opts.map(([val, txt]) => D('option', { value: val, selected: String(val) === String(value) }, txt)));

const visibleVariants = p => (p.variants || []).filter(v => v.active !== false && v.active !== 0);
const catOf = p => db.categories.find(c => String(c.id) === String(p.categoryId));
const catName = p => catOf(p)?.name || 'محصول دیجیتال';
const productPath = p => 'product/' + enc(p.slug);
const articlePath = a => 'article/' + enc(a.slug);
const findProduct = s => db.products.find(p => p.slug === s);

/* Brand identity registry & artwork */
const brands = {
  chatgpt: { icon: 'openai', purpose: 'نوشتن، تحلیل داده و برنامه‌نویسی', tags: ['نوشتن و پژوهش', 'برنامه‌نویسی', 'تصویر و خلاقیت'], art: 'art-chatgpt' },
  claude: { icon: 'claude-color', purpose: 'کدنویسی دقیق و تحلیل اسناد طولانی', tags: ['برنامه‌نویسی', 'نوشتن و پژوهش'], art: 'art-claude' },
  gemini: { icon: 'gemini-color', purpose: 'دستیار چندرسانه‌ای گوگل + ۲ ترابایت فضا', tags: ['نوشتن و پژوهش', 'تصویر و خلاقیت', 'فضای ابری اپل'], art: 'art-gemini' },
  perplexity: { icon: 'perplexity-color', purpose: 'پژوهش و جست‌وجو با ذکر دقیق منابع', tags: ['نوشتن و پژوهش'], art: 'art-perplexity' },
  cursor: { icon: 'cursor', purpose: 'ویرایشگر کدنویسی هوشمند برای توسعه‌دهندگان', tags: ['برنامه‌نویسی'], art: 'art-cursor' },
  midjourney: { icon: 'midjourney', purpose: 'تولید تصویر هنری و عکاسی تبلیغاتی', tags: ['تصویر و خلاقیت'], art: 'art-midjourney' },
  'apple-one': { icon: 'apple', purpose: 'آیکلود ۲TB، اپل موزیک و تی‌وی پلاس یکجا', tags: ['فضای ابری اپل', 'موسیقی و سرگرمی اپل'], art: 'art-apple-one' },
  icloud: { icon: 'icloud', purpose: 'بکاپ ایمن آیفون، عکس‌ها و اسناد مک', tags: ['فضای ابری اپل'], art: 'art-icloud' },
  'apple-music': { icon: 'apple-music', purpose: 'موسیقی با کیفیت Lossless و صدای فضایی', tags: ['موسیقی و سرگرمی اپل'], art: 'art-apple-music' },
  'apple-tv': { icon: 'apple-tv', purpose: 'فیلم و سریال‌های Apple Originals 4K', tags: ['موسیقی و سرگرمی اپل'], art: 'art-apple-tv' },
  'apple-gift': { icon: 'apple-gift', purpose: 'شارژ اورجینال اپل‌آیدی آمریکا، تحویل آنی', tags: ['فضای ابری اپل', 'موسیقی و سرگرمی اپل'], art: 'art-apple-gift' },
  'pro-bundle': { icon: 'bundle', purpose: 'ترکیب اقتصادی هوش مصنوعی و اپل', tags: ['نوشتن و پژوهش', 'برنامه‌نویسی', 'فضای ابری اپل', 'موسیقی و سرگرمی اپل'], art: 'art-pro-bundle' }
};

const brandOf = p => (p && Object.hasOwn(brands, p.slug)) ? brands[p.slug] : null;
const digest = s => [...String(s)].reduce((a, c) => (a * 31 + c.codePointAt(0)) >>> 0, 0);
const coverIndex = k => ({
  __proto__: null,
  chatgpt: 0,
  claude: 1,
  gemini: 2,
  perplexity: 2,
  cursor: 3,
  'apple-one': 3,
  icloud: 2,
  'apple-music': 1,
  'apple-tv': 3,
  'apple-gift': 4,
  'pro-bundle': 0,
  midjourney: 5,
  'apple-family-safety': 3,
  'ai-comparison-guide': 0,
  'icloud-vs-apple-one': 2,
  'api-vs-subscription': 4
}[k] ?? digest(k) % 6);

function artPath(url, key) {
  if (typeof url === 'string' && url.startsWith('assets/') && !url.includes('..') && !/[?#\\]/.test(url)) return resolveAsset(url);
  if (typeof url === 'string' && /^https:\/\//.test(url)) {
    try {
      const u = new URL(url);
      if (!u.username && !u.password) return u.href;
    } catch { }
  }
  return resolveAsset('assets/art/cover-' + coverIndex(key) + '.svg');
}

function img(url, key, cl, alt = '') {
  const src = artPath(url, key);
  const fallback = resolveAsset('assets/art/cover-' + coverIndex(key) + '.svg');
  const el = D('img', { src, alt, loading: /^https:\/\//.test(src) ? 'lazy' : 'eager', decoding: 'async', class: cl || '', referrerpolicy: 'no-referrer' });
  el.addEventListener('error', () => {
    if (el.src !== fallback) el.src = fallback;
  }, { once: true });
  return el;
}

const logoImg = (p, cl = 'service-logo') => {
  const b = brandOf(p);
  if (!b) return null;
  return D('img', { src: resolveAsset('assets/brands/' + b.icon + '.svg'), alt: '', class: cl, loading: 'eager', decoding: 'async' });
};

function artwork(p) {
  const b = brandOf(p);
  if (!b || p.image) return img(p.image, p.slug, 'art', p.name || '');
  return E('div', 'service-art ' + b.art, logoImg(p));
}

function discounted(v) { return Boolean(v && v.listPrice > v.price); }
function discountPct(v) { return discounted(v) ? Math.round(100 * (1 - v.price / v.listPrice)) : 0; }
function priceTag(v) {
  if (!discounted(v)) return money(v.price);
  return E('span', 'marked-price', D('del', {}, fmt(v.listPrice)), money(v.price));
}

function monthlyEquivalent(v) {
  if (!v || !v.duration) return null;
  const d = String(v.duration);
  let months = 0;
  if (/سه‌ماهه|سه ماهه|۳\s*ماهه|3\s*month/i.test(d)) months = 3;
  else if (/شش‌ماهه|شش ماهه|۶\s*ماهه|6\s*month/i.test(d)) months = 6;
  else if (/یک‌ساله|یک ساله|سالانه|۱۲\s*ماهه|12\s*month|year/i.test(d)) months = 12;
  if (!months) return null;
  return Math.round(v.price / months);
}

function startingPlan(p) {
  const variants = visibleVariants(p);
  const preferred = variants.filter(v => !/API|اعتبار/i.test(v.group || ''));
  const pool = preferred.length ? preferred : variants;
  return pool.reduce((best, v) => (!best || v.price < best.price ? v : best), null);
}

/* Search normalization with rich Persian/English AI & Apple aliases */
function norm(s) {
  return String(s || '')
    .trim()
    .normalize('NFKC')
    .replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/آی[‌ ]?کلود|ای[‌ ]?کلود|آیکلود|ایکلود/gi, 'icloud')
    .replace(/چت[‌ ]?جی[‌ ]?پی[‌ ]?تی|اوپن[‌ ]?ای[‌ ]?آی|openai/gi, 'chatgpt')
    .replace(/جمینای|جمنای|گوگل[‌ ]?ای[‌ ]?آی/gi, 'gemini')
    .replace(/کلود|انتروپیک/gi, 'claude')
    .replace(/پرپلکسیتی/gi, 'perplexity')
    .replace(/کرسر|کرِسر/gi, 'cursor')
    .replace(/میدجرنی|میدجورنی/gi, 'midjourney')
    .replace(/اپل[‌ ]?وان/gi, 'apple one')
    .replace(/اپل[‌ ]?موزیک/gi, 'apple music')
    .replace(/اپل[‌ ]?تی[‌ ]?وی/gi, 'apple tv')
    .replace(/گیفت[‌ ]?کارت/gi, 'gift card گیفت کارت')
    .replace(/باندل|پکیج/gi, 'bundle باندل')
    .replace(/اپل/gi, 'apple اپل')
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .toLowerCase();
}

function matchesProduct(p, query) {
  const q = norm(query);
  if (!q) return true;
  const terms = q.split(/\s+/).filter(Boolean);
  const content = norm([p.name, p.slug, p.description, catName(p), ...(brandOf(p)?.tags || []), ...visibleVariants(p).map(v => v.name + ' ' + v.group)].join(' '));
  return terms.every(term => content.includes(term));
}

function searchMatches(query, limit = 6) {
  const q = norm(query);
  if (!q) return { products: db.products.slice(0, 5), variants: [] };
  const terms = q.split(/\s+/).filter(Boolean);
  const products = db.products.filter(p => matchesProduct(p, query)).slice(0, limit);
  const variants = db.products.flatMap(p => visibleVariants(p).map(v => ({ p, v })))
    .filter(({ p, v }) => {
      const text = norm([p.name, p.slug, v.name, v.group, v.accessType, v.duration].join(' '));
      return terms.every(t => text.includes(t));
    })
    .slice(0, limit);
  return { products, variants };
}

/* Cards & Horizontal Shelves */
function productCard(p) {
  const target = p.offer || startingPlan(p);
  const pct = discountPct(target);
  const href = p.offer
    ? '#/' + productPath(p) + '?variant=' + enc(target.id)
    : (previewMode ? '#/' : '/') + productPath(p);
  const specs = target ? [target.duration, target.accessType?.includes('فمیلی') ? 'فمیلی شیرینگ' : target.accessType?.includes('کد') ? 'کد اورجینال' : target.accessType?.includes('اختصاصی') ? 'اختصاصی' : ''].filter(Boolean).slice(0, 2) : [];

  return D('a', { class: 'itemcard', href, 'data-testid': 'product-card' },
    E('div', 'cardimage',
      artwork(p),
      pct > 0 && E('span', 'discount', fmt(pct) + '٪ تخفیف'),
      target?.delivery && E('span', 'delivery-pill', target.delivery)
    ),
    E('div', 'cardinfo',
      D('small', {}, catName(p)),
      D('h3', {}, p.name),
      E('span', 'purpose', p.offer?.name || brandOf(p)?.purpose || p.description),
      specs.length > 0 && E('div', 'spec-row', specs.map(s => E('span', 'spec-chip', s)))
    ),
    E('div', 'cardfoot',
      target ? D('span', {}, D('small', {}, p.offer ? 'قیمت بسته' : 'شروع از'), priceTag(target)) : tag('ناموجود'),
      E('span', 'arrow-circle', I('arrow'))
    )
  );
}

function articleCard(a) {
  const href = (previewMode ? '#/' + articlePath(a) : '/blog/' + enc(a.slug));
  return D('a', { class: 'itemcard', href },
    E('div', 'cardimage', img(a.cover, a.slug, 'art', a.title)),
    E('div', 'cardinfo',
      D('small', {}, 'مجله و راهنما'),
      D('h3', {}, a.title),
      E('span', 'purpose', a.summary)
    ),
    E('div', 'cardfoot', D('small', {}, 'خواندن راهنما'), E('span', 'arrow-circle', I('arrow')))
  );
}

function collection(kind) {
  if (kind === 'sale') {
    return db.products.flatMap(p => visibleVariants(p).filter(discounted).map(offer => ({ ...p, offer })));
  }
  return db.products.filter(p => p.salesRank).sort((a, b) => a.salesRank - b.salesRank);
}

function collectionPage(kind) {
  const sale = kind === 'sale';
  const items = collection(kind);
  const title = sale ? 'تخفیف‌های ویژه' : 'پرفروش‌ترین‌ها';
  return D('div', {},
    crumbs(title),
    head('نوا مارکت', title, sale ? 'بسته‌هایی که هم‌اکنون با تخفیف مستقیم و ضمانت کامل ارائه می‌شوند.' : 'محبوب‌ترین اشتراک‌های هوش مصنوعی و اپل بر اساس انتخاب کاربران.'),
    items.length ? E('div', 'cards', items.map(productCard)) : empty('موردی در این بخش ثبت نشده است.', A('مشاهده همه محصولات', 'catalog', 'button primary'))
  );
}

function serviceGuide() {
  return E('div', 'assurance', [
    ['lock', 'بدون دریافت رمز عبور', 'فعال‌سازی رسمی با ایمیل یا دعوت‌نامه', 'faq'],
    ['bolt', 'تحویل سریع و شفاف', 'زمان دقیق تحویل روی هر بسته', 'catalog'],
    ['shield', 'ضمانت تمام دوره', 'پشتیبانی واقعی تا آخرین روز اشتراک', 'terms'],
    ['ticket', 'پشتیبانی تیکتی', 'پیگیری مستقیم هر سفارش در پنل', 'tickets']
  ].map(([ic, title, desc, url]) => A([E('span', 'assurance-icon', I(ic)), D('div', {}, D('strong', {}, title), D('small', {}, desc))], url)));
}

function showcase(products, title, subtitle, action, darkBand = false, eyebrowText = '') {
  if (!products.length) return empty('محصولی برای نمایش در این بخش وجود ندارد.');
  const strip = E('div', 'offer-strip', products.map(productCard));
  const slide = dir => {
    const step = (strip.firstChild?.offsetWidth || 260) + 16;
    strip.scrollBy({ left: dir * step });
  };
  const prev = btn('›', () => slide(1), 'slide', null, { 'aria-label': 'مشاهده قبلی' });
  const next = btn('‹', () => slide(-1), 'slide', null, { 'aria-label': 'مشاهده بعدی' });

  function update() {
    const maxScroll = Math.max(0, strip.scrollWidth - strip.clientWidth);
    const pos = Math.abs(strip.scrollLeft);
    prev.hidden = next.hidden = maxScroll <= 2;
    prev.disabled = pos <= 2;
    next.disabled = pos >= maxScroll - 2;
  }

  strip.addEventListener('scroll', update, { passive: true });
  const ro = new ResizeObserver(update);
  ro.observe(strip);
  addCleanup(() => ro.disconnect());
  requestAnimationFrame(update);

  return E('section', darkBand ? 'ecosystem-band' : 'shelf-section',
    E('div', 'section-title',
      D('div', {}, eyebrowText && E('div', 'eyebrow', eyebrowText), D('h2', {}, title), subtitle && D('p', {}, subtitle)),
      E('div', 'wraprow', action, E('div', 'slide-controls', prev, next))
    ),
    strip
  );
}

/* Interactive Smart Plan Advisor */
function planAdvisor() {
  const goals = ['نوشتن و پژوهش', 'برنامه‌نویسی', 'فضای ابری اپل', 'موسیقی و سرگرمی اپل', 'تصویر و خلاقیت'];
  const budgets = [
    ['all', 'همه بودجه‌ها'],
    ['1000000', 'تا ۱ میلیون'],
    ['3000000', 'تا ۳ میلیون'],
    ['pro', 'بسته‌های حرفه‌ای']
  ];
  let selectedGoal = goals[0];
  let selectedBudget = 'all';

  const goalRow = E('div', 'chips');
  const budgetRow = E('div', 'chips');
  const out = E('div', 'advisor-results');

  function recommend() {
    goalRow.replaceChildren(...goals.map(g => btn(g, () => { selectedGoal = g; recommend(); }, 'chip ' + (g === selectedGoal ? 'active' : ''), null, { 'aria-pressed': String(g === selectedGoal) })));
    budgetRow.replaceChildren(...budgets.map(([id, label]) => btn(label, () => { selectedBudget = id; recommend(); }, 'chip ' + (id === selectedBudget ? 'active' : ''), null, { 'aria-pressed': String(id === selectedBudget) })));

    let pool = db.products
      .filter(p => (brandOf(p)?.tags || []).includes(selectedGoal))
      .flatMap(p => visibleVariants(p).filter(v => !/API/i.test(v.group || '')).map(v => ({ p, v })));

    if (selectedBudget === '1000000') pool = pool.filter(x => x.v.price <= 1000000);
    else if (selectedBudget === '3000000') pool = pool.filter(x => x.v.price <= 3000000);
    else if (selectedBudget === 'pro') pool = pool.filter(x => x.v.price >= 2000000);

    pool.sort((a, b) => (discountPct(b.v) - discountPct(a.v)) || (a.v.price - b.v.price));
    const picks = [];
    const seen = new Set();
    for (const item of pool) {
      if (!seen.has(item.p.slug)) { picks.push(item); seen.add(item.p.slug); }
      if (picks.length >= 3) break;
    }
    if (picks.length < 3) {
      for (const item of pool) {
        if (!picks.includes(item)) picks.push(item);
        if (picks.length >= 3) break;
      }
    }

    if (!picks.length) {
      out.replaceChildren(empty('بسته‌ای با این سقف بودجه برای این کاربرد پیدا نشد. بودجه را روی «همه بودجه‌ها» بگذارید.'));
      return;
    }
    out.replaceChildren(...picks.map(({ p, v }) => {
      const b = brandOf(p);
      return A([
        b && E('span', 'suggest-icon', logoImg(p, '')),
        E('div', 'advisor-card-body',
          D('h3', {}, v.name),
          D('small', {}, [v.duration, v.accessType?.includes('فمیلی') ? 'فمیلی شیرینگ امن' : 'اختصاصی بدون رمز', v.delivery].filter(Boolean).join(' · '))
        ),
        E('div', 'advisor-card-price',
          money(v.price),
          E('span', 'tiny', discountPct(v) > 0 ? fmt(discountPct(v)) + '٪ تخفیف' : 'مشاهده و انتخاب ←')
        )
      ], productPath(p) + '?variant=' + enc(v.id), 'advisor-card');
    }));
  }

  recommend();
  return E('section', 'advisor',
    E('div', 'advisor-controls',
      D('div', {},
        E('div', 'eyebrow', 'مشاور انتخاب سریع'),
        D('h2', {}, 'دقیقاً دنبال چه اشتراکی هستی؟'),
        D('p', { class: 'top-space' }, 'کاربرد اصلی و محدوده بودجه را انتخاب کن تا مناسب‌ترین بسته‌های موجود همان لحظه پیشنهاد شوند.')
      ),
      D('div', {}, E('span', 'advisor-group-label', '۱. هدف استفاده'), goalRow),
      D('div', {}, E('span', 'advisor-group-label', '۲. محدوده بودجه'), budgetRow)
    ),
    D('div', 'stack', E('span', 'advisor-group-label', 'پیشنهادهای متناسب با انتخاب شما'), out)
  );
}

/* Home View */
function home() {
  const aiCat = db.categories.find(c => c.slug === 'ai');
  const appleCat = db.categories.find(c => c.slug === 'apple');
  const aiProducts = db.products.filter(p => catOf(p)?.slug === 'ai' || catOf(p)?.slug === 'ai-api' || catOf(p)?.slug === 'creative-ai');
  const appleProducts = db.products.filter(p => catOf(p)?.slug === 'apple' || catOf(p)?.slug === 'apple-gift');
  const bundleAndSale = [
    ...db.products.filter(p => p.slug === 'pro-bundle').flatMap(p => visibleVariants(p).map(offer => ({ ...p, offer }))),
    ...collection('sale').filter(x => x.slug !== 'pro-bundle')
  ].slice(0, 8);

  const flagshipSlugs = ['chatgpt', 'apple-one', 'claude'];
  const flagships = flagshipSlugs.map(findProduct).filter(Boolean);

  /* Hero live-suggestion search */
  const q = input('q', {
    type: 'search',
    placeholder: 'جستجوی ChatGPT، کلود، آیکلود…',
    autocomplete: 'off',
    'aria-label': 'جستجو در فروشگاه'
  });
  const suggestBox = D('div', { class: 'search-suggest', hidden: true, role: 'listbox' });

  function updateSuggest() {
    const val = q.value.trim();
    if (!val) { suggestBox.hidden = true; return; }
    const { variants } = searchMatches(val, 5);
    if (!variants.length) {
      suggestBox.replaceChildren(D('div', { class: 'hint', style: 'padding:10px' }, 'موردی پیدا نشد. Enter بزنید تا همه کاتالوگ بررسی شود.'));
      suggestBox.hidden = false;
      return;
    }
    suggestBox.replaceChildren(
      ...variants.map(({ p, v }) => A([
        brandOf(p) && E('span', 'suggest-icon', logoImg(p, '')),
        E('div', 'suggest-meta', D('strong', {}, v.name), D('small', {}, p.name + (v.duration ? ' · ' + v.duration : ''))),
        E('span', 'suggest-price', money(v.price))
      ], productPath(p) + '?variant=' + enc(v.id), 'suggest-row')),
      A([D('span', {}, 'مشاهده همه نتایج برای «' + val + '»'), D('span', {}, '←')], 'catalog?q=' + enc(val), 'suggest-all')
    );
    suggestBox.hidden = false;
  }

  q.addEventListener('input', updateSuggest);
  q.addEventListener('focus', () => { if (q.value.trim()) updateSuggest(); });
  q.addEventListener('keydown', e => { if (e.key === 'Escape') suggestBox.hidden = true; });
  const closeOutside = e => {
    if (!e.target.closest?.('.hero-search-wrap')) suggestBox.hidden = true;
  };
  document.addEventListener('click', closeOutside);
  addCleanup(() => document.removeEventListener('click', closeOutside));

  const searchForm = D('form', {
    class: 'shop-search',
    role: 'search',
    onsubmit: e => {
      e.preventDefault();
      suggestBox.hidden = true;
      const val = q.value.trim();
      const exact = db.products.flatMap(p => visibleVariants(p).map(v => ({ p, v }))).filter(({ v }) => norm(v.name) === norm(val));
      if (exact.length === 1) go(productPath(exact[0].p) + '?variant=' + enc(exact[0].v.id));
      else go('catalog' + (val ? '?q=' + enc(val) : ''));
    }
  }, q, D('button', { type: 'submit', class: 'button primary', 'aria-label': 'جستجو' }, I('search'), D('span', {}, 'جست‌وجو')));

  const hero = E('section', 'hero-split',
    E('div', 'hero-main',
      E('div', 'hero-kicker', 'فروشگاه تخصصی هوش مصنوعی و اکوسیستم اپل'),
      D('h1', {}, 'اشتراک‌های رسمی هوش مصنوعی و اپل، ساده و بدون رمز عبور'),
      D('p', { class: 'hero-lead' }, 'مقایسه شفاف قیمت، مدت اعتبار و نوع فعال‌سازی برای ChatGPT، Claude، Gemini، Apple One و iCloud+ با تحویل سریع و ضمانت تمام‌دوره.'),
      E('div', 'hero-search-wrap', searchForm, suggestBox),
      E('div', 'hero-ctas',
        aiCat && A('اشتراک‌های هوش مصنوعی', 'catalog?category=' + enc(aiCat.id), 'button primary', 'spark'),
        appleCat && A('اکوسیستم اپل و آیکلود', 'catalog?category=' + enc(appleCat.id), 'button secondary', 'apple')
      ),
      E('div', 'hero-footnote',
        D('span', {}, I('shield'), 'فعال‌سازی بدون دریافت رمز'),
        D('span', {}, I('bolt'), 'تحویل ۱۰ تا ۴۵ دقیقه'),
        D('span', {}, I('ticket'), 'پشتیبانی واقعی تیکتی')
      )
    ),
    E('div', 'hero-showcase',
      flagships.map(p => {
        const sp = startingPlan(p);
        const pct = discountPct(sp);
        return A([
          E('div', 'flagship-badge', artwork(p)),
          E('div', 'flagship-body',
            E('div', 'flagship-top', D('h3', {}, p.name), pct > 0 && E('span', 'pill-save', fmt(pct) + '٪ تخفیف')),
            D('p', {}, brandOf(p)?.purpose || p.description)
          ),
          sp && E('div', 'flagship-price', D('small', {}, 'شروع از'), money(sp.price))
        ], productPath(p), 'flagship-card');
      })
    )
  );

  return D('div', {},
    hero,
    serviceGuide(),
    showcase(aiProducts, 'سرویس‌های هوش مصنوعی', 'برای نوشتن، پژوهش عمیق، کدنویسی و تولید تصویر', aiCat ? A('مشاهده و مقایسه AI ←', 'catalog?category=' + enc(aiCat.id), 'textlink') : A('همه محصولات ←', 'catalog', 'textlink'), false, 'هوش مصنوعی'),
    showcase(appleProducts, 'اکوسیستم اپل و آیکلود', 'فعال‌سازی روی اپل‌آیدی شخصی از طریق دعوت‌نامه رسمی Family Sharing — بدون نیاز به رمز عبور', appleCat ? A('مقایسه پلن‌های اپل ←', 'catalog?category=' + enc(appleCat.id), 'textlink') : null, true, 'اکوسیستم اپل'),
    planAdvisor(),
    db.categories.length > 0 && E('section', 'section',
      sect('مرور بر اساس دسته‌بندی', 'دسترسی سریع به تمام بخش‌های فروشگاه', A('همه محصولات ←', 'catalog', 'textlink')),
      E('div', 'catgrid', db.categories.map(c => {
        const cnt = db.products.filter(p => String(p.categoryId) === String(c.id)).length;
        return A([
          E('span', 'catcard-icon', I(catIconMap[c.icon] || 'box')),
          D('div', {}, D('strong', {}, c.name), D('small', {}, fmt(cnt) + ' محصول')),
          E('span', 'chev', '‹')
        ], 'catalog?category=' + enc(c.id), 'catcard');
      }))
    ),
    bundleAndSale.length > 0 && showcase(bundleAndSale, 'باندل‌ها و تخفیف‌های فعال', 'صرفه‌جویی بیشتر در خرید ترکیبی و دوره‌های چندماهه', A('همه تخفیف‌ها ←', 'sale', 'textlink'), false, 'پیشنهاد اقتصادی'),
    db.articles.length > 0 && E('section', 'section',
      sect('مجله و راهنمای خرید', 'قبل از انتخاب، نکات امنیتی و مقایسه سرویس‌ها را بخوانید', A('همه مطالب ←', 'blog', 'textlink')),
      E('div', 'cards', db.articles.slice(0, 4).map(articleCard))
    )
  );
}

/* Global Spotlight Search Dialog (Cmd/Ctrl + K) */
function searchDialog() {
  const q = input('search', {
    type: 'search',
    placeholder: 'نام سرویس یا بسته (مثلاً Claude Pro، iCloud 2TB، گیفت‌کارت)…',
    autocomplete: 'off',
    'aria-label': 'عبارت جستجو'
  });
  const results = E('div', 'link-list top-space');

  function upd() {
    const val = q.value.trim();
    if (!val) {
      results.replaceChildren(
        hint('دسترسی سریع به دسته‌های اصلی یا سرویس‌های پرطرفدار:'),
        E('div', 'chips', db.categories.map(c => A(c.name, 'catalog?category=' + enc(c.id), 'chip', null, { onclick: () => dlg.close() }))),
        E('hr', { class: 'rule' }),
        ...db.products.slice(0, 5).map(p => A([
          E('span', 'service-name', brandOf(p) && logoImg(p, ''), p.name),
          tag(catName(p))
        ], productPath(p), 'itemlink', null, { onclick: () => dlg.close() }))
      );
      return;
    }
    const { variants } = searchMatches(val, 8);
    results.replaceChildren(
      ...(variants.length
        ? variants.map(({ p, v }) => A([
          E('div', 'flex1', E('span', 'service-name', brandOf(p) && logoImg(p, ''), v.name), hint(p.name + (v.duration ? ' · ' + v.duration : ''))),
          money(v.price)
        ], productPath(p) + '?variant=' + enc(v.id), 'itemlink', null, { onclick: () => dlg.close() }))
        : [empty('نتیجه‌ای پیدا نشد.')]),
      A('مشاهده همه نتایج در کاتالوگ ←', 'catalog?q=' + enc(val), 'textlink', null, { onclick: () => dlg.close() })
    );
  }

  q.oninput = upd;
  q.onkeydown = e => {
    if (e.key === 'Enter') {
      dlg.close();
      go('catalog?q=' + enc(q.value.trim()));
    }
  };
  upd();
  showDialog('جست‌وجوی سریع', q, results);
  q.focus();
}

document.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    searchDialog();
  } else if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName) && !dlg.open) {
    e.preventDefault();
    searchDialog();
  }
});

/* Catalog & Dual Ecosystem Hubs (AI + Apple) */
function renderHub(catObj) {
  const isApple = catObj.slug === 'apple';
  const items = db.products.filter(p => String(p.categoryId) === String(catObj.id));
  const plans = items.flatMap(p => visibleVariants(p).map(v => ({ p, v })));
  const q = input('q', { type: 'search', placeholder: isApple ? 'مثلاً Apple One یا 2TB…' : 'مثلاً Plus یا Claude…', 'aria-label': 'جستجو در بسته‌ها' });
  const budget = select('budget', [['', 'همه قیمت‌ها'], ['500000', 'تا ۵۰۰ هزار تومان'], ['1000000', 'تا ۱ میلیون تومان'], ['3000000', 'تا ۳ میلیون تومان'], ['10000000', 'تا ۱۰ میلیون تومان']]);
  budget.setAttribute('aria-label', 'سقف بودجه');
  const accessFilter = select('access', [['', 'همه نوع دسترسی'], ['family', 'فمیلی شیرینگ'], ['private', 'اکانت اختصاصی'], ['api', 'اعتبار API']]);
  accessFilter.setAttribute('aria-label', 'نوع دسترسی');
  const sort = select('sort', [['default', 'پیش‌فرض'], ['low', 'ارزان‌ترین'], ['high', 'گران‌ترین']]);
  sort.setAttribute('aria-label', 'ترتیب قیمت');

  const intentChoices = ['', ...new Set(items.flatMap(p => brandOf(p)?.tags || []))];
  let purpose = '';
  const filters = E('div', 'chips');
  const shelf = E('div', 'top-space');
  const count = D('span', { class: 'badge', 'aria-live': 'polite' });
  const list = E('div', 'compare-list');

  function relevant(p) { return !purpose || (brandOf(p)?.tags || []).includes(purpose); }
  function filterBy(val) {
    purpose = val;
    filters.replaceChildren(...intentChoices.map(c => btn(c || 'همه کاربردها', () => filterBy(c), 'chip ' + (c === purpose ? 'active' : ''), null, { 'aria-pressed': String(c === purpose) })));
    const selected = items.filter(relevant);
    shelf.replaceChildren(E('div', 'cards', selected.map(productCard)));
    update();
  }
  function update() {
    const qTerms = norm(q.value).split(/\s+/).filter(Boolean);
    const matches = plans.filter(({ p, v }) => {
      if (!relevant(p)) return false;
      if (budget.value && v.price > Number(budget.value)) return false;
      if (accessFilter.value === 'family' && !/فمیلی/.test(v.accessType || '')) return false;
      if (accessFilter.value === 'private' && !/اختصاصی/.test(v.accessType || '')) return false;
      if (accessFilter.value === 'api' && !/API/i.test(v.group || '')) return false;
      const hay = norm([p.name, p.slug, v.name, v.group, v.accessType, v.duration].join(' '));
      return qTerms.every(t => hay.includes(t));
    });
    if (sort.value !== 'default') matches.sort((a, b) => (a.v.price - b.v.price) * (sort.value === 'low' ? 1 : -1));
    count.textContent = fmt(matches.length) + ' بسته';
    list.replaceChildren(...(matches.length ? matches.map(({ p, v }) => A([
      E('span', 'service-name', brandOf(p) && logoImg(p, ''), p.name),
      D('div', {}, D('strong', {}, v.name), hint([v.duration, v.accessType, v.delivery && 'تحویل ' + v.delivery].filter(Boolean).join(' · '))),
      priceTag(v),
      E('span', 'arrow-wrap', I('arrow'))
    ], productPath(p) + '?variant=' + enc(v.id), 'compare-line')) : [empty('بسته‌ای با این فیلترها پیدا نشد.')]));
  }

  q.oninput = budget.onchange = accessFilter.onchange = sort.onchange = update;
  filterBy('');

  return D('div', {},
    crumbs(['فروشگاه', 'catalog'], catObj.name),
    E('div', 'hub-header',
      E('div', 'eyebrow', isApple ? 'اکوسیستم اپل' : 'هوش مصنوعی'),
      D('h1', {}, isApple ? 'اشتراک‌های اکوسیستم اپل' : 'خرید اشتراک هوش مصنوعی'),
      D('p', {}, isApple
        ? 'فعال‌سازی امن روی اپل‌آیدی شخصی از طریق Apple Family Sharing — تمام عکس‌ها، فایل‌ها و پلی‌لیست‌های شما کاملاً خصوصی باقی می‌مانند.'
        : 'مقایسه شفاف پلن‌های ChatGPT، Claude، Gemini و Perplexity بر اساس نوع دسترسی، سقف بودجه و سرعت تحویل.'),
      filters
    ),
    shelf,
    E('section', 'section',
      sect('مقایسه کامل بسته‌ها', 'روی هر ردیف بزنید تا مستقیم وارد انتخاب همان پلن شوید', count),
      E('div', 'compare-tools', q, budget, accessFilter, sort),
      list
    )
  );
}

function catalog(pr) {
  const catParam = pr.get('category') || '';
  const hubCat = db.categories.find(c => (c.slug === 'ai' || c.slug === 'apple') && String(c.id) === catParam);
  if (hubCat && !pr.get('q') && !pr.get('sort')) return renderHub(hubCat);

  const q = input('q', { type: 'search', value: pr.get('q') || '', placeholder: 'مثلاً ChatGPT، کلود، آیکلود یا گیفت‌کارت…', 'data-testid': 'catalog-search' });
  const cat = select('category', [['', 'همه دسته‌ها'], ...db.categories.map(c => [c.id, c.name])], catParam);
  const sort = select('sort', [['featured', 'پیشنهاد فروشگاه'], ['low', 'ارزان‌ترین'], ['high', 'گران‌ترین'], ['name', 'نام محصول']], pr.get('sort') || 'featured');
  const pillBar = E('div', 'catalog-pills');
  const out = E('div', 'cards');
  const count = E('span', 'badge');
  const sPrice = p => startingPlan(p)?.price ?? Infinity;

  function renderPills() {
    pillBar.replaceChildren(
      btn('همه دسته‌ها', () => { cat.value = ''; upd(); }, 'chip ' + (!cat.value ? 'active' : ''), null, { 'aria-pressed': String(!cat.value) }),
      ...db.categories.map(c => btn(c.name, () => { cat.value = String(c.id); upd(); }, 'chip ' + (String(c.id) === cat.value ? 'active' : ''), null, { 'aria-pressed': String(String(c.id) === cat.value) }))
    );
  }

  function upd() {
    renderPills();
    const arr = db.products.filter(p => (!cat.value || String(p.categoryId) === cat.value) && matchesProduct(p, q.value));
    arr.sort((a, b) => sort.value === 'low' ? sPrice(a) - sPrice(b) : sort.value === 'high' ? sPrice(b) - sPrice(a) : sort.value === 'name' ? a.name.localeCompare(b.name, 'fa') : Number(b.featured) - Number(a.featured));
    count.textContent = fmt(arr.length) + ' محصول';
    out.replaceChildren(...(arr.length ? arr.map(productCard) : [empty('محصولی با این مشخصات پیدا نشد.', btn('پاک کردن فیلترها', () => { q.value = ''; cat.value = ''; sort.value = 'featured'; upd(); }, 'secondary'))]));
    const params = new URLSearchParams();
    if (q.value) params.set('q', q.value);
    if (cat.value) params.set('category', cat.value);
    if (sort.value !== 'featured') params.set('sort', sort.value);
    history.replaceState(null, '', '#/catalog' + (params.size ? '?' + params : ''));
    updateActiveNav();
  }

  q.oninput = upd;
  cat.onchange = sort.onchange = upd;
  upd();

  return D('div', {},
    crumbs('فروشگاه'),
    head('کاتالوگ محصولات', 'تمام اشتراک‌های هوش مصنوعی و اپل', 'جستجو، فیلتر دسته‌بندی و مرتب‌سازی شفاف بر اساس قیمت.'),
    pillBar,
    E('div', 'catalogtools', field('جستجوی محصول یا بسته', q), field('دسته‌بندی', cat), field('مرتب‌سازی', sort)),
    sect('نتایج', null, count),
    out
  );
}

/* FAQ Data */
const FAQs = [
  ['آیا برای فعال‌سازی به رمز عبور اکانت من نیاز دارید؟', 'خیر. هیچ‌گاه رمز عبور، کد تأیید دو مرحله‌ای، توکن نشست یا کلید API خود را ارسال نکنید. اشتراک‌های اپل از طریق دعوت‌نامه رسمی Family Sharing و اشتراک‌های هوش مصنوعی به‌صورت امن روی ایمیل شما فعال می‌شوند.'],
  ['در روش Family Sharing اپل آیا بقیه عکس‌ها یا فایل‌های من را می‌بینند؟', 'به هیچ وجه. در ساختار رسمی اپل، فضای iCloud، بکاپ آیفون، مخاطبین، عکس‌ها و پلی‌لیست‌های هر کاربر کاملاً رمزنگاری‌شده و محرمانه است.'],
  ['تفاوت اشتراک ماهانه با اعتبار API چیست؟', 'اشتراک ماهانه برای استفاده مستقیم داخل اپلیکیشن وب و موبایل است، اما اعتبار API مخصوص توسعه‌دهندگان و اتصال نرم‌افزارها بر اساس مصرف توکن است.'],
  ['چطور وضعیت سفارش خود را پیگیری کنم؟', 'پس از ورود به حساب کاربری فروشگاه، بخش سفارش‌ها را باز کنید. شماره سفارش، وضعیت لحظه‌ای و یادداشت تحویل در همان صفحه نمایش داده می‌شود.'],
  ['در صورت بروز مشکل یا سوال چه کنم؟', 'از بخش پشتیبانی و تیکت‌ها پیام بگذارید تا پاسخ مستقیماً داخل پرونده سفارش شما ثبت و پیگیری شود.']
];
function faqRows(rows) {
  return D('div', {}, rows.map(([q, a]) => D('details', {}, D('summary', {}, q), D('p', {}, a))));
}

/* Product Configurator & Detail Page */
function planDetails(v) {
  const facts = [
    ['نوع دسترسی', v.accessType],
    ['مدت اعتبار', v.duration],
    ['زمان تحویل', v.delivery],
    ['ضمانت', v.warranty]
  ];
  return E('div', 'facts',
    facts.map(([key, val]) => E('div', 'fact', D('span', {}, key), D('b', {}, val || 'نیاز به استعلام')))
  );
}

function viewProduct(slug) {
  const p = findProduct(slug);
  if (!p) return notFound();
  const all = visibleVariants(p);
  const groups = [...new Set(all.map(v => v.group || 'بسته‌ها'))];
  let group = groups[0] || '';
  let sel = null;
  let query = '';
  let mode = 'about';
  let reviewsVer = 0;
  let reviewOffset = 0;

  const requested = route().query.get('variant');
  if (all.length) {
    sel = all.find(v => String(v.id) === requested) || startingPlan(p);
    if (sel) group = sel.group || 'بسته‌ها';
  }

  const rows = E('div', 'plans');
  const groupBar = D('div', { class: 'segmented', 'aria-label': 'نوع بسته' });
  const summary = E('aside', 'stickybox stack');
  const mobileBar = E('div', 'mobile-buybar');
  const vsearch = input('variantSearch', { type: 'search', placeholder: 'جستجو در بسته‌های این گروه…', 'aria-label': 'جستجو در بسته‌ها', 'data-testid': 'variant-search' });
  const content = E('div', 'panel');
  const contentNav = E('nav', 'segmented');

  function visible() {
    return all.filter(v => (v.group || 'بسته‌ها') === group && norm(v.name).includes(norm(query)));
  }

  function renderSummary() {
    const saveAmount = sel && discounted(sel) ? sel.listPrice - sel.price : 0;
    const equiv = monthlyEquivalent(sel);
    mount(summary,
      E('span', 'eyebrow', 'خلاصه انتخاب'),
      D('h3', {}, sel ? sel.name : 'بسته‌ای انتخاب نشده'),
      E('div', { class: 'summary-row' }, E('span', 'muted', 'مبلغ نهایی'), E('span', 'price-big', sel ? priceTag(sel) : '—')),
      saveAmount > 0 && E('div', 'summary-row savings', D('span', {}, 'سود شما از تخفیف'), money(saveAmount)),
      equiv && E('div', 'summary-row', E('span', 'muted', 'معادل ماهانه'), D('b', { class: 'num' }, fmt(equiv) + ' تومان / ماه')),
      sel && planDetails(sel),
      btn('افزودن به سبد خرید', () => { if (sel) addCart(sel.id); }, 'primary', 'bag', { 'data-testid': 'add-to-cart', disabled: !sel }),
      A('مشاهده سبد خرید', 'cart', 'button secondary'),
      D('hr', { class: 'rule' }),
      E('div', 'safe-steps',
        E('span', 'safe-steps-title', '۳ قدم فعال‌سازی امن'),
        E('div', 'safe-step', E('span', 'safe-step-num', '۱'), D('span', {}, 'انتخاب بسته و ثبت سفارش بدون وارد کردن رمز عبور')),
        E('div', 'safe-step', E('span', 'safe-step-num', '۲'), D('span', {}, 'ارسال دعوت‌نامه رسمی یا فعال‌سازی روی ایمیل/اپل‌آیدی شما')),
        E('div', 'safe-step', E('span', 'safe-step-num', '۳'), D('span', {}, 'پشتیبانی و ضمانت کامل تا آخرین روز دوره'))
      )
    );

    mount(mobileBar,
      E('div', 'mobile-buybar-info',
        D('small', {}, sel ? sel.name : p.name),
        sel ? money(sel.price) : D('span', {}, 'ناموجود')
      ),
      btn('افزودن به سبد', () => { if (sel) addCart(sel.id); }, 'primary', 'bag', { disabled: !sel })
    );
  }

  function renderPlans() {
    const vs = visible();
    if (!vs.some(v => String(v.id) === String(sel?.id))) sel = vs[0] || null;
    rows.replaceChildren(...(vs.length ? vs.map(v => {
      const r = input('variant', { type: 'radio', value: v.id, checked: String(v.id) === String(sel?.id), 'data-testid': 'variant-choice' });
      r.onchange = () => { sel = v; renderSummary(); };
      const equiv = monthlyEquivalent(v);
      const pct = discountPct(v);
      const tools = E('div', 'planlinks');
      for (const [n, val] of [['توضیحات', v.description || p.description], ['شرایط', v.terms], ['پرسش‌ها', v.faq]]) {
        if (val) tools.append(btn(n, () => showDialog(n + ' · ' + v.name, E('p', 'prose', String(val))), 'linkbtn'));
      }
      return E('div', 'plan',
        D('label', {},
          r,
          E('div', 'plan-title-wrap', D('strong', {}, v.name), pct > 0 && E('span', 'pill-save', fmt(pct) + '٪ تخفیف')),
          E('div', 'plan-price-col', priceTag(v), equiv && E('span', 'monthly-equiv', 'معادل ' + fmt(equiv) + ' تومان/ماه'))
        ),
        E('div', 'plan-meta', [v.accessType, v.duration, v.delivery && 'تحویل ' + v.delivery].filter(Boolean).join(' · ')),
        tools
      );
    }) : [empty('بسته‌ای با این نام پیدا نشد. گروه یا فیلتر را تغییر دهید.')]));
    renderSummary();
  }

  function renderGroups() {
    if (groups.length <= 1) { groupBar.hidden = true; return; }
    groupBar.hidden = false;
    groupBar.replaceChildren(...groups.map(g => btn(g, () => {
      group = g;
      query = '';
      vsearch.value = '';
      renderGroups();
      renderPlans();
    }, 'chip ' + (g === group ? 'active' : ''), null, { 'aria-pressed': String(g === group), 'data-testid': 'variant-group' })));
  }

  vsearch.oninput = () => { query = vsearch.value; renderPlans(); };
  renderGroups();
  renderPlans();

  async function lower() {
    const seq = ++reviewsVer;
    contentNav.replaceChildren(...[
      ['about', 'درباره سرویس'],
      ['compare', 'مقایسه بسته‌ها'],
      ['faq', 'سوالات متداول'],
      ['reviews', 'دیدگاه‌ها']
    ].map(([m, t]) => btn(t, () => { mode = m; lower(); }, 'chip ' + (m === mode ? 'active' : ''), null, { 'aria-pressed': String(m === mode) })));

    if (mode === 'about') {
      content.replaceChildren(
        D('h2', {}, 'درباره ' + p.name),
        E('p', 'prose top-space', p.description),
        E('div', 'top-space', info('تمام سفارش‌ها بدون دریافت رمز عبور حساب شما و با امکان پیگیری مستقیم در پنل تیکت انجام می‌شوند.'))
      );
      return;
    }
    if (mode === 'compare') {
      content.replaceChildren(
        D('h2', {}, 'مقایسه بسته‌های ' + p.name),
        E('div', 'tablebox top-space',
          D('table', {},
            D('thead', {}, D('tr', {}, ['بسته', 'نوع دسترسی', 'مدت', 'تحویل', 'مبلغ', ''].map(i => D('th', { scope: 'col' }, i)))),
            D('tbody', {}, all.map(v => D('tr', {},
              D('td', {}, D('b', {}, v.name)),
              D('td', {}, v.accessType || '—'),
              D('td', {}, v.duration || '—'),
              D('td', {}, v.delivery || '—'),
              D('td', {}, priceTag(v)),
              D('td', {}, btn('انتخاب', () => {
                sel = v;
                group = v.group || 'بسته‌ها';
                query = '';
                vsearch.value = '';
                renderGroups();
                renderPlans();
                rows.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }, 'secondary', null, { style: 'min-height:34px;padding:4px 12px;font-size:12px' }))
            )))
          )
        )
      );
      return;
    }
    if (mode === 'faq') {
      content.replaceChildren(D('h2', {}, 'پرسش‌های متداول'), faqRows([...all.filter(v => v.faq).map(v => [v.name, v.faq]), ...FAQs]));
      return;
    }

    content.replaceChildren(loading());
    try {
      const data = await request('products/' + enc(p.id) + '/reviews?offset=' + reviewOffset);
      if (seq !== reviewsVer) return;
      let form;
      if (db.user) {
        const f = E('form', 'stack top-space', field('امتیاز', select('rating', [[5, '۵ از ۵'], [4, '۴ از ۵'], [3, '۳ از ۵'], [2, '۲ از ۵'], [1, '۱ از ۵']], 5)), field('دیدگاه شما', textArea('body', '', { required: true, minlength: 5, maxlength: 1800 })), submit('ارسال برای بررسی'));
        form = wireForm(f, async (d) => {
          await request('products/' + enc(p.id) + '/reviews', 'POST', { rating: Number(d.rating), body: d.body });
          f.reset();
          toast('دیدگاه برای بررسی ارسال شد.');
        });
      } else {
        form = btn('ورود برای ثبت دیدگاه', () => { backTo = currentPath(); go('login'); }, 'secondary');
      }
      content.replaceChildren(
        D('h2', {}, 'دیدگاه‌های تأییدشده'),
        data.reviews?.length ? E('div', 'list top-space', data.reviews.map(r => E('div', 'linecard', E('b', 'stars', '★'.repeat(Math.max(0, Math.min(5, r.rating)))), E('p', 'prose', r.body)))) : E('div', 'top-space', hint('هنوز دیدگاهی برای این محصول منتشر نشده است.')),
        E('div', 'actions top-space',
          reviewOffset > 0 && btn('دیدگاه‌های جدیدتر', () => { reviewOffset -= 100; lower(); }),
          data.hasMore && btn('دیدگاه‌های قدیمی‌تر', () => { reviewOffset += 100; lower(); }),
          form
        )
      );
    } catch (e) {
      if (seq === reviewsVer) content.replaceChildren(errorBox(e, lower));
    }
  }
  lower();

  const others = db.products.filter(i => i.id !== p.id && i.categoryId === p.categoryId).slice(0, 4);
  return D('div', {},
    crumbs(['فروشگاه', 'catalog'], catName(p), p.name),
    E('section', 'spotlight',
      E('div', 'spotcopy',
        E('div', 'chips', tag(catName(p)), tag(fmt(all.length) + ' بسته'), tag('فعال‌سازی بدون رمز')),
        D('h1', {}, p.name),
        D('p', {}, p.description)
      ),
      E('div', 'spotlight-media', artwork(p))
    ),
    E('div', 'twocol section',
      E('div', 'panel',
        sect('انتخاب بسته', 'بسته مورد نظر خود را انتخاب و شرایط آن را بررسی کنید'),
        groupBar,
        all.length > 3 && field('فیلتر نام بسته', vsearch),
        E('div', 'top-space', rows)
      ),
      summary
    ),
    E('section', 'section', contentNav, content),
    others.length > 0 && E('section', 'section', sect('سرویس‌های مرتبط'), E('div', 'cards', others.map(productCard))),
    mobileBar
  );
}

/* Local cart, price confirmation and idempotent checkout */
function locate(id) {
  for (const p of db.products) {
    const v = visibleVariants(p).find(x => String(x.id) === String(id));
    if (v) return { p, v };
  }
  return null;
}

function saveCart() {
  saveLocal('cart', cart);
  updateCartBadge();
}

function addCart(id) {
  if (checkoutBusy) return toast('ثبت سفارش در جریان است.');
  const row = cart.find(x => String(x.variantId) === String(id));
  if (row) {
    if (row.quantity >= 20) return toast('سقف هر بسته ۲۰ عدد است.');
    row.quantity++;
  } else {
    if (cart.length >= 30) return toast('حداکثر ۳۰ نوع بسته در سبد مجاز است.');
    cart.push({ variantId: Number(id), quantity: 1 });
  }
  saveCart();
  toast('بسته به سبد خرید اضافه شد.', 'مشاهده سبد', 'cart');
}

function setQty(id, n) {
  if (checkoutBusy) return toast('ثبت سفارش در جریان است.');
  const dir = document.activeElement?.dataset?.qtyFocus;
  if (n < 1) cart = cart.filter(x => String(x.variantId) !== String(id));
  else {
    const x = cart.find(i => String(i.variantId) === String(id));
    if (x) x.quantity = Math.min(20, n);
  }
  saveCart();
  render({ scroll: false, focus: false }).then(() => {
    const focused = dir && Array.from(MAIN.querySelectorAll('[data-qty-focus]')).find(b => b.dataset.qtyFocus === dir && !b.disabled);
    (focused || MAIN).focus({ preventScroll: true });
  });
}

const demoWarning = () => db.settings.demoCatalog
  ? info('داده‌ها و قیمت‌های فعلی آزمایشی‌اند. ' + (db.settings.paymentMode === 'demo' ? 'پرداخت آزمایشی پولی جابه‌جا نمی‌کند.' : db.settings.paymentMode === 'disabled' ? 'درگاه پرداخت واقعی فعال نیست.' : 'پیش از پرداخت، شرایط و مبلغ نهایی را بازبینی کنید.'))
  : null;

function checkoutKey(items, total) {
  const fingerprint = JSON.stringify([db.user?.id, items, total]);
  try {
    const x = JSON.parse(sessionStorage.getItem('nova:checkout') || 'null');
    if (x?.fingerprint === fingerprint) return x.key;
    const k = keyId();
    sessionStorage.setItem('nova:checkout', JSON.stringify({ fingerprint, key: k }));
    return k;
  } catch {
    return keyId();
  }
}

function cartPage() {
  const lines = cart.map(r => ({ ...r, found: locate(r.variantId) }));
  const total = lines.reduce((s, r) => s + (r.found ? r.found.v.price * r.quantity : 0), 0);
  const missing = lines.some(r => !r.found);
  const saved = lines.reduce((sum, r) => sum + (discounted(r.found?.v) ? (r.found.v.listPrice - r.found.v.price) * r.quantity : 0), 0);

  const alert = D('div', { class: 'formerr', role: 'alert' });
  const agree = input('terms', { type: 'checkbox', required: true, 'data-testid': 'checkout-terms' });
  const form = E('form', 'stickybox stack',
    E('span', 'eyebrow', 'صورتحساب'),
    D('h2', {}, 'جمع سفارش'),
    E('div', 'summary-row', E('span', 'muted', 'تعداد'), D('b', {}, fmt(cart.reduce((n, r) => n + r.quantity, 0)) + ' عدد')),
    saved > 0 && E('div', 'summary-row savings', D('span', {}, 'سود شما از تخفیف'), money(saved)),
    E('div', 'summary-row', E('span', 'muted', 'جمع قابل ثبت'), E('b', 'price-total', money(total))),
    demoWarning(),
    db.settings.checkoutEnabled === false && info(previewMode ? 'این نسخه پیش‌نمایش تعاملی فروشگاه است؛ ثبت سفارش نهایی در سرور اصلی فعال می‌شود.' : 'فروش زنده هنوز فعال نشده است.'),
    D('label', { class: 'check' }, agree, D('span', {}, 'جزئیات بسته‌ها و ', A('شرایط فروشگاه', 'terms', 'textlink'), ' را بررسی کردم.')),
    submit(db.user ? 'ثبت سفارش' : 'ورود و ثبت سفارش', 'checkout-submit'),
    alert,
    hint('ثبت سفارش به‌معنای پرداخت فوری نیست. مبلغ نهایی در رسید سفارش نمایش داده می‌شود.')
  );
  form.querySelector('[type=submit]').disabled = missing || !total || db.settings.checkoutEnabled === false;

  wireForm(form, async () => {
    if (missing || !total || db.settings.checkoutEnabled === false) throw Error('این سبد در حال حاضر قابل ثبت نیست.');
    if (!db.user) { backTo = 'cart'; go('login'); return; }
    if (checkoutBusy) return;
    checkoutBusy = true;
    const snapshot = JSON.stringify(cart);
    const items = lines.map(x => ({ variantId: Number(x.variantId), quantity: x.quantity, expectedUnitPrice: x.found.v.price }));
    try {
      const r = await request('orders', 'POST', { items, expectedTotal: total, idempotencyKey: checkoutKey(items, total) });
      const latest = cleanCart(readLocal('cart', cart));
      const changed = JSON.stringify(latest) !== snapshot;
      cart = changed ? latest : [];
      saveCart();
      try { sessionStorage.removeItem('nova:checkout'); } catch { }
      go('order/' + enc(r.order.id));
      toast(changed ? 'سفارش ثبت شد. سبد در برگه‌ای دیگر تغییر کرده؛ پیش از خرید دوباره آن را بررسی کنید.' : 'سفارش ثبت شد.');
    } catch (e) {
      if (['price_changed', 'unavailable'].includes(e.code)) {
        await refresh();
        await render({ scroll: false });
        showDialog('سبد به‌روز شد', info('قیمت یا موجودی یکی از بسته‌ها تغییر کرده است. سبد جدید را دوباره بررسی و تأیید کنید.'));
        return;
      }
      throw e;
    } finally {
      checkoutBusy = false;
    }
  });

  return D('div', {},
    crumbs('سبد خرید'),
    head('سبد خرید', 'بررسی سبد خرید', 'بسته‌ها، مدت اعتبار و تعداد را پیش از ثبت سفارش مرور کنید.'),
    lines.length ? E('div', 'twocol',
      E('div', 'panel stack', lines.map(r => {
        const it = r.found;
        return E('div', 'linecard',
          E('div', 'row',
            it && E('div', 'thumb', artwork(it.p)),
            E('div', 'flex1',
              it ? A(it.p.name, productPath(it.p) + '?variant=' + enc(it.v.id), 'textlink') : tag('دیگر قابل سفارش نیست'),
              D('h3', {}, it?.v.name || 'بسته حذف‌شده'),
              it && hint([it.v.accessType, it.v.duration, it.v.delivery].filter(Boolean).join(' · ')),
              it && E('div', 'unit-cost', 'قیمت واحد: ', priceTag(it.v))
            ),
            iconbtn('حذف بسته', 'trash', () => setQty(r.variantId, 0), { class: 'iconbtn danger' })
          ),
          E('div', 'spread top-space',
            E('div', 'qty',
              iconbtn('افزایش تعداد', 'plus', () => setQty(r.variantId, r.quantity + 1), { disabled: r.quantity >= 20 || !it, 'data-testid': 'qty-plus', 'data-qty-focus': 'plus-' + r.variantId }),
              D('bdi', { class: 'num' }, fmt(r.quantity)),
              iconbtn('کاهش تعداد', 'minus', () => setQty(r.variantId, r.quantity - 1), { disabled: r.quantity <= 1, 'data-qty-focus': 'minus-' + r.variantId })
            ),
            it ? money(it.v.price * r.quantity) : '—'
          )
        );
      })),
      form
    ) : empty('سبد خرید شما هنوز خالی است.', A('مشاهده اشتراک‌ها', 'catalog', 'button primary', 'bag'))
  );
}

/* Store-owned authentication and account profile */
function authPage(mode) {
  if (db.user) return E('div', 'panel authbox', head('حساب کاربری', 'شما وارد شده‌اید'), A('مشاهده حساب', 'account', 'button primary'));
  const reg = mode === 'register';
  const f = E('form', 'stack top-space',
    reg && field('نام نمایشی', input('name', { required: true, minlength: 2, maxlength: 80, autocomplete: 'name' })),
    field('ایمیل', input('email', { type: 'email', dir: 'ltr', required: true, maxlength: 254, autocomplete: 'email' })),
    field(reg ? 'رمز جدید فروشگاه' : 'رمز حساب فروشگاه', input('password', { type: 'password', dir: 'ltr', required: true, minlength: reg ? 10 : 1, maxlength: 128, autocomplete: reg ? 'new-password' : 'current-password' }), reg ? '۱۰ تا ۱۲۸ کاراکتر؛ رمزی مخصوص همین فروشگاه انتخاب کنید.' : null),
    submit(reg ? 'ساخت حساب' : 'ورود به حساب', reg ? 'register-submit' : 'login-submit')
  );
  wireForm(f, async (d) => {
    const r = await request(reg ? 'register' : 'login', 'POST', d);
    db.user = r.user;
    db.csrfToken = r.csrfToken;
    shell();
    const dest = ['login', 'register'].includes(backTo) ? 'account' : backTo;
    backTo = 'account';
    go(dest || 'account');
    toast(reg ? 'حساب ساخته شد. خوش آمدید!' : 'خوش آمدید!');
  });
  return E('div', 'panel authbox',
    brand(),
    head('حساب فروشگاه', reg ? 'ساخت حساب کاربری' : 'ورود به حساب', reg ? 'با یک حساب مستقل، سفارش و تیکت‌هایتان را پیگیری کنید.' : 'با ایمیل و رمز همین فروشگاه وارد شوید.'),
    previewMode && info('در نسخه پیش‌نمایش عمومی، ورود و ثبت‌نام غیرفعال است.'),
    f,
    E('hr', { class: 'rule' }),
    A(reg ? 'حساب دارید؟ وارد شوید.' : 'حساب ندارید؟ ثبت‌نام کنید.', reg ? 'login' : 'register', 'textlink')
  );
}

function account() {
  if (!requireUser()) return loading();
  const form = E('form', 'stack', field('نام نمایشی', input('name', { value: db.user.name, required: true, minlength: 2, maxlength: 80 })), submit('ذخیره نام'));
  wireForm(form, async (d) => { const r = await request('account', 'PATCH', d); db.user = r.user; shell(); toast('نام شما ذخیره شد.'); render({ scroll: false }); });
  const pass = E('form', 'stack', field('رمز فعلی فروشگاه', input('currentPassword', { type: 'password', required: true, autocomplete: 'current-password', maxLength: 128 })), field('رمز جدید فروشگاه', input('newPassword', { type: 'password', required: true, minlength: 10, maxlength: 128, autocomplete: 'new-password' }), 'حداقل ۱۰ کاراکتر'), submit('تغییر رمز'));
  wireForm(pass, async (d) => { const r = await request('account/password', 'POST', d); db.user = r.user; db.csrfToken = r.csrfToken; pass.reset(); toast('رمز تغییر کرد.'); });
  return D('div', {},
    crumbs('حساب کاربری'),
    head('حساب کاربری', 'سلام ' + db.user.name, db.user.email),
    E('div', 'actions',
      A('سفارش‌های من', 'orders', 'button primary', 'bag'),
      A('پشتیبانی و تیکت‌ها', 'tickets', 'button secondary', 'ticket'),
      db.user.role === 'admin' && A('پنل مدیریت', 'admin', 'button secondary', 'grid'),
      btn('خروج از حساب', () => ask('خروج از حساب', 'از این دستگاه خارج می‌شوید. سبد خرید محلی باقی می‌ماند.', 'خروج', async () => {
        try {
          const r = await request('logout', 'POST');
          db.user = r.user;
          db.csrfToken = r.csrfToken;
          shell();
          go('home');
          toast('از حساب خارج شدید.');
        } catch (e) { toast(e.message); }
      }), 'secondary')
    ),
    E('div', 'split section grid-start',
      E('div', 'panel stack', D('h2', {}, 'پروفایل'), form),
      E('div', 'panel stack', D('h2', {}, 'تغییر رمز حساب'), pass)
    )
  );
}

/* Customer/admin order and ticket workflows */
function orderBox(o, admin = false) {
  return E('div', 'linecard stack',
    E('div', 'spread', D('h3', {}, D('bdi', {}, o.number)), status(o.status)),
    E('div', 'summary-row', hint(date(o.createdAt)), money(o.total)),
    E('div', 'spread', o.paymentMode === 'demo' ? tag('آزمایشی') : D('span'), A('جزئیات سفارش', admin ? 'admin/order/' + enc(o.id) : 'order/' + enc(o.id), 'textlink'))
  );
}
const pageLinks = (r, link) => E('div', 'actions top-space', r.offset > 0 && A('صفحه قبل', link + '?offset=' + Math.max(0, r.offset - 100), 'button secondary'), r.hasMore && A('صفحه بعد', link + '?offset=' + (r.offset + 100), 'button secondary'));
const offsetParam = q => String(Math.min(99999900, Math.max(0, parseInt(q?.get('offset'), 10) || 0)));

async function orderList(q, admin = false) {
  if (!requireUser()) return loading();
  const r = await request((admin ? 'admin/' : '') + 'orders?offset=' + offsetParam(q));
  return D('div', {},
    !admin && crumbs(['حساب کاربری', 'account'], 'سفارش‌ها'),
    !admin && head('پیگیری سفارش', 'سفارش‌های من'),
    !admin && q?.get('payment') === 'review' && info('پرداخت هنوز تأیید نشده است. وضعیت سفارش را بررسی کنید. اگر وجه کسر شده، پیش از پرداخت دوباره با پشتیبانی تماس بگیرید.'),
    r.orders.length ? E('div', 'list', r.orders.map(o => orderBox(o, admin))) : empty('هنوز سفارشی ثبت نشده است.', !admin && A('مشاهده محصولات', 'catalog', 'button primary')),
    pageLinks(r, admin ? 'admin/orders' : 'orders')
  );
}

async function orderDetail(id, admin = false) {
  if (!requireUser()) return loading();
  const { order: o } = await request((admin ? 'admin/' : '') + 'orders/' + enc(id));
  const paymentMode = db.settings.paymentMode;
  const actions = E('div', 'stack');
  const message = D('div', { class: 'formerr', role: 'alert' });
  if (!admin && o.status === 'pending_payment') {
    const pay = btn(paymentMode === 'demo' ? 'پرداخت آزمایشی' : 'رفتن به درگاه پرداخت', () => ask(
      paymentMode === 'demo' ? 'تأیید پرداخت آزمایشی' : 'انتقال به درگاه',
      'مبلغ سفارش ' + fmt(o.total) + ' تومان است. ' + (paymentMode === 'demo' ? 'این فقط شبیه‌سازی است و پولی منتقل نمی‌شود.' : 'اطلاعات بانکی را تنها در درگاه رسمی وارد کنید.'),
      'تأیید و ادامه',
      async () => {
        pay.disabled = true;
        message.textContent = '';
        try {
          const r = await request('orders/' + enc(o.id) + '/payment', 'POST');
          if (r.redirectUrl) {
            const u = new URL(r.redirectUrl);
            if (u.protocol !== 'https:') throw Error('نشانی درگاه نامعتبر است.');
            location.assign(u.href);
            return;
          }
          toast(r.mode === 'demo' ? 'پرداخت آزمایشی ثبت شد.' : 'وضعیت سفارش به‌روز شد.');
          render({ scroll: false });
        } catch (e) {
          message.textContent = e.message;
          pay.disabled = false;
        }
      }
    ), 'primary', 'lock', { 'data-testid': 'pay-order', disabled: paymentMode === 'disabled' });
    actions.append(
      pay,
      paymentMode === 'disabled' ? info('درگاه متصل نیست. سفارش محفوظ است و پرداختی انجام نشده است.') : hint(paymentMode === 'demo' ? 'این محیط آزمایشی است؛ مبلغی از شما کسر نمی‌شود.' : 'نتیجه پرداخت از طریق تأیید سرور ثبت می‌شود.'),
      btn('لغو سفارش', () => ask('لغو سفارش', 'سفارش پرداخت‌نشده لغو می‌شود.', 'بله، لغو شود', async () => {
        try { await request('orders/' + enc(o.id) + '/cancel', 'POST'); render({ scroll: false }); toast('سفارش لغو شد.'); }
        catch (e) { message.textContent = e.message; }
      }), 'danger-btn')
    );
  }
  if (admin) {
    const next = { pending_payment: ['cancelled'], paid: ['processing'], processing: ['fulfilled'], fulfilled: [], cancelled: [] }[o.status] || [];
    if (next.length || ['processing', 'fulfilled'].includes(o.status)) {
      const form = E('form', 'stack',
        field('وضعیت', D('select', { name: 'status', required: true },
          ['processing', 'fulfilled'].includes(o.status) ? D('option', { value: o.status }, statuses[o.status]) : D('option', { value: '' }, 'وضعیت جدید را انتخاب کنید'),
          next.map(x => D('option', { value: x }, statuses[x]))
        )),
        field('یادداشت تحویل برای مشتری', textArea('deliveryNote', o.deliveryNote || '', { maxlength: 2000 }), 'فقط وضعیت تحویل یا شماره پیگیری، نه رمز یا اطلاعات نشست.'),
        submit('ذخیره وضعیت')
      );
      wireForm(form, async (d) => { await request('admin/orders/' + enc(o.id), 'PATCH', d); toast('وضعیت سفارش ذخیره شد.'); render({ scroll: false }); });
      actions.append(form);
    }
  }
  return D('div', {},
    crumbs([admin ? 'مدیریت' : 'حساب کاربری', admin ? 'admin' : 'account'], ['سفارش‌ها', admin ? 'admin/orders' : 'orders'], o.number),
    head('رسید سفارش', 'جزئیات سفارش', o.number + ' · ' + date(o.createdAt)),
    E('div', 'twocol',
      E('div', 'panel stack',
        sect('اقلام سفارش', null, status(o.status)),
        o.items.map(i => E('div', 'linecard',
          D('h3', {}, i.productName),
          D('p', {}, i.variantName),
          i.details && hint(i.details),
          E('div', 'spread', hint(fmt(i.quantity) + ' × ' + fmt(i.unitPrice) + ' تومان'), money(i.lineTotal))
        )),
        o.deliveryNote && E('div', 'info', D('b', {}, 'یادداشت تحویل'), E('p', 'prose', o.deliveryNote)),
        admin && o.user && hint('مشتری: ' + o.user.name + ' · ' + o.user.email)
      ),
      E('aside', 'stickybox stack',
        E('span', 'eyebrow', 'مبلغ ثبت‌شده'),
        E('b', 'price-total', money(o.total)),
        o.paymentMode === 'demo' && tag('سفارش آزمایشی'),
        actions,
        message,
        A('بازگشت به سفارش‌ها', admin ? 'admin/orders' : 'orders', 'button secondary')
      )
    )
  );
}

async function ticketList(q, admin = false) {
  if (!requireUser()) return loading();
  const r = await request((admin ? 'admin/' : '') + 'tickets?offset=' + offsetParam(q));
  const f = E('form', 'stack top-space',
    field('موضوع تیکت', input('subject', { required: true, minlength: 2, maxlength: 160 })),
    field('پیام', textArea('message', '', { required: true, minlength: 2, maxlength: 6000 }), 'شماره سفارش را در صورت نیاز ذکر کنید؛ رمز، کد یا اطلاعات بانکی ننویسید.'),
    submit('ثبت تیکت', 'ticket-submit')
  );
  wireForm(f, async (d) => { const res = await request('tickets', 'POST', d); go('ticket/' + res.ticket.id); toast('تیکت ثبت شد.'); });
  return D('div', {},
    !admin && crumbs(['حساب کاربری', 'account'], 'تیکت‌ها'),
    !admin && head('پشتیبانی', 'تیکت‌های من', 'همهٔ پاسخ‌ها در همین صفحه نگهداری می‌شوند.'),
    !admin && D('details', {}, D('summary', {}, 'ساخت تیکت جدید'), f),
    E('div', 'list top-space', r.tickets.length ? r.tickets.map(t => A([E('div', 'flex1', D('h3', {}, t.subject), hint(date(t.updatedAt))), status(t.status)], (admin ? 'admin/ticket/' : 'ticket/') + enc(t.id), 'itemlink')) : empty('هنوز تیکتی وجود ندارد.')),
    pageLinks(r, admin ? 'admin/tickets' : 'tickets')
  );
}

async function ticketDetail(id, admin = false) {
  if (!requireUser()) return loading();
  const ep = (admin ? 'admin/' : '') + 'tickets/' + enc(id);
  const { ticket: t } = await request(ep);
  const f = E('form', 'stack', field('پاسخ جدید', textArea('message', '', { required: true, minlength: 1, maxlength: 6000 })), submit('ارسال پاسخ', 'ticket-reply'));
  wireForm(f, async (d) => { await request(ep + '/replies', 'POST', d); render({ scroll: false }); toast('پاسخ ثبت شد.'); });
  return D('div', {},
    crumbs([admin ? 'مدیریت' : 'حساب', admin ? 'admin' : 'account'], ['تیکت‌ها', admin ? 'admin/tickets' : 'tickets'], 'گفتگو'),
    head('تیکت ' + fmt(t.id), t.subject),
    E('div', 'panel stack',
      E('div', 'spread', status(t.status), hint(date(t.createdAt))),
      t.messages.map(m => E('div', 'linecard', D('strong', {}, m.role === 'admin' ? 'پشتیبان' : 'مشتری'), hint(date(m.createdAt)), E('p', 'message-text', m.message))),
      t.status !== 'closed' ? f : info('این تیکت بسته شده است.'),
      admin && btn(t.status === 'closed' ? 'بازگشایی تیکت' : 'بستن تیکت', async () => {
        try { await request(ep, 'PATCH', { status: t.status === 'closed' ? 'open' : 'closed' }); render({ scroll: false }); }
        catch (e) { toast(e.message); }
      }, 'secondary')
    )
  );
}

/* Blog & Static Pages */
function blog() {
  return D('div', {},
    crumbs('مجله'),
    head('مجله و آموزش', 'راهنمای خرید و امنیت اشتراک‌ها', 'مقالات کوتاه و کاربردی برای انتخاب بهتر سرویس‌های هوش مصنوعی و اکوسیستم اپل.'),
    db.articles.length ? E('div', 'cards', db.articles.map(articleCard)) : empty('هنوز مطلبی منتشر نشده است.')
  );
}

function article(slug) {
  const a = db.articles.find(x => x.slug === slug);
  if (!a) return notFound();
  return D('article', {},
    crumbs(['مجله', 'blog'], a.title),
    E('div', 'spotlight',
      E('div', 'spotcopy', tag('مجله نوا'), D('h1', {}, a.title), D('p', {}, a.summary)),
      E('div', 'spotlight-media', img(a.cover, a.slug, 'art', a.title))
    ),
    E('div', 'panel section', E('div', 'prose', a.body)),
    E('div', 'actions top-space', A('بازگشت به مجله', 'blog', 'button secondary'), A('مرور فروشگاه', 'catalog', 'button primary'))
  );
}

function staticPage(r) {
  const s = db.settings;
  const values = {
    faq: ['راهنمای خرید و سوالات متداول', faqRows(FAQs)],
    about: ['درباره ' + s.brand, E('p', 'prose', s.about || s.description)],
    terms: ['شرایط فروش و حریم خصوصی', D('div', 'stack',
      D('h2', {}, 'ضمانت و بازگشت وجه'),
      D('p', {}, 'شرایط هر بسته در خلاصه انتخاب و رسید سفارش درج می‌شود. اگر سوالی درباره ریجن یا روش فعال‌سازی دارید، پیش از سفارش از پشتیبانی بپرسید.'),
      A('ثبت درخواست پشتیبانی', 'tickets', 'textlink', 'ticket'),
      D('hr', { class: 'rule' }),
      D('h2', {}, 'شرایط استفاده'),
      E('p', 'prose', s.terms || 'شرایط فروش هنوز منتشر نشده است.'),
      D('hr', { class: 'rule' }),
      D('h2', {}, 'حریم خصوصی'),
      E('p', 'prose', s.privacy || 'سیاست حریم خصوصی هنوز منتشر نشده است.')
    )],
    contact: ['تماس و پشتیبانی', D('div', { class: 'stack' },
      D('p', {}, 'برای پیگیری سفارش، مشاوره انتخاب اشتراک اپل یا هوش مصنوعی، از حساب خود تیکت ثبت کنید تا مکالمه در همان پرونده باقی بماند.'),
      A('ورود به تیکت‌ها', 'tickets', 'button primary', 'ticket'),
      s.supportEmail && D('p', {}, 'ایمیل پشتیبانی: ', D('bdi', {}, s.supportEmail)),
      s.supportPhone && D('p', {}, 'شماره تماس: ', D('bdi', {}, s.supportPhone)),
      info('رمز عبور، کد یک‌بارمصرف، اطلاعات نشست و کلید API را هیچ‌گاه در پیام‌ها ارسال نکنید.')
    )]
  };
  const [name, body] = values[r];
  return D('div', {}, crumbs(name), head('راهنمای فروشگاه', name), E('div', 'panel', body));
}

function notFound() {
  return D('div', {}, head('۴۰۴', 'این صفحه پیدا نشد.'), empty('ممکن است نشانی تغییر کرده یا محصول از فروشگاه برداشته شده باشد.', A('بازگشت به صفحه اصلی', 'home', 'button primary')));
}

/* Admin Operations (preserved 100% for connected backend) */
const adminLabels = { summary: 'نمای کلی', products: 'محصولات', variants: 'بسته‌ها', categories: 'دسته‌بندی', articles: 'مقالات', orders: 'سفارش‌ها', tickets: 'تیکت‌ها', reviews: 'دیدگاه‌ها', settings: 'تنظیمات' };
const kindLabel = { products: 'محصول', variants: 'بسته', categories: 'دسته', articles: 'مقاله' };

async function adminEditor(k, obj) {
  const newOne = !obj, w = obj || {}, f = E('form', 'stack'), fields = [], numFields = [], boolFields = [];
  function add(key, title, el) { f.append(field(title, el)); fields.push(key); }
  function txt(key, title, opts = {}) { add(key, title, input(key, { value: w[key] ?? '', ...opts })); }
  function area(key, title, max, min = 0) { add(key, title, textArea(key, w[key] || '', { maxlength: max, required: min > 0, minlength: min || undefined })); }
  function toggle(key, title, def) { boolFields.push(key); f.append(D('label', { class: 'check' }, input(key, { type: 'checkbox', checked: w[key] ?? def }), title)); }
  if (k !== 'variants') txt('slug', 'شناسهٔ نشانی (مثال: apple-one)', { required: true, dir: 'ltr', pattern: '[a-z0-9]+(-[a-z0-9]+)*', maxlength: 100 });
  if (k === 'categories') {
    txt('name', 'نام دسته', { required: true, maxlength: 100 });
    txt('icon', 'نشانه کوتاه (ai, apple, gift, code, media, bundle)', { maxlength: 30 });
  }
  if (k === 'products') {
    const { categories } = await request('admin/categories');
    if (!categories.length) { toast('ابتدا یک دسته بسازید.'); return; }
    txt('name', 'نام محصول', { required: true, maxlength: 160 });
    add('categoryId', 'دسته‌بندی', select('categoryId', categories.map(i => [i.id, i.name]), w.categoryId ?? categories[0].id));
    numFields.push('categoryId');
    area('description', 'توضیحات', 6000);
    txt('icon', 'نشانه (اختیاری)', { maxlength: 30 });
    txt('image', 'مسیر تصویر (اختیاری، پیشنهاد: assets/art/...)', { dir: 'ltr', maxlength: 500 });
    toggle('featured', 'نمایش در ویترین منتخب', false);
  }
  if (k === 'variants') {
    const { products } = await request('admin/products');
    if (!products.length) { toast('ابتدا یک محصول بسازید.'); return; }
    add('productId', 'محصول', select('productId', products.map(i => [i.id, i.name]), w.productId ?? products[0].id));
    numFields.push('productId', 'price', 'listPrice');
    txt('name', 'نام بسته', { required: true, maxlength: 160 });
    txt('group', 'گروه بسته', { required: true, maxlength: 80, value: w.group || 'بسته‌های پایه' });
    txt('price', 'قیمت به تومان', { type: 'number', required: true, min: 1, max: 10000000000, step: 1, dir: 'ltr' });
    txt('listPrice', 'قیمت قبل از تخفیف به تومان (صفر برای بدون تخفیف)', { type: 'number', min: 0, max: 10000000000, step: 1, dir: 'ltr' });
    txt('accessType', 'نوع دسترسی', { maxlength: 100 });
    txt('duration', 'مدت اعتبار', { maxlength: 80 });
    txt('delivery', 'زمان تحویل', { maxlength: 100 });
    area('warranty', 'ضمانت و شرایط بازگشت وجه', 500);
    area('description', 'توضیحات بسته', 6000);
    area('terms', 'شرایط بسته', 6000);
    area('faq', 'پرسش‌ها و پاسخ‌های بسته', 6000);
  }
  if (k === 'articles') {
    txt('title', 'عنوان مقاله', { required: true, maxlength: 180 });
    area('summary', 'چکیده', 700);
    area('body', 'متن مقاله', 25000, 1);
    txt('cover', 'مسیر تصویر شاخص (اختیاری)', { dir: 'ltr', maxlength: 500 });
  }
  toggle('active', 'فعال / قابل نمایش', true);
  f.append(submit('ذخیره ' + kindLabel[k], 'admin-save'));
  wireForm(f, async (d) => {
    const b = {};
    for (const key of fields) b[key] = numFields.includes(key) ? Number(d[key]) : d[key];
    for (const key of boolFields) b[key] = f.elements.namedItem(key).checked;
    await request('admin/' + k + (newOne ? '' : '/' + w.id), newOne ? 'POST' : 'PATCH', b);
    dlg.close();
    await refresh();
    await render({ scroll: false });
    toast('تغییرات ذخیره شد.');
  });
  showDialog((newOne ? 'افزودن ' : 'ویرایش ') + kindLabel[k], f);
}

async function adminCatalog(k) {
  const r = await request('admin/' + k), arr = r[k] || [];
  const q = input('q', { type: 'search', placeholder: 'جستجو در این فهرست', 'aria-label': 'جستجو در فهرست مدیریت' });
  const list = E('div', 'list');
  const edit = w => adminEditor(k, w).catch(e => toast(e.message));
  function upd() {
    const matches = arr.filter(w => norm([w.name, w.title, w.slug, w.group].join(' ')).includes(norm(q.value)));
    list.replaceChildren(...(matches.length ? matches.map(w => E('div', 'linecard spread',
      E('div', 'flex1', D('h3', {}, w.name || w.title), hint([w.slug || w.group, k === 'variants' ? fmt(w.price) + ' تومان' : ''].filter(Boolean).join(' · '))),
      E('div', 'actions', tag(w.active ? 'فعال' : 'بایگانی'), btn('ویرایش', () => edit(w), 'secondary', 'edit', { 'aria-label': 'ویرایش ' + (w.name || w.title) }))
    )) : [empty('موردی پیدا نشد.')]));
  }
  q.oninput = upd;
  upd();
  return E('div', 'stack', E('div', 'spread', D('h2', {}, adminLabels[k]), btn('افزودن ' + kindLabel[k], () => edit(null), 'primary', 'plus', { 'data-testid': 'admin-add' })), q, list);
}

async function adminConfig() {
  const { settings: s } = await request('admin/settings');
  const f = E('form', 'stack',
    field('نام فروشگاه', input('brand', { value: s.brand, required: true, maxlength: 80 })),
    field('توضیح کوتاه', textArea('description', s.description, { maxlength: 400 })),
    field('ایمیل پشتیبانی', input('supportEmail', { type: 'email', dir: 'ltr', value: s.supportEmail || '', maxlength: 254 })),
    field('تلفن پشتیبانی', input('supportPhone', { type: 'tel', dir: 'ltr', value: s.supportPhone || '', maxlength: 40 })),
    field('درباره فروشگاه', textArea('about', s.about, { maxlength: 8000 })),
    field('شرایط فروش', textArea('terms', s.terms, { maxlength: 5000 })),
    field('حریم خصوصی', textArea('privacy', s.privacy, { maxlength: 5000 })),
    info('کلیدها و تنظیمات درگاه فقط روی سرور تنظیم می‌شوند، نه در مرورگر.'),
    submit('ذخیره تنظیمات')
  );
  wireForm(f, async (d) => { await request('admin/settings', 'PATCH', d); await refresh(); await render({ scroll: false }); toast('تنظیمات به‌روز شد.'); });
  return E('div', 'panel', D('h2', {}, 'تنظیمات فروشگاه'), f);
}

async function adminReviews(q) {
  const off = Number(offsetParam(q)), r = await request('admin/reviews?offset=' + off);
  return E('div', 'panel stack', D('h2', {}, 'مدیریت دیدگاه‌ها'),
    r.reviews.length ? r.reviews.map(x => E('div', 'linecard stack',
      E('div', 'spread', D('b', {}, x.name + ' · ' + fmt(x.rating) + ' از ۵'), status(x.status)),
      E('p', 'prose', x.body),
      E('div', 'actions', ['approved', 'rejected'].filter(s => s !== x.status).map(s => btn(s === 'approved' ? 'تأیید' : 'رد', async () => {
        try {
          await request('admin/reviews/' + x.id, 'PATCH', { status: s, expected: { body: x.body, rating: x.rating, status: x.status } });
          render({ scroll: false });
          toast('وضعیت دیدگاه ذخیره شد.');
        } catch (e) { toast(e.message); }
      }, 'secondary')))
    )) : empty('دیدگاهی برای بررسی وجود ندارد.'),
    pageLinks({ offset: off, hasMore: r.hasMore }, 'admin/reviews')
  );
}

async function admin(s, q) {
  if (!requireUser()) return loading();
  if (db.user.role !== 'admin') return E('div', 'error', 'این بخش مخصوص مدیر فروشگاه است.');
  const k = s[0] || 'summary';
  if (k === 'order') return orderDetail(s[1], true);
  if (k === 'ticket') return ticketDetail(s[1], true);
  if (!Object.hasOwn(adminLabels, k)) return notFound();
  const nav = E('nav', 'adminlinks', Object.entries(adminLabels).map(([v, n]) => A(n, v === 'summary' ? 'admin' : 'admin/' + v, 'chip ' + (k === v ? 'active' : ''))));
  let body;
  if (k === 'summary') {
    const { summary: a } = await request('admin/summary');
    body = D('div', {},
      E('div', 'stats', [['سفارش‌ها', a.orders], ['در انتظار پرداخت', a.pendingOrders], ['تیکت‌های باز', a.openTickets], ['محصولات', a.products]].map(([l, n]) => E('div', 'statbox', hint(l), D('strong', {}, fmt(n))))),
      E('div', 'panel section', sect('مبالغ ثبت‌شده'), E('div', 'summary-row', D('span', {}, 'پرداخت واقعی'), money(a.paidTotal)), E('div', 'summary-row', D('span', {}, 'پرداخت آزمایشی'), money(a.demoPaidTotal))),
      E('div', 'panel section', D('h3', {}, 'وضعیت فروشگاه'), hint('حالت درگاه: ' + (db.settings.paymentMode === 'demo' ? 'آزمایشی' : db.settings.paymentMode === 'provider' ? 'ارائه‌دهنده پرداخت' : 'غیرفعال')))
    );
  } else if (kindLabel[k]) body = await adminCatalog(k);
  else if (k === 'orders') body = await orderList(q, true);
  else if (k === 'tickets') body = await ticketList(q, true);
  else if (k === 'reviews') body = await adminReviews(q);
  else body = await adminConfig();
  return D('div', {}, crumbs(['حساب کاربری', 'account'], 'مدیریت'), head('مدیریت فروشگاه', 'میز کار عملیات'), nav, E('div', 'section', body));
}

/* Router & Render Pipeline */
function routeTitle(r) {
  return {
    sale: 'تخفیف‌های ویژه',
    best: 'پرفروش‌ترین‌ها',
    home: 'فروشگاه تخصصی اشتراک‌های هوش مصنوعی و اپل',
    catalog: 'کاتالوگ محصولات',
    product: findProduct(r.s[0])?.name,
    login: 'ورود به حساب',
    register: 'ثبت‌نام',
    cart: 'سبد خرید',
    orders: 'سفارش‌های من',
    order: 'جزئیات سفارش',
    tickets: 'تیکت‌ها',
    ticket: 'گفتگوی پشتیبانی',
    admin: 'مدیریت فروشگاه',
    blog: 'مجله و راهنمای خرید',
    article: db.articles.find(x => x.slug === r.s[0])?.title,
    faq: 'راهنما و سوالات متداول',
    terms: 'شرایط فروش و حریم خصوصی',
    contact: 'تماس و پشتیبانی',
    about: 'درباره ما',
    account: 'حساب کاربری'
  }[r.p] || 'فروشگاه';
}

function updateMetaDescription(r) {
  const m = document.querySelector('meta[name="description"]');
  if (!m) return;
  if (r.p === 'product') {
    const p = findProduct(r.s[0]);
    if (p) { m.content = p.description; return; }
  }
  if (r.p === 'article') {
    const a = db.articles.find(x => x.slug === r.s[0]);
    if (a) { m.content = a.summary; return; }
  }
  m.content = db.settings.description || 'فروشگاه تخصصی اشتراک‌های هوش مصنوعی و سرویس‌های اپل با تحویل سریع و فعال‌سازی بدون رمز.';
}

async function render(opts = {}) {
  const n = ++epoch;
  const r = route();
  if (dlg.open) dlg.close();
  runCleanups();
  document.title = routeTitle(r) + ' | ' + (db.settings.brand || 'نوا مارکت');
  updateMetaDescription(r);
  updateActiveNav();

  const asyncPage = ['order', 'orders', 'tickets', 'ticket', 'admin'].includes(r.p);
  if (asyncPage) MAIN.replaceChildren(loading());

  let pg;
  try {
    switch (r.p) {
      case 'sale':
      case 'best':
        pg = collectionPage(r.p);
        break;
      case 'home':
        pg = home();
        break;
      case 'catalog':
        pg = catalog(r.query);
        break;
      case 'product':
        pg = viewProduct(r.s[0]);
        break;
      case 'cart':
        pg = cartPage();
        break;
      case 'login':
      case 'register':
        pg = authPage(r.p);
        break;
      case 'account':
        pg = account();
        break;
      case 'orders':
        pg = await orderList(r.query);
        break;
      case 'order':
        pg = await orderDetail(r.s[0]);
        break;
      case 'tickets':
        pg = await ticketList(r.query);
        break;
      case 'ticket':
        pg = await ticketDetail(r.s[0]);
        break;
      case 'admin':
        pg = await admin(r.s, r.query);
        break;
      case 'blog':
        pg = blog();
        break;
      case 'article':
        pg = article(r.s[0]);
        break;
      case 'faq':
      case 'terms':
      case 'about':
      case 'contact':
        pg = staticPage(r.p);
        break;
      default:
        pg = notFound();
    }
  } catch (e) {
    pg = E('div', 'panel stack', D('h2', {}, 'نمایش صفحه ممکن نشد'), errorBox(e, () => render()), e.status === 401 && btn('ورود به حساب', () => { backTo = currentPath(); go('login'); }, 'primary'));
  }

  if (n !== epoch) return;
  MAIN.replaceChildren(pg);
  const nd = $('#mobile-menu');
  if (nd) {
    nd.classList.remove('open');
    document.querySelector('[aria-controls="mobile-menu"]')?.setAttribute('aria-expanded', 'false');
  }
  if (opts.focus !== false) MAIN.focus({ preventScroll: true });
  if (opts.scroll !== false) window.scrollTo({ top: 0, behavior: 'instant' });
}

window.addEventListener('hashchange', () => {
  if (!previewMode && location.pathname !== '/' && location.hash.startsWith('#/')) {
    history.replaceState(null, '', '/' + location.hash);
  }
  render();
});

document.querySelector('.skip')?.addEventListener('click', e => {
  e.preventDefault();
  MAIN.focus();
  MAIN.scrollIntoView();
});

window.addEventListener('pageshow', e => {
  if (e.persisted) location.reload();
});

window.addEventListener('storage', e => {
  if (e.key === 'nova:v1:cart') {
    cart = cleanCart(readLocal('cart', []));
    updateCartBadge();
    if (route().p === 'cart') render({ scroll: false, focus: false });
  }
});

(async function init() {
  try {
    await refresh();
    await render({ focus: false });
  } catch (e) {
    MAIN.replaceChildren(E('div', 'panel stack',
      D('h1', {}, 'فروشگاه در دسترس نیست'),
      errorBox(e, () => location.reload()),
      hint('این نسخه به داده‌های فروشگاه نیاز دارد. صفحه را از نشانی اصلی باز کنید.')
    ));
  }
})();
