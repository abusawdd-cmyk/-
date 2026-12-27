"use client";

import { useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function Login() {
  const router = useRouter();

  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: name,
              phone
            }
          }
        });

        if (error) throw error;

        if (data.user && data.session) {
          await supabase.from("profiles").upsert({
            id: data.user.id,
            full_name: name,
            phone
          });
        }

        setMessage(
          "تم إنشاء الحساب. تحقق من بريدك الإلكتروني إذا طُلب منك ذلك."
        );
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password
        });

        if (error) throw error;

        router.push("/");
        router.refresh();
      }
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "حدث خطأ"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main dir="rtl" style={{
      minHeight: "100vh",
      display: "grid",
      placeItems: "center",
      background: "#f4f7fb",
      padding: 20
    }}>
      <form onSubmit={submit} style={{
        width: "100%",
        maxWidth: 420,
        background: "#fff",
        padding: 28,
        borderRadius: 18,
        boxShadow: "0 10px 40px #102b4d12"
      }}>
        <h1 style={{color:"#102b4d",fontSize:30}}>
          نَسَق
        </h1>

        <p style={{color:"#64748b"}}>
          {mode === "login" ? "تسجيل الدخول" : "إنشاء حساب جديد"}
        </p>

        {mode === "signup" && <>
          <input required placeholder="الاسم الكامل"
            value={name} onChange={e=>setName(e.target.value)}
            style={inputStyle}/>
          <input required placeholder="رقم الهاتف"
            value={phone} onChange={e=>setPhone(e.target.value)}
            style={inputStyle}/>
        </>}

        <input required type="email" placeholder="البريد الإلكتروني"
          value={email} onChange={e=>setEmail(e.target.value)}
          style={inputStyle}/>

        <input required type="password" minLength={6}
          placeholder="كلمة المرور"
          value={password} onChange={e=>setPassword(e.target.value)}
          style={inputStyle}/>

        <button disabled={loading} style={buttonStyle}>
          {loading ? "جارٍ التنفيذ..." :
            mode === "login" ? "دخول" : "إنشاء الحساب"}
        </button>

        <button type="button"
          onClick={()=>setMode(mode==="login"?"signup":"login")}
          style={{...buttonStyle,background:"#fff",color:"#102b4d"}}>
          {mode === "login" ? "إنشاء حساب جديد" : "لدي حساب بالفعل"}
        </button>

        {message && <p style={{color:"#b45309"}}>{message}</p>}
      </form>
    </main>
  );
}

const inputStyle: React.CSSProperties = {
  width:"100%",
  padding:14,
  marginTop:12,
  border:"1px solid #dbe3ed",
  borderRadius:10,
  fontSize:15
};

const buttonStyle: React.CSSProperties = {
  width:"100%",
  padding:14,
  marginTop:14,
  border:0,
  borderRadius:10,
  background:"#153e68",
  color:"#fff",
  fontSize:16,
  cursor:"pointer"
};
