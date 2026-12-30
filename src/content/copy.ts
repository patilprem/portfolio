/**
 * All story copy. The source is Prem's brief of 24 December 2026.
 * Only Prem can change a status to "confirmed". The brief's own words count as confirmed.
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
const check = (text: string): Copy => ({ text, status: 'check' });

export const role = 'Product Designer';
export const name = 'Prem Patil';

export const copy = {
  hero: {
    // Prem asked for "something like I love to solve problems using design"
    headline: check('I love solving\nproblems with\n*design.*'),
    lead: confirmed(
      `I'm ${name}, a graphic designer turned product designer, currently building investing experiences at Millions.`,
    ),
    story: confirmed('Explore my story'),
    work: confirmed('View selected work'),
    picture: check('Prem Patil at a wooden table in a garden, with folded hands, smiling, in a striped shirt.'),
    // # stands for a number
    puzzle: {
      name: check('Sliding puzzle of the photo'),
      hint: check('Three moves will fix it.'),
      moves: check('Moves: #'),
      solved: check('Solved. Moves: #'),
      shuffle: check('Shuffle'),
      piece: check('Move piece #'),
    },
  },
  started: {
    headline: confirmed('Before interfaces,\nthere were *visuals.*'),
    lead: confirmed(
      'My journey began with graphic design. I learned how typography creates hierarchy, how colour communicates emotion and how composition guides attention.',
    ),
    pieces: check('Mostly social media creatives, and a few logos.'),
    hint: check('Drag to turn it, or press a piece to look closer.'),
    // From Prem's own design folder. Clients are named only where the folder names them.
    prints: [
      { file: 'watch', title: check('Social post'), alt: check('Wear your time: a brown leather chronograph on blue and yellow, for Dalvey Watches.') },
      { file: 'paratha', title: check('Logo for Paratha Paradise'), alt: check('Paratha Paradise: a smiling cook in a green turban holds out a paratha.') },
      { file: 'dubai', title: check('Social post for Sperto'), alt: check('Dubai Adventure: a white car throws up sand in front of the lettering.') },
      {
        file: 'wfh',
        title: check('Animated post for WizSPK'),
        alt: check('Work from home: the letters W, F and H become a desk with a laptop, a person and a stove.'),
        moving: true,
      },
      { file: 'gym', title: check('Social post'), alt: check('Shape your body: a man lifts a dumbbell in front of red lettering, for Energym.') },
      { file: 'kerala', title: check('Social post for Sperto'), alt: check('Experience Kerala: a thatched houseboat on still water.') },
      { file: 'lockdown', title: check('Social post for Wizcraft'), alt: check('Describe your lockdown with a brand’s tagline, with a padlock for the letter o.') },
      { file: 'whey', title: check('Logo for Your Whey'), alt: check('Your Whey: the letters Y and W cut with lightning bolts.') },
      { file: 'earth', title: check('Social post for WizSPK'), alt: check('Think green, SPK green: a world map made of trees, for World Environment Day.') },
      { file: 'consulting', title: check('Logo for C3 Consulting Group'), alt: check('C3 Consulting Group: a blue C and 3 joined by four leaves and a square.') },
    ],
  },
  work: {
    headline: confirmed("Products I've\nhelped build."),
    lead: confirmed('Looking good was only the beginning.'),
    // Each project is an introduction to its case study. When the page at /work/<id>/ exists, set `ready` to true, and the button becomes a link.
    soon: check('Case study coming soon'),
    labels: { role: 'Role', made: 'Worked on' },
    projects: [
      {
        id: 'millions',
        name: 'Millions',
        role,
        headline: confirmed('Making investing feel less intimidating.'),
        lead: confirmed('Building an investing experience for a new generation of investors.'),
        made: [
          check('The whole app, idea to launch'),
          check('Onboarding and activation'),
        ],
        study: { ready: false, button: confirmed('Explore case study') },
      },
      {
        id: 'dhan',
        name: 'Dhan',
        role,
        headline: confirmed('Helping traders act with clarity.'),
        lead: check('A stock trading and investment platform for India’s traders and investors.'),
        // Only some flows of the app. Do not suggest Prem designed all of it. Options Trader waits for Prem to say what they designed.
        made: [
          check('Some flows in the app'),
          check('The DhanHQ website'),
        ],
        study: { ready: false, button: confirmed('Explore case study') },
      },
    ],
    // Prem cleared these for the public site on 24 December 2026. App screens are not cleared.
    beyond: {
      headline: check('At Dhan, beyond\nthe app.'),
      lead: check('T-shirts, a newspaper ad, a bus, app ads, a Diwali piece and stickers.'),
      images: {
        tees: check('Two black Dhan T-shirts. One repeats #MadeForTrade, the other says Bhav Bhagwan Che.'),
        paper: check('A Dhan ad across the front page of the Hindustan Times.'),
        bus: check('A Cityflo bus in Dhan’s green, with the line: Two types of people. Works for money. Money works for them.'),
        ads: check('Two app ads. One says: Everything you need for intraday trading. The other: Trade directly on charts with Dhan.'),
        diwali: check('A Diwali piece drawn like a green banknote, with a bull and the words Yeh Diwali, Dhan Wali.'),
        stickers: check('Sheets of trading stickers around a Dhan welcome kit, one saying Trader Onboard.'),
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
        line: check('A free tool that shows a T-shirt design properly.'),
        wide: 'The Free Tee Mockup editor. A woman wears a black T-shirt with a cat on a moon, between settings for the scene, colour, size and shadows.',
        phone: 'The Free Tee Mockup editor on a phone, with the cat design on a black T-shirt.',
      },
      {
        name: 'Easy Chat Maker',
        file: 'chat',
        link: 'https://easychatmaker.com',
        line: check('Make a chat screenshot, and export it as an animated video.'),
        wide: 'The Easy Chat Maker editor. A sample chat about coffee stands between the script and the choice of chat apps, theme and wallpaper.',
        phone: 'Easy Chat Maker on a phone, previewing the sample chat.',
      },
      {
        name: 'OptionsLab',
        file: 'options',
        // It has no public site. The screen shows paper trades on synthetic data, so do not suggest real results.
        line: check('My personal algo trading platform, shown here with paper trades.'),
        wide: 'The OptionsLab dashboard, with capital, open positions and closed positions for paper trades.',
        phone: 'The OptionsLab dashboard on a phone, with paper trading on.',
      },
    ],
  },
  about: {
    headline: confirmed("There's a person\nbehind the *pixels.*"),
    // From Prem's answers of 30 December 2026. The pictures are drawn by art/pixels.py until Prem sends photos.
    lead: check('You’ve seen the work. The rest is forts, food and a business that failed.'),
    life: [
      { file: 'forts', name: check('Treks') },
      { file: 'pasta', name: check('Food') },
      { file: 'travel', name: check('Travel') },
      { file: 'games', name: check('Games') },
    ],
    more: check('More about me'),
  },
  // The page at /about/, one story in Prem's voice. It is about the person only: the home page tells the career. Facts come only from Prem's answers of 30 December 2026, the public résumé and the earlier portfolio.
  aboutPage: {
    title: check('I notice how things are *designed.*'),
    intro: check('I’m Prem, from Mumbai. I take inspiration from everything I observe: an unusual street sign, a pattern in nature, a fort on a hill.'),
    chapters: [
      {
        files: ['parcel'],
        headline: check('The business failed.\n*The design stayed.*'),
        text: [
          check('On paper, I’m an engineer. But I started a dropshipping business, and I did all the design for it myself: the logo, the ad creatives, everything.'),
          check('The business didn’t last. But designing was the part I enjoyed, so I kept going.'),
        ],
      },
      {
        files: ['cooking'],
        headline: check('I love to eat.\n*And to cook.*'),
        text: [check('I’m a foodie. Biryani and pasta are what I make, and what I’m known for.')],
      },
      {
        files: ['cricket', 'volleyball', 'cultures', 'suitcase'],
        headline: check('I play,\n*and I travel.*'),
        text: [
          check('My games are cricket and volleyball, both outdoors. I also like to travel, because I like to see how different cultures live.'),
          check('My hobbies are also how I break through creative blocks.'),
        ],
      },
      {
        files: ['brahmatal'],
        headline: check('And I go\n*trekking.*'),
        text: [
          check('I’ve done one long trek so far, to Brahmatal. The others were in Maharashtra, and most of those lead to forts.'),
          check('You could see old walls. I see design, because every fort was planned with a strategy.'),
        ],
      },
    ],
    end: {
      headline: check('Good with *details.*'),
      text: [
        check('That’s what my friends say, and that I’m good at my craft. See for yourself.'),
      ],
      work: check('See my work'),
    },
  },
  // Everything here is from the résumé, oldest first. `craft` colours the line: it turns blue where graphic design becomes product design.
  experience: {
    headline: check('From visuals\nto *experiences.*'),
    jobs: [
      { craft: 'graphic', when: 'Oct 2018 to Nov 2019', role: check('Graphic Designer'), where: check('Sperto Travel Experiences, Mumbai'), did: check('Made social media posts, emailers and newsletters.') },
      { craft: 'graphic', when: 'Dec 2019 to May 2021', role: check('Graphic Designer'), where: check('Wizspk Communication & PR, Mumbai'), did: check('Made social media posts and motion graphics for clients.') },
      { craft: 'product', when: 'May to Jul 2021', role: check('UI/UX Design Intern'), where: check('Recreate AI, Bangalore'), did: check('Planned the website structure, made the style guide and designed the site.') },
      { craft: 'product', when: 'Jul 2021 to now', role: check(role), where: check('Raise Financial Services (Dhan), Mumbai'), did: check('Designed the Millions app from idea to launch, and managed a team of 6 product designers.') },
    ],
  },
  // From the résumé, except the last group, which is from Prem's earlier portfolio. Icons are in src/sections/tools.
  tools: {
    headline: check('Tools I\n*work with.*'),
    groups: [
      { name: 'Design', items: [{ icon: 'figma', name: check('Figma') }, { icon: 'adobe', name: check('Adobe Creative Suite') }] },
      {
        name: 'AI and building',
        items: [
          { icon: 'claudecode', name: check('Claude Code') },
          { icon: 'elevenlabs', name: check('ElevenLabs') },
          { icon: 'react', name: check('React') },
          { icon: 'fastapi', name: check('FastAPI') },
          { icon: 'html5', name: check('HTML and CSS') },
        ],
      },
      { name: 'Learning now', items: [{ icon: 'cube', name: check('3D design') }, { icon: 'rive', name: check('Rive') }] },
    ],
  },
  contact: {
    headline: confirmed("Let's make something\n*meaningful.*"),
    lead: check('If you have a problem that design could solve, write to me.'),
    puzzle: {
      left: check('One move left.'),
      done: check('Solved. Now send me yours.'),
      move: check('Slide the last piece of the logo'),
    },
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
