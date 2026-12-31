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
    story: confirmed('Explore my story'),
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
        // Only some flows of the app. Do not suggest Prem designed all of it. Options Trader waits for Prem to say what they designed.
        made: [
          confirmed('Some flows in the app'),
          confirmed('The DhanHQ website'),
        ],
        study: { ready: false, button: confirmed('Explore case study') },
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
    // From Prem's answers of 30 December 2026. The pictures are drawn by art/pixels.py until Prem sends photos.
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

export const sections = [
  { id: 'journey', name: 'Journey' },
  { id: 'work', name: 'Work' },
  { id: 'playground', name: 'Playground' },
  { id: 'about', name: 'About' },
];
