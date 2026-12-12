
"use client";

import { useState } from "react";
import { supabase } from "../../lib/supabase";
export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  async function register(e: React.FormEvent) {
    e.preventDefault();
    setMessage("Creating account...");

    const { error } = await supabase.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
      options: {
        data: { full_name: name }
      }
    });

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage("Account created! Check your email to verify your account.");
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
      <form onSubmit={register} style={{
        width:"100%",
        maxWidth:420,
        background:"#111f32",
        padding:30,
        borderRadius:18
      }}>
        <h1 style={{color:"#22c55e"}}>SMART MIND</h1>
        <h2>Create Account</h2>

        <input placeholder="Full name" required
          value={name} onChange={e=>setName(e.target.value)}
          style={field}/>

        <input placeholder="Email address" type="email" required
          value={email} onChange={e=>setEmail(e.target.value)}
          style={field}/>

        <input placeholder="Password" type="password" required
          minLength={8}
          value={password} onChange={e=>setPassword(e.target.value)}
          style={field}/>

        <button style={button}>Register</button>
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
