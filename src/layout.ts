import { canonical, homeJsonLd, robotsFor, type PageSeo } from "./seo";
import { ADDRESS, COMPANY, EMAIL, esc, FOOTER_LINE, SITE_ORIGIN } from "./util";

const SOLUTIONS_BUSINESS = [
  { href: "/call-centers", label: "Call centers", note: "Card-not-present processing" },
  { href: "/ecommerce", label: "Online stores", note: "Gateway, checkout, chargeback defense" },
  { href: "/retail", label: "Retail", note: "In-person processing and POS" },
  { href: "/restaurants", label: "Restaurants", note: "Handheld checkout at the table" },
];

const SOLUTIONS_SITUATION = [
  { href: "/switching", label: "Already processing", note: "Bring your statement" },
  { href: "/startups", label: "New businesses", note: "A first merchant account" },
  { href: "/declined", label: "Declined by a bank", note: "We still submit the application" },
  { href: "/dispute-defense", label: "Dispute defense", note: "For businesses that already accept cards" },
];

const NAV = [
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

const FOOTER_COLUMNS: [string, [string, string][]][] = [
  ["Solutions", [...SOLUTIONS_BUSINESS, ...SOLUTIONS_SITUATION].map((item) => [item.href, item.label] as [string, string])],
  [
    "Company",
    [
      ["/services", "Services"],
      ["/about", "About"],
      ["/contact", "Contact"],
      ["/book", "Book an appointment"],
      ["/apply", "Apply"],
    ],
  ],
  [
    "Policies",
    [
      ["/application-fee", "Application fee"],
      ["/privacy", "Privacy"],
      ["/terms", "Terms"],
      ["/portal/login", "Merchant sign in"],
    ],
  ],
];

const CHEVRON = `<svg class="chev" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const HEAD_ASSETS = `<link rel="icon" href="/assets/icons/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/assets/icons/apple-touch-icon.png">
<link rel="preload" href="/assets/fonts/inter-latin-var.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/styles.css">`;

export const ARROW = `<svg class="arrow" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h9.5M8.5 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

export function layout(opts: {
  seo: PageSeo;
  hostname: string;
  main: string;
  current?: string;
  alsoEvent?: string;
  jsonLd?: boolean;
  extraLd?: readonly unknown[];
  track?: boolean;
  robots?: string;
}): string {
  const robots = opts.robots ?? robotsFor(opts.hostname, opts.seo.path);
  const url = canonical(opts.seo.path);
  const vertical = opts.seo.vertical ? ` data-paycore-vertical="${esc(opts.seo.vertical)}"` : "";
  const also = opts.alsoEvent ? ` data-paycore-also="${esc(opts.alsoEvent)}"` : "";
  const event = opts.track === false ? "" : ` data-paycore-event="page_view"`;
  const ld = [...(opts.jsonLd ? [homeJsonLd()] : []), ...(opts.extraLd ?? [])]
    .map((data) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`)
    .join("\n");
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(opts.seo.title)}</title>
<meta name="description" content="${esc(opts.seo.description)}">
<link rel="canonical" href="${esc(url)}">
<meta name="robots" content="${esc(robots)}">
<meta name="theme-color" content="#08131b">
<meta property="og:type" content="website">
<meta property="og:site_name" content="PaycoreOS">
<meta property="og:title" content="${esc(opts.seo.title)}">
<meta property="og:description" content="${esc(opts.seo.description)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${SITE_ORIGIN}/assets/logo.png">
<meta name="twitter:card" content="summary_large_image">
${HEAD_ASSETS}
<link rel="preload" href="/assets/fonts/inter-tight-latin-var.woff2" as="font" type="font/woff2" crossorigin>
${ld}
</head>
<body data-site="paycoreos" data-fee-payments="off"${event} data-paycore-path="${esc(opts.seo.path)}"${vertical}${also}>
<a class="skip" href="#content">Skip to content</a>
${publicNav(opts.current ?? opts.seo.path)}
<main id="content">
${opts.main}
</main>
${publicFooter()}
<script src="/site.js" defer></script>
<script src="/track.js" defer></script>
</body>
</html>`;
}

function solutionLinks(items: typeof SOLUTIONS_BUSINESS, current: string): string {
  return items
    .map(
      (item) =>
        `<li><a href="${item.href}"${item.href === current ? ' aria-current="page"' : ""}><span class="mega-label">${item.label}</span><span class="mega-note">${item.note}</span></a></li>`,
    )
    .join("");
}

function publicNav(current: string): string {
  const inSolutions = [...SOLUTIONS_BUSINESS, ...SOLUTIONS_SITUATION].some((item) => item.href === current);
  const links = NAV.map(
    (item) => `<li><a class="nav-link" href="${item.href}"${item.href === current ? ' aria-current="page"' : ""}>${item.label}</a></li>`,
  ).join("");
  return `<header class="site-header">
  <div class="nav-inner">
    <a class="brand" href="/" aria-label="PaycoreOS home">
      <img src="/assets/logo-light.png" alt="PaycoreOS" width="300" height="112">
    </a>
    <button class="nav-toggle" id="ntoggle" type="button" aria-controls="site-menu" aria-expanded="false">
      <span class="sr-only">Menu</span><span class="bars" aria-hidden="true"><span></span><span></span></span>
    </button>
    <div class="site-menu" id="site-menu">
      <ul class="nav-links" id="nl">
        <li class="has-menu">
          <button class="nav-link nav-disclosure${inSolutions ? " is-current" : ""}" type="button" aria-expanded="false" aria-controls="menu-solutions">Solutions ${CHEVRON}</button>
          <div class="mega" id="menu-solutions">
            <div class="mega-col">
              <p class="mega-head">By business</p>
              <ul>${solutionLinks(SOLUTIONS_BUSINESS, current)}</ul>
            </div>
            <div class="mega-col">
              <p class="mega-head">By situation</p>
              <ul>${solutionLinks(SOLUTIONS_SITUATION, current)}</ul>
            </div>
          </div>
        </li>
        ${links}
      </ul>
      <div class="nav-actions">
        <a class="nav-signin" href="/portal/login">Sign in</a>
        <a class="btn-s btn-sm" href="/book"${current === "/book" ? ' aria-current="page"' : ""}>Book an appointment</a>
        <a class="btn-p btn-sm" href="/apply"${current === "/apply" ? ' aria-current="page"' : ""}>Apply</a>
      </div>
    </div>
  </div>
</header>`;
}

function publicFooter(): string {
  const cols = FOOTER_COLUMNS.map(
    ([title, items]) =>
      `<div class="footer-col"><p class="footer-head">${title}</p><ul>${items.map(([href, label]) => `<li><a href="${href}">${label}</a></li>`).join("")}</ul></div>`,
  ).join("");
  return `<footer class="site-footer">
  <div class="footer-top">
    <div class="footer-brand">
      <a class="brand" href="/" aria-label="PaycoreOS home"><img src="/assets/logo-light.png" alt="PaycoreOS" width="300" height="112" loading="lazy"></a>
      <p class="sf-tag">Powerful Operating Support. Powerful Growth.</p>
      <address>
        <span>${COMPANY}</span>
        <span>${ADDRESS}</span>
        <a href="mailto:${EMAIL}">${EMAIL}</a>
      </address>
    </div>
    <nav class="footer-cols" aria-label="Footer">${cols}</nav>
  </div>
  <div class="footer-bottom">
    <p class="sf-legal">${FOOTER_LINE}</p>
    <p class="sf-copy">© 2026 ${COMPANY}</p>
  </div>
</footer>`;
}

export function pageHero(opts: { eyebrow?: string; h1: string; lede?: string; actions?: string; extra?: string; aside?: string; compact?: boolean }): string {
  const main = `${opts.eyebrow ? `<p class="eyebrow">${opts.eyebrow}</p>` : ""}
      <h1>${opts.h1}</h1>
      ${opts.lede ? `<p class="lede">${opts.lede}</p>` : ""}
      ${opts.actions ? `<div class="hero-actions">${opts.actions}</div>` : ""}
      ${opts.extra || ""}`;
  return `<header class="page-hero${opts.compact ? " is-compact" : ""}">
    ${
      opts.aside
        ? `<div class="page-hero-inner has-aside"><div class="ph-main">${main}</div><div class="ph-aside settle">${opts.aside}</div></div>`
        : `<div class="page-hero-inner">${main}</div>`
    }
  </header>`;
}

export function appShell(opts: { title: string; hostname: string; path: string; kind: "portal" | "admin"; body: string; wide?: boolean }): string {
  const home = opts.kind === "admin" ? "/admin" : "/portal";
  const links =
    opts.kind === "admin"
      ? [
          ["/admin", "Applications"],
          ["/admin/bookings", "Bookings"],
          ["/admin/processors", "Processors"],
          ["/admin/fields", "Fields"],
          ["/admin/statuses", "Statuses"],
          ["/admin/ticket-types", "Ticket types"],
          ["/admin/messages", "Messages"],
          ["/admin/outbox", "Email queue"],
        ]
      : [
          ["/portal", "Dashboard"],
          ["/", "Public site"],
        ];
  const signedOut = opts.path.endsWith("/login");
  const nav = links
    .map(([href, label]) => `<a href="${href}"${href === opts.path ? ' aria-current="page"' : ""}>${label}</a>`)
    .join("");
  const label = opts.kind === "admin" ? "Admin" : "Portal";
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(opts.title)}</title>
<meta name="robots" content="${esc(robotsFor(opts.hostname, opts.path))}">
${HEAD_ASSETS}
</head>
<body data-site="paycoreos" data-fee-payments="off" class="app-body app-${opts.kind}">
<header class="app-bar">
  <a class="app-brand" href="${signedOut ? "/" : home}"><img src="/assets/logo-light.png" alt="PaycoreOS" width="300" height="112"><span class="app-tag">${label}</span></a>
  ${
    signedOut
      ? `<a class="app-public" href="/">Public site</a>`
      : `<nav class="app-nav" aria-label="${label}">${nav}</nav>
  <form method="post" action="${opts.kind === "admin" ? "/admin/logout" : "/portal/logout"}"><button type="submit" class="linkish">Sign out</button></form>`
  }
</header>
<main id="content" class="app-main${signedOut ? " is-auth" : ""}${opts.wide ? " is-wide" : ""}">${opts.body}</main>
</body>
</html>`;
}

const STATUS_ICONS = {
  check: `<path d="m7 12.5 3.2 3.2L17 9"/>`,
  alert: `<path d="M12 7.5v5.5"/><path d="M12 16.5h.01"/>`,
  search: `<circle cx="11" cy="11" r="5.5"/><path d="m15.5 15.5 4 4"/>`,
} as const;

const NEXT_LINKS: readonly (readonly [string, string, string])[] = [
  ["/", "Home", "Processing, point of sale, and dispute defense."],
  ["/apply", "Apply", "The application fee is $39."],
  ["/book", "Book an appointment", "Pick an open time on the booking page."],
  ["/contact", "Contact", "Send one message. Choose a reason."],
];

export function simplePage(opts: {
  hostname: string;
  title: string;
  h1: string;
  body: string;
  path: string;
  statusNote?: string;
  eyebrow?: string;
  icon?: keyof typeof STATUS_ICONS;
  tone?: "ok" | "error";
}): string {
  const icon = opts.icon
    ? `<span class="status-icon${opts.tone === "error" ? " is-error" : opts.tone === "ok" ? " is-ok" : ""}" aria-hidden="true"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${STATUS_ICONS[opts.icon]}</svg></span>`
    : "";
  const next = NEXT_LINKS.filter(([href]) => href !== opts.path)
    .map(([href, label, text]) => `<a class="next-card" href="${href}"><b>${label} ${ARROW}</b><span>${text}</span></a>`)
    .join("");
  return layout({
    hostname: opts.hostname,
    seo: { path: opts.path, title: opts.title, description: opts.h1, h1: opts.h1 },
    robots: "noindex, nofollow",
    track: false,
    main: `${pageHero({ eyebrow: opts.eyebrow ? esc(opts.eyebrow) : undefined, h1: esc(opts.h1), compact: true })}
  <section class="section">
    <div class="container status-wrap">
      <div class="status-card">${icon}<div class="status-body">${opts.body}</div></div>
      <nav class="next-grid" aria-label="Next steps">${next}</nav>
    </div>
  </section>`,
  });
}
