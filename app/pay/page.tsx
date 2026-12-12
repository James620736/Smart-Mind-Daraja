
"use client";

import { useState } from "react";
import { supabase } from "../../lib/supabase";

export default function PayPage() {
  const [phone, setPhone] = useState("");
  const [planId, setPlanId] = useState("monthly");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function pay() {
    setLoading(true);
    setMessage("");

    try {
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;

      if (!token) {
        setMessage("Please log in first.");
        return;
      }

      const response = await fetch("/api/payments/stk", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ phone, planId }),
      });

      const result = await response.json();

      setMessage(
        response.ok
          ? result.CustomerMessage || result.message || "Payment request sent. Check your phone."
          : result.error || result.message || "Payment request failed."
      );
    } catch {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: 500, margin: "50px auto", padding: 24 }}>
      <h1>Smart Mind Payments</h1>
      <p>Choose your subscription plan.</p>

      <select
        value={planId}
        onChange={(e) => setPlanId(e.target.value)}
        style={{ width: "100%", padding: 14, marginBottom: 16 }}
      >
        <option value="monthly">Monthly — KSh 100</option>
        <option value="lifetime">Lifetime — KSh 1,000</option>
      </select>

      <input
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        placeholder="M-Pesa number e.g. 2547XXXXXXXX"
        style={{ width: "100%", padding: 14, marginBottom: 16 }}
      />

      <button
        onClick={pay}
        disabled={loading}
        style={{
          width: "100%",
          padding: 15,
          background: "#16a34a",
          color: "white",
          border: 0,
          borderRadius: 8,
        }}
      >
        {loading ? "Processing..." : "Pay with M-Pesa"}
      </button>

      {message && <p>{message}</p>}
    </main>
  );
}
