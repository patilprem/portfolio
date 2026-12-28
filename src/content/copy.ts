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
    headline: confirmed('I started with\nhow things look.\nI fell in love with\n*how they work.*'),
    lead: confirmed(
      `I'm ${name}, a graphic designer turned product designer, currently building investing experiences at Millions.`,
    ),
    story: confirmed('Explore my story'),
    work: confirmed('View selected work'),
    picture: check('A portrait of Prem Patil in a striped shirt, half screen-printed poster, half photo opened in a design tool.'),
    looks: check('Looks'),
    works: check('Works'),
    slider: check('Drag from how it looks to how it works'),
  },
  started: {
    headline: confirmed('Before interfaces,\nthere were *visuals.*'),
    lead: confirmed(
      'My journey began with graphic design. I learned how typography creates hierarchy, how colour communicates emotion and how composition guides attention.',
    ),
    pieces: check('Mostly social media creatives, and a few logos.'),
    hint: check('Drag them around, or press one to look closer.'),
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
  change: {
    headline: confirmed('Looking good was\nonly the beginning.'),
    lead: confirmed('I became curious about what happens next.'),
    questions: [
      confirmed('Where do people click?'),
      confirmed('What makes them hesitate?'),
      confirmed('How can design make their decisions easier?'),
    ],
    closing: confirmed("That's how I went from designing visuals to *designing experiences.*"),
    picture: check(
      'A printed poster comes apart, and its circle, curve, block and lettering become the chart, graph, button and balance of a finance app.',
    ),
    note: check('An invented app with sample figures'),
  },
  work: {
    headline: confirmed("Products I've\nhelped build."),
    projects: [
      {
        id: 'millions',
        name: 'Millions',
        role,
        headline: confirmed('Making investing feel less intimidating.'),
        lead: confirmed('Building an investing experience for a new generation of investors.'),
        facts: [check('Designed end to end, from the first idea to launch'), check('5L+ downloads on Play Store')],
      },
      {
        id: 'dhan',
        name: 'Dhan',
        role,
        headline: confirmed('Helping traders act with clarity.'),
        lead: check('A stock trading and investment platform for India’s traders and investors.'),
        facts: [check('Some flows in the app'), check('Options Trader on the web'), check('The DhanHQ website'), confirmed('Watchlists'), confirmed('Price alerts'), confirmed('Margin trading features')],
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
    hint: check('Go on, play with them. These are the real products, except OptionsLab, which is a sketch for now.'),
    // Real designs from inviyo.in
    invitations: [
      { file: 'marathi', lang: 'mr', label: 'मराठी', alt: 'Inviyo’s Peshwai invitation, in Marathi' },
      { file: 'gujarati', lang: 'gu', label: 'ગુજરાતી', alt: 'Inviyo’s Zari & Ivory invitation, in Gujarati' },
      { file: 'punjabi', lang: 'pa', label: 'ਪੰਜਾਬੀ', alt: 'Inviyo’s Darbar invitation, in Punjabi' },
      { file: 'tamil', lang: 'ta', label: 'தமிழ்', alt: 'Inviyo’s Thamarai invitation, in Tamil' },
      { file: 'telugu', lang: 'te', label: 'తెలుగు', alt: 'Inviyo’s Pandiri invitation, in Telugu' },
    ],
    // Made with Free Tee Mockup, from freeteemockup.com
    mockups: [
      { file: 'tee-cat', label: 'Black T-shirt', alt: 'A man in a black T-shirt printed with a cat on a moon, made with Free Tee Mockup' },
      { file: 'tee-dreams', label: 'White T-shirt', alt: 'A woman in a white T-shirt that says Big dreams, big actions, made with Free Tee Mockup' },
      { file: 'tee-mountain', label: 'Maroon T-shirt', alt: 'A woman in a maroon T-shirt printed with a mountain and a sun, made with Free Tee Mockup' },
      { file: 'tee-hike', label: 'Grey T-shirt', alt: 'A man in a grey T-shirt that says Take a hike, made with Free Tee Mockup' },
      { file: 'tee-hoodie', label: 'Maroon hoodie', alt: 'A maroon hoodie laid flat with jeans and a plant, made with Free Tee Mockup' },
    ],
    // The sample chat in the editor of easychatmaker.com, in four of its styles
    chats: [
      { file: 'chat-whatsapp', label: 'WhatsApp', alt: 'A chat about coffee made with Easy Chat Maker, in the style of WhatsApp' },
      { file: 'chat-instagram', label: 'Instagram', alt: 'The same chat in the style of Instagram' },
      { file: 'chat-telegram', label: 'Telegram', alt: 'The same chat in the style of Telegram' },
      { file: 'chat-slack', label: 'Slack', alt: 'The same chat in the style of Slack' },
    ],
    options: check('Sample numbers'),
    projects: [
      { name: 'Inviyo', link: 'https://inviyo.in', line: confirmed('Bringing the emotion of a wedding invitation online.') },
      { name: 'Free Tee Mockup', link: 'https://freeteemockup.com', line: check('A free tool that shows a T-shirt design properly.') },
      { name: 'Easy Chat Maker', link: 'https://easychatmaker.com', line: check('Make a chat screenshot, and export it as an animated video.') },
      { name: 'OptionsLab', link: null, line: check('An options strategy platform for Indian markets.') },
    ],
  },
  about: {
    headline: confirmed("There's a person\nbehind the *pixels.*"),
    // From Prem's earlier portfolio, shortened.
    story: [
      check(
        'My design journey started in graphic design, where I learned the ropes of making things visually appealing. Before long, I realised I wanted to go beyond aesthetics. I wanted to help shape the way people actually use products.',
      ),
      check('At the end of the day, I’m here to solve problems. I believe digital experiences should feel intuitive.'),
    ],
    life: check(
      'When I’m not obsessing over pixels, I cook (known for my biryani and pasta), play outdoor games, travel, and love a good trek.',
    ),
    learning: check('Currently learning 3D design and Rive motion design.'),
    portrait: check('Prem Patil in a striped shirt, smiling, with folded hands.'),
    photos: [
      { file: 'scooter', alt: check('Prem in a patterned shirt, sitting on a yellow scooter at night.') },
      { file: 'fort-door', alt: check('Prem standing between two tall, carved wooden doors.') },
    ],
    // From the résumé.
    timeline: [
      { when: 'Jul 2021 to now', what: check('Raise Financial Services (Dhan)'), role: check(role) },
      { when: 'May to Jul 2021', what: check('Recreate AI, Bangalore'), role: check('UI/UX Design Intern') },
      { when: 'Dec 2019 to May 2021', what: check('Wizspk Communication & PR, Mumbai'), role: check('Graphic Designer') },
      { when: 'Oct 2018 to Nov 2019', what: check('Sperto Travel Experiences, Mumbai'), role: check('Graphic Designer') },
    ],
  },
  contact: {
    headline: confirmed("Let's make something\n*meaningful.*"),
  },
};

export const links = {
  email: 'patil.prem026@gmail.com',
  linkedin: 'https://www.linkedin.com/in/prem-patil-94848622/',
  resume: '/resume.pdf',
};

export const sections = [
  { id: 'work', name: 'Work' },
  { id: 'journey', name: 'Journey' },
  { id: 'playground', name: 'Playground' },
  { id: 'about', name: 'About' },
];
