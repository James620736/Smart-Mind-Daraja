
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

const adminDb = () => createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false } }
);

export async function POST(req: NextRequest) {
  try {
    const auth = req.headers.get("authorization");
    const token = auth?.replace(/^Bearer\s+/i, "");

    if (!token) {
      return NextResponse.json({ error: "Login required" }, { status: 401 });
    }

    const db = adminDb();

    const { data: { user }, error: authError } =
      await db.auth.getUser(token);

    if (authError || !user) {
      return NextResponse.json({ error: "Invalid session" }, { status: 401 });
    }

    const body = await req.json();
    const { phone, planId } = body;

    const amounts: Record<string, number> = {
      monthly: 100,
      lifetime: 1000
    };

    const amount = amounts[planId];

    if (!amount || !/^254[17]\d{8}$/.test(phone)) {
      return NextResponse.json({
        error: "Invalid plan or phone number. Use 2547XXXXXXXX."
      }, { status: 400 });
    }

    const key = process.env.MPESA_CONSUMER_KEY?.trim();
const secret = process.env.MPESA_CONSUMER_SECRET?.trim();
const shortcode = process.env.DARAJA_SHORTCODE?.trim();
const passkey = process.env.DARAJA_PASSKEY?.trim();

const missing = [
  !key && "MPESAA_CONSUMER_KEY",
  !secret && "MPESAA_CONSUMER_SECRET",
  !shortcode && "DARAJA_SHORTCODE",
  !passkey && "DARAJA_PASSKEY"
].filter(Boolean);

if (missing.length > 0) {
  throw new Error(`Missing variables: ${missing.join(", ")}`);
}

const base = "https://sandbox.safaricom.co.ke";

    const credentials = Buffer.from(`${key}:${secret}`).toString("base64");

    const authResponse = await fetch(
      `${base}/oauth/v1/generate?grant_type=client_credentials`,
      {
        headers: { Authorization: `Basic ${credentials}` },
        cache: "no-store"
      }
    );

    const authText = await authResponse.text();

let authData;

try {
  authData = JSON.parse(authText);
} catch {
  throw new Error(`Daraja authentication returned invalid response. HTTP ${authResponse.status}`);
}
    const timestamp = new Date().toISOString()
      .replace(/[-:TZ.]/g, "").slice(0, 14);

    const password = Buffer.from(
      `${shortcode}${passkey}${timestamp}`
    ).toString("base64");

    const callbackUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/api/payments/callback`;

    const stkResponse = await fetch(`${base}/mpesa/stkpush/v1/processrequest`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${authData.access_token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        BusinessShortCode: shortcode,
        Password: password,
        Timestamp: timestamp,
        TransactionType: "CustomerPayBillOnline",
        Amount: amount,
        PartyA: phone,
        PartyB: shortcode,
        PhoneNumber: phone,
        CallBackURL: callbackUrl,
        AccountReference: "SMARTMIND",
        TransactionDesc: `Smart Mind ${planId} subscription`
      }),
      cache: "no-store"
    });

    const stkText = await stkResponse.text();

let result;

try {
  result = JSON.parse(stkText);
} catch {
  throw new Error(`Daraja STK returned invalid response. HTTP ${stkResponse.status}`);
}

    const { error: saveError } = await db.from("payments").insert({
      user_id: user.id,
      plan_id: planId,
      amount,
      phone_number: phone,
      checkout_request_id: result.CheckoutRequestID,
      status: "pending"
    });

    if (saveError) {
      throw new Error("Could not save payment record");
    }

    return NextResponse.json({
      success: true,
      message: "STK Push sent. Check your phone.",
      checkoutRequestId: result.CheckoutRequestID
    });

  } catch (error) {
    console.error("STK payment error:", error);

    return NextResponse.json({
      error: error instanceof Error ? error.message : "Payment failed"
    }, { status: 500 });
  }
}
