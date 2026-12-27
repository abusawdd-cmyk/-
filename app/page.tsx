
"use client";

import { useMemo, useState } from "react";
import { supabase } from "../lib/supabase";
import {
  Search, ShoppingBag, Menu, ArrowLeft, BookOpen, Palette,
  FileText, LayoutTemplate, ShieldCheck, Zap, Headphones,
  X, Plus, Minus, Trash2, Upload, CreditCard
} from "lucide-react";

const products = [
  {id:1,title:"رواية نبض الحقيقة (PDF رقمي)",category:"كتب وروايات",price:35,old:0,tag:"الأكثر طلباً",icon:"نبض الحقيقة",tone:"blue"},
  {id:2,title:"ملخص التفكير السريع والبطيء",category:"ملخصات",price:25,old:0,tag:"مختصر مفيد",icon:"التفكير السريع",tone:"sand"},
  {id:3,title:"حزمة قوالب إعلانات إنستقرام (Canva)",category:"قوالب إعلانية",price:90,old:120,tag:"عرض خاص",icon:"قوالب إعلانية",tone:"dark"},
  {id:4,title:"قالب عرض تقديمي احترافي PPT",category:"قوالب عروض",price:40,old:0,tag:"40 شريحة",icon:"Presentation",tone:"mint"},
  {id:5,title:"أسرار العقل العميق - رواية رقمية",category:"كتب وروايات",price:45,old:0,tag:"جديد",icon:"أسرار العقل",tone:"sand"},
  {id:6,title:"رواية أفق جديد PDF",category:"كتب وروايات",price:29,old:0,tag:"رواية جديدة",icon:"أفق جديد",tone:"blue"}
];

const categories = [
  {name:"كتب وروايات",desc:"روايات وكتب رقمية",icon:BookOpen},
  {name:"ملخصات",desc:"ملخصات تعليمية وعملية",icon:FileText},
  {name:"قوالب إعلانية",desc:"قوالب جاهزة للتعديل",icon:Palette},
  {name:"قوالب عروض",desc:"عروض تقديمية وملفات",icon:LayoutTemplate}
];

type Line = {id:number;qty:number};

const money = (n:number) =>
  `${n.toFixed(2).replace(/\.00$/,"").replace(/(\.\d)0$/,"$1")} ر.س`;

