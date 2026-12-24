/**
 * All story copy. The source is section 8 of the build plan.
 * Only Prem can change a status to "confirmed".
 */
export type Status = 'confirmed' | 'check' | 'missing';

export interface Copy {
  text: string;
  status: Status;
  /** Optional missing items are hidden and do not fail a production build. */
  optional?: boolean;
  /** For missing items: what Prem needs to supply. Shown in development only. */
  question?: string;
}

const confirmed = (text: string): Copy => ({ text, status: 'confirmed' });
const check = (text: string): Copy => ({ text, status: 'check' });
const missing = (question: string, optional = false): Copy => ({ text: '', status: 'missing', optional, question });

/** Set to true once the case study page is ready. Until then the link to it is hidden. */
export const millionsStoryReady = false;

export const copy = {
  opening: {
    headline: confirmed('I started out making things look good. Then I wanted to make them work.'),
    subhead: check(
      "I'm Prem Patil, a product designer in Mumbai. I went from banners and T-shirts to designing an investing app. Along the way I kept running into problems I thought could be solved, so I learned to build the answers too.",
    ),
    readStory: confirmed('Read the story'),
    skipToWork: confirmed('Skip to the work'),
  },
  lookGood: {
    title: check('Make it look good'),
    jobs: check(
      'My first design job was at a travel agency. Then I moved to a social media agency. I made print, banners, social posts, outdoor ads and T-shirts.',
    ),
    attention: check(
      'Agency work teaches you one thing fast: nobody owes your design their attention. You get a second, maybe two.',
    ),
    moment: missing('One real moment from the agency years.', true),
  },
  work: {
    title: check('Make it work'),
    poster: check(
      "A poster is finished when it's printed. I wanted to work on things that begin when someone starts using them.",
    ),
    intern: check('So I started again as an intern. I had two months to learn UI/UX.'),
    leap: missing('Why did you take the leap, and what did you give up?'),
  },
  matter: {
    title: check('Make it matter'),
    joined: check(
      "In July 2021 I joined Raise Financial Services, the company behind Dhan, as a product designer. Two months as an intern, then designing for people's money.",
    ),
    today: check(
      "Today I'm Manager, Product Design, and I work on Millions, an app for people who have never invested. I designed it end to end. My focus is the hardest stretch: from installing the app to making a first investment.",
    ),
    jargon: check('Start a monthly SIP in a diversified equity scheme.'),
    plain: check('Put aside a little every month for Goa.'),
    note: check(
      "An example of plain language, not the Millions app. No returns are included and this isn't advice.",
    ),
    problem: missing('The problem: what stopped new users from investing?'),
    decision: missing("The decision you're proudest of: what did you choose, and what did you reject?"),
    result: missing('What changed: a result you are cleared to share.', true),
    link: confirmed('Read the Millions story'),
  },
  myself: {
    title: check('Make it myself'),
    intro: check(
      "For years I handed my designs to someone else to build. Then I started building them. My passion projects go back to problems I'd met along the way.",
    ),
    inviyo: {
      text: check(
        "Most digital wedding invitations look the same, whichever family sends them. Inviyo's Marathi designs start from Maharashtra itself: river ghats, brass lamps, mogra garlands. I built it with Claude Code, and I run the product and the marketing.",
      ),
      number: missing('Inviyo: invitations sent, customers or revenue.', true),
    },
    tee: {
      text: check(
        'I used to design T-shirts, and showing one properly took more work than it should. So I made a free tool that does it.',
      ),
      number: missing('Free Tee Mockup: a usage number.', true),
    },
    chat: {
      text: check(
        'At the social media agency, a simple chat screenshot could eat up an afternoon. Now anyone can make one for WhatsApp, Instagram, Slack and more, and export it as an animated video.',
      ),
      number: missing('Easy Chat Maker: a usage number.', true),
    },
    options: {
      text: check('An options strategy platform for Indian markets. I closed it.'),
      lesson: missing('OptionsLab: why did you close it, and what did it teach you?', true),
    },
  },
  away: {
    title: check('Away from the screen'),
    life: check(
      'I cook, and my friends come for the biryani and pasta. I trek, travel and play anything outdoors. I also photograph odd street signs in my head, and some of them end up in my work.',
    ),
    notice: check(
      'I still notice things the way a graphic designer does. I just ask a different question now: does it work?',
    ),
  },
  next: {
    title: check("What's next"),
    now: check("I'm designing Millions, growing Inviyo and learning 3D and Rive, so the things I make can move."),
    closing: confirmed('Know a problem that looks like it could be solved? Tell me about it.'),
  },
};

/** Words inside the interactive scenes. {place} becomes the visitor's word. */
export const sceneCopy = {
  placeLabel: check('Where would you rather be? Change the poster.'),
  night: check('Make it night'),
  deadButton: {
    book: check('Book {place}'),
    picture: check("It's only a picture of a button."),
    makeItWork: check('Make it work'),
    booking: check('Booking {place}'),
    booked: check('{place} is booked'),
  },
};

export const links = {
  email: 'patil.prem026@gmail.com',
  linkedin: 'https://www.linkedin.com/in/prem-patil-94848622/',
  x: 'https://x.com/PatilPrem026',
  resume: '/resume.pdf',
  inviyo: 'https://inviyo.in',
  tee: 'https://freeteemockup.com',
  chat: 'https://easychatmaker.com',
};

/** The stops on the chapter progress control, in page order. */
export const chapters = [
  { id: 'opening', name: 'Opening' },
  { id: 'look-good', name: copy.lookGood.title.text },
  { id: 'work', name: copy.work.title.text },
  { id: 'matter', name: copy.matter.title.text },
  { id: 'myself', name: copy.myself.title.text },
  { id: 'away', name: copy.away.title.text },
  { id: 'next', name: copy.next.title.text },
];
