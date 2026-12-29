import { NextResponse } from "next/server";

interface InquiryPayload {
  name?: string;
  email?: string;
  projectType?: string;
  timeline?: string;
  message?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as InquiryPayload;
    const name = body.name?.trim() ?? "";
    const email = body.email?.trim() ?? "";
    const projectType = body.projectType?.trim() || "General Inquiry";
    const timeline = body.timeline?.trim() || "Flexible";
    const message = body.message?.trim() ?? "";

    if (name.length < 2) {
      return NextResponse.json(
        { error: "Please enter your name." },
        { status: 400 }
      );
    }

    if (!EMAIL_RE.test(email)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    if (message.length < 10) {
      return NextResponse.json(
        { error: "Please share a brief note about your project (at least 10 characters)." },
        { status: 400 }
      );
    }

    const resendKey = process.env.RESEND_API_KEY;
    const toEmail = process.env.CONTACT_TO_EMAIL;
    const fromEmail =
      process.env.CONTACT_FROM_EMAIL || "inquiries@resend.dev";

    // Optional live email forwarding via Resend when deployed with env vars on Vercel.
    if (resendKey && toEmail) {
      const resendRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: `Portfolio Inquiry <${fromEmail}>`,
          to: [toEmail],
          reply_to: email,
          subject: `[${projectType}] Inquiry from ${name}`,
          text: [
            `Name: ${name}`,
            `Email: ${email}`,
            `Project Type: ${projectType}`,
            `Timeline / Location: ${timeline}`,
            "",
            message,
          ].join("\n"),
        }),
      });

      if (!resendRes.ok) {
        const errorText = await resendRes.text();
        console.error("Resend delivery failed:", errorText);
        return NextResponse.json(
          { error: "Unable to deliver your message right now. Please email directly." },
          { status: 502 }
        );
      }

      return NextResponse.json({
        ok: true,
        delivered: true,
        message: "Your inquiry has been received. Expect a reply within 48 hours.",
      });
    }

    // Fallback when running locally or before Resend env vars are set on Vercel.
    console.info("[Portfolio Inquiry]", {
      name,
      email,
      projectType,
      timeline,
      message,
      receivedAt: new Date().toISOString(),
    });

    return NextResponse.json({
      ok: true,
      delivered: false,
      message:
        "Thank you — your inquiry has been logged. Connect RESEND_API_KEY in Vercel to enable instant email delivery.",
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload. Please try again." },
      { status: 400 }
    );
  }
}
