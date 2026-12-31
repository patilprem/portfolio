# prempatil.com

Personal site for Prem Patil, Product Designer. The current brief is "From Visuals to Experiences", sent 24 December 2026. It is kept in the project's private memory, not in this public repository. Ask Prem for it if you do not have it. Decisions since then:

- Hosting is **Cloudflare** (static files on Workers). The site is live at https://prempatil.com since 31 December, and every change merged into `main` goes live by itself. Small changes Prem asks for go live directly, as Prem said that day. Show new pages and larger changes in the preview first, and ask before merging them.
- The logo mark in `src/components/Logo.astro` and `public/favicon.svg` is Prem's own, from the earlier portfolio.
- `public/resume.pdf` must not contain a phone number.
- Selected work holds Millions and Dhan only. At Dhan, Prem designed some flows of the app and the DhanHQ website. Of Options Trader, Prem designed the Strategy Builder only. Prem designed the whole paid alerts flow. Do not suggest Prem designed the whole app. Leave Neo out. Prem cleared the three app and web screens in `src/sections/screens/` on 31 December.
- Prem cleared the Dhan T-shirts, newspaper ad, bus, app ads, Diwali piece and stickers in `src/sections/dhan/` for the public site. They are cut from an 800px collage, so keep them small until Prem sends larger files. The app and web screens are cleared too, and so are the pictures in `src/sections/study/`, the paid watchlist story and the "nearly 200 times" growth in trades on Options Trader. Nothing else from Dhan or Millions is.
- Inviyo, Free Tee Mockup, Easy Chat Maker and OptionsLab are side projects. OptionsLab is not live.
- As a graphic designer, Prem mostly designed **social media creatives and a few logos**. Lead the moodboard with those, and do not claim more print, poster or brand work than that. The Dhan pieces above are the exception.
- Selected work comes straight after the graphic design ring. Prem asked for this and took out the scroll scene in between, where a poster became an app. Two versions of that scene are kept on the local branches `option/poster-to-app` and `option/post-becomes-app`.

## Where things are

