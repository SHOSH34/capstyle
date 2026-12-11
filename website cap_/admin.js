/* =========================================================
   CAPSTYLE — منطق لوحة التحكم
   يقرأ ويكتب نفس مفتاح الإعدادات (capstyle_config) في localStorage
   اللي يقرأ منه المتجر index.html
   ========================================================= */

const STORE_KEY = 'capstyle_config';

/* نفس الإعدادات الافتراضية الموجودة في script.js */
const DEFAULT_CONFIG = {
  brand: { name:'CAPSTYLE', whatsapp:'201000000000' },
  theme: {
    accent:'#e8542b', accentDark:'#c9431f', ink:'#14110f', cream:'#f7f2ea',
    card:'#ffffff', gold:'#f0a500', green:'#1f9d55', muted:'#6b6259', font:'Cairo'
  },
  offer: { banner:'عرض الإطلاق: خصم 30% على كل الكابات — ينتهي خلال', hours:3 },
  products: [
    { id:1, name:'كاب كلاسيك — أسود',
      desc:'الأسود اللي بيلبس مع أي حاجة · قطن مُشطّ + تطريز مخفي',
      price:249, oldPrice:359, tag:'الأكثر مبيعاً', tagType:'hot',
      image:'images/cap1.jpg', stock:7, rating:5, reviews:2341 },
    { id:2, name:'كاب تراكير — بيج',
      desc:'شبكة خلفية تهوية عالية · مثالي لصيف مصر',
      price:279, oldPrice:399, tag:'وصل جديد', tagType:'new',
      image:'images/cap2.jpg', stock:12, rating:5, reviews:1102 },
    { id:3, name:'كاب داد هات — كحلي',
      desc:'قصّة Low-profile عصرية · تطريز نجمة صغيرة',
      price:269, oldPrice:385, tag:'-30%', tagType:'',
      image:'images/cap3.jpg', stock:5, rating:5, reviews:1876 }
  ]
};

/* ---------- الحالة ---------- */
let cfg = loadConfig();
let editingId = null;

function loadConfig(){
  try{
    const raw = localStorage.getItem(STORE_KEY);
    if(!raw) return structuredClone(DEFAULT_CONFIG);
    return Object.assign(structuredClone(DEFAULT_CONFIG), JSON.parse(raw));
  }catch(e){
    return structuredClone(DEFAULT_CONFIG);
  }
}
function persist(){
  localStorage.setItem(STORE_KEY, JSON.stringify(cfg));
}

