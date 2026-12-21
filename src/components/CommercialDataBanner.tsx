import { Database, Mail } from "lucide-react";

interface CommercialDataBannerProps {
  context?: string;
}

export default function CommercialDataBanner({
  context,
}: CommercialDataBannerProps) {
  const subject = encodeURIComponent(
    context
      ? `FoodRepo Data / API Access (${context})`
      : "FoodRepo Data / API Access",
  );

  return (
    <section className="rounded-xl border border-border bg-muted/30 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="space-y-1 max-w-2xl">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          <Database className="w-3.5 h-3.5 text-primary" />
          Bulk Data, History &amp; Commercial API
        </div>
        <h2 className="text-sm sm:text-base font-semibold text-foreground">
          Need historical CSV exports, SKU-level price &amp; stock alerts across
          all 9 Sri Lankan chains, or higher API limits?
        </h2>
        <p className="text-xs sm:text-sm text-muted-foreground">
          Built for FMCG teams, restaurants &amp; bakeries, procurement desks,
          and economic researchers. Public web lookups stay free.
        </p>
      </div>

      <a
        href={`mailto:hi@seyone.dev?subject=${subject}`}
        className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-xs sm:text-sm font-medium text-foreground hover:border-primary/50 hover:text-primary transition-colors shrink-0"
      >
        <Mail className="w-4 h-4" />
        hi@seyone.dev
      </a>
    </section>
  );
}
