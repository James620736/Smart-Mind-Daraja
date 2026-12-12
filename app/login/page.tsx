
"use client";

import { useState } from "react";
import { supabase } from "../../../lib/supabase";
import { useRouter } from "next/navigation";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setMessage("Signing in...");

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      setMessage(error.message);
      return;
    }

    router.push("/dashboard");
  }

  return (
    <main style={{
      minHeight:"100vh",
      background:"#07111f",
      color:"white",
      display:"grid",
      placeItems:"center",
      padding:20
    }}>
      <form onSubmit={login} style={{
        width:"100%", maxWidth:420,
        background:"#111f32", padding:30,
        borderRadius:18
      }}>
        <h1 style={{color:"#22c55e"}}>SMART MIND</h1>
        <h2>Welcome Back</h2>

        <input type="email" placeholder="Email address" required
          value={email} onChange={e=>setEmail(e.target.value)}
          style={field}/>

        <input type="password" placeholder="Password" required
          value={password} onChange={e=>setPassword(e.target.value)}
          style={field}/>

        <button style={button}>Login</button>
        <p>{message}</p>
      </form>
    </main>
  );
}

const field = {
  width:"100%", padding:14, marginBottom:15,
  borderRadius:8, border:"1px solid #334155",
  background:"#07111f", color:"white"
};

const button = {
  width:"100%", padding:14, border:0,
  borderRadius:8, background:"#22c55e",
  color:"#07111f", fontWeight:700, cursor:"pointer"
};
