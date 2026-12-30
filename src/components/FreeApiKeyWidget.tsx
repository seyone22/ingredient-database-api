"use client";

import { Check, Copy, KeyRound, Loader2 } from "lucide-react";
import { useState } from "react";

interface IssuedKeyResponse {
  apiKey: string;
  keyPrefix: string;
  email: string;
  tier: string;
  monthlyLimit: number;
  resetsAt: string;
  cachingPolicy: string;
  mcpEndpoint: string;
  note: string;
}

export default function FreeApiKeyWidget() {
  const [email, setEmail] = useState("");
  const [label, setLabel] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [issued, setIssued] = useState<IssuedKeyResponse | null>(null);
  const [copied, setCopied] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/keys/issue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          ...(label.trim() ? { label: label.trim() } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.message || data?.detail || data?.error || "Could not issue API key.");
      } else {
        setIssued(data as IssuedKeyResponse);
      }
    } catch {
      setError("Network error while issuing API key.");
    } finally {
      setLoading(false);
    }
  }

  function handleCopy(text: string) {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <section
      id="free-api-key"
      className="rounded-xl border border-primary/30 bg-card p-6 space-y-4"
    >
      <div className="space-y-1">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
          <KeyRound className="w-3.5 h-3.5" />
          Instant Free Developer &amp; MCP Key
        </div>
        <h2 className="text-lg sm:text-xl font-bold tracking-tight text-foreground">
          Get a Free API Key — No Credit Card Required
        </h2>
        <p className="text-xs sm:text-sm text-muted-foreground">
          <strong>1,000 requests/month free</strong> · Flat 1 call = 1 call ·{" "}
          <strong>Caching explicitly allowed</strong> · Works on REST (
          <code>/api/recipes/analyze</code>, <code>/api/convert</code>) and MCP
          (<code>/api/mcp</code>).
        </p>
      </div>

      {!issued ? (
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@domain.com"
              className="sm:col-span-2 rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Project name (optional)"
              maxLength={80}
              className="rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating key...
                </>
              ) : (
                <>
                  <KeyRound className="w-4 h-4" />
                  Generate Free API Key
                </>
              )}
            </button>
            <span className="text-xs text-muted-foreground">
              1 free key per email · Issued immediately, shown once.
            </span>
          </div>

          {error && (
            <p className="text-xs sm:text-sm text-rose-600 dark:text-rose-400">
              {error}
            </p>
          )}
        </form>
      ) : (
        <div className="space-y-3 rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              API Key Issued (Save Now — Shown Once)
            </span>
            <button
              type="button"
              onClick={() => handleCopy(issued.apiKey)}
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground hover:border-primary/50"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" /> Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" /> Copy Key
                </>
              )}
            </button>
          </div>

          <pre className="overflow-x-auto rounded-md bg-slate-950 px-3.5 py-2.5 font-mono text-xs text-emerald-400">
            <code>{issued.apiKey}</code>
          </pre>

          <pre className="overflow-x-auto rounded-md bg-slate-950 p-3 font-mono text-[11px] text-slate-200 leading-relaxed">
            <code>{`# Quick test (Nutrition + Diet/Allergens + Live Pricing in 1 call)
curl -X POST "https://food.seyone.dev/api/recipes/analyze" \\
  -H "Authorization: Bearer ${issued.apiKey}" \\
  -H "Content-Type: application/json" \\
  -d '{"ingredients":["250g masoor dal","200ml coconut milk","2 eggs"],"servings":4}'`}</code>
          </pre>
        </div>
      )}
    </section>
  );
}
