// Text and drink measures for the Units Calculator, and its optional daily tracker and taper planner.
//
// The planner must never suggest an amount, a date or how often to cut down: no defaults, examples or
// recommended rates. People enter every target themselves. Keep it that way when changing this text.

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
    list: 'Day by day',
    empty: 'Nothing logged in these days.',
  },

  chart: {
    actual: 'Actual',
    target: 'Your target',
    missed: 'Missed',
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
    none: 'None',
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
      'Ummi does not give medical advice. This planner only keeps the targets you choose. It does not suggest how much to cut down or how often, and it cannot tell whether your plan is safe for you.',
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
    reminder: 'Cutting down fast is extremely dangerous. Ummi does not check whether a target is safe for you.',
    targets: 'Your targets',
    empty: 'You have no targets yet. Add one when you know what you want to aim for, ideally after talking to a doctor or an alcohol service.',
    add: 'Add a target',
    edit: 'Edit target',
    amount: { '': 'Total Units', day: 'Total Daily Units', week: 'Total Weekly Units' }, // by day or week
    per: 'For each',
    perDay: 'Day',
    perWeek: 'Week',
    from: 'Starting on',
    save: 'Save target',
    cancel: 'Cancel',
    invalid: 'Enter the total units, choose day or week, and pick a start date.',
    taken: 'You already have a target that starts on this date. Edit that one instead.',
    now: 'Now',
    eachDay: 'a day',
    eachWeek: 'a week',
    fromDate: (date) => `From ${date}`,
    editLabel: (date) => `Edit the target from ${date}`,
    deleteLabel: (date) => `Delete the target from ${date}`,
    deleteTitle: 'Delete target',
    deleteText: 'Are you sure you want to delete this target?',
    deleteConfirm: 'Delete',
    until: 'Each target lasts until the next one starts. You can change or delete them at any time.',
  },
}
