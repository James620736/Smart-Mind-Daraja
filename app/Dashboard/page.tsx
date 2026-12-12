
"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { useRouter } from "next/navigation";

export default function Dashboard() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkUser() {
      const { data } = await supabase.auth.getUser();

      if (!data.user) {
        router.replace("/login");
        return;
      }

      setEmail(data.user.email || "");
      setLoading(false);
    }

    checkUser();
  }, [router]);

  async function logout() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  if (loading) return <p>Loading Smart Mind...</p>;

  return (
    <main style={{
      minHeight: "100vh",
      background: "#07111f",
      color: "white",
      padding: 30
    }}>
      <h1 style={{ color: "#22c55e" }}>SMART MIND</h1>
      <p>Welcome, {email}</p>

      <h2>Your API Dashboard</h2>

      <button
        onClick={() => router.push("/pay")}
        style={{
          padding: 15,
          background: "#22c55e",
          color: "white",
          border: 0,
          borderRadius: 8,
          fontWeight: 700,
          marginBottom: 25,
          cursor: "pointer"
        }}
      >
        Pay with M-Pesa
      </button>

      <section style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))",
        gap: 20
      }}>
        {[
          ["STK Push", "Configure payment requests"],
          ["C2B", "Receive payments"],
          ["B2C", "Send payments"],
          ["B2B", "Business payments"],
          ["Code Generator", "Generate integration code"],
          ["Subscription", "Manage your plan"]
        ].map(([title, desc]) => (
          <div key={title} style={{
            background: "#111f32",
            padding: 25,
            borderRadius: 15
          }}>
            <h3 style={{ color: "#22c55e" }}>{title}</h3>
            <p>{desc}</p>
          </div>
        ))}
      </section>

      <button onClick={logout} style={{
        marginTop: 30,
        padding: 14,
        background: "#22c55e",
        border: 0,
        borderRadius: 8,
        fontWeight: 700
      }}>
        Logout
      </button>
    </main>
  );
}
