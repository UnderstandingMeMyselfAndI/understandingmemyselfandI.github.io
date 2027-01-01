// Text and drink measures for the Units Calculator, and its optional daily tracker and taper planner.
//
// The planner must never suggest an amount, a date or how often to cut down: no defaults, examples or
// recommended rates. It works out targets only from what people enter. Keep it that way when changing this text.

export const DRINK_PRESETS = [
  {
    label: 'Beer and cider',
    type: 'beer',
    drinks: [
      { label: 'Pint', volume: 568, abv: 5 },
      { label: 'Half pint', volume: 284, abv: 4.5 },
      { label: 'Lager can', volume: 440, abv: 5 },
      { label: 'Small lager can', volume: 330, abv: 5 },
      { label: '12 oz can or bottle', volume: 355, abv: 5 },
      { label: 'Strong lager', volume: 440, abv: 7.5 },
      { label: 'Strong cider', volume: 440, abv: 7.5 },
    ],
  },
  {
    label: 'Wine',
    type: 'wine',
    drinks: [
      { label: 'Small glass', volume: 125, abv: 13 },
      { label: 'Medium glass', volume: 175, abv: 13 },
      { label: 'Large glass', volume: 250, abv: 13 },
      { label: 'Bottle', volume: 750, abv: 13 },
    ],
  },
  {
    label: 'Spirits',
    type: 'spirits',
    drinks: [
      { label: 'Single', volume: 25, abv: 40 },
      { label: 'Double', volume: 50, abv: 40 },
      { label: 'Half bottle', volume: 350, abv: 40 },
      { label: 'Bottle', volume: 700, abv: 40 },
    ],
  },
]