/* ---------- أدوات ---------- */
const $ = id => document.getElementById(id);
function toast(msg){
  const t = $('aToast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._tm);
  t._tm = setTimeout(()=> t.classList.remove('show'), 2600);
}

/* ---------- التنقل بين التبويبات ---------- */
document.querySelectorAll('.tab').forEach(tab=>{
  tab.addEventListener('click', ()=>{
    document.querySelectorAll('.tab').forEach(t=>t.classList.remove('active'));
    document.querySelectorAll('.panel').forEach(p=>p.classList.remove('active'));
    tab.classList.add('active');
    $('panel-'+tab.dataset.tab).classList.add('active');
  });
});

/* =========================================================
   تبويب المنتجات
   ========================================================= */
function renderTable(){
  const body = $('productsBody');
  if(!cfg.products.length){
    body.innerHTML = '<tr><td colspan="6" class="empty-row">لا توجد منتجات — اضغط "منتج جديد" للإضافة</td></tr>';
    return;
  }
  body.innerHTML = cfg.products.map(p=>`
    <tr>
      <td><img class="t-img" src="${p.image}" alt="" onerror="this.style.background='#ddd';this.removeAttribute('src')"></td>
      <td class="t-name"><b>${p.name}</b><small>${p.desc||''}</small></td>
      <td class="t-price">${p.price} ج.م</td>
      <td class="t-old">${p.oldPrice ? p.oldPrice+' ج.م' : '—'}</td>
      <td><span class="stock-pill ${p.stock<=7?'low':''}">${p.stock} قطعة</span></td>
      <td>
        <div class="row-acts">
          <button class="icon-btn" title="تعديل" onclick="editProduct(${p.id})">
            <svg viewBox="0 0 24 24"><path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>
          </button>
          <button class="icon-btn del" title="حذف" onclick="deleteProduct(${p.id})">
            <svg viewBox="0 0 24 24"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>
          </button>
        </div>
      </td>
    </tr>`).join('');
}

function openForm(){
  $('formCard').hidden = false;
  $('formCard').scrollIntoView({behavior:'smooth', block:'center'});
}
function closeForm(){
  $('formCard').hidden = true;
  editingId = null;
  ['fName','fDesc','fTag','fPrice','fOldPrice','fImage','fStock','fReviews'].forEach(id=> $(id).value='');
  $('fTagType').value=''; $('fRating').value=5; $('fPreview').src='';
  $('priceHint').textContent='الخصم: —';
}
function updatePriceHint(){
  const p = +$('fPrice').value, o = +$('fOldPrice').value;
  $('priceHint').textContent = (o>p && p>0)
    ? 'الخصم: ' + Math.round((1-p/o)*100) + '%'
    : 'الخصم: —';
}
$('fPrice').addEventListener('input', updatePriceHint);
$('fOldPrice').addEventListener('input', updatePriceHint);
$('fImage').addEventListener('input', ()=>{ $('fPreview').src = $('fImage').value; });

function editProduct(id){
  const p = cfg.products.find(x=>x.id===id);
  if(!p) return;
  editingId = id;
  $('formTitle').textContent = 'تعديل المنتج: ' + p.name;
  $('fName').value=p.name; $('fDesc').value=p.desc||'';
  $('fPrice').value=p.price; $('fOldPrice').value=p.oldPrice||'';
  $('fTag').value=p.tag||''; $('fTagType').value=p.tagType||'';
  $('fImage').value=p.image; $('fPreview').src=p.image;
  $('fStock').value=p.stock; $('fRating').value=p.rating||5; $('fReviews').value=p.reviews||0;
  updatePriceHint();
  openForm();
}
function deleteProduct(id){
  const p = cfg.products.find(x=>x.id===id);
  if(!confirm(`حذف المنتج "${p.name}"؟`)) return;
  cfg.products = cfg.products.filter(x=>x.id!==id);
  persist(); renderTable();
  toast('تم حذف المنتج');
}

$('btnAddNew').addEventListener('click', ()=>{
  editingId = null;
  $('formTitle').textContent = 'منتج جديد';
  closeForm(); openForm();
  $('formTitle').textContent = 'منتج جديد';
});
$('btnCancelForm').addEventListener('click', closeForm);

$('btnSaveProduct').addEventListener('click', ()=>{
  const name = $('fName').value.trim();
  const price = +$('fPrice').value;
  if(!name){ toast('اكتب اسم المنتج أولاً'); $('fName').focus(); return; }
  if(!price || price<=0){ toast('اكتب سعراً صحيحاً'); $('fPrice').focus(); return; }

  const data = {
    name,
    desc: $('fDesc').value.trim(),
    price,
    oldPrice: +$('fOldPrice').value || 0,
    tag: $('fTag').value.trim(),
    tagType: $('fTagType').value,
    image: $('fImage').value.trim() || 'images/cap1.jpg',
    stock: +$('fStock').value || 0,
    rating: Math.min(5, Math.max(1, +$('fRating').value || 5)),
    reviews: +$('fReviews').value || 0
  };

  if(editingId){
    const p = cfg.products.find(x=>x.id===editingId);
    Object.assign(p, data);
    toast('تم تعديل المنتج');
  }else{
    const newId = cfg.products.reduce((m,p)=>Math.max(m,p.id),0) + 1;
    cfg.products.push({id:newId, ...data});
    toast('تمت إضافة المنتج');
  }
  persist(); renderTable(); closeForm();
});

/* =========================================================
   تبويب الهوية والألوان
   ========================================================= */
function bindText(inputId, setter){
  $(inputId).addEventListener('input', e=>{
    setter(e.target.value);
    persist();
  });
}
bindText('iName', v=> cfg.brand.name = v || 'CAPSTYLE');
bindText('iWhats', v=> cfg.brand.whatsapp = v.replace(/\D/g,''));

const COLOR_BINDINGS = [
  ['cAccent','accent'], ['cAccentDark','accentDark'], ['cInk','ink'],
  ['cCream','cream'], ['cCard','card'], ['cGold','gold'],
  ['cGreen','green'], ['cMuted','muted']
];
COLOR_BINDINGS.forEach(([inputId, key])=>{
  const el = $(inputId);
  el.value = cfg.theme[key];
  el.addEventListener('input', ()=>{
    cfg.theme[key] = el.value;
    applyLiveTheme();
    persist();
  });
});

function applyLiveTheme(){
  const t = cfg.theme, root = document.documentElement.style;
  root.setProperty('--accent', t.accent);
  root.setProperty('--accent-dark', t.accentDark);
  root.setProperty('--ink', t.ink);
  root.setProperty('--cream', t.cream);
  root.setProperty('--card', t.card);
  root.setProperty('--gold', t.gold);
  root.setProperty('--green', t.green);
  root.setProperty('--muted', t.muted);
}

/* =========================================================
   تبويب الخطوط
   ========================================================= */
const fontSel = $('fFont');
fontSel.value = cfg.theme.font;
function applyFont(){
  const f = fontSel.value;
  cfg.theme.font = f;
  document.documentElement.style.setProperty('--font', `'${f}',"Segoe UI",Tahoma,sans-serif`);
  let link = document.getElementById('adminFont');
  if(!link){
    link = document.createElement('link');
    link.id='adminFont'; link.rel='stylesheet';
    document.head.appendChild(link);
  }
  link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(f)}:wght@400;600;700;900&display=swap`;
  persist();
}
fontSel.addEventListener('change', applyFont);

$('fPreviewSize').addEventListener('change', e=>{
  $('fontPreview').style.fontSize = e.target.value + 'px';
});

/* =========================================================
   تبويب العرض
   ========================================================= */
$('oBanner').value = cfg.offer.banner;
$('oBanner').addEventListener('input', e=>{
  cfg.offer.banner = e.target.value;
  persist();
});
$('oHours').value = cfg.offer.hours;
$('oHours').addEventListener('input', e=>{
  const v = Math.min(168, Math.max(1, +e.target.value || 1));
  cfg.offer.hours = v;
  const h = String(v).padStart(2,'0');
  $('timerDemo').textContent = `${h}:00:00`;
  persist();
});
(function initDemo(){
  const h = String(cfg.offer.hours).padStart(2,'0');
  $('timerDemo').textContent = `${h}:00:00`;
})();

/* =========================================================
   الحفظ والإعادة الضبط
   ========================================================= */
$('btnSave').addEventListener('click', ()=>{
  persist();
  toast('تم الحفظ بنجاح — افتح المتجر لترى التغييرات');
});

$('btnReset').addEventListener('click', ()=>{
  if(!confirm('سيتم مسح كل تعديلاتك وإرجاع المنتجات والألوان والهوية للأصل. متأكد؟')) return;
  cfg = structuredClone(DEFAULT_CONFIG);
  persist();
  location.reload();
});

/* ---------- تشغيل ---------- */
renderTable();
applyLiveTheme();
applyFont();
