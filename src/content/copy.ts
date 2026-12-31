/**
 * All story copy. The source is Prem's brief of 24 December 2026.
 * Only Prem can change a status to "confirmed". Prem approved every word here on 31 December 2026. Mark new words with check(). The brief's own words count as confirmed.
 */
export type Status = 'confirmed' | 'check' | 'missing';

export interface Copy {
  /** Words between *stars* are set in the blue italic serif. A new line starts a new line. */
  text: string;
  status: Status;
  /** Optional missing items are hidden and do not fail a production build. */
  optional?: boolean;
  /** For missing items: what Prem needs to supply. Shown in development only. */
  question?: string;
}

const confirmed = (text: string): Copy => ({ text, status: 'confirmed' });
export const check = (text: string): Copy => ({ text, status: 'check' });
export const role = 'Product Designer';
export const name = 'Prem Patil';

export const copy = {
  hero: {
    // Prem asked for "something like I love to solve problems using design"
    line: confirmed('I love solving problems with *design.*'),
    // Prem: "no need to mention name here", because the poster shows it. The journey is told further down, so this only says what Prem does now.
    lead: confirmed('Self-taught product designer at Millions, making investing feel simple.'),
    work: confirmed('View selected work'),
    picture: confirmed('Prem Patil in black and white, leaning on folded arms and smiling, in a striped shirt.'),
  },
  started: {
    headline: confirmed('Before interfaces,\nthere were *visuals.*'),
    lead: confirmed(
      'My journey began with graphic design. I learned how typography creates hierarchy, how colour communicates emotion and how composition guides attention.',
    ),
    pieces: confirmed('Mostly social media creatives, and a few logos.'),
    hint: confirmed('Drag to turn it, or press a piece to look closer.'),
    // From Prem's own design folder. Clients are named only where the folder names them.
    prints: [
      { file: 'watch', title: confirmed('Social post'), alt: confirmed('Wear your time: a brown leather chronograph on blue and yellow, for Dalvey Watches.') },
      { file: 'paratha', title: confirmed('Logo for Paratha Paradise'), alt: confirmed('Paratha Paradise: a smiling cook in a green turban holds out a paratha.') },
      { file: 'dubai', title: confirmed('Social post for Sperto'), alt: confirmed('Dubai Adventure: a white car throws up sand in front of the lettering.') },
      {
        file: 'wfh',
        title: confirmed('Animated post for WizSPK'),
        alt: confirmed('Work from home: the letters W, F and H become a desk with a laptop, a person and a stove.'),
        moving: true,
      },
      { file: 'gym', title: confirmed('Social post'), alt: confirmed('Shape your body: a man lifts a dumbbell in front of red lettering, for Energym.') },
      { file: 'kerala', title: confirmed('Social post for Sperto'), alt: confirmed('Experience Kerala: a thatched houseboat on still water.') },
      { file: 'lockdown', title: confirmed('Social post for Wizcraft'), alt: confirmed('Describe your lockdown with a brand’s tagline, with a padlock for the letter o.') },
      { file: 'whey', title: confirmed('Logo for Your Whey'), alt: confirmed('Your Whey: the letters Y and W cut with lightning bolts.') },
      { file: 'earth', title: confirmed('Social post for WizSPK'), alt: confirmed('Think green, SPK green: a world map made of trees, for World Environment Day.') },
      { file: 'consulting', title: confirmed('Logo for C3 Consulting Group'), alt: confirmed('C3 Consulting Group: a blue C and 3 joined by four leaves and a square.') },
    ],
  },
  work: {
    headline: confirmed("Products I've\nhelped build."),
    lead: confirmed('Looking good was only the beginning.'),
    // Each project is an introduction to its case study. When the page at /work/<id>/ exists, set `ready` to true, and the button becomes a link.
    soon: confirmed('Case study coming soon'),
    labels: { role: 'Role', made: 'Worked on' },
    projects: [
      {
        id: 'millions',
        name: 'Millions',
        role,
        headline: confirmed('Making investing feel less intimidating.'),
        lead: confirmed('Building an investing experience for a new generation of investors.'),
        made: [confirmed('The whole app, idea to launch')],
        study: { ready: false, button: confirmed('Explore case study') },
      },
      {
        id: 'dhan',
        name: 'Dhan',
        role,
        headline: confirmed('Helping traders act with clarity.'),
        lead: confirmed('A stock trading and investment platform for India’s traders and investors.'),
        // Only some flows of the app. Do not suggest Prem designed all of it. Of Options Trader, Prem designed the Strategy Builder.
        made: [
          confirmed('Some flows in the app'),
          confirmed('The DhanHQ website'),
        ],
        study: { ready: true, button: confirmed('Explore case study') },
      },
    ],
    // Prem cleared these for the public site on 24 December 2026. App screens are not cleared.
    beyond: {
      headline: confirmed('At Dhan, beyond\nthe app.'),
      lead: confirmed('T-shirts, a newspaper ad, a bus, app ads, a Diwali piece and stickers.'),
      images: {
        tees: confirmed('Two black Dhan T-shirts. One repeats #MadeForTrade, the other says Bhav Bhagwan Che.'),
        paper: confirmed('A Dhan ad across the front page of the Hindustan Times.'),
        bus: confirmed('A Cityflo bus in Dhan’s green, with the line: Two types of people. Works for money. Money works for them.'),
        ads: confirmed('Two app ads. One says: Everything you need for intraday trading. The other: Trade directly on charts with Dhan.'),
        diwali: confirmed('A Diwali piece drawn like a green banknote, with a bull and the words Yeh Diwali, Dhan Wali.'),
        stickers: confirmed('Sheets of trading stickers around a Dhan welcome kit, one saying Trader Onboard.'),
      },
    },
  },
  // The case studies at /work/dhan/. The facts come only from Prem's own write-ups and screens. Prem put the page live on 31 December 2026, and cleared the paid watchlist and the growth in trades that day.
  // Of Options Trader, Prem designed the Strategy Builder only, so its other pages stay out.
  // Prem asked that a visitor sees at once that these are three separate case studies, so each has the same shape: a numbered opening, the problem, the design, the outcome.
  dhanPage: {
    title: confirmed('Designing for\npeople *who trade.*'),
    intro: confirmed('Three case studies from my work at Dhan. The product has been redesigned since, so the screens show the work as it was then.'),
    number: 'Case study',
    of: 'of 3',
    labels: { problem: 'The problem', design: 'What I designed' },
    alerts: {
      name: confirmed('Paid alerts'),
      short: 'Paid alerts',
      facts: [
        { name: 'Product', text: confirmed('Dhan mobile app') },
        { name: 'My part', text: confirmed('The whole flow') },
        { name: 'Status', text: confirmed('Live on Dhan') },
      ],
      headline: confirmed('When 250 alerts\n*aren’t enough.*'),
      text: confirmed('Every Dhan user gets 250 alerts for free. Traders who want more needed a way to get them.'),
      design: confirmed('A paid plan for up to 500 or 1,000 alerts, from the first offer to the renewal.'),
      steps: [
        { file: 'alerts-list', title: confirmed('Notice it'), text: confirmed('The offer comes after the last alert. It’s easy to find, but it never blocks the list.'), alt: confirmed('The end of the alerts list. A banner offers up to 500 or 1,000 alerts, with a Start button.') },
        { file: 'alerts-funds', title: confirmed('Choose a plan'), text: confirmed('Free and paid plans stand together. If the balance is too low, it turns red and Add money is right beside it.'), alt: confirmed('The plans screen: 250 alerts free, 500 for 299 rupees and 1,000 for 499 rupees a year. The balance is too low, so the button is grey.') },
        { file: 'alerts-done', title: confirmed('Know what you paid for'), text: confirmed('The last screen says what was bought, for how much and until when.'), alt: confirmed('1000 price alerts added, with the amount, the date and the expiry date.') },
        { file: 'alerts-renew', title: confirmed('Renew in time'), text: confirmed('The reminder comes five days before. Only the 250 extra alerts expire. The free 250 stay.'), alt: confirmed('The alerts list with a reminder at the top: 250 alerts expire in 5 days, with a Renew now button.') },
      ],
      outcome: 'The outcome',
      twice: {
        headline: confirmed('One flow,\n*used twice.*'),
        text: [
          confirmed('I designed this flow for paid watchlists first: 10 more lists, to track up to 2,000 stocks. The design could easily carry other paid extras.'),
          confirmed('Alerts came next, with the same steps. Today, paid alerts is the one that’s live on Dhan.'),
        ],
        before: { name: 'Watchlists', alt: confirmed('The plans screen for paid watchlists, with a person climbing stairs to a bookmark.') },
        after: { name: 'Alerts', alt: confirmed('The plans screen for paid alerts, with the same person climbing to a siren.') },
      },
    },
    options: {
      name: confirmed('Strategy Builder'),
      short: 'Strategy Builder',
      facts: [
        { name: 'Product', text: confirmed('Options Trader, Dhan’s web app') },
        { name: 'My part', text: confirmed('The Strategy Builder') },
        { name: 'When', text: confirmed('May to August 2022') },
        { name: 'With', text: confirmed('The CEO, a product manager and four developers') },
      ],
      headline: confirmed('One strategy,\n*too many tabs.*'),
      text: [
        confirmed('Options traders built a strategy in one tool, studied it in another and placed the trade in a broker’s terminal. The people I spoke to were frustrated with jumping between tabs.'),
        confirmed('I also studied two other options tools. One was clean, but couldn’t place a trade. The other could, but its information was scattered and the process was complicated.'),
      ],
      builder: {
        text: confirmed('One screen for the trades, the payoff graph and the button to place every order.'),
        before: { name: 'Wireframe', alt: confirmed('A grey wireframe of the strategy builder, with the trades on the left and a payoff graph on the right.') },
        after: { name: 'Final design', alt: confirmed('The finished strategy builder, with four trades, the payoff graph and a button to execute all orders.') },
      },
      outcome: 'The outcome',
      result: { number: confirmed('Nearly 200×'), text: confirmed('growth in monthly trades on Options Trader, in nine months. That is the whole team’s result. The Strategy Builder was my part of it.') },
    },
    hq: {
      name: confirmed('DhanHQ website'),
      short: 'DhanHQ',
      facts: [
        { name: 'Product', text: confirmed('DhanHQ, Dhan’s free trading API') },
        { name: 'My part', text: confirmed('The website') },
      ],
      headline: confirmed('A free API,\n*to explain.*'),
      text: confirmed('DhanHQ lets people trade with algorithms, connect apps and build services on Dhan. The website had to tell traders what that means for them.'),
      design: confirmed('A website that says what the API does and who it’s for, on the first screen.'),
      site: confirmed('The DhanHQ home page: Start trading and investing with superfast APIs, with a drawing of a server joined to a laptop and a phone.'),
      colours: ['#2D48DD', '#181154', '#5D5B75', '#827EA5', '#F2F6FF'],
      outcome: 'Beyond the website',
      inside: confirmed('The same APIs also have a place in Dhan’s web and mobile app, where people request access.'),
      app: confirmed('DhanHQ pages inside the Dhan web app and mobile app, with the API specifications and access status.'),
    },
    back: confirmed('See all my work'),
  },
  playground: {
    headline: confirmed('Made out of\n*curiosity.*'),
    lead: confirmed(
      'A collection of experiments, side projects and things I made simply because I wanted to explore an idea.',
    ),
    // The pictures are screenshots of the live sites, taken on 28 December 2026, with the sites' own sample content. Prem sent the ones of OptionsLab.
    projects: [
      {
        name: 'Inviyo',
        file: 'inviyo',
        link: 'https://inviyo.in',
        line: confirmed('Bringing the emotion of a wedding invitation online.'),
        wide: 'The Inviyo home page, with a row of wedding invitations in several Indian languages.',
        phone: 'Inviyo on a phone, showing a wedding invitation in Punjabi.',
      },
      {
        name: 'Free Tee Mockup',
        file: 'tee',
        link: 'https://freeteemockup.com',
        line: confirmed('A free tool that shows a T-shirt design properly.'),
        wide: 'The Free Tee Mockup editor. A woman wears a black T-shirt with a cat on a moon, between settings for the scene, colour, size and shadows.',
        phone: 'The Free Tee Mockup editor on a phone, with the cat design on a black T-shirt.',
      },
      {
        name: 'Easy Chat Maker',
        file: 'chat',
        link: 'https://easychatmaker.com',
        line: confirmed('Make a chat screenshot, and export it as an animated video.'),
        wide: 'The Easy Chat Maker editor. A sample chat about coffee stands between the script and the choice of chat apps, theme and wallpaper.',
        phone: 'Easy Chat Maker on a phone, previewing the sample chat.',
      },
      {
        name: 'OptionsLab',
        file: 'options',
        // It has no public site. The screen shows paper trades on synthetic data, so do not suggest real results.
        line: confirmed('My personal algo trading platform, shown here with paper trades.'),
        wide: 'The OptionsLab dashboard, with capital, open positions and closed positions for paper trades.',
        phone: 'The OptionsLab dashboard on a phone, with paper trading on.',
      },
    ],
  },
  about: {
    headline: confirmed("What I do when\nI'm not pushing\n*pixels.*"),
    // From Prem's answers of 30 December 2026. The pictures are halftone prints, as Prem asked, drawn by art/prints.mjs.
    lead: confirmed('The part my résumé leaves out.'),
    life: [
      { file: 'forts', name: confirmed('Treks') },
      { file: 'cooking', name: confirmed('Food') },
      { file: 'travel', name: confirmed('Travel') },
      { file: 'games', name: confirmed('Games') },
    ],
    more: confirmed('More about me'),
  },
  // The page at /about/, one story in Prem's voice. It is about the person only: the home page tells the career. Facts come only from Prem's answers of 30 December 2026, the public résumé and the earlier portfolio.
  aboutPage: {
    title: confirmed('I notice how things are *designed.*'),
    intro: confirmed('I’m Prem, from Mumbai. I take inspiration from everything I observe: an unusual street sign, a pattern in nature, a fort on a hill.'),
    chapters: [
      {
        files: ['parcel'],
        headline: confirmed('The business failed.\n*The design stayed.*'),
        text: [
          confirmed('On paper, I’m an engineer. As a designer, I’m self-taught. I started a dropshipping business and did all the design for it myself: the logo, the ad creatives, everything.'),
          confirmed('The business didn’t last. But designing was the part I enjoyed, so I kept going.'),
        ],
      },
      {
        files: ['pasta'],
        headline: confirmed('I love to eat.\n*And to cook.*'),
        text: [confirmed('I’m a foodie. Biryani and pasta are what I make, and what I’m known for.')],
      },
      {
        files: ['cricket', 'volleyball', 'cultures', 'suitcase'],
        headline: confirmed('I play,\n*and I travel.*'),
        text: [
          confirmed('My games are cricket and volleyball, both outdoors. I also like to travel, because I like to see how different cultures live.'),
          confirmed('My hobbies are also how I break through creative blocks.'),
        ],
      },
      {
        files: ['brahmatal'],
        headline: confirmed('And I go\n*trekking.*'),
        text: [
          confirmed('I’ve done one long trek so far, to Brahmatal. The others were in Maharashtra, and most of those lead to forts.'),
          confirmed('You could see old walls. I see design, because every fort was planned with a strategy.'),
        ],
      },
    ],
    end: {
      headline: confirmed('Good with *details.*'),
      text: [
        confirmed('That’s what my friends say, and that I’m good at my craft. See for yourself.'),
      ],
      work: confirmed('See my work'),
    },
  },
  // Everything here is from the résumé, oldest first. `craft` colours the line: it turns blue where graphic design becomes product design.
  experience: {
    headline: confirmed('From visuals\nto *experiences.*'),
    jobs: [
      { craft: 'graphic', when: 'Oct 2018 to Nov 2019', role: confirmed('Graphic Designer'), where: confirmed('Sperto Travel Experiences, Mumbai'), did: confirmed('Made social media posts, emailers and newsletters.') },
      { craft: 'graphic', when: 'Dec 2019 to May 2021', role: confirmed('Graphic Designer'), where: confirmed('Wizspk Communication & PR, Mumbai'), did: confirmed('Made social media posts and motion graphics for clients.') },
      { craft: 'product', when: 'May to Jul 2021', role: confirmed('UI/UX Design Intern'), where: confirmed('Recreate AI, Bangalore'), did: confirmed('Planned the website structure, made the style guide and designed the site.') },
      { craft: 'product', when: 'Jul 2021 to now', role: confirmed(role), where: confirmed('Raise Financial Services (Dhan), Mumbai'), did: confirmed('Designed the Millions app from idea to launch, and managed a team of 6 product designers.') },
    ],
  },
  // From the résumé, except the last group, which is from Prem's earlier portfolio. Icons are in src/sections/tools.
  tools: {
    headline: confirmed('Tools I\n*work with.*'),
    // Prem, 30 December 2026: "self learner & fast adopter"
    lead: confirmed('I learn on my own, and I pick up new tools fast.'),
    groups: [
      { name: 'Design', items: [{ icon: 'figma', name: confirmed('Figma') }, { icon: 'adobe', name: confirmed('Adobe Creative Suite') }] },
      {
        name: 'AI and building',
        items: [
          { icon: 'claudecode', name: confirmed('Claude Code') },
          { icon: 'elevenlabs', name: confirmed('ElevenLabs') },
          { icon: 'react', name: confirmed('React') },
          { icon: 'fastapi', name: confirmed('FastAPI') },
          { icon: 'html5', name: confirmed('HTML and CSS') },
        ],
      },
      { name: 'Learning now', items: [{ icon: 'cube', name: confirmed('3D design') }, { icon: 'rive', name: confirmed('Rive') }] },
    ],
  },
  contact: {
    headline: confirmed("Let's make something\n*meaningful.*"),
    // The last word changes to these in turn, as Prem asked. "Beautiful" and "impactful" are Prem's.
    words: [confirmed('*beautiful.*'), confirmed('*useful.*'), confirmed('*impactful.*'), confirmed('*memorable.*')],
  },
};

export const links = {
  email: 'patil.prem026@gmail.com',
  linkedin: 'https://www.linkedin.com/in/prem-patil-94848622/',
  resume: '/resume.pdf',
};

/** The menu, which Prem asked to keep to four links. Contact is the footer, on every page. */
export const pages = [
  { id: 'work', href: '/#work', name: 'Work' },
  { id: 'projects', href: '/#playground', name: 'Side projects' },
  { id: 'person', href: '/about/', name: 'About me' },
  { id: 'contact', href: '#contact', name: 'Contact' },
];
