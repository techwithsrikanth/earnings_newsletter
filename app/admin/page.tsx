import { unstable_noStore as noStore } from "next/cache";
import { createServiceClient } from "@/lib/supabase/server";

export default async function AdminPage() {
  noStore();
  const supabase = createServiceClient();
  const [subscribers, sent, runs] = await Promise.all([
    supabase.from("subscribers").select("email,companies_followed,created_at").order("created_at", { ascending: false }).limit(20),
    supabase.from("emails_sent").select("company,quarter,timestamp").order("timestamp", { ascending: false }).limit(20),
    supabase.from("pipeline_runs").select("company_id,quarter,status,message,updated_at").order("updated_at", { ascending: false }).limit(30)
  ]);

  return (
    <main className="min-h-screen bg-ink px-5 py-8 text-white">
      <div className="mx-auto max-w-7xl">
        <h1 className="text-3xl font-semibold">EarningsLetter Admin</h1>
        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          <Panel title="Subscribers">
            {(subscribers.data ?? []).map((row) => (
              <Row key={row.email} title={row.email} detail={`${row.companies_followed.length} companies · ${new Date(row.created_at).toLocaleString()}`} />
            ))}
          </Panel>
          <Panel title="Sent Emails">
            {(sent.data ?? []).map((row) => (
              <Row key={`${row.company}-${row.quarter}`} title={`${row.company} ${row.quarter}`} detail={new Date(row.timestamp).toLocaleString()} />
            ))}
          </Panel>
          <Panel title="Queue and Errors">
            {(runs.data ?? []).map((row) => (
              <Row key={`${row.company_id}-${row.updated_at}`} title={`${row.company_id} · ${row.status}`} detail={row.message ?? row.quarter ?? "No message"} />
            ))}
          </Panel>
        </div>
      </div>
    </main>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-white/10 bg-white/[0.04] p-5">
      <h2 className="font-semibold">{title}</h2>
      <div className="mt-4 grid gap-3">{children}</div>
    </section>
  );
}

function Row({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="rounded-md border border-white/10 bg-ink/70 p-3">
      <p className="truncate text-sm font-semibold">{title}</p>
      <p className="mt-1 text-xs leading-5 text-white/48">{detail}</p>
    </div>
  );
}
