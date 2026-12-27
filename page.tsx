 "use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Search, ShoppingBag, UserRound, ArrowLeft, ShieldCheck, Zap, Headphones, Star, Menu, X, Check } from "lucide-react";

type Product = { id: number; title: string; category: string; price: number; oldPrice?: number; description: string; color: string; icon: string; tag?: string };

const products: Product[] = [
  { id: 1, title: "باقة قوالب إنستغرام", category: "قوالب وتصاميم", price: 3500, oldPrice: 5000, description: "30 قالباً قابلاً للتعديل للمشاريع والمتاجر.", color: "blue", icon: "▧", tag: "الأكثر مبيعاً" },
  { id: 2, title: "قالب سيرة ذاتية احترافي", category: "قوالب وتصاميم", price: 2000, description: "تصميم عربي وإنجليزي قابل للتخصيص.", color: "sand", icon: "▤" },
  { id: 3, title: "منظم المهام الأسبوعي", category: "ملفات رقمية", price: 2500, description: "ملف PDF لتنظيم الدراسة والعمل.", color: "green", icon: "▦", tag: "جديد" },
  { id: 4, title: "كتاب بناء نفسك", category: "كتب إلكترونية", price: 3000, description: "دليل رقمي للتطوير وبناء العادات.", color: "rose", icon: "▣" },
];

const categories = ["الكل", "قوالب وتصاميم", "كتب إلكترونية", "ملفات رقمية", "خدمات"];

