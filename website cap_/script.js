/* =========================================================
   CAPSTYLE — منطق المتجر
   يقرأ الإعدادات (هوية/ألوان/خطوط/منتجات) من لوحة التحكم
   المحفوظة في localStorage ويطبّقها على الواجهة
   ========================================================= */

const STORE_KEY = 'capstyle_config';

/* ---------- الإعدادات الافتراضية ---------- */
const DEFAULT_CONFIG = {
  brand: {
    name: 'CAPSTYLE',
    whatsapp: '201000000000'
  },
  theme: {
    accent: '#e8542b',
    accentDark: '#c9431f',
    ink: '#14110f',
    cream: '#f7f2ea',
    card: '#ffffff',
    gold: '#f0a500',
    green: '#1f9d55',
    muted: '#6b6259',
    font: 'Cairo'
  },
  offer: {
    banner: 'عرض الإطلاق: خصم 30% على كل الكابات — ينتهي خلال',
    hours: 3
  },
  products: [
    {
      id: 1, name: 'كاب كلاسيك — أسود',
      desc: 'الأسود اللي بيلبس مع أي حاجة · قطن مُشطّ + تطريز مخفي',
      price: 249, oldPrice: 359,
      tag: 'الأكثر مبيعاً', tagType: 'hot',
      image: 'images/cap1.jpg',
      stock: 7, rating: 5, reviews: 2341
    },
    {
      id: 2, name: 'كاب تراكير — بيج',
      desc: 'شبكة خلفية تهوية عالية · مثالي لصيف مصر',
      price: 279, oldPrice: 399,
      tag: 'وصل جديد', tagType: 'new',
      image: 'images/cap2.jpg',
      stock: 12, rating: 5, reviews: 1102
    },
    {
      id: 3, name: 'كاب داد هات — كحلي',
      desc: 'قصّة Low-profile عصرية · تطريز نجمة صغيرة',
      price: 269, oldPrice: 385,
      tag: '-30%', tagType: '',
      image: 'images/cap3.jpg',
      stock: 5, rating: 5, reviews: 1876
    }
  ]
};

/* ---------- تحميل / حفظ الإعدادات ---------- */
function loadConfig(){
  try{
    const raw = localStorage.getItem(STORE_KEY);
    if(!raw) return structuredClone(DEFAULT_CONFIG);
    return Object.assign(structuredClone(DEFAULT_CONFIG), JSON.parse(raw));
  }catch(e){
    console.warn('تعذّر قراءة الإعدادات، تم استخدام الافتراضي', e);
    return structuredClone(DEFAULT_CONFIG);
  }
}
function saveConfig(cfg){
  localStorage.setItem(STORE_KEY, JSON.stringify(cfg));
}

let CONFIG = loadConfig();

/* ---------- تطبيق الهوية والألوان والخطوط ---------- */
function applyTheme(){
  const t = CONFIG.theme;
  const root = document.documentElement.style;
  root.setProperty('--accent', t.accent);
  root.setProperty('--accent-dark', t.accentDark);
  root.setProperty('--ink', t.ink);
  root.setProperty('--cream', t.cream);
  root.setProperty('--card', t.card);
  root.setProperty('--gold', t.gold);
  root.setProperty('--green', t.green);
  root.setProperty('--muted', t.muted);
  root.setProperty('--font', `'${t.font}',"Segoe UI",Tahoma,sans-serif`);

  // خط جوجل حسب الاختيار
  const id = 'dynamic-font';
  let link = document.getElementById(id);
  if(!link){
    link = document.createElement('link');
    link.id = id; link.rel = 'stylesheet';
    document.head.appendChild(link);
  }
  link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(t.font)}:wght@400;600;700;900&display=swap`;

  // اسم البراند
  document.querySelectorAll('[data-brand]').forEach(el=>{
    el.textContent = CONFIG.brand.name;
  });

  // شريط العرض العاجل
  const ut = document.getElementById('urgencyText');
  if(ut) ut.innerHTML = CONFIG.offer.banner + ' <b id="miniTimer">--:--:--</b> · توصيل مجاني لكل مصر';

  // واتساب
  const wa = document.getElementById('waBtn');
  if(wa) wa.href = `https://wa.me/${CONFIG.brand.whatsapp}`;
}

/* ---------- رسم المنتجات ---------- */
function money(n){ return Number(n).toLocaleString('en-US') + ' ج.م'; }

