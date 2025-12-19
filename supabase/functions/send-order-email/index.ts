import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers":
        "authorization, x-client-info, apikey, content-type",
};

interface OrderEmailRequest {
    order_id: string;
    customer_email: string;
    customer_name: string;
    book_title: string;
    file_url: string;
    price: string;
}

const handler = async (req: Request): Promise<Response> => {
    // Handle CORS preflight requests
    if (req.method === "OPTIONS") {
        return new Response(null, { headers: corsHeaders });
    }

    try {
        const {
            customer_email,
            customer_name,
            book_title,
            file_url,
            price,
        }: OrderEmailRequest = await req.json();

        if (!RESEND_API_KEY) {
            console.error("No RESEND_API_KEY found");
            return new Response(
                JSON.stringify({ error: "Server configuration error" }),
                {
                    status: 500,
                    headers: { ...corsHeaders, "Content-Type": "application/json" },
                }
            );
        }

        const res = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${RESEND_API_KEY}`,
            },
            body: JSON.stringify({
                from: "Growth Obsessed <onboarding@resend.dev>", // Default Resend testing domain
                to: [customer_email],
                subject: `Your Ebook: ${book_title}`,
                html: `
          <h1>Thank you for your purchase!</h1>
          <p>Hi ${customer_name},</p>
          <p>Here is the download link for <strong>${book_title}</strong>.</p>
          <p>
            <a href="${file_url}" style="background-color: #000; color: #fff; padding: 12px 24px; text-decoration: none; border-radius: 4px;">
              Download PDF
            </a>
          </p>
          <p>Or copy this link:</p>
          <p>${file_url}</p>
          <br/>
          <p>Total Paid: ${price}</p>
          <br/>
          <p>Happy Reading!</p>
        `,
            }),
        });

        const data = await res.json();

        if (res.ok) {
            return new Response(JSON.stringify(data), {
                status: 200,
                headers: { ...corsHeaders, "Content-Type": "application/json" },
            });
        } else {
            console.error("Resend API Error:", data);
            return new Response(JSON.stringify({ error: "Failed to send email" }), {
                status: 400,
                headers: { ...corsHeaders, "Content-Type": "application/json" },
            });
        }

    } catch (error: any) {
        console.error("Error in send-order-email function:", error);
        return new Response(JSON.stringify({ error: error.message }), {
            status: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
    }
};

serve(handler);
