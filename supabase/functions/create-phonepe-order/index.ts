const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers":
        "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS, PUT, DELETE",
};

Deno.serve(async (req) => {
    // Handle CORS preflight requests
    console.log(`Received ${req.method} request`);
    if (req.method === "OPTIONS") {
        return new Response("ok", { headers: corsHeaders });
    }

    try {
        const { bookId, amount, customerEmail, customerName, returnUrl } = await req.json();

        if (!bookId || !amount || !customerEmail || !returnUrl) {
            throw new Error("Missing required fields: bookId, amount, customerEmail, returnUrl");
        }

        const PHONEPE_HOST_URL = Deno.env.get("PHONEPE_HOST_URL") || "https://api-preprod.phonepe.com/apis/pg-sandbox";
        const PHONEPE_MERCHANT_ID = Deno.env.get("PHONEPE_MERCHANT_ID");
        const PHONEPE_SALT_KEY = Deno.env.get("PHONEPE_SALT_KEY");
        const PHONEPE_SALT_INDEX = Deno.env.get("PHONEPE_SALT_INDEX") || "1";

        if (!PHONEPE_MERCHANT_ID || !PHONEPE_SALT_KEY) {
            throw new Error("PhonePe configuration missing in server environment");
        }

        // Generate a unique transaction ID
        const merchantTransactionId = `MT${Date.now()}_${Math.floor(Math.random() * 1000)}`;
        const merchantUserId = `MUID_${Date.now()}`;

        const amountInPaise = Math.round(amount * 100);

        // 1. Create Pending Order in DB
        const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
        const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
        const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2.45.0");
        const supabase = createClient(supabaseUrl, supabaseKey);

        const { error: orderError } = await supabase.from("orders").insert({
            customer_email: customerEmail,
            customer_name: customerName || "Customer",
            ebook_id: bookId,
            amount: amount,
            status: "pending",
            provider: "phonepe",
            transaction_id: merchantTransactionId,
        });

        if (orderError) {
            console.error("Error creating pending order:", orderError);
            throw orderError;
        }

        const payload = {
            merchantId: PHONEPE_MERCHANT_ID,
            merchantTransactionId: merchantTransactionId,
            merchantUserId: merchantUserId,
            amount: amountInPaise,
            redirectUrl: returnUrl,
            redirectMode: "GET",
            callbackUrl: `${Deno.env.get("SUPABASE_URL")}/functions/v1/phonepe-webhook`,
            mobileNumber: "9999999999",
            paymentInstrument: {
                type: "PAY_PAGE",
            },
        };


        const base64Payload = btoa(JSON.stringify(payload));
        const stringToHash = base64Payload + "/pg/v1/pay" + PHONEPE_SALT_KEY;

        // SHA256 Hashing
        const encoder = new TextEncoder();
        const data = encoder.encode(stringToHash);
        const hashBuffer = await crypto.subtle.digest("SHA-256", data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

        const checksum = hashHex + "###" + PHONEPE_SALT_INDEX;

        const response = await fetch(`${PHONEPE_HOST_URL}/pg/v1/pay`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-VERIFY": checksum,
            },
            body: JSON.stringify({
                request: base64Payload,
            }),
        });

        const responseData = await response.json();

        if (responseData.success === true) {
            const redirectUrl = responseData.data.instrumentResponse.redirectInfo.url;
            return new Response(JSON.stringify({ url: redirectUrl }), {
                headers: { ...corsHeaders, "Content-Type": "application/json" },
                status: 200,
            });
        } else {
            console.error("PhonePe Error:", responseData);
            throw new Error(responseData.message || "Payment initiation failed");
        }

    } catch (error: any) {
        console.error("Error creating phonepe order:", error);
        return new Response(JSON.stringify({ error: error.message }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            status: 400,
        });
    }
});
