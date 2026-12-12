
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

const db = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false } }
);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const callback = body?.Body?.stkCallback;

    if (!callback?.CheckoutRequestID) {
      return NextResponse.json({ Result: "Invalid callback" }, { status: 400 });
    }

    const checkoutId = callback.CheckoutRequestID;

    const { data: payment, error } = await db
      .from("payments")
      .select("*")
      .eq("checkout_request_id", checkoutId)
      .maybeSingle();

    if (error) throw error;

    if (!payment || payment.status !== "pending") {
      return NextResponse.json({ Result: "Already processed or unknown" });
    }

    const key = process.env.DARAJA_CONSUMER_KEY!;
    const secret = process.env.DARAJA_CONSUMER_SECRET!;
    const shortcode = process.env.DARAJA_SHORTCODE!;
    const passkey = process.env.DARAJA_PASSKEY!;

    const base = "https://sandbox.safaricom.co.ke";

    const credentials = Buffer.from(`${key}:${secret}`).toString("base64");

    const authResponse = await fetch(
      `${base}/oauth/v1/generate?grant_type=client_credentials`,
      {
        headers: { Authorization: `Basic ${credentials}` },
        cache: "no-store"
      }
    );

    const authData = await authResponse.json();

    if (!authResponse.ok || !authData.access_token) {
      throw new Error("Daraja authentication failed");
    }

    const timestamp = new Date().toISOString()
      .replace(/[-:TZ.]/g, "").slice(0, 14);

    const password = Buffer.from(
      `${shortcode}${passkey}${timestamp}`
    ).toString("base64");

    const queryResponse = await fetch(
      `${base}/mpesa/stkpushquery/v1/query`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${authData.access_token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          BusinessShortCode: shortcode,
          Password: password,
          Timestamp: timestamp,
          CheckoutRequestID: checkoutId
        }),
        cache: "no-store"
      }
    );

    const query = await queryResponse.json();

    if (!queryResponse.ok || query.ResponseCode !== "0") {
      throw new Error("Could not verify payment with Daraja");
    }

    const resultCode = String(query.ResultCode ?? "");

    if (resultCode !== "0" && resultCode !== "1032" &&
        resultCode !== "1037") {
      return NextResponse.json({
        Result: "Payment verification pending"
      }, { status: 503 });
    }

    const metadata = callback.CallbackMetadata?.Item ?? [];
    const getValue = (name: string) =>
      metadata.find((item: { Name: string }) => item.Name === name)?.Value;

    const receipt = getValue("MpesaReceiptNumber");
    const amount = Number(getValue("Amount"));
    const phone = getValue("PhoneNumber");

    if (resultCode === "0") {
      if (!receipt || amount !== payment.amount) {
        throw new Error("Payment details do not match");
      }
    }

    const { data: confirmed, error: confirmError } = await db.rpc(
      "confirm_smart_mind_payment",
      {
        p_checkout_request_id: checkoutId,
        p_result_code: resultCode,
        p_result_description: query.ResultDesc ?? "Daraja result",
        p_receipt: resultCode === "0" ? String(receipt) : null,
        p_phone: phone ? String(phone) : null,
        p_amount: resultCode === "0" ? amount : null
      }
    );

    if (confirmError) throw confirmError;

    return NextResponse.json({
      Result: confirmed ? "Processed" : "Not processed"
    });

  } catch (error) {
    console.error("Daraja callback error:", error);
    return NextResponse.json(
      { Result: "Verification failed" },
      { status: 500 }
    );
  }
}