export default function Home() {
  const [query,setQuery] = useState("");
  const [category,setCategory] = useState("الكل");
  const [cart,setCart] = useState<Line[]>([]);
  const [menuOpen,setMenuOpen] = useState(false);
  const [cartOpen,setCartOpen] = useState(false);
  const [checkoutOpen,setCheckoutOpen] = useState(false);
  const [customerName,setCustomerName] = useState("");
  const [phone,setPhone] = useState("");
  const [paymentMethod,setPaymentMethod] = useState("الكريمي");
  const [depositorName,setDepositorName] = useState("");
  const [receipt,setReceipt] = useState<File|null>(null);
  const [notice,setNotice] = useState("");
  const [loading,setLoading] = useState(false);

  const filtered = useMemo(
    () => products.filter(p =>
      (category==="الكل" || p.category===category) &&
      p.title.toLowerCase().includes(query.toLowerCase())
    ),
    [query,category]
  );

  const details = cart.map(l => ({
    ...l,
    product:products.find(p=>p.id===l.id)!
  }));

  const count = cart.reduce((s,l)=>s+l.qty,0);
  const total = details.reduce((s,l)=>s+l.product.price*l.qty,0);

  function add(id:number) {
    setCart(c=>c.some(x=>x.id===id)
      ? c.map(x=>x.id===id?{...x,qty:x.qty+1}:x)
      : [...c,{id,qty:1}]
    );
    setNotice("تمت إضافة المنتج للسلة");
    setTimeout(()=>setNotice(""),1800);
  }

  function qty(id:number,d:number) {
    setCart(c=>c.map(x=>x.id===id?{...x,qty:x.qty+d}:x).filter(x=>x.qty>0));
  }

  async function send(e:React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!cart.length || !receipt) {
      setNotice("أضف منتجاً وارفق إيصال التحويل");
      return;
    }

    if (receipt.size > 5 * 1024 * 1024) {
      setNotice("حجم الإيصال يجب ألا يتجاوز 5 ميجابايت");
      return;
    }

    setLoading(true);

    try {
      const {data:{user},error:authError} = await supabase.auth.getUser();

      if (authError || !user) {
        setNotice("سجل الدخول أولاً لإرسال الطلب");
        window.location.href = "/login";
        return;
      }

      const safeName = receipt.name.replace(/[^a-zA-Z0-9.-]/g,"_");
      const filePath = `${user.id}/${Date.now()}-${safeName}`;

      const {error:uploadError} = await supabase.storage
        .from("receipts")
        .upload(filePath,receipt,{upsert:false});

      if (uploadError) throw uploadError;

      const {error:orderError} = await supabase.from("orders").insert({
        user_id:user.id,
        customer_name:customerName,
        customer_phone:phone,
        items:details.map(x=>({
          id:x.id,
          title:x.product.title,
          qty:x.qty,
          price:x.product.price
        })),
        total,
        currency:"SAR",
        payment_method:paymentMethod,
        payment_status:"pending",
        receipt_url:filePath
      });

      if (orderError) {
        await supabase.storage.from("receipts").remove([filePath]);
        throw orderError;
      }

      setCart([]);
      setCheckoutOpen(false);
      setCustomerName("");
      setPhone("");
      setDepositorName("");
      setReceipt(null);
      setNotice("تم إرسال طلبك بنجاح، وهو الآن قيد المراجعة.");

    } catch (error) {
      setNotice(error instanceof Error ? error.message : "حدث خطأ أثناء إرسال الطلب");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main>
      <header className="header">
        <div className="container nav">
          <a className="brand" href="#">
            <span className="brand-mark">ن</span>
            <span><b>نَسَق</b><small>NASAQ</small></span>
          </a>

          <nav className={menuOpen?"nav-links open":"nav-links"}>
            <a href="#home">الرئيسية</a>
            <a href="#store">المتجر</a>
            <a href="#categories">الأقسام</a>
            <a href="#about">عن نَسَق</a>
          </nav>

          <div className="nav-actions">
            <button className="icon-btn" onClick={()=>setCartOpen(true)}>
              <ShoppingBag size={19}/>
              <span>السلة</span>
              {count>0&&<i>{count}</i>}
            </button>
            <a className="login-btn" href="/login">تسجيل الدخول</a>
            <button className="mobile-menu" onClick={()=>setMenuOpen(!menuOpen)}>
              <Menu/>
            </button>
          </div>
        </div>
      </header>

      <section className="hero" id="home">
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="eyebrow"><span/> وجهتك للمنتجات الرقمية</div>
            <h1>منصتك المتكاملة<br/><em>للمنتجات الرقمية</em></h1>
            <p>كتب، روايات، ملخصات تعليمية، وقوالب إعلانية وتصميمية جاهزة للتحميل الفوري.</p>
            <div className="hero-actions">
              <a href="#store" className="primary-btn">تصفح المنتجات <ArrowLeft size={18}/></a>
              <a href="#categories" className="text-link">تحميل فوري وآمن 100%</a>
            </div>
            <div className="hero-note"><ShieldCheck size={17}/> منتجات رقمية سهلة الوصول بعد إتمام الطلب</div>
          </div>

          <div className="hero-art">
            <div className="art-card back-card">
              <span className="art-mini">N.</span>
              <div className="art-lines"><i/><i/><i/></div>
            </div>
            <div className="art-card front-card">
              <div className="art-top"><span>NASAQ / DIGITAL</span><span>01 — 04</span></div>
              <div className="art-symbol">ن</div>
              <div className="art-bottom">
                <b>كل شيء رقمي،<br/>في مكان واحد.</b>
                <span>اكتشف مساحتك الرقمية</span>
              </div>
            </div>
            <div className="floating-chip chip-one">قوالب جاهزة</div>
            <div className="floating-chip chip-two">ملفات رقمية</div>
            <div className="art-orbit"/>
          </div>
        </div>
        <div className="hero-foot container">
          <span>01 / اكتشف</span><span className="foot-line"/><span>مساحة رقمية تصنع الفرق</span>
        </div>
      </section>

      <section className="section container" id="categories">
        <div className="section-heading">
          <div><span className="kicker">تسوّق حسب اهتمامك</span><h2>أقسام صُممت لاحتياجك</h2></div>
          <a href="#store" className="view-all">عرض كل المنتجات <ArrowLeft size={16}/></a>
        </div>
        <div className="category-grid">
          {categories.map((c,i)=>{
            const I=c.icon;
            return (
              <a className="category-card" href="#store" key={c.name} onClick={()=>setCategory(c.name)}>
                <span className="cat-number">0{i+1}</span>
                <span className="cat-icon"><I size={23}/></span>
                <b>{c.name}</b><small>{c.desc}</small>
                <ArrowLeft className="cat-arrow" size={18}/>
              </a>
            );
          })}
        </div>
      </section>

      <section className="section store-section" id="store">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="kicker">مختارة بعناية</span>
              <h2>منتجات تستحق وقتك</h2>
              <p className="section-sub">ابدأ بشيء مفيد، واترك الباقي على إبداعك.</p>
            </div>
            <div className="search-box">
              <Search size={18}/>
              <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="ابحث عن منتج..."/>
            </div>
          </div>

          <div className="filters">
            {["الكل","كتب وروايات","ملخصات","قوالب إعلانية","قوالب عروض"].map(c=>(
              <button key={c} className={category===c?"filter active":"filter"} onClick={()=>setCategory(c)}>{c}</button>
            ))}
          </div>

          <div className="product-grid">
            {filtered.map(p=>(
              <article className="product-card" key={p.id}>
                <div className={`product-visual ${p.tone}`}>
                  <span className="product-code">NASAQ / {String(p.id).padStart(2,"0")}</span>
                  <strong>{p.icon}</strong>
                  <span className="visual-caption">DIGITAL PRODUCT</span>
                  {p.tag&&<label>{p.tag}</label>}
                </div>
                <div className="product-info">
                  <small>{p.category}</small>
                  <h3>{p.title}</h3>
                  <div className="product-bottom">
                    <div className="price">
                      <b>{money(p.price)}</b>
                      {p.old>0&&<del>{money(p.old)}</del>}
                    </div>
                    <button onClick={()=>add(p.id)} aria-label="أضف للسلة"><ShoppingBag size={17}/></button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="benefits container" id="about">
        <div className="benefit-title">
          <span className="kicker">لماذا نَسَق؟</span>
          <h2>تجربة رقمية<br/>أوضح وأسهل.</h2>
        </div>
        <div className="benefit"><Zap/><b>وصول سريع</b><p>منتجات رقمية مصممة لتكون قريبة منك وسهلة الاستخدام.</p></div>
        <div className="benefit"><ShieldCheck/><b>اختيارات مدروسة</b><p>نركز على الجودة والفائدة بدل كثرة الخيارات بلا داعٍ.</p></div>
        <div className="benefit"><Headphones/><b>دعم ومساعدة</b><p>مساحة واضحة للتواصل والاستفسار عن المنتجات والطلبات.</p></div>
      </section>

      <footer>
        <div className="container footer-inner">
          <a className="brand footer-brand" href="#">
            <span className="brand-mark">ن</span>
            <span><b>نَسَق</b><small>NASAQ</small></span>
          </a>
          <p>كل شيء رقمي، في مكان واحد.</p>
          <span>© 2026 نَسَق. جميع الحقوق محفوظة.</span>
        </div>
      </footer>

      {notice&&<div className="toast">{notice}</div>}

      {cartOpen&&(
        <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setCartOpen(false)}}>
          <section className="checkout-panel" dir="rtl">
            <div className="panel-head">
              <div><span className="kicker">مشترياتك</span><h2>سلة التسوق</h2></div>
              <button className="close-btn" onClick={()=>setCartOpen(false)}><X/></button>
            </div>

            {!details.length ? (
              <div className="cart-empty">
                <ShoppingBag size={34}/><b>السلة فارغة</b>
                <p>أضف منتجاً من المتجر للبدء.</p>
                <button className="primary-btn" onClick={()=>setCartOpen(false)}>العودة للمتجر</button>
              </div>
            ) : (
              <>
                <div className="cart-lines">
                  {details.map(l=>(
                    <div className="cart-line" key={l.id}>
                      <div className={`mini-product ${l.product.tone}`}>{l.product.icon}</div>
                      <div className="line-main">
                        <b>{l.product.title}</b>
                        <small>{money(l.product.price)} للقطعة</small>
                        <div className="qty-control">
                          <button onClick={()=>qty(l.id,-1)}><Minus size={14}/></button>
                          <span>{l.qty}</span>
                          <button onClick={()=>qty(l.id,1)}><Plus size={14}/></button>
                        </div>
                      </div>
                      <div className="line-end">
                        <b>{money(l.product.price*l.qty)}</b>
                        <button className="remove-btn" onClick={()=>setCart(c=>c.filter(x=>x.id!==l.id))}><Trash2 size={15}/></button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="total-row"><span>الإجمالي</span><b>{money(total)}</b></div>
                <button className="primary-btn full-btn" onClick={()=>{
                  setCartOpen(false);
                  setCheckoutOpen(true);
                }}>متابعة إلى الدفع <ArrowLeft size={17}/></button>
              </>
            )}
          </section>
        </div>
      )}

      {checkoutOpen&&(
        <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setCheckoutOpen(false)}}>
          <section className="checkout-panel payment-panel" dir="rtl">
            <div className="panel-head">
              <div><span className="kicker">الخطوة الأخيرة</span><h2>إتمام الطلب</h2></div>
              <button className="close-btn" onClick={()=>setCheckoutOpen(false)}><X/></button>
            </div>

            <div className="order-total"><span>إجمالي الطلب</span><b>{money(total)}</b></div>

            <form className="payment-form" onSubmit={send}>
              <label>اسم العميل
                <input required value={customerName} onChange={e=>setCustomerName(e.target.value)} placeholder="اكتب اسمك الكامل"/>
              </label>

              <label>رقم الهاتف
                <input required type="tel" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="رقم للتواصل معك"/>
              </label>

              <div className="form-label">طريقة التحويل</div>

              <div className="payment-options">
                <label className={paymentMethod==="الكريمي"?"payment-option selected":"payment-option"}>
                  <input type="radio" name="payment" checked={paymentMethod==="الكريمي"} onChange={()=>setPaymentMethod("الكريمي")}/>
                  <CreditCard/>
                  <span><b>بنك الكريمي</b><small>تحويل بالريال السعودي</small></span>
                </label>

                <label className={paymentMethod==="الشبكة الموحدة"?"payment-option selected":"payment-option"}>
                  <input type="radio" name="payment" checked={paymentMethod==="الشبكة الموحدة"} onChange={()=>setPaymentMethod("الشبكة الموحدة")}/>
                  <CreditCard/>
                  <span><b>الشبكة الموحدة</b><small>تحويل باسم المستفيد ورقم الهاتف</small></span>
                </label>
              </div>

              <div className="transfer-details">
                <b>بيانات التحويل</b>
                {paymentMethod==="الكريمي"
                  ? <p>أدخل بيانات الحساب البنكي المعتمدة بعد التحقق منها.</p>
                  : <p>اسم المستفيد: العز عبدالسلام عبدالقادر باوهاب<br/>رقم الهاتف: ٧٧٩٨٧٨١٧٤</p>
                }
              </div>

              <label>اسم المودع (صاحب التحويل)
                <input required value={depositorName} onChange={e=>setDepositorName(e.target.value)} placeholder="الاسم المسجل في عملية التحويل"/>
              </label>

              <label className="upload-field">
                <span>صورة إيصال التحويل</span>
                <small>ارفع صورة واضحة للإيصال</small>
                <span className="upload-control">
                  <Upload size={17}/>
                  {receipt?receipt.name:"اختيار صورة الإيصال"}
                  <input required type="file" accept="image/*" onChange={e=>setReceipt(e.target.files?.[0]||null)}/>
                </span>
              </label>

              <p className="payment-note">يتم التحقق من التحويل يدوياً قبل اعتماد الطلب. لا ترسل كلمة مرور أو رمز تحقق.</p>

              <button className="primary-btn full-btn" type="submit" disabled={loading}>
                {loading?"جارٍ إرسال الطلب...":"إرسال الطلب للمراجعة"}
              </button>
            </form>
          </section>
        </div>
      )}

      <nav className="mobile-bottom-nav" aria-label="التنقل الرئيسي">
        <a className="active" href="#home"><span>⌂</span>الرئيسية</a>
        <button onClick={()=>setCartOpen(true)}><span>🛒</span>السلة{count>0&&<i>{count}</i>}</button>
        <a href="#categories"><span>▦</span>الأقسام</a>
        <a href="/login"><span>♙</span>حسابي</a>
      </nav>
    </main>
  );
}