function renderProducts(){
  const grid = document.getElementById('productsGrid');
  if(!grid) return;
  if(!CONFIG.products.length){
    grid.innerHTML = '<div class="p-loading">لا توجد منتجات حالياً — أضف منتجات من لوحة التحكم</div>';
    return;
  }
  grid.innerHTML = CONFIG.products.map(p=>{
    const off = p.oldPrice > p.price ? Math.round((1 - p.price/p.oldPrice) * 100) : 0;
    const stars = '★'.repeat(p.rating) + '☆'.repeat(5 - p.rating);
    return `
    <div class="p-card reveal on">
      ${p.tag ? `<span class="p-tag ${p.tagType||''}">${p.tag}</span>` : ''}
      <div class="p-img"><img src="${p.image}" alt="${p.name}" loading="lazy"
        onerror="this.src='images/cap1.jpg'"></div>
      <div class="p-body">
        <div class="p-rate">${stars} <span>(${Number(p.reviews).toLocaleString('en-US')} تقييم)</span></div>
        <div class="p-name">${p.name}</div>
        <div class="p-desc">${p.desc}</div>
        <div class="p-price">
          <span class="now">${money(p.price)}</span>
          ${off ? `<span class="old">${money(p.oldPrice)}</span><span class="off">-${off}%</span>` : ''}
        </div>
        <button class="p-btn" data-name="${p.name}">
          <svg viewBox="0 0 24 24"><circle cx="9" cy="21" r="1.6"/><circle cx="19" cy="21" r="1.6"/>
          <path d="M2.5 3h2.2l2.4 12.2a1.6 1.6 0 0 0 1.6 1.3h9.1a1.6 1.6 0 0 0 1.6-1.3L21.5 7H6"/></svg>
          أضف للسلة
        </button>
        <div class="stock">بقي ${p.stock} قطع بس من المخزون ده</div>
      </div>
    </div>`;
  }).join('');

  grid.querySelectorAll('.p-btn').forEach(btn=>{
    btn.addEventListener('click', ()=> addToCart(btn, btn.dataset.name));
  });
}

/* ---------- إضافة للسلة + إشعار ---------- */
const CART_SVG = `<svg viewBox="0 0 24 24"><circle cx="9" cy="21" r="1.6"/><circle cx="19" cy="21" r="1.6"/>
  <path d="M2.5 3h2.2l2.4 12.2a1.6 1.6 0 0 0 1.6 1.3h9.1a1.6 1.6 0 0 0 1.6-1.3L21.5 7H6"/></svg>`;
const CHECK_SVG = `<svg viewBox="0 0 24 24"><path d="M4 12.5l5.5 5.5L20 6.5"/></svg>`;

function addToCart(btn, name){
  if(btn.classList.contains('added')) return;
  btn.classList.add('added');
  btn.innerHTML = CHECK_SVG + ' تمت الإضافة';
  const t = document.getElementById('toast');
  if(t){
    t.innerHTML = CHECK_SVG + `<span>${name} اتضاف للسلة</span>`;
    t.classList.add('show');
    setTimeout(()=> t.classList.remove('show'), 2600);
  }
  setTimeout(()=>{
    btn.classList.remove('added');
    btn.innerHTML = CART_SVG + ' أضف للسلة';
  }, 2200);
}

/* ---------- العدّاد التنازلي ---------- */
let dealEnd = 0;
function initTimer(){
  const hours = Math.max(1, Number(CONFIG.offer.hours) || 3);
  dealEnd = Date.now() + hours*3600*1000;
  tick();
  setInterval(tick, 1000);
}
function tick(){
  const d = Math.max(0, dealEnd - Date.now());
  const h = Math.floor(d/3600000), m = Math.floor(d%3600000/60000), s = Math.floor(d%60000/1000);
  const p = n => String(n).padStart(2,'0');
  const set = (id,v)=>{ const el = document.getElementById(id); if(el) el.textContent = v; };
  set('h', p(h)); set('m', p(m)); set('s', p(s));
  set('miniTimer', `${p(h)}:${p(m)}:${p(s)}`);
}

/* ---------- الأسئلة الشائعة ---------- */
function toggleQA(btn){
  const qa = btn.parentElement, ans = qa.querySelector('.ans');
  const open = qa.classList.contains('open');
  document.querySelectorAll('.qa.open').forEach(x=>{
    x.classList.remove('open');
    x.querySelector('.ans').style.maxHeight = 0;
  });
  if(!open){
    qa.classList.add('open');
    ans.style.maxHeight = ans.scrollHeight + 'px';
  }
}

/* ---------- ظهور الأقسام عند التمرير ---------- */
function initReveal(){
  const io = new IntersectionObserver(es=>{
    es.forEach(e=>{
      if(e.isIntersecting){ e.target.classList.add('on'); io.unobserve(e.target); }
    });
  },{threshold:.12});
  document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
}

/* ---------- تشغيل ---------- */
document.addEventListener('DOMContentLoaded', ()=>{
  applyTheme();
  renderProducts();
  initTimer();
  initReveal();
  document.querySelectorAll('.qa button').forEach(b=>{
    b.addEventListener('click', ()=> toggleQA(b));
  });
});
