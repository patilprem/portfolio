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
    // Each project is an introduction to its case study at /work/<id>/.
    labels: { role: 'Role', made: 'Worked on' },
    projects: [
      {
        id: 'millions',
        name: 'Millions',
        role,
        headline: confirmed('Making investing feel less intimidating.'),
        lead: confirmed('Building an investing experience for a new generation of investors.'),
        made: [confirmed('The whole app, idea to launch')],
        study: confirmed('Explore case study'),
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
        study: confirmed('Explore case study'),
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
  // The case study at /work/millions/. Prem put the page live, with these words, on 1 January 2027. Prem has not given results or research, so the page has none.
  millionsPage: {
    title: confirmed('Making a first\ninvestment\n*feel simple.*'),
    intro: confirmed('How I designed Millions, an investment app, from the first idea to launch.'),
    note: confirmed('Amounts and account details on the screens are samples.'),
    brief: {
      label: 'The problem',
      headline: confirmed('One first investment. *Five questions.*'),
      text: confirmed('Millions is for early and new-age investors. For someone who has never invested, every step brings a new question, and any one of them can be the place to give up. So the app has to answer each one as it comes up.'),
      items: [
        { name: confirmed('My role'), text: confirmed('I designed the whole app, from idea to launch.') },
        { name: confirmed('The team'), text: confirmed('I worked with the CEO, the product manager and engineers, and led 6 product designers.') },
        { name: confirmed('The product'), text: confirmed('Mutual funds, stocks, US stocks and IPOs in one app.') },
      ],
    },
    parts: { problem: 'The problem', answer: 'My answer' },
    chapters: [
      {
        id: 'q-start',
        ground: 'tint',
        question: confirmed('Where do I *even begin?*'),
        problem: confirmed('Mutual funds, stocks, US stocks and IPOs are all in one app. To someone new, that is a wall of choices.'),
        answer: confirmed('Give each choice the same simple card, and make the first step a small one. Never leave anyone on a screen with nothing to do.'),
        steps: [
          { file: 'home-dark', title: confirmed('Five ways in'), text: confirmed('Each card has a picture, a short line and one button. The first is saving ₹101 every day.'), alt: 'The Millions home screen: five cards to start with, from saving ₹101 every day to investing in IPOs.' },
          { file: 'empty-portfolio', title: confirmed('Empty, but not a dead end'), text: confirmed('With no investments yet, the portfolio says so in one line and offers the button to begin.'), alt: 'An empty portfolio: a drawing of a folder, the line “Nothing in your portfolio!” and the button Add Stocks.' },
          { file: 'empty-sips', title: confirmed('The same help again'), text: confirmed('No SIPs yet? There is one button to set one, and three ideas to explore.'), alt: 'An empty list of SIPs: a drawing of a calendar and coins, and the button Set SIPs.' },
        ],
      },
      {
        id: 'q-know',
        ground: 'sky',
        question: confirmed('What if I don’t *know any of this?*'),
        problem: confirmed('Fund and company names mean little to someone who has never invested.'),
        answer: confirmed('Begin with what people already know: their own goals, and the brands they use every day.'),
        steps: [
          { file: 'hacks', title: confirmed('Start from a goal'), text: confirmed('Smart Hacks turns big money questions into small guides, such as planning a home or getting to the first crore.'), alt: 'Smart Hacks: a superhero with a rupee sign, the line “Power Up Your Money Game” and a list of hacks with icons.' },
          { file: 'brands', title: confirmed('Or from a brand'), text: confirmed('One brand at a time, with one question: do you love it? Yeah, or nope.'), alt: 'Brands I Love: a card with Asian Paints, the question “Do you love this Brand?” and the buttons Nope and Yeah.' },
          { file: 'companies', title: confirmed('Then meet the company'), text: confirmed('Maggi leads to Nestle India, and Zudio to Trent. Companies that are not on the stock market are marked too.'), alt: 'Loved brands with the companies behind them, in two groups: listed and not listed.' },
        ],
      },
      {
        id: 'q-choose',
        ground: 'peach',
        question: confirmed('How do I *pick just one?*'),
        problem: confirmed('There are many funds, and each one comes with many numbers.'),
        answer: confirmed('Narrow the choice in three steps, and show only what helps at each step.'),
        steps: [
          { file: 'millions', title: confirmed('From everything to an idea'), text: confirmed('Funds are grouped by what people look for, such as high returns or index funds.'), alt: 'The mutual funds home: trending funds, a fund to continue with, and groups with icons.' },
          { file: 'explore', title: confirmed('From an idea to a short list'), text: confirmed('One filter leaves 27 funds. Each row has only the name, the type, the 3-year return and a rating if there is one.'), alt: 'Explore Funds, filtered to 27 index funds and sorted by 3-year returns.' },
          { file: 'fund', title: confirmed('From a list to one fund'), text: confirmed('The return, the rating and the chart come first. Then there are two choices: one-time or SIP.'), alt: 'A fund page with its 3-year return, a rating, a chart and two buttons, One-time and SIP.' },
        ],
      },
      {
        id: 'q-invest',
        ground: 'tint',
        question: confirmed('How much? *How often?*'),
        problem: confirmed('This is where real money is involved. A long form here could stop someone at the last step.'),
        answer: confirmed('Put every decision on one screen, with the amount first. Then leave no doubt that it worked.'),
        steps: [
          { file: 'amount', title: confirmed('One screen to decide'), text: confirmed('The amount is the largest thing on it, and the number keys are ready. How often, the day and the bank account are all in view.'), alt: 'Starting a monthly SIP of ₹1,000, with number keys and the button Invest Now.' },
          { file: 'success', title: confirmed('One screen to be sure'), text: confirmed('A green tick, the name of the fund and the amount.'), alt: 'Buy Order Successful, with a green tick, the name of the fund and the amount invested.' },
        ],
      },
      {
        id: 'q-after',
        ground: 'sky',
        question: confirmed('Is it *working?*'),
        problem: confirmed('Investing is slow. After the first payment, there is not much to see, and it is easy to lose interest.'),
        answer: confirmed('Make progress visible at three distances: one SIP, one month and the whole portfolio.'),
        steps: [
          { file: 'sip', title: confirmed('One SIP'), text: confirmed('Every payment lights a flame on the line, and the next one is already there.'), alt: 'SIP details: a line with flames for the 8th, 9th and 10th SIP, and a history of payments.' },
          { file: 'my-sips', title: confirmed('One month'), text: confirmed('A bar shows how much of the month is done. Each SIP has its next date beside it.'), alt: 'My SIPs for January 2027: 0 of 4 installments done, and four active SIPs with their amounts and next dates.' },
          { file: 'portfolio', title: confirmed('The whole portfolio'), text: confirmed('What went in, what it is worth now and the difference are at the top.'), alt: 'The mutual fund portfolio, with the investment, the current value, the overall gain and two funds.' },
        ],
      },
    ],
    end: {
      label: 'What ties it together',
      headline: confirmed('Five answers, *three rules.*'),
      text: confirmed('The same three ideas run through every part of Millions. It launched in June 2026.'),
      items: [
        { name: confirmed('One clear action'), text: confirmed('One button on a card, one question for a brand, one amount to enter.') },
        { name: confirmed('Familiar before financial'), text: confirmed('Goals, brands and ideas come first. Funds and numbers come after.') },
        { name: confirmed('Always a next step'), text: confirmed('An empty screen has a button to begin. Every SIP has its next date.') },
      ],
    },
    next: confirmed('Next: Dhan'),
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
  // Two of Prem's own concept projects, for their design thinking. Facts come only from Prem's two public Notion pages. Prem still has to check the words.
  concepts: {
    headline: confirmed('Concept *work.*'),
    lead: confirmed('Two product ideas, and how I thought them through.'),
    more: confirmed('See how I got there'),
    projects: [
      {
        name: confirmed('Save Now, Book Later'),
        file: 'save',
        page: 'save-now-book-later',
        line: confirmed('Saving up for a holiday in the MakeMyTrip app.'),
        note: confirmed('Not affiliated with MakeMyTrip.'),
        screens: [
          { file: 'progress', alt: 'Savings for a trip from Mumbai to Bali, 25.56% complete, with the next instalment below.' },
          { file: 'done', alt: 'A trophy and the word Congratulations, for reaching the savings goal.' },
        ],
      },
      {
        name: confirmed('Cosmic'),
        file: 'cosmic',
        page: 'cosmic',
        line: confirmed('Finance app onboarding that feels like a launch.'),
        note: undefined,
        screens: [
          { file: 'pay', alt: 'An intro screen about payments, with an astronaut and a payment machine.' },
          { file: 'you', alt: 'A step called Fueling your spaceship. Three astronauts stand for student, salaried and self-employed.' },
        ],
      },
    ],
  },
  // /work/save-now-book-later/. The counts are the ones in Prem's survey charts, with 27 answers each.
  savePage: {
    title: confirmed('Save now.\n*Book later.*'),
    intro: confirmed('What if you could save for a holiday in the same app where you book it?'),
    note: confirmed('A concept for the MakeMyTrip app. Not affiliated with MakeMyTrip.'),
    ask: {
      label: '1. Understand',
      headline: confirmed('First, I asked *27 people.*'),
      text: confirmed('I ran a survey, then interviewed three people. Most like to plan a holiday well ahead. Paying for it is the hard part.'),
      question: confirmed('What has made it hard to save for a holiday?'),
      of: 27,
      answers: [
        { text: confirmed('Not enough money to spare'), count: 18 },
        { text: confirmed('Difficulty budgeting'), count: 15 },
        { text: confirmed('Other financial goals'), count: 11 },
        { text: confirmed('Lack of discipline'), count: 6 },
      ],
      foot: confirmed('27 people answered, and could pick more than one.'),
      also: [
        { number: confirmed('13 of 27'), text: confirmed('keep holiday money in a separate savings account.') },
        { number: confirmed('14 of 27'), text: confirmed('book their holidays on an online travel platform.') },
      ],
    },
    define: {
      label: '2. Define',
      headline: confirmed('People have the dream, *not the plan.*'),
      text: confirmed('There is no clear way to save for a holiday, budgeting is hard, and little keeps people going. So I wrote down four needs, and matched ideas to each.'),
      needs: [
        { need: confirmed('Make saving simple'), ideas: [confirmed('A savings goal'), confirmed('A plan made for the trip'), confirmed('Instalment reminders'), confirmed('A breakdown of every payment')] },
        { need: confirmed('Keep me motivated'), ideas: [confirmed('A progress bar'), confirmed('Pictures of the destination'), confirmed('Rewards and badges'), confirmed('Sharing with friends')] },
        { need: confirmed('Keep my money safe'), ideas: [confirmed('The partner bank’s logo'), confirmed('Answers to common questions'), confirmed('Withdraw anytime, no lock-in')] },
        { need: confirmed('Help me set a budget'), ideas: [confirmed('AI that estimates what the trip will cost')] },
      ],
    },
    flow: {
      label: '3. Map the flow',
      headline: confirmed('From a wish *to a booking.*'),
      steps: [confirmed('Open the app and choose to save for a vacation'), confirmed('Enter the destination and dates'), confirmed('Get a savings plan'), confirmed('Set the goal'), confirmed('Save regularly'), confirmed('Reach the goal')],
      ends: [confirmed('Book the trip'), confirmed('Or withdraw the money')],
    },
    screens: {
      label: '4. Design',
      headline: confirmed('Four screens *that matter most.*'),
      steps: [
        { file: 'save-start', title: confirmed('Know how it works'), text: confirmed('Three short steps, so it’s easy to get started.'), alt: 'The first screen of Save for a Holiday, with three steps and a Start saving now button.' },
        { file: 'save-plan', title: confirmed('Make the plan yours'), text: confirmed('Change the budget or the time, and see what to save each month.'), alt: 'A plan for Mumbai to Bali. Sliders set a budget of 96,000 rupees and 6 months, and the plan shows 14,880 rupees a month.' },
        { file: 'save-progress', title: confirmed('See it get closer'), text: confirmed('The destination, a progress bar and the next instalment, all in one place.'), alt: 'Savings for the trip to Bali, 25.56% complete, with earnings, contributions and the next instalment.' },
        { file: 'save-done', title: confirmed('Celebrate it'), text: confirmed('Reaching the goal feels like a win, and it’s easy to share with friends.'), alt: 'A trophy and the word Congratulations, with the destination, the amount saved and a link to share it.' },
      ],
    },
    // Prem's own recording of the prototype, sent on 1 January 2027, without the browser tabs at the top
    film: {
      label: '5. See it move',
      headline: confirmed('From a plan *to a trip.*'),
      text: confirmed('The prototype, from setting a goal to reaching it.'),
      video: { file: 'save-now-book-later', label: confirmed('Watch the prototype'), width: 592, height: 1208 },
    },
    learned: {
      label: 'What I learned',
      headline: confirmed('Seeing the goal *can change how people save.*'),
      text: [
        confirmed('A picture of the goal and small rewards on the way can shape how people think about their savings.'),
        confirmed('Next, I’d add automatic payments, so that saving takes no effort at all.'),
      ],
    },
    next: confirmed('Next: Cosmic'),
  },
  // /work/cosmic/. Without the insurance screen (a rifle).
  cosmicPage: {
    title: confirmed('Getting ready\n*for launch.*'),
    intro: confirmed('How do you make signing up for a finance app easy, and a bit of a game?'),
    note: confirmed('A concept for a finance app called Cosmic.'),
    brief: {
      label: 'The problem',
      headline: confirmed('A sign-up *people enjoy.*'),
      text: confirmed('Signing up for a finance app takes many steps. I designed the whole onboarding, from the first screen to the last answer.'),
      items: [
        { name: confirmed('Make it smooth'), text: confirmed('One step should lead to the next without effort.') },
        { name: confirmed('Make it a game'), text: confirmed('Play should hold people’s attention until they are done.') },
      ],
    },
    who: {
      label: '1. Understand',
      headline: confirmed('For people in *their first jobs.*'),
      text: confirmed('They are 23 to 27, and grew up while technology and society changed fast. This is what I designed for.'),
      traits: [
        { name: confirmed('Digital from the start'), text: confirmed('They grew up with smartphones, social media and instant answers.') },
        { name: confirmed('Quick to try new things'), text: confirmed('They are among the first on new platforms.') },
        { name: confirmed('Individual'), text: confirmed('They look for things that feel made for them.') },
        { name: confirmed('Short on attention'), text: confirmed('They prefer small pieces that are easy to take in.') },
        { name: confirmed('Careful with data'), text: confirmed('They want privacy, and to know how their data is used.') },
      ],
    },
    theme: {
      label: '2. Find the idea',
      headline: confirmed('Why *space?*'),
      text: confirmed('Space appeals to young people, and stands for exploration, curiosity and new technology. So I named the brand Cosmic.'),
      logo: 'The Cosmic logo: a C made of three arcs, from blue to green.',
    },
    voice: {
      label: '3. Set the tone',
      headline: confirmed('Even the words *are in orbit.*'),
      text: confirmed('The first screens say what the app does. Each has one benefit, one astronaut and one line that stays in the theme.'),
      steps: [
        { file: 'cosmic-pay', title: confirmed('Payments'), text: confirmed('“At the speed of light.”'), alt: 'An intro screen about payments, with an astronaut and a payment machine.' },
        { file: 'cosmic-invest', title: confirmed('Investing'), text: confirmed('“Launch your savings into orbit.”'), alt: 'An intro screen about investing, with an astronaut beside a plant growing from a bag of money.' },
        { file: 'cosmic-loans', title: confirmed('Loans'), text: confirmed('“Low-gravity loans for your earthly needs.”'), alt: 'An intro screen about loans, with an astronaut taking money from a large safe.' },
      ],
    },
    trust: {
      label: '4. Earn trust',
      headline: confirmed('Ask, *and say why.*'),
      text: confirmed('A finance app needs a lot of access. One screen asks for all of it, and gives a reason for each. That keeps people in control, and builds trust early.'),
      alt: 'Few permissions to serve you better: SMS, contacts, camera and notifications, each with its reason. Below them: Your information is safe with us.',
      items: [
        { name: confirmed('SMS'), text: confirmed('To verify the account and keep others out.') },
        { name: confirmed('Contacts'), text: confirmed('To send money to people, or invite them.') },
        { name: confirmed('Camera'), text: confirmed('To scan documents when verifying who you are.') },
        { name: confirmed('Notifications'), text: confirmed('To hear about payments and account activity in time.') },
      ],
    },
    fuel: {
      label: '5. Make it a game',
      headline: confirmed('Fueling *your spaceship.*'),
      text: confirmed('That is what the sign-up is called. Every answer moves the bar at the top, so people see how much is left.'),
      steps: [
        { file: 'cosmic-code', title: confirmed('Confirm your number'), text: confirmed('Plain words say what to do, and a timer says when to ask for a new code.'), alt: 'Fueling your spaceship: a six-digit code, with a timer for a new one. The bar at the top has just started.' },
        { file: 'cosmic-you', title: confirmed('Pick your astronaut'), text: confirmed('Student, salaried or self-employed: one tap instead of a form.'), alt: 'Fueling your spaceship: three astronauts stand for student, salaried and self-employed.' },
        { file: 'cosmic-income', title: confirmed('Choose a range'), text: confirmed('Money questions come later, once the basics are done, and nobody has to type an amount.'), alt: 'Fueling your spaceship: a question about monthly income, with five answers to choose from.' },
        { file: 'cosmic-launch', title: confirmed('Lift off'), text: confirmed('The last screen says “Launch sequence complete”. The rocket is ready, and so is the app.'), alt: 'Launch sequence complete: an astronaut stands beside a rocket with a green tick.' },
      ],
    },
    film: {
      label: '6. See it move',
      headline: confirmed('The whole journey, *start to launch.*'),
      text: confirmed('The prototype, from the first screen to the last. It has no sound.'),
      video: { file: 'cosmic', label: confirmed('Watch the onboarding'), width: 528, height: 1004 },
    },
    rules: {
      label: 'What guided me',
      headline: confirmed('Three rules *for every screen.*'),
      items: [
        { name: confirmed('Start with the essentials'), text: confirmed('More detail comes only when it’s needed.') },
        { name: confirmed('Stay in character'), text: confirmed('The tone, the style and the pictures belong to one world.') },
        { name: confirmed('Let people take part'), text: confirmed('Interactive steps make signing up more enjoyable.') },
      ],
    },
    next: confirmed('Next: Save Now, Book Later'),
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
    // Prem's own photo, 1 January 2027
    picture: 'Leaning on a railing at a viewpoint, with a green valley and a rocky peak behind.',
    chapters: [
      {
        files: [{ file: 'parcel' }],
        headline: confirmed('The business failed.\n*The design stayed.*'),
        text: [
          confirmed('On paper, I’m an engineer. As a designer, I’m self-taught. I started a dropshipping business and did all the design for it myself: the logo, the ad creatives, everything.'),
          confirmed('The business didn’t last. But designing was the part I enjoyed, so I kept going.'),
        ],
      },
      {
        files: [{ file: 'pasta' }],
        headline: confirmed('I love to eat.\n*And to cook.*'),
        text: [confirmed('I’m a foodie. Biryani and pasta are what I make, and what I’m known for.')],
      },
      {
        files: [
          // Prem's own travel photos, 1 January 2027
          { file: 'house', alt: 'A stone house in the hills, with a veranda on bright blue posts.' },
          { file: 'street', alt: 'Yellow buildings with white arches, a clock tower and red lanterns against a blue sky.' },
          { file: 'pavilion', alt: 'Red wooden pavilions with pointed roofs on both sides of green water, joined by a bridge.' },
          { file: 'tank', alt: 'An old stone water tank with steps and arches, with trees around it.' },
        ],
        headline: confirmed('I play,\n*and I travel.*'),
        text: [
          confirmed('My games are cricket and volleyball, both outdoors. I also like to travel, because I like to see how different cultures live.'),
          confirmed('My hobbies are also how I break through creative blocks.'),
        ],
      },
      {
        // Prem's own video of the Brahmatal trek, 1 January 2027
        files: [],
        video: { file: 'trek', label: confirmed('Watch the trek'), width: 720, height: 1280 },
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