- `src/sections/`: the other sections. The opening screen (`Hero.astro`) is a poster: the name as large as it fits, Prem in front in black and white, and "I love solving problems with design" on a strip, in Prem's spirit ("I love to solve problems using design"). Prem chose it on 30 December, and asked that the short text beside the photo repeat neither the name nor the journey from graphic to product design, which the sections below tell. On phones the two names are stacked in white and Prem stands to the right, because Prem did not like the surname over the shirt. The blue has light behind the head and printed dots (`halftone.ts`), because Prem found flat blue "very plain", and then asked to "make the background subtle", so keep both faint. It has one button, to the work: Prem took out "Explore my story", because it only led to the next section. It is the closest to their reference, bhavyadhanwani.dev ("too flashy but good reference"). Prem turned down a blue curve, colour cards, big letters, posts on the wall, a headline split around the portrait, a plain photo beside the headline, a dark room and a photo as a sliding puzzle. The curve, the cards and the puzzle are on the local branches `option/curve`, `option/colour-cards` and `option/puzzle`. Prem also asked for a "designer vibe", "simple & elegant" and "don't make it too simple", so keep it calm. Nothing may change Prem's face or body.
- `src/components/Nav.astro`: the menu. Prem said the first one's items were "not looking as links" and its names were confusing, turned down "Graphic design" as a name, and asked for "4 simple links" with a UI that looks "stunning". On phones they are four coloured cards, each with a large name and an arrow. Prem took out the pictures they had at first.
- `src/components/Photo.astro`: use it for every picture. It writes AVIF in several sizes and a blurred stand-in, because Prem found photos slow on a phone.
- `src/sections/Playground.astro`: the side projects, each shown as a SaaS product with real screenshots of its live site, as Prem asked. The pictures are in `src/sections/products/`: a 1440 by 900 view and a phone view. Wide screens show the first and phones the second. Wide screens have two rows of two, as Prem asked: one large panel each was too big, and four in a row too compact. Prem sent the OptionsLab screens: it was their personal algo trading platform, with no site to visit. They show paper trades on synthetic data, so never suggest real trading results. The playable tiles from before are on the local branch `option/playable-tiles`.
- `src/pages/work/dhan.astro`: three Dhan case studies on one page: paid alerts, the Strategy Builder and the DhanHQ website, as the work was then. Prem asked that visitors see they are three, so each has a numbered opening in its own colour and the same parts (problem, design, outcome), and a bar under the menu shows which one is in view. `options-wire.webp` is Prem's own wireframe traced again, because the original is only 808px wide. `art/covers.mjs` draws the three covers from Prem's screens. The pictures are in `src/sections/study/`, with people's names and photos covered. Prem has no answer on why Dhan chose paid alerts over paid watchlists, so the page does not explain it.
- `src/sections/Work.astro`: Millions and Dhan as short introductions that lead to their case studies, as Prem asked. Dhan leads to its page. The one for Millions comes later, so it says "coming soon". Set `study.ready` in `copy.ts` when a page exists. A draft of the pages is on the local branch `option/case-studies`. The section title stands on the same dark ground and left edge as Millions, because Prem said it did not look like part of the section. The role is small, quiet text: Prem found a large yellow one too loud.
- `src/sections/About.astro`, `Experience.astro` and `Tools.astro`: who Prem is, the work timeline and the software Prem knows, all three as Prem asked. Facts come from the public résumé and the earlier portfolio. The portrait from the opening screen must not appear again here: Prem said "photo is repeating". "What I do when I'm not pushing pixels" (Prem's pick) is compact on the home page. The line under it must not tell what the story tells, as Prem asked. It leads to the full page at `/about/` (`src/pages/about.astro`), as Prem asked. That page is one story in Prem's voice, because Prem asked that it "tell a person who I am" and "feel like written by content writer": someone who notices how things are designed. The failed dropshipping business is its turning point. Prem said of a seven-part version "the flow is not looking good", so it is one walk in a straight line: the fort far away at the top, a few parts joined by a dotted route, and the fort close at the end. Keep it short and on one ground. Its headings name the general interest, such as trekking, and places like Brahmatal and the forts go in the text, as Prem asked. Prem also said it "shouldn't feel similar" to the home page, so it holds only the person: no jobs, Dhan, Millions or side projects, and no picture that is on the home page. Its facts come only from Prem's answers of 30 December, the public résumé and the earlier portfolio's about page. Do not add scenes, feelings or lessons. The home page's four pictures are halftone prints, as Prem asked on 31 December: small 3D scenes (`art/scenes.js`, `art/prints.mjs`, `src/sections/prints/`) that `src/components/print.ts` turns into dots. The About page gets Prem's actual photos, not halftones. Until they come it keeps its pixel art placeholders (`art/pixels.py`, `src/components/Pixels.astro`, `src/sections/person/`). Halftone versions of those are on the local branch `option/halftone-about`. Prem found the first, simpler set could "be better", so they are shaded with printed dots, in four frames that move with the scroll or under the cursor. Do not show one narrower than about 130px: the detail turns to noise. Tool icons are in `src/sections/tools/`.
- `src/components/Footer.astro`: the end of every page: Prem's own headline in very large words on black, one email address and the links. The last word changes in place, as Prem asked. Prem took out its pause button, and it stays still for people who ask for less motion. Behind it are the opening screen's printed dots, in dark blue, because Prem wanted it to "look like it is part of design language". They are one even, very faint pattern: Prem found brighter dots hard to read over, and cleared areas around the text looked like backgrounds. Prem chose it on 30 December, after turning down an envelope that opened and the logo as a small puzzle on blue. Keep toys out of it.
- `src/sections/device.ts`: the live 3D phone in Selected work, and the laptop for Dhan's Options Trader on the web. On wide screens they are pinned beside the words. On phones nothing is pinned, and each project has its devices in one view (Dhan's phone stands beside the laptop, as Prem asked), because Prem found the pinned version cut the text. A screen shows a placeholder unless `src/sections/screens/<project>.webp` (phone) or `<project>-web.webp` (laptop) exists. Add another only after Prem clears it.
- `public/og.jpg`: the picture shown when someone shares a link, taken from the opening screen. Add new pages to `public/sitemap.xml`.
- `src/sections/moodboard/`: Prem's graphic design pieces, shown on a curved ring that turns by itself, as Prem asked. Add a square image there and its words in `copy.started.prints`.

## Rules

1. **Never invent facts.** No made-up numbers, quotes, dates, clients or lessons. Use only the copy in `src/content/copy.ts`.
2. **Respect copy status.** Every string is `confirmed`, `check` or `missing`. Only Prem can change one to `confirmed`.
3. **Do not imitate Millions or Dhan.** No recreated screens, logos or internal details. Use only images Prem supplies and clears.
4. **No scroll-jacking.** Native scroll speed always. The only pinned scene is Selected work, on wide screens.
5. **Content first.** Every word is in the HTML and readable with JavaScript off.
6. **Commit at the end of each phase.** Merge into `main` without asking only for a small change that Prem asked for.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Work locally. Copy to check is yellow. |
| `npm run typecheck`, `npm run lint` | Fast checks |
| `npm test` | Preview build, then Playwright and axe. Set `CHROMIUM_PATH` to use an installed browser. |
| `npm run build:preview` | Build with missing copy hidden |
| `npm run build` | Production build. Fails while required copy is unconfirmed or missing. |
| `npm run deploy` | Production build, then publish to Cloudflare. Ask first. |

## Quality limits

| Measure | Limit |
| --- | --- |
| Largest Contentful Paint, Lighthouse mobile | under 2.5s |
| Cumulative Layout Shift | under 0.1 |
| JavaScript before the 3D phone loads, gzipped | under 120 KB |
| First load, all files | under 800 KB |
| Lighthouse accessibility | 100 |
| Lighthouse performance, mobile | 90 or more |
| Touch targets | at least 44 by 44px |

Meet WCAG 2.2 AA. Animate only `transform`, `opacity` and `clip-path`. Test at 360, 390, 430, 768, 1024, 1440 and 1920px wide.