export const UNITS_STRINGS = {
  tabs: { calculator: 'Calculator', tracker: 'Tracker', plan: 'Taper plan' },
  tabsLabel: 'Units',
  loadError: "Couldn't load your drinks log. Close this and try again.",
  saveError: "Your last change couldn't be saved. Check that this device has free space, then try again.",

  calculator: {
    empty: 'Add drinks to see how many units are in them. Nothing here is saved.',
    clear: 'Clear',
    log: "Add to today's log",
    logHint: 'Optional. This saves these drinks in your tracker, on this device only.',
  },

  day: {
    previous: 'Previous day',
    next: 'Next day',
    nothing: 'Nothing logged for this day yet.',
    missed: 'Missed',
    notLogged: 'No amount yet',
    fillIn: 'Nothing was logged for this day. You can still add your drinks, or mark it as a day without alcohol.',
    none: 'You logged this as a day without alcohol.',
    markNone: 'No alcohol this day',
    undoNone: 'Undo',
    add: 'Add a drink',
    drinks: 'Drinks',
    kinds: { wine: ' (wine)', spirits: ' (spirits)' }, // "Bottle" alone could be either
    oneLess: (name) => `One less ${name}`,
    oneMore: (name) => `One more ${name}`,
    about: 'What is a unit?',
    aboutText: [
      'These are UK units. One unit is 10 ml, or 8 grams, of pure alcohol. Units are the volume in ml, times the ABV %, divided by 1000.',
      'Other countries count differently. One US standard drink is about 1.8 UK units, and one Australian standard drink is about 1.3.',
    ],
  },

  target: {
    day: (units) => `Your target: ${units} for the day`,
    week: (units, from, to) => `Your target: ${units} for the week, ${from} to ${to}`,
    weekTotal: (units) => `${units} logged this week`,
    weekMissed: (n) => `${n === 1 ? '1 day was' : `${n} days were`} missed, so this total may be too low.`,
    within: 'Within the target you set',
    above: 'Above the target you set. You can change your plan at any time.',
  },

  add: {
    title: 'Add a drink',
    close: 'Back',
    count: 'How many?',
    yours: 'Your drinks',
    forget: (name) => `Remove ${name} from your drinks`,
    custom: 'Another drink',
    name: 'Name (optional)',
    volume: 'Volume (ml)',
    abv: 'Strength (ABV %)',
    submit: 'Add this drink',
    unnamed: 'Drink',
    invalid: 'Enter the volume in ml and the strength as a percentage, such as the one on the label.',
  },

  history: {
    title: 'Your history',
    range: 'Days to show',
    days: (n) => `${n} days`,
    chart: 'Units each day',
    hint: 'Tap a day to open it.',
    average: 'Average on days you logged',
    logged: 'Days logged',
    missed: (n) => `${n} missed`,
    alcoholFree: 'Days without alcohol',
    missedDay: 'Missed, tap to fill in',
    list: 'Day by day',
    empty: 'Nothing logged in these days.',
  },

  chart: {
    actual: 'Actual',
    target: 'Your target',
    zero: '0 units',
    missed: 'Missed',
    partial: 'Has missed days',
    untargeted: 'No daily target',
    notLogged: 'Not logged',
    actualIs: (units) => `actual ${units}`,
    targetIs: (units) => `target ${units}`,
  },

  // The person's own figures side by side. Never add advice or a verdict here.
  compare: {
    title: 'Target and actual',
    intro: 'Actual units come from your tracker, so you only log a drink once.',
    log: 'Log a drink today',
    openLog: "Open today's log",
    range: 'What to show',
    days: (n) => `${n} days`,
    weeks: 'Weeks',
    dailyChart: 'Total daily units',
    weeklyChart: 'Total weekly units',
    dayHint: 'Tap a day to open it in your tracker.',
    weekHint: 'Tap a week to open its first day in your tracker.',
    weekLabel: (from, to) => `${from} to ${to}`,
    daysLogged: (logged, missed) => `Days: ${logged} logged, ${missed} missed`,
    day: 'Day',
    week: 'Week',
    target: 'Target',
    actual: 'Actual',
    none: 'No daily target',
    partial: 'May be too low',
    fill: 'Fill in',
    fillLabel: (date) => `Fill in ${date}`,
  },

  testData: {
    offer: 'Only on this preview: fill the empty tracker and taper plan with made-up data.',
    load: 'Fill with test data',
    loaded: 'This is made-up test data. The amounts and targets are not suggestions.',
    clear: 'Clear test data',
  },

  plan: {
    warningTitle: 'Cutting down fast is extremely dangerous',
    warning: [
      'Fast reduction is not advised. If your body is used to alcohol, cutting down fast or stopping suddenly can cause seizures, and it can kill.',
      'Ummi does not give medical advice. This planner only does the sums with the amounts you enter. It does not suggest how much to cut down or how often, and it cannot tell whether your plan is safe for you.',
      'If you need advice, talk to a doctor, a pharmacist or an alcohol service, before you change how much you drink.',
    ],
    agree: 'I understand that fast reduction is dangerous and that Ummi does not give medical advice.',
    start: 'Continue',
    emergencyTitle: 'Get emergency help now if you or someone else has',
    emergency: [
      'a seizure or fit',
      'severe shaking with heavy sweating',
      'confusion about where you are or what time it is',
      'seeing, hearing or feeling things that are not there',
      'poor balance or trouble coordinating movement',
    ],
    unwellTitle: 'Feeling unwell?',
    unwell:
      'Sweating, shaking, feeling sick or anxious can be signs of withdrawal. They can mean you are cutting down too fast. Talk to a doctor or an alcohol service.',
    reminder:
      'Cutting down fast is extremely dangerous. Ummi does not check whether a plan is safe for you, and it does not suggest what to enter.',
    empty:
      'You have no plan yet. Make one when you know what you want to aim for, ideally after talking to a doctor or an alcohol service.',
    create: 'Make a plan',
    change: 'Change plan',
    per: 'Count units for each',
    perDay: 'Day',
    perWeek: 'Week',
    // "Total Units" becomes daily or weekly with the choice above.
    amount: {
      '': 'Starting amount (Total Units)',
      day: 'Starting amount (Total Daily Units)',
      week: 'Starting amount (Total Weekly Units)',
    },
    reduceBy: 'Reduce by (units each time)',
    every: 'How often (number of days or weeks)',
    everyWeeks: 'How often (number of weeks)',
    unit: 'Days or weeks?',
    days: 'Days',
    weeks: 'Weeks',
    goal: 'Goal amount (units)',
    goalHint: 'The reductions stop when your target reaches this. It can be zero.',
    from: 'Starting on',
    review: 'See the targets',
    cancel: 'Cancel',
    errors: {
      missing: 'Fill in every field to see the targets.',
      tooHigh: 'One of the amounts is too high to use here.',
      decimals: 'Use no more than one decimal place for the amounts.',
      every: 'Enter how often as a whole number of days or weeks, from 1 to 365.',
      reduceBy: 'Reduce by has to be more than zero.',
      goal: 'The goal amount has to be lower than the starting amount.',
      past: 'Your plan has already started, so a change can start today or later.',
      tooLong: 'This plan has too many steps to show. Check the amounts.',
    },

    reviewTitle: 'Check every target before you save',
    reviewWarning:
      'Cutting down fast is extremely dangerous and not advised. It can cause seizures, and it can kill. Ummi cannot tell whether these targets are safe for you. If you need advice, talk to a doctor, a pharmacist or an alcohol service first.',
    untilThen: (target) => `Your target stays at ${target} until the first date below.`,
    reviewEnd: 'The last target stays until you change it. You can pause or change the plan at any time.',
    save: 'Save plan',
    back: 'Go back and edit',

    yours: 'Your plan',
    current: (target) => `Target now: ${target}`,
    notStarted: 'Your plan has not started yet.',
    next: (target, date) => `Next: ${target}, from ${date}.`,
    finished: 'There are no more reductions in this plan. Your target stays as it is until you change it.',
    paused: 'Paused. Your target stays as it is until you resume.',
    rule: ({ reduceBy, every, unit, goal }) =>
      `You chose: reduce by ${reduceBy} every ${every === 1 ? unit : `${every} ${unit}s`}, down to ${goal}.`,
    pause: 'Pause plan',
    resume: 'Resume plan',
    delete: 'Delete plan',
    all: 'All dates and targets',
    now: 'Now',
    eachDay: 'a day',
    eachWeek: 'a week',
    deleteTitle: 'Delete plan',
    deleteText: 'Are you sure you want to delete your plan and all its targets? The drinks you logged stay.',
    deleteConfirm: 'Delete',
  },
}