export default function Home() {
  const [active, setActive] = useState("الكل");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<number[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const filtered = useMemo(() => products.filter(p =>
    (active === "الكل" || p.category === active) &&
    (p.title.includes(search.trim()) || p.description.includes(search.trim()))
  ), [active, search]);

  const addToCart = (id: number) => setCart(current => current.includes(id) ? current : [...current, id]);
  const money = (n: number) => `${n.toLocaleString("ar")} ر.ي`;

  return (
    <main>
      <header className="site-header">
        <div className="container header-inner">
          <a className="brand" href="#" aria-label="نَسَق الرئيسية">
            <span className="brand-mark">ن</span>
            <span className="brand-copy"><strong>نَسَق</strong><small>NASAQ</small></span>
          </a>
          <nav className={menuOpen ? "nav nav-open" : "nav"}>
            <a className="nav-active" href="#">الرئيسية</a><a href="#store">المتجر</a><a href="#categories">الأقسام</a><a href="#why">من نحن</a><a href="#footer">تواصل معنا</a>
          </nav>
          <div className="header-actions">
            <button className="icon-btn cart-btn" aria-label="سلة المشتريات" onClick={() => alert(`عدد المنتجات في السلة: ${cart.length}`)}><ShoppingBag size={19}/><span>{cart.length}</span></button>
            <button className="login-btn" onClick={() => alert("سيتم تفعيل تسجيل الحسابات في المرحلة القادمة.")}><UserRound size={17}/> دخول</button>
            <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="القائمة">{menuOpen ? <X/> : <Menu/>}</button>
          </div>
        </div>
      </header>

      <section className="hero container">
        <div className="hero-copy">
          <span className="eyebrow"><span className="eyebrow-dot"/> وجهتك للمنتجات الرقمية</span>
          <h1>كل شيء رقمي،<br/><em>في مكان واحد.</em></h1>
          <p>اكتشف قوالب وتصاميم وكتباً وملفات رقمية تساعدك على إنجاز أعمالك بطريقة أسهل وأذكى.</p>
          <div className="hero-actions"><a href="#store" className="primary-btn">تصفح المتجر <ArrowLeft size={18}/></a><a href="#categories" className="text-link">اكتشف الأقسام</a></div>
          <div className="hero-proof"><div className="avatars"><i>ن</i><i>م</i><i>ر</i></div><span>منتجات رقمية مختارة بعناية</span><span className="proof-stars">★★★★★</span></div>
        </div>
        <div className="hero-art">
          <div className="art-grid"/>
          <div className="floating-card float-top"><span className="mini-icon">✦</span><div><b>أفكار تصنع الفرق</b><small>ابدأ مشروعك بإبداع</small></div></div>
          <div className="laptop">
            <div className="laptop-screen">
              <div className="screen-top"><span/><span/><span/></div>
              <div className="screen-content"><div className="screen-sidebar"><b>نَسَق</b><i/><i/><i/><i/></div><div className="screen-main"><small>اكتشف مجموعتنا</small><strong>مساحة لأفكارك<br/>الرقمية</strong><div className="screen-tiles"><i/><i/><i/></div></div></div>
            </div><div className="laptop-base"/>
          </div>
          <div className="floating-card float-bottom"><span className="download-icon">↓</span><div><b>تحميل فوري</b><small>منتجاتك تصلك بسهولة</small></div><Check size={17} className="check"/>
          </div>
          <div className="blue-orb"/>
        </div>
      </section>

      <section className="trust-strip container">
        <div><ShieldCheck/><span><b>تجربة موثوقة</b><small>تسوق بثقة ووضوح</small></span></div>
        <div><Zap/><span><b>وصول سريع</b><small>استلم ملفاتك بعد تأكيد الطلب</small></span></div>
        <div><Headphones/><span><b>دعم ومساعدة</b><small>نحن هنا لخدمتك</small></span></div>
      </section>

      <section className="section container" id="categories">
        <div className="section-heading"><div><span className="eyebrow">تصفح حسب اهتمامك</span><h2>أقسام <em>نَسَق</em></h2></div><a href="#store" className="view-all">عرض كل المنتجات <ArrowLeft size={16}/></a></div>
        <div className="category-grid">
          <button onClick={() => {setActive("قوالب وتصاميم"); document.getElementById("store")?.scrollIntoView({behavior:"smooth"});}} className="category-card cat-blue"><span className="category-symbol">▧</span><b>قوالب وتصاميم</b><small>قوالب جاهزة قابلة للتعديل</small><ArrowLeft/></button>
          <button onClick={() => {setActive("كتب إلكترونية"); document.getElementById("store")?.scrollIntoView({behavior:"smooth"});}} className="category-card cat-sand"><span className="category-symbol">▣</span><b>كتب إلكترونية</b><small>اقرأ وتعلّم واكتشف</small><ArrowLeft/></button>
          <button onClick={() => {setActive("ملفات رقمية"); document.getElementById("store")?.scrollIntoView({behavior:"smooth"});}} className="category-card cat-green"><span className="category-symbol">▦</span><b>ملفات رقمية</b><small>أدوات تساعدك في يومك</small><ArrowLeft/></button>
          <button onClick={() => setActive("خدمات")} className="category-card cat-gray"><span className="category-symbol">✳</span><b>خدمات إبداعية</b><small>حلول رقمية لأعمالك</small><ArrowLeft/></button>
        </div>
      </section>

      <section className="section store-section" id="store"><div className="container">
        <div className="section-heading"><div><span className="eyebrow">اختياراتنا لك</span><h2>أحدث <em>المنتجات</em></h2></div><div className="search-box"><Search size={18}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="ابحث عن منتج..."/></div></div>
        <div className="filters">{categories.map(c=><button key={c} className={active===c?"filter active-filter":"filter"} onClick={()=>setActive(c)}>{c}</button>)}</div>
        <div className="product-grid">{filtered.length ? filtered.map(p=><article className="product-card" key={p.id}>
          <div className={`product-art ${p.color}`}><span className="product-art-icon">{p.icon}</span><span className="product-art-name">نَسَق <small>DIGITAL GOODS</small></span>{p.tag && <span className="product-tag">{p.tag}</span>}</div>
          <div className="product-info"><span className="product-category">{p.category}</span><h3>{p.title}</h3><p>{p.description}</p><div className="product-bottom"><div className="price">{money(p.price)}{p.oldPrice && <del>{money(p.oldPrice)}</del>}</div><button className={cart.includes(p.id)?"add-btn added":"add-btn"} onClick={()=>addToCart(p.id)}>{cart.includes(p.id)?<Check size={17}/>:<ShoppingBag size={17}/>}</button></div></div>
        </article>) : <div className="empty-state">لا توجد منتجات مطابقة حالياً.</div>}</div>
      </div></section>

      <section className="why-section container" id="why"><div className="why-copy"><span className="eyebrow light-eyebrow">لماذا نَسَق؟</span><h2>أفكارك تستحق<br/>بداية <em>أفضل.</em></h2><p>نجمع لك المنتجات الرقمية والخدمات الإبداعية في تجربة واحدة بسيطة، واضحة، ومصممة لتوفر وقتك.</p><a href="#store" className="light-btn">اكتشف المتجر <ArrowLeft size={17}/></a></div><div className="why-points"><div><span>01</span><b>منتجات مختارة</b><small>محتوى رقمي عملي بعناية</small></div><div><span>02</span><b>تجربة سهلة</b><small>تصفح واطلب بخطوات واضحة</small></div><div><span>03</span><b>دعم ومتابعة</b><small>مساعدة عند الحاجة</small></div><div><span>04</span><b>تحديث مستمر</b><small>منتجات وأفكار جديدة باستمرار</small></div></div></section>

      <footer id="footer"><div className="container footer-inner"><a className="brand footer-brand" href="#"><span className="brand-mark">ن</span><span className="brand-copy"><strong>نَسَق</strong><small>NASAQ</small></span></a><p>كل شيء رقمي، في مكان واحد.</p><span>© {new Date().getFullYear()} نَسَق. جميع الحقوق محفوظة.</span></div></footer>
    </main>
  );
}
