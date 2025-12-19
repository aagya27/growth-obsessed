import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers":
        "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
    // Handle CORS preflight requests
    if (req.method === "OPTIONS") {
        return new Response(null, { headers: corsHeaders });
    }

    try {
        const signature = req.headers.get("x-verify");
        const bodyText = await req.text(); // PhonePe sends base64 payload as body text usually? No, it sends a JSON with `response` field which is base64.
        // Wait, PhonePe webhook sends a JSON body: { "response": "base64..." }

        if (!signature) {
            throw new Error("Missing X-VERIFY header");
        }

        const payloadJson = JSON.parse(bodyText);
        const encodedResponse = payloadJson.response;

        if (!encodedResponse) {
            throw new Error("Missing response field in body");
        }

        const PHONEPE_SALT_KEY = Deno.env.get("PHONEPE_SALT_KEY");
        const PHONEPE_SALT_INDEX = Deno.env.get("PHONEPE_SALT_INDEX") || "1";

        if (!PHONEPE_SALT_KEY) {
            throw new Error("PhonePe configuration missing");
        }

        // Verify Checksum
        // Checksum = SHA256(response + saltKey) + "###" + saltIndex
        const stringToHash = encodedResponse + PHONEPE_SALT_KEY;
        const encoder = new TextEncoder();
        const data = encoder.encode(stringToHash);
        const hashBuffer = await crypto.subtle.digest("SHA-256", data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
        const calculatedChecksum = hashHex + "###" + PHONEPE_SALT_INDEX;

        if (calculatedChecksum !== signature) {
            throw new Error("Invalid signature");
        }

        // Decode Payload
        const decodedResponse = atob(encodedResponse);
        const responseData = JSON.parse(decodedResponse);

        console.log("PhonePe Webhook Data:", responseData);

        if (responseData.code === "PAYMENT_SUCCESS") {
            const transactionId = responseData.data.merchantTransactionId;
            const amount = responseData.data.amount;
            const providerRefId = responseData.data.transactionId; // PhonePe's ID

            const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
            const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
            const supabase = createClient(supabaseUrl, supabaseKey);

            // 1. Update Order Status
            const { data: updatedOrder, error: updateError } = await supabase
                .from("orders")
                .update({
                    status: "completed",
                    payment_instrument_type: responseData.data.paymentInstrument?.type,
                    // Store PhonePe's transaction ID if we want, maybe in a new column or metadata? 
                    // For now, transaction_id is OUR ID. 
                    // Let's rely on that.
                })
                .eq("transaction_id", transactionId)
                .select()
                .single();

            if (updateError) {
                console.error("Error updating order:", updateError);
                throw updateError;
            }

            if (!updatedOrder) {
                console.error("Order not found for transaction:", transactionId);
                // If order created in create-phonepe-order failed?
                // or if it was not created.
                return new Response(JSON.stringify({ status: "Order not found" }), { status: 404 });
            }

            // 2. Fetch Book details for Email
            const { data: book } = await supabase
                .from("ebooks")
                .select("title, file_url, price")
                .eq("id", updatedOrder.ebook_id)
                .single();

            if (book) {
                // 3. Trigger Email
                await fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/send-order-email`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${supabaseKey}`,
                    },
                    body: JSON.stringify({
                        order_id: updatedOrder.id,
                        customer_email: updatedOrder.customer_email,
                        customer_name: updatedOrder.customer_name,
                        book_title: book.title,
                        file_url: book.file_url,
                        price: `₹${(amount || 0) / 100}`,
                    }),
                });
            }
        }

        return new Response(JSON.stringify({ status: "success" }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            status: 200,
        });

    } catch (error: any) {
        console.error("Error processing webhook:", error);
        return new Response(JSON.stringify({ error: error.message }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            status: 400, // PhonePe expects 200 even on error to stop retries? No, usually 500 for retry. 400 for bad request.
            // If we fail to update DB, we might want retry.
            // If signature invalid, 400.
        });
    }
});
