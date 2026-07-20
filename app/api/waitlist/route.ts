import { NextResponse } from "next/server";

/**
 * Waitlist capture endpoint (v0).
 * Validates and acknowledges. Wire a real sink before launch — e.g. Resend
 * audience, Mailchimp, or a DB row — at the marked line. Until then entries
 * are only logged server-side, which is stated honestly in the UI copy.
 */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(req: Request) {
  let email = "";
  try {
    const body = (await req.json()) as { email?: string };
    email = (body.email ?? "").trim().toLowerCase();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid body" }, { status: 400 });
  }
  if (!EMAIL_RE.test(email) || email.length > 254) {
    return NextResponse.json({ ok: false, error: "invalid email" }, { status: 422 });
  }

  // TODO(launch): persist to your ESP/DB here, e.g.
  //   await resend.contacts.create({ email, audienceId: ... })
  console.log(`[waitlist] ${new Date().toISOString()} ${email}`);

  return NextResponse.json({ ok: true });
}
