# prempatil.com

Personal site for Prem Patil. The full brief, `PLAN.md`, is kept out of this public repository because it holds private launch notes. Ask Prem for it if you do not have it. Where they differ, this file wins:

- Hosting is **Cloudflare** (static files on Workers), not Vercel. Decided 24 December 2026.
- `public/resume.pdf` must not contain a phone number. Decided 24 December 2026.
- The look is rich and animated: **Three.js, 3D scenes, animation and images**. This replaces the plan's "no WebGL" rule. The JavaScript and first load limits below may be passed where 3D needs it, but load 3D after the text. Decided 24 December 2026.

- **One poster carries the story.** It shows Prem's portrait and changes form in each chapter: a print, printing plates, a working screen, plain language, Prem's own products, and photos on its back. This replaces the plan's travelling place name and Goa poster. Decided 24 December 2026.

## Rules

1. **Never invent facts.** No made-up numbers, quotes, dates, clients or lessons. Use only the copy in `src/content/copy.ts`.
2. **Respect copy status.** Every string is `confirmed`, `check` or `missing`. Only Prem can change one to `confirmed`.
3. **Do not imitate the Millions app.** No recreated Millions or Dhan screens, logos or internal details. Use only images Prem puts in `src/assets/millions/`.
4. **No scroll-jacking.** Native scroll speed always. Pinned scenes only where section 5 of the plan names them.
5. **Content first.** Every word is in the HTML and readable with JavaScript off.
6. **Stop at every STOP marker** in the plan. Show the result, then wait for Prem's approval.
7. **Commit at the end of each phase.** Do not push or deploy without asking.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Work locally. Copy to check is yellow, missing copy is magenta. |
| `npm run typecheck`, `npm run lint` | Fast checks |
| `npm test` | Preview build, then Playwright and axe. Set `CHROMIUM_PATH` to use an installed browser. |
| `npm run build:preview` | Build with missing copy hidden |
| `npm run build` | Production build. Fails while required copy is unconfirmed or missing. |
| `npm run deploy` | Production build, then publish to Cloudflare. Ask first. |

## Quality limits

| Measure | Limit |
| --- | --- |
| Largest Contentful Paint, Lighthouse mobile | under 2.5s |
| Cumulative Layout Shift | under 0.05 |
| Total JavaScript, gzipped | under 120 KB |
| First load, all files | under 800 KB |
| Lighthouse accessibility | 100 |
| Lighthouse performance, mobile | 90 or more |
| Touch targets | at least 44 by 44px |

Meet WCAG 2.2 AA. Animate only `transform`, `opacity` and `clip-path`. Test at 360, 390, 768, 1280 and 1920px wide.
