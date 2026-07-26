import { Resend } from "resend";
import { env } from "@/lib/env";

export async function sendEarningsEmail(options: { to: string[]; subject: string; html: string }) {
  if (!env.RESEND_API_KEY) {
    throw new Error("RESEND_API_KEY is required to send reports.");
  }

  const resend = new Resend(env.RESEND_API_KEY);
  const result = await resend.emails.send({
    from: getVerifiedSender(),
    to: options.to,
    subject: options.subject,
    html: options.html
  });

  if (result.error) {
    throw new Error(result.error.message);
  }

  return result;
}

export function isEmailDeliveryConfigured() {
  return Boolean(env.RESEND_API_KEY);
}

function getVerifiedSender() {
  return env.EMAIL_FROM.includes("@example.com")
    ? "EarningsLetter <onboarding@resend.dev>"
    : env.EMAIL_FROM;
}
