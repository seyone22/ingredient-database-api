import Link from "next/link";

const FOOTER_SECTIONS = [
  {
    title: "Markets & Prices",
    links: [
      { href: "/prices", label: "Prices Today" },
      { href: "/markets", label: "Open Markets" },
      { href: "/protein", label: "Protein Index" },
      { href: "/movers", label: "Weekly Movers" },
    ],
  },
  {
    title: "Cooking & Tools",
    links: [
      { href: "/recipes", label: "Pre-Priced Recipes" },
      { href: "/recipe-pricing", label: "Recipe Cost Calculator" },
      { href: "/contribute", label: "Submit Pola Prices" },
    ],
  },
  {
    title: "Developers & Info",
    links: [
      { href: "/documentation", label: "REST API Docs" },
      { href: "/documentation/mcp", label: "MCP Server" },
      { href: "/data", label: "Data Feeds" },
      { href: "/about", label: "About FoodRepo" },
    ],
  },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-border/60 bg-muted/30 text-muted-foreground">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand column */}
          <div className="space-y-3">
            <Link
              href="/"
              className="inline-flex items-center text-xl font-bold tracking-tight text-foreground"
            >
              <span className="text-primary">Food</span>Repo
            </Link>
            <p className="text-xs leading-relaxed text-muted-foreground max-w-xs">
              Canonical food ingredient knowledge graph and live Sri Lankan
              supermarket, economic centre, and open-market price intelligence.
            </p>
          </div>

          {/* Link columns */}
          {FOOTER_SECTIONS.map((section) => (
            <div key={section.title} className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                {section.title}
              </h3>
              <ul className="space-y-2 text-sm">
                {section.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-muted-foreground transition-colors hover:text-primary"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 pt-6 border-t border-border/50 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <p>
            © {year} FoodRepo by{" "}
            <a
              href="https://github.com/seyone22"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-foreground hover:text-primary transition-colors"
            >
              Seyone Gunasingham
            </a>
          </p>
          <div className="flex items-center gap-4">
            <Link
              href="/documentation"
              className="hover:text-primary transition-colors"
            >
              API
            </Link>
            <Link
              href="/data"
              className="hover:text-primary transition-colors"
            >
              Data Feeds
            </Link>
            <a
              href="https://github.com/seyone22"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-primary transition-colors"
            >
              GitHub
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
