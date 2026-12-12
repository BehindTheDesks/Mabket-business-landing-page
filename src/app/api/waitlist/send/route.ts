import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import WaitlistWelcome from '../../../../emails/WaitlistWelcome';
import { supabase } from '../../../../utils/supabase';
import { cleanName, tooMany } from './guard';

const resend = new Resend(process.env.RESEND_API_KEY);

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const field = (v: unknown, max: number) =>
  typeof v === 'string' && v.trim() && v.length <= max ? v.trim() : null;

/**
 * Joins the waitlist and sends the welcome email. The email only goes out when this request added the
 * address (emails are unique), so it can't be used to send mail to anyone, or to anyone twice.
 */
export async function POST(req: Request) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
  if (tooMany(ip)) {
    return NextResponse.json({ error: 'Too many tries. Wait a few minutes and try again.' }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }

  const email = field(body.email, 200)?.toLowerCase();
  const businessName = cleanName(body.businessName);
  if (!email || !EMAIL.test(email) || !businessName) {
    return NextResponse.json({ error: 'Enter your email and business name' }, { status: 400 });
  }

  // Only this email's unsubscribe link carries it, so only the address owner can leave the list
  const unsubscribeToken = crypto.randomUUID();
  const { error: insertError } = await supabase.from('waitlist').insert([
    {
      email,
      unsubscribe_token: unsubscribeToken,
      business_name: businessName,
      industry: field(body.industry, 100),
      state: field(body.state, 100),
      business_type: field(body.businessType, 100),
      social_media_link: field(body.socialMediaLink, 300),
    },
  ]);
  if (insertError) {
    if (insertError.code === '23505') {
      return NextResponse.json({ error: 'This email is already on the waitlist!', code: 'exists' }, { status: 409 });
    }
    console.error('Waitlist insert failed:', insertError);
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 });
  }

  // Must be a verified domain in Resend, ideally a person (e.g., rose@mabket.com)
  const fromEmail = process.env.RESEND_FROM_EMAIL;
  if (!fromEmail) {
    console.error('Missing RESEND_FROM_EMAIL environment variable');
    return NextResponse.json({ success: true }); // they're on the list; only the welcome email is skipped
  }

  const encodedEmail = encodeURIComponent(email);
  // Page shown to the user when they click Unsubscribe in the email
  const unsubscribeUrl = `https://mabket.app/unsubscribe?email=${encodedEmail}&token=${unsubscribeToken}`;

  const { error } = await resend.emails.send({
    from: `Rose at mabket <${fromEmail}>`,
    to: email,
    subject: `hey, it's Rose from mabket`,
    replyTo: fromEmail,
    react: WaitlistWelcome({ firstName: businessName, unsubscribeUrl }),
    text: `Hey ${businessName},\n\nThanks for joining the mabket waitlist.\n\nNot everyone gets early access — you're part of a small group we're onboarding before we launch to the public. This means your feedback will directly shape what we build.\n\nExpect a few rough edges. We're building this in the open alongside vendors like you, not behind closed doors.\n\nIf you have any questions or find anything broken, just hit reply and let me know. I'm listening.\n\nBest,\nRose\n\nP.S. I only want to send updates you actually care about. If you'd rather not hear from me again, no worries at all — you can unsubscribe here: ${unsubscribeUrl}`,
  });
  // They joined either way, so a failed welcome email is only logged
  if (error) console.error('Welcome email failed:', error);
  return NextResponse.json({ success: true });
}
