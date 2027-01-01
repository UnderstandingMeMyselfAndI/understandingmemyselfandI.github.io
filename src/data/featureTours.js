import {
  DAYS_ID,
  FUTURE_ME_ID,
  GOOD_THINGS_ID,
  PUZZLE_ID,
  SLIP_PLAN_ID,
  SOS_ID,
  THREE_THINGS_ID,
  TOOLS_ID,
  URGE_LOG_ID,
  WAVE_ID,
  WINS_ID,
} from "./screens"

// The tour behind the tour icon of each feature, by activity id. A feature without one shows no icon.
// `target` is what a step points at. Leave it out to show the step in the middle, pointing at nothing. That
// also happens when the target is not on screen. `example: true` shows an example for as long as the step is
// open, for people who have not saved anything there yet. The example is never saved.
export const FEATURE_TOURS = {
  [TOOLS_ID]: [
    {
      target: ".tools-wrapper",
      title: "Find a tool",
      text: "Short exercises for cravings, tough feelings and big decisions. Swipe up and down, then tap one to open it.",
    },
    {
      target: ".tools-wrapper",
      title: "Why the odd names?",
      text: "Many tools are named with letters. Each letter stands for a word, so the name helps you remember what to do. Take H.A.L.T.:",
      letters: ["Hungry", "Angry", "Lonely", "Tired"],
      after: "When an urge hits, check those four first.",
    },
    {
      title: "Inside a tool",
      text: "Each tool is explained in plain language, step by step. Some have videos too.",
    },
    {
      target: ".tools__views",
      title: "Your own tools",
      text: "Tap Add inside a tool to save it. You can make your saved tools the first thing you see.",
    },
  ],
  [WINS_ID]: [
    {
      target: ".small-wins-empty .small-wins__button, .small-wins-overview__fab",
      title: "Record a win",
      text: "Write down something that went well. It can be tiny. You can add more detail, the date and who was with you.",
    },
    {
      target: ".small-wins-overview__date-group:first-child .small-win-card:first-child",
      example: true,
      title: "Look back",
      text: "Each win you record is listed here by date. Tap one to read or change it.",
    },
    {
      target: ".small-wins-overview__search",
      example: true,
      title: "Find a win",
      text: "Search for a word to find a win again.",
    },
    {
      target: ".small-wins-overview__tab:nth-of-type(2)",
      example: true,
      title: "Why Small Wins",
      text: "Read why writing down the little things helps.",
    },
    {
      example: true,
      title: "Only for you",
      text: "Your wins are kept encrypted on this device and never sent to Ummi.",
    },
  ],
  [SOS_ID]: [
    {
      target: '[aria-labelledby="sos-shortcuts"]',
      title: "What helps me",
      text: "Choose the tools and features that help you most, so they're one tap away in a hard moment.",
    },
    {
      target: '[aria-labelledby="sos-urgent"]',
      title: "Get help now",
      text: "Find a helpline, or the emergency number for your country.",
    },
    {
      target: '[aria-labelledby="sos-contacts"]',
      title: "My people",
      text: "Add people you trust, then call or text them from here. Their details stay on this device.",
    },
    {
      target: '[aria-labelledby="sos-more"]',
      title: "Help around the world",
      text: "More places to find support. These open in your browser and need the internet.",
    },
  ],
  [DAYS_ID]: [
    {
      target: ".days-counter__add-another-btn",
      title: "Add a counter",
      text: "Tap the button to start one. You can have up to 10, and swipe between them.",
    },
    {
      target: "[data-current] .days-counter__card-date",
      example: true,
      title: "Name it and set the date",
      text: "Say what you're counting and when you started. Tap the date to change it later.",
    },
    {
      target: "[data-current] .days-counter__cost",
      example: true,
      title: "What it cost you",
      text: "Enter what you used to spend each day and choose your currency.",
    },
    {
      target: "[data-current] .days-counter__savings-rates",
      example: true,
      title: "What you've saved",
      text: "See your total so far, and how much you save each week, month and year.",
    },
    {
      example: true,
      title: "Only for you",
      text: "Your counters are kept encrypted on this device and never sent to Ummi.",
    },
  ],
  21: [
    {
      title: "What it shows",
      text: "How your body and mind can change as time goes on. Everybody is different, so yours may not match it.",
    },
    {
      title: "Move through time",
      text: "Scroll down to go forward. Each part starts with the time it covers.",
    },
    {
      target: ".minimap-track",
      title: "Jump ahead",
      text: "The bar at the side shows where you are. Tap anywhere on it to jump to that part.",
    },
    {
      title: "Support, not medical advice",
      text: "If you feel unwell, or plan to stop drinking or using suddenly, talk to a doctor first.",
    },
  ],
  22: [
    {
      target: ".wol__canvas",
      title: "Score your life",
      text: "Tap each part of the wheel to score that area. The middle is the lowest and the outer edge is the best it can be.",
    },
    {
      target: ".wol__canvas",
      title: "See your balance",
      text: "Once every area has a score, a line joins them up. Dips show what may need some care.",
    },
    {
      target: ".wol__control-label",
      title: "Remember your wheels",
      text: "Tick this if you want to save wheels and see how things change.",
    },
    {
      target: ".wol__controls",
      title: "The buttons",
      text: "From left to right: compare your saved wheels, delete them all, save this wheel, and start again.",
    },
    {
      target: ".wol__btn-instructions",
      title: "Full instructions",
      text: "Tap the question mark to read more about the wheel.",
    },
  ],
  5: [
    {
      target: "#units-add-drink",
      title: "Add a drink",
      text: "Choose from common drinks, such as a pint or a large glass of wine, or enter the size and strength from the label.",
    },
    {
      target: ".units__total",
      title: "Your total",
      text: "This adds up the units in your drinks. The calculator saves nothing.",
    },
    {
      target: "#units-tab-tracker",
      title: "Keep a log, if you want to",
      text: "The tracker is optional. It keeps what you drink each day on this device, and shows your history.",
    },
    {
      target: "#units-tab-plan",
      title: "Targets you set yourself",
      text: "The taper plan is optional too. You enter the amounts and how often to reduce, and it works out your targets and shows them beside what you log. Cutting down fast is extremely dangerous, and Ummi does not give medical advice. Talk to a doctor if you need advice.",
    },
  ],
  13: [
    {
      target: "#lingo .search-input-field",
      title: "Search",
      text: "Type a word or saying you've heard in a recovery group.",
    },
    {
      target: "#lingo .search-list",
      title: "Find out what it means",
      text: "Or scroll through the list. Tap any entry to read what it means.",
    },
  ],
  23: [
    {
      target: ".quiz-start .level-selection",
      title: "Choose a level",
      text: "Start with easy, or try medium or hard.",
    },
    {
      target: ".quiz-start .opt-in-section",
      title: "Track your progress",
      text: "Tick the box to record your scores. Stats then shows how you've done.",
    },
    {
      target: ".quiz-start .start-button",
      title: "Play",
      text: "Pick an answer to each question and find out more about it. Close a quiz at any time to come back to the start.",
    },
  ],
  24: [
    {
      target: ".peng-canvas",
      title: "How to play",
      text: "Keep the ball out of your side and get it past the other paddle. On a phone, touch and hold your half to move. On a computer, use W and S.",
    },
    {
      target: ".activity-peng-game .button-group",
      title: "Start and pause",
      text: "Start a game here. You can pause or stop whenever you like.",
    },
    {
      target: ".activity-peng-game .settings-button",
      title: "Make it yours",
      text: "Change the ball, the paddles and which side you play on.",
    },
  ],
  6: [
    {
      target: ".wallpaper-gallery .carousel-container",
      title: "Look through them",
      text: "Swipe left and right, or use the arrows, to see every wallpaper.",
    },
    {
      target: ".wallpaper-gallery .download-icon",
      title: "Save one",
      text: "Tap here to download the one you're looking at. It's free. Then set it as your background in your device's settings.",
    },
  ],
  [WAVE_ID]: [
    {
      target: ".recovery__scale",
      title: "Rate the urge",
      text: "Tap how strong it is now, from 1 to 10. You'll rate it again at the end to see if it changed.",
    },
    {
      target: ".wave__lengths",
      title: "Choose how long",
      text: "Start with whatever feels possible. You can finish early or ride again.",
    },
    {
      target: "#wave-start",
      title: "Ride it out",
      text: "Follow the dot along the wave and read the words as they change. Nothing is saved unless you add the ride to your urge log.",
    },
  ],
  [URGE_LOG_ID]: [
    {
      target: "#urge-add",
      title: "Log an urge",
      text: "Note how strong it was, what set it off and what you did. Only the strength and the time are needed.",
    },
    {
      target: "#urge-ride",
      title: "In the middle of one?",
      text: "This opens Ride the Wave, a timer to sit through it with.",
    },
    {
      title: "See your patterns",
      text: "After three urges, you'll see what sets them off most and when they come.",
    },
    {
      title: "Only for you",
      text: "Your log is kept encrypted on this device and never sent to Ummi.",
    },
  ],
  [SLIP_PLAN_ID]: [
    {
      target: "#slip-my-plan",
      title: "Plan while it's calm",
      text: "Write down who you'll reach, how you'll get safe and what you'll do in the first hour.",
    },
    {
      target: "#slip-now",
      title: "If you slip",
      text: "Tap this to go through it one step at a time. Safety comes first, then your plan.",
    },
    {
      title: "Look back without blame",
      text: "When you're ready, note what led to it and what you'll change. You can skip this.",
    },
    {
      title: "Only for you",
      text: "Your plan is kept encrypted on this device and never sent to Ummi. Ummi does not give medical advice.",
    },
  ],
  [FUTURE_ME_ID]: [
    {
      target: "#future-add",
      title: "Set a target",
      text: "Choose something good that could really happen, and describe what it's like once it's done.",
    },
    {
      title: "Take small steps",
      text: "Break it down and tick off each step. Plan what you'll do if something gets in the way.",
    },
    {
      title: "Look at it when an urge hits",
      text: "Spend a minute picturing it. To keep it one tap away, add Future Me to SOS.",
    },
    {
      title: "Only for you",
      text: "Your targets are kept encrypted on this device and never sent to Ummi.",
    },
  ],
  [GOOD_THINGS_ID]: [
    {
      target: "#good-add",
      title: "Plan something good",
      text: "Write something you'd like to do, and pick a day if that helps.",
    },
    {
      target: "#good-ideas",
      title: "Stuck for ideas?",
      text: "Say how long you've got and choose from a list. Most of them cost nothing.",
    },
    {
      title: "Notice what helps",
      text: "When you've done it, note how you felt. Ummi lists the ones that helped, so you can do them again.",
    },
    {
      title: "Only for you",
      text: "Your plans are kept encrypted on this device and never sent to Ummi.",
    },
  ],
  [THREE_THINGS_ID]: [
    {
      target: "#three-today",
      title: "Name up to three",
      text: "Write down good things from today and, if you like, why they happened. One is enough.",
    },
    {
      title: "No streaks",
      text: "Write when you want to. Missing a day doesn't matter, and nothing will nag you.",
    },
    {
      title: "Look back on a hard day",
      text: "Everything you write is listed here, newest first. Tap a day to change it.",
    },
    {
      title: "Only for you",
      text: "What you write is kept encrypted on this device and never sent to Ummi.",
    },
  ],
  [PUZZLE_ID]: [
    {
      target: ".puzzle__levels",
      title: "Choose how hard",
      text: "Easy has the shapes turned the right way already. In Medium and Hard you turn them yourself.",
    },
    {
      target: "#puzzle-start",
      title: "Fit the shapes",
      text: "Drag a shape onto the board, or tap it and then tap a space. Tap a shape on the board to take it off.",
    },
    {
      title: "No losing",
      text: "There's no score and no clock. If you're stuck, Ummi can place a shape for you.",
    },
  ],
}
