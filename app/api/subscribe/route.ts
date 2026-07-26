import { NextResponse } from "next/server";
import { z } from "zod";
import { topCompanies } from "@/lib/company/top-companies";
import { getCompaniesForEmail, renderWelcomeEmail } from "@/lib/email/render-onboarding";
import { isEmailDeliveryConfigured, sendEarningsEmail } from "@/lib/email/send";
import { env, hasSupabaseConfig } from "@/lib/env";
import { isRateLimited } from "@/lib/rate-limit";
import { enqueueSubscriptionReport } from "@/lib/reports/subscription-report-pipeline";
import { saveLocalSubscriber } from "@/lib/subscribers/local-store";
import { createAnonClient, createServiceClient } from "@/lib/supabase/server";

const subscribeSchema = z.object({
  email: z.string().email(),
  companies: z.array(z.string()).max(50).default([]),
  wantsCompanyAlerts: z.boolean().default(true),
  wantsDailyDigest: z.boolean().default(false),
  digestLimit: z.number().int().min(1).max(15).default(5)
});

export async function POST(request: Request) {
  let parsedJson: unknown = null;

  try {
    const ip = request.headers.get("x-forwarded-for") ?? "unknown";
    if (isRateLimited(`subscribe:${ip}`, 20, 60_000)) {
      return NextResponse.json({ message: "Too many signup attempts. Please try again shortly." }, { status: 429 });
    }

    parsedJson = await request.json().catch(() => null);
    const body = subscribeSchema.safeParse(parsedJson);
    if (!body.success) {
      return NextResponse.json({ message: "Enter a valid email and choose at least one email option." }, { status: 400 });
    }

    const validCompanyIds = new Set(topCompanies.map((company) => company.id));
    const companies = [...new Set(body.data.companies)].filter((id) => validCompanyIds.has(id));
    const wantsCompanyAlerts = body.data.wantsCompanyAlerts;
    const wantsDailyDigest = body.data.wantsDailyDigest;
    const digestLimit = body.data.digestLimit;

    if (!wantsCompanyAlerts && !wantsDailyDigest) {
      return NextResponse.json({ message: "Choose at least one email option." }, { status: 400 });
    }

    if (wantsCompanyAlerts && companies.length === 0) {
      return NextResponse.json({ message: "Choose at least one supported company." }, { status: 400 });
    }

    const email = body.data.email.toLowerCase();

    if (isLocalDemoMode()) {
      await saveLocalSubscriber(email, companies, { wantsCompanyAlerts, wantsDailyDigest, digestLimit });
      const onboarding = await sendWelcomeEmail(email, companies);
      return NextResponse.json({
        message: onboarding.sent
          ? "Demo signup saved locally. We sent your welcome email. Add Supabase to queue the research report."
          : `Demo signup saved locally. ${onboarding.message}`
      });
    }

    const service = createServiceClient();
    const { error: databaseError } = await service
      .from("subscribers")
      .upsert(
        {
          email,
          companies_followed: companies,
          wants_company_alerts: wantsCompanyAlerts,
          wants_daily_digest: wantsDailyDigest,
          digest_limit: digestLimit
        },
        { onConflict: "email" }
      );

    if (databaseError) {
      if (process.env.NODE_ENV !== "production" && isSupabaseNetworkFailure(databaseError.message)) {
        return saveDevelopmentFallback(email, companies, { wantsCompanyAlerts, wantsDailyDigest, digestLimit });
      }

      if (isMissingDigestMigration(databaseError.message)) {
        return NextResponse.json(
          {
            message:
              "Supabase is missing the new digest preference columns. Run supabase/migrations/0002_daily_digest_preferences.sql in the Supabase SQL editor, then try again."
          },
          { status: 409 }
        );
      }

      return NextResponse.json({ message: databaseError.message }, { status: 500 });
    }

    const onboarding = await sendWelcomeEmail(email, companies);
    const reportQueue = wantsCompanyAlerts && companies.length > 0
      ? await queueSubscriptionReport(email, companies)
      : { queued: false, message: "Company research report was not queued because company alerts are off." };
    const magicLink = await sendMagicLink(email);

    return NextResponse.json({
      message: [
        onboarding.sent
          ? "Subscribed. We sent your welcome email."
          : `Subscribed. ${onboarding.message}`,
        reportQueue.queued
          ? "Your detailed research report is queued and will arrive after processing."
          : reportQueue.message,
        magicLink.sent ? "Magic link sent." : magicLink.message
      ].filter(Boolean).join(" ")
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to create subscription.";
    const missingConfig = message.includes("Supabase") || message.includes("credentials");
    const networkFailure = isSupabaseNetworkFailure(message);

    if (process.env.NODE_ENV !== "production" && networkFailure) {
      const body = subscribeSchema.safeParse(parsedJson);
      if (body.success) {
        const validCompanyIds = new Set(topCompanies.map((company) => company.id));
        const companies = [...new Set(body.data.companies)].filter((id) => validCompanyIds.has(id));
        if (companies.length > 0) {
          await saveLocalSubscriber(body.data.email.toLowerCase(), companies, {
            wantsCompanyAlerts: body.data.wantsCompanyAlerts,
            wantsDailyDigest: body.data.wantsDailyDigest,
            digestLimit: body.data.digestLimit
          });
          return NextResponse.json({
            message:
              "Supabase is unreachable from this machine, so this signup was saved locally for development."
          });
        }
      }
    }

    return NextResponse.json(
      {
        message: missingConfig
          ? "Signup is not configured yet. Add Supabase values to .env.local and restart the dev server."
          : networkFailure
            ? "Supabase is unreachable from this machine. Check DNS/network access to your Supabase project."
          : message
      },
      { status: missingConfig ? 503 : 500 }
    );
  }
}

function isLocalDemoMode() {
  return process.env.NODE_ENV !== "production" && !hasSupabaseConfig();
}

function isSupabaseNetworkFailure(message: string) {
  return /fetch failed|ENOTFOUND|EAI_AGAIN|ECONNRESET|ETIMEDOUT|network/i.test(message);
}

function isMissingDigestMigration(message: string) {
  return /digest_limit|wants_company_alerts|wants_daily_digest|schema cache/i.test(message);
}

async function saveDevelopmentFallback(
  email: string,
  companies: string[],
  options: { wantsCompanyAlerts?: boolean; wantsDailyDigest?: boolean; digestLimit?: number } = {}
) {
  await saveLocalSubscriber(email, companies, options);
  const onboarding = await sendWelcomeEmail(email, companies);
  return NextResponse.json({
    message: onboarding.sent
      ? "Supabase is unreachable from this machine, so this signup was saved locally for development. We sent your welcome email."
      : `Supabase is unreachable from this machine, so this signup was saved locally for development. ${onboarding.message}`
  });
}

async function sendWelcomeEmail(email: string, companyIds: string[]) {
  if (!isEmailDeliveryConfigured()) {
    return {
      sent: false,
      message: "Add RESEND_API_KEY to .env.local to send welcome emails."
    };
  }

  const selectedCompanies = getCompaniesForEmail(companyIds);

  try {
    await sendEarningsEmail({
      to: [email],
      subject: "Welcome to EarningsLetter",
      html: renderWelcomeEmail(selectedCompanies)
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to send welcome email.";
    return { sent: false, message: `Welcome email was not sent: ${message}` };
  }

  return { sent: true, message: "Welcome email sent." };
}

async function sendMagicLink(email: string) {
  try {
    const auth = createAnonClient();
    const { error } = await auth.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: env.SUPABASE_AUTH_REDIRECT_URL
      }
    });

    if (error) {
      return { sent: false, message: `Magic link was not sent: ${error.message}` };
    }

    return { sent: true, message: "Magic link sent." };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to send magic link.";
    return { sent: false, message: `Magic link was not sent: ${message}` };
  }
}

async function queueSubscriptionReport(email: string, companyIds: string[]) {
  try {
    await enqueueSubscriptionReport(email, companyIds);
    return { queued: true, message: "Research report queued." };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to queue research report.";
    return {
      queued: false,
      message: `Research report was not queued: ${message}`
    };
  }
}
