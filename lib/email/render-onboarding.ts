import { topCompanies } from "@/lib/company/top-companies";
import type { CompanyConfig } from "@/types/earnings";

export function renderWelcomeEmail(companies: CompanyConfig[]) {
  const companyNames = companies.map((company) => company.name).join(", ");

  return `<!doctype html>
<html>
  <body style="margin:0;background:#edf7f4;font-family:Inter,Arial,sans-serif;color:#071013">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#edf7f4;padding:32px 12px">
      <tr><td align="center">
        <table role="presentation" width="640" cellspacing="0" cellpadding="0" style="max-width:640px;width:100%;background:#ffffff;border-radius:22px;overflow:hidden;border:1px solid #d8e6e2">
          <tr>
            <td style="padding:34px;background:#071013;color:#ffffff">
              <div style="display:inline-block;padding:10px 13px;border:1px solid #7ee4c4;border-radius:999px;color:#7ee4c4;font-weight:700">EL</div>
              <h1 style="font-size:32px;line-height:1.1;margin:22px 0 10px">You are subscribed to EarningsLetter.</h1>
              <p style="font-size:17px;line-height:1.55;color:#cce4dd;margin:0">We will watch public Investor Relations materials and send concise AI-generated earnings letters for the companies you follow.</p>
            </td>
          </tr>
          <tr>
            <td style="padding:30px 34px">
              <p style="font-size:16px;line-height:1.65;margin:0;color:#27423d">You are currently following:</p>
              <p style="font-size:18px;line-height:1.6;margin:10px 0 24px;font-weight:700;color:#071013">${escapeHtml(companyNames)}</p>
              <div style="padding:20px;border-radius:14px;background:#edf7f4;border:1px solid #d8e6e2">
                <p style="margin:0;font-size:15px;line-height:1.65;color:#27423d">Your detailed research report is queued now. It will arrive separately after EarningsLetter checks the latest public materials and assembles the full report.</p>
              </div>
            </td>
          </tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;
}

export function getCompaniesForEmail(companyIds: string[]) {
  const selected = companyIds
    .map((id) => topCompanies.find((company) => company.id === id))
    .filter((company): company is CompanyConfig => Boolean(company));

  return selected.length > 0 ? selected : topCompanies.slice(0, 1);
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
