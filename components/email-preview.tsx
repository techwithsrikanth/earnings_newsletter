import { ArrowUpRight, BarChart3, Quote } from "lucide-react";

export function EmailPreview() {
  const takeaways = [
    "Revenue accelerated as cloud and AI infrastructure demand improved.",
    "Management raised full-year operating margin guidance.",
    "Buybacks continued while capex shifted toward strategic capacity."
  ];

  return (
    <div className="rounded-lg border border-white/10 bg-cloud p-4 text-ink shadow-2xl">
      <div className="rounded-md bg-ink p-5 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-md bg-mint font-black text-ink">NV</span>
            <div>
              <p className="text-sm font-semibold">NVIDIA Q2 Earnings Letter</p>
              <p className="text-xs text-white/50">Delivered 6 minutes after release</p>
            </div>
          </div>
          <ArrowUpRight className="h-5 w-5 text-mint" />
        </div>
        <h3 className="mt-8 text-2xl font-semibold leading-tight">AI demand widens the beat, guidance stays aggressive.</h3>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        {[
          ["Revenue", "$30.0B"],
          ["EPS", "$0.68"],
          ["Guide", "Raised"]
        ].map(([label, value]) => (
          <div key={label} className="rounded-md border border-ink/10 bg-white p-3">
            <p className="text-[11px] font-bold uppercase text-ink/50">{label}</p>
            <p className="mt-1 text-lg font-black">{value}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 rounded-md border border-ink/10 bg-white p-4">
        <div className="flex items-center gap-2 text-sm font-bold">
          <BarChart3 className="h-4 w-4 text-pine" />
          Top takeaways
        </div>
        <ol className="mt-3 space-y-2 text-sm leading-6 text-ink/75">
          {takeaways.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      </div>

      <div className="mt-4 rounded-md bg-pine p-4 text-white">
        <Quote className="h-5 w-5 text-mint" />
        <p className="mt-2 text-sm leading-6 text-white/80">Management said demand visibility improved across hyperscale, enterprise, and sovereign AI customers.</p>
      </div>
    </div>
  );
}
