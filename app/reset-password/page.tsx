"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

const supabase = createClient();

export default function ResetPasswordPage() {
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!supabase) {
      setError("網站尚未設定 Supabase，請聯絡網站管理者。");
      return;
    }

    let active = true;
    const checkSession = async () => {
      const { data, error: sessionError } = await supabase.auth.getSession();
      if (!active) return;
      if (sessionError) setError(sessionError.message);
      if (data.session) setReady(true);
    };

    checkSession();
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === "PASSWORD_RECOVERY" && session) {
        setReady(true);
        setError("");
      } else if (session) {
        setReady(true);
      }
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setError("");
    setMessage("");
    if (password.length < 8) {
      setError("新密碼至少需要 8 個字元。");
      return;
    }
    if (password !== confirmPassword) {
      setError("兩次輸入的密碼不一致。");
      return;
    }

    setBusy(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    if (updateError) {
      setError(`密碼更新失敗：${updateError.message}`);
    } else {
      setMessage("密碼已成功更新，請使用新密碼登入管理後台。");
      setPassword("");
      setConfirmPassword("");
      await supabase.auth.signOut();
    }
    setBusy(false);
  }

  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, background: "#f8f4f0", color: "#2e2926" }}>
      <section style={{ width: "min(100%, 460px)", background: "#fffdfb", border: "1px solid #e8ddd7", borderRadius: 24, padding: 32 }}>
        <p style={{ letterSpacing: ".16em", color: "#b67e70", fontSize: 12, fontWeight: 800 }}>NAYO ADMIN</p>
        <h1 style={{ fontFamily: "Georgia, serif", fontSize: 30 }}>設定新密碼</h1>
        {!ready && !error && <p>正在確認密碼重設連結…</p>}
        {ready && (
          <form onSubmit={submit} style={{ display: "grid", gap: 14 }}>
            <label style={{ display: "grid", gap: 7 }}>新密碼
              <input type="password" autoComplete="new-password" minLength={8} required value={password} onChange={e => setPassword(e.target.value)} style={{ padding: 13, border: "1px solid #e8ddd7", borderRadius: 10 }} />
            </label>
            <label style={{ display: "grid", gap: 7 }}>確認新密碼
              <input type="password" autoComplete="new-password" minLength={8} required value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} style={{ padding: 13, border: "1px solid #e8ddd7", borderRadius: 10 }} />
            </label>
            <button className="primary" disabled={busy} style={{ padding: 13, border: 0, borderRadius: 10, background: "#3b332f", color: "white", cursor: "pointer" }}>{busy ? "更新中…" : "更新密碼"}</button>
          </form>
        )}
        {error && <p role="alert" style={{ color: "#a34d42", background: "#fff0ee", padding: 12, borderRadius: 9, whiteSpace: "pre-wrap" }}>{error}</p>}
        {message && <p role="status" style={{ color: "#477254", background: "#eef8f1", padding: 12, borderRadius: 9 }}>{message}</p>}
        <p style={{ marginTop: 22 }}><Link href="/admin">返回管理員登入</Link></p>
      </section>
    </main>
  );
}
