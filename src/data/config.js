import DoneIcon from "@mui/icons-material/Done"
import RestoreOutlinedIcon from "@mui/icons-material/RestoreOutlined"
import DeleteForeverIcon from "@mui/icons-material/DeleteForever"
import LayersIcon from "@mui/icons-material/Layers"

const cnf = {
  appName: "Ummi",
  appLogName: "Understanding Me, Myself, and I",
  installDescription: "Install the Ummi App",
  appDescription:
    "Understanding Me Myself & I (Ummi) is a companion app and website providing support for mental health, wellbeing, and addiction recovery. It provides quick access to tools and skills learnt in SMART, Cognitive Behavioural Therapy (CBT), Acceptance Commitment Therapy (ACT), Dialectical Behaviour Therapy (DBT) and other therapies.",
  logoURI: "/UmmiIcon2.svg",
  duration: {
    hide: {
      snackbar: 2000,
    },
    show: {},
    ani: {
      in: 350,
      out: 350,
    },
  },
  classes: {
    activity: {
      dormant: "dormant",
      awake: "show",
      hide: "hide",
    },
  },
  sel: {
    activityContainer: ".activities",
    activityNode: ".activity",
  },
}

import { activities } from "./activities.js"

const strings = {
  app: {
    appName: "Ummi",
    title: "Understanding Me, Myself, and I",
    installDescription: "Install the Ummi App",
    appDescription:
      "Understanding Me Myself & I (Ummi) is a companion app and website providing support for addiction recovery, mental health, and wellbeing. It provides quick access to tools and skills learnt in SMART, Cognitive Behavioural Therapy (CBT), Acceptance Commitment Therapy (ACT), Dialectical Behaviour Therapy (DBT) and other therapies.",
    logoURI: "/UmmiIcon2.svg",
  },
  activity: [
    {
      name: "introduction",
      url: "introduction",
      slug: "introduction",
      title: "Hey",

      content: [
        {
          title: "",
          classes: "ummi-blue",
          content: [
            '<div class="circle-bg"></div><strong><span class="orange">U</span></strong>nderstanding <strong><span class="orange">M</span></strong>e, <strong><span class="orange">M</span></strong>yself, and <strong><span class="orange">I</span></strong> <strong><u class="yellow-ul ummi">(U.M.M.I)</u></strong>, is your <strong><u class="yellow">FREE</u> companion app</strong>',
          ],
        },
        {
          title: "",
          content: [
            'If you\'re <strong>looking</strong> for <u class="yellow-ul blue">information</u> about <strong><u class="orange-ul">Addiction Recovery</u></strong>',
            '<strong class="taify">this app is for <span>you</span</strong>',
            'If you\'re <strong>learning</strong> <strong><u class="orange-ul">recovery tools</u></strong> <br />at groups using <br /><u class="blue-ul"><strong>ACT, CBT, DBT, REBT,</strong> or <strong>SMART</strong> therapies?</u>',
            '<strong class="taify">this app is for <span>you </span></strong>',
            // 'Looking to see <strong><u class="blue-ul yellow">which tools can help</u></strong> <strong><u class="blue-ul">in recovery?</u>?</strong>',
            // '<strong class="taify">this app is for  <span>you </span></strong>',
            // 'Want to <strong><u class="blue-ul yellow">track</u></strong> <strong><u class="blue-ul">your <span class="orange">recovery progress</span></u>?</strong>',
            // '<strong class="taify">this app is for  <span>you </span></strong>',
            'Want to <u class="blue-ul yellow"><strong>plan your recovery</strong></u> or just<strong><u class="orange-ul"> find out more </u></strong>',
            '<strong class="taify">this app is for  <span>you </span></strong>',
            // 'Wondering what some <u class="blue-ul yellow"><strong>Lingo or Phrases</strong></u> used in a group means?',
            // '<strong class="taify">this app is for  <span>you </span></strong>',
            // '<div class="circle-bg"></div><u class="white-ul"><strong><span class="ummi">Ummi</span></strong></u> was created because <u class="yellow-ul lrg"><strong>the tools</strong></u> and <u class="yellow-ul lrg"><strong class="yellow">the way they are taught</strong></u> in groups <u class="blue-ul "><strong>is great</strong></u>',
            // 'But <strong class="yellow">remembering</strong> them <u><strong>can be hard</strong></u>',
            // '<div class="circle-bg"></div><u class="white-ul"><strong><span class="ummi">Ummi</span></strong></u> helps you <strong><u class="blue-ul">find tools</u></strong> that <strong><u class="yellow">work for you,</u></strong> and <strong><u class="yellow">your journey</u></strong>.<br />Making them <u class="blue-ul "><strong>easily accessible</strong></u> <u class="yellow-ul"><strong>on your device</strong></u>',
            // '<u class="light-blue">Completely</u> <br /><strong><u class="yellow-ul lrg">for free</strong></u>',
          ],
        },
        {
          title: "FEATURES:",
          icon: "HandymanIcon",
          content: [
            '<strong class="yellow">Explanations</strong> of <strong><u class="yellow-ul">Addiction Recovery</u> <u>tools </u></strong>',
            '<u class="yellow-ul yellow"><strong>Scenarios</strong></u> describing <u>when tools <strong>could be useful</strong></u>',
            // 'Find tools <u>that work for you</u>.',
            '<u><strong class="yellow">Favourites</strong></u> to <strong>save tools</strong> to <strong><u class="yellow-ul light-blue">your own toolbox</u></strong>',
            // 'Easily to understand descriptions.',
            '<u class="yellow-ul yellow"><strong>Recovery timeline</strong></u> covering the <strong><u class="blue-ul">days before detox</u></strong>, <strong><u class="orange-ul light-blue">during detox</u></strong>, and through the <strong><u class="yellow-ul">first year of recovery</u></strong>',
            '<u class="yellow-ul yellow"><strong>Private Days Counter</strong></u> to <u><strong>track recovery</strong></u>',
            '<u><strong class="yellow">Alcohol Units Calculator</strong></u> to help <u><strong>plan recovery</strong></u>',
            '<u class="yellow-ul">Recovery <strong class="yellow">Lingo &amp; Phrases</strong> explained</u>',
            '<u><strong class="yellow">Wheel of Life</strong></u> for keeping a <strong><u class="yellow-ul">healthy life balance</u><strong>',
            '<u class="blue-ul"><strong class="yellow">Quick Exit button.</strong></u> <strong><u class="yellow-ul">Leave fast</u></strong> to Google.com<br /><strong><u>Just in case it\'s needed</strong></u>',
            '<strong class="yellow">Complete privacy</strong> <u>you control</u>. <strong class="light-blue">Erase <u class="yellow-ul">all data</u></strong>, <strong><u >instantly</u>, <u class="yellow-ul yellow">at anytime</u></strong>',
            "",
          ],
        },
      ],
      installed: {
        content: [
          {
            title: "Welcome back!",
            classes: "ummi-blue",
            content: [
              "How's it going?",
              "Recovery is tough work so if you're working at it, keep holding it down and stacking the wins.",
              'Struggling?<br /><strong>"Play the tape forward"</strong><br /> helps some people to get out of a rut. ',
              'It\'s in <a href="tools"><strong>Lingo & Phrases</strong></a><br /> below tools below.',
              "Stay strong and<br /> hang on in there.",
            ],
          },
        ],
      },
      returning: {
        content: {
          title: "Welcome back!",
          titles: [
            "Welcome back",
            "Hey there",
            "You're back!",
            "Ace to see you",
            "Hello",
            "Welcome",
            "Hey",
            "Hello",
            "Hi, you good?",
            "Good to see you",
            "Great to see you",
          ],
          classes: "ummi-blue",
          content: [],
          contents: [
            "Looking for Recovery tools?<br /><br />You're in the right place.<br /><br />Check them out below.",
            "It's great to see you again.",
            "You're in good company.",
            "You're back, that's ace.<br />All the solid ones do.",
            "Hope you're doing<br /> well today, champ.<br /><br />Check out some tools<br />and keep up your game.",
            "Working hard on<br /> your recovery?<br /><br />Stay strong.<br /><br /><u>You are worth it.</u>",
            "Pushing through Recovery?<br /><br />Keep crushing those<br />gremlins like a boss.",
            "Struggling with<br /> your Recovery?<br /><br />Keep pushing,<br /> the future you<br /> will thank you for it.",
            "Grafting at your Recovery?<br /><br /><strong>Stay strong.<br />You've got this.</strong>",
            "Working your recovery?<br /><br />Keep bossing it like<br /> the champ you are.",
            "Bossing your Recovery?<br /><br />Stay strong<br /> and<br />keep crushing it.",
            "Keeping it steady<br /> in recovery?<br /><br /><u>You're back again,<br />so keep bossing it.</u>",
            "Working on the better you?<br /><br />Keep owning it like<br /> the champ you are.",
            "Working at being<br /> a better you?<br /><br />Keep smashing it<br /> like a star.",
            "Grafting to keep<br />the gremlins at bay?<br /><br />Keep going.<br /><br />You've got this.",
          ],
        },
      },
    },
    {
      name: "tools",
      slug: "#recovery-tools",
      url: "recovery-tools",
      title: "The Tools",
      // introduction: (isTouchDevice() ? 'Tap' : 'Click') + ' on a tool to learn more about it',
      introduction: (
        <div>
          <p>Tap on a tool for more info. </p>
        </div>
      ),
      description: [
        'These tools <u class="yellow-ul"><strong>might not </strong></u>work for<u><strong class="yellow"> everbody.</strong></u>',
        // 'They <u>could work</u> for <strong><u class="yellow">one person</u></strong> and <u class="yellow-ul">not the next</u>.',
        'But they <u><strong>have worked</strong></u> for <strong><u class="yellow-ul">somebody</u></strong>.',
        "<u>Everbody's<br /> journey <br /></u><u><strong class='yellow'>is different.</strong></u>",
      ],
      content: [],
      cta: {
        title: "The Tools",
        content: [
          "Find tools that are used in Recovery Groups and Classes.",
          "Save the ones that work for you and create your own recovery toolbox.",
        ],
        btn: {
          label: {
            unused: "View the tools",
            used: "View the tools",
          },
        },
      },
    },
    {
      name: "videos",
      title: "Videos",
      content: [],
    },

    {
      name: "DaysCounter",
      title: "Days Counter",
      slug: "days-counter",
      url: "days-counter",
      btnLabel: "Days Counter",
      content: {},
      counter: {
        placeholders: {
          name: "Counter Name",
        },
        labels: {
          daily_amount: "Daily Cost",
          total_saved: "saved",
          week: "Per Week",
          month: "Per Month",
          year: "Per Year",
        },
        add: "Add Counter",
        empty: {
          title: "See how far you've come",
          text: [
            "Pick a day that matters to you. Ummi keeps count from there.",
            "Add what it was costing you each day, and watch the money you've saved add up too.",
            "It doesn't have to be a big number. Day one counts.",
          ],
        },
        load_error: "Couldn't load your counters. Close this and try again.",
        delete: {
          confirm_delete: {
            title: "Delete Counter",
            msg: "Are you sure you want to delete this counter?",
          },
        },
      },

      cta: {
        title: "Days Counter",
        content: [
          "Track your progress and remind yourself how far you have come.",
          "Click the button below to start counting days.",
        ],
        btn: {
          label: {
            unused: "Set Dates",
            used: "View Dates",
          },
        },
      },
    },
    {
      name: "UnitsCalculator",
      title: "Units Calculator",
      slug: "units-calculator",
      url: "units-calculator",
      btnLabel: "Units Calculator",
      content: [],
      cta: {
        title: "Units Calculator",
        content: ["Work out the units in your drinks. If you want to, log them each day and keep targets you set yourself."],
        btn: {
          label: {
            unused: "Calculate Units",
            used: "View your Calculation",
          },
        },
      },
    },
    {
      name: "The BIG Recovery Quiz",
      title: "The BIG Recovery Quiz",
      slug: "recovery-quiz",
      url: "recovery-quiz",
      btnLabel: "Recovery Quiz",
      content: [],
      cta: {
        title: "The BIG Recovery Quiz",
        content: [
          "How much do you know about the recovery process and tools?. ",
          "Nothing? All of it? Either way, it's a great way to test your knowledge and learn something new.",
          "With three difficulty levels to choose from, there's something for everyone and nobody noting down scores.",
          "Unfortunately, there's no losers in this quiz, as only winners use tools like Ummi for their recovery!",
        ],
        btn: {
          label: {
            unused: "Play the Quiz",
            used: "Play the Quiz",
          },
        },
      },
    },
    {
      name: "install",
      title: "Install",
      slug: "install",
      url: "install",
      anchorID: "install",
      htmlContent: [],

      cta: {
        title: "Install Ummi",
        text: "Open Ummi from its own icon, like any other app. It also works offline.",
        privacyTitle: "Before you install",
        privacy:
          "Ummi's name and icon will show on this device, where anyone who uses it can see them. If that isn't safe for you, keep using Ummi in your browser.",
        appleData:
          "On Apple devices, the installed app starts empty. Anything you saved in this browser stays in this browser.",
        about: "Tools and information for recovery.",
        dialog: "Ummi's name and icon will show on this device, where anyone who uses it can see them.",
        button: "Install Ummi",
        unavailable:
          "This browser can't install Ummi right now, or Ummi is already installed. You can keep using it here, or open app.ummi.now in Chrome, Edge or Safari to install it.",
        samsung: {
          title: "Install from Chrome instead",
          warning:
            "Samsung Internet may show a security warning when you install Ummi. This is a known problem with the browser, not with Ummi. Installing from Chrome avoids it.",
          startsEmpty:
            "Ummi will start empty in Chrome, because each browser keeps its own data. Anything you saved here stays here.",
          open: "Open in Chrome",
          noChrome: "If Chrome doesn't open, copy this link and paste it into Chrome:",
          copy: "Copy link",
          copied: "Link copied.",
          copyFailed: "The link couldn't be copied. Press and hold it to copy it yourself.",
          stay: "You can also keep using Ummi here. It works without installing.",
        },
      },
      installed: {
        title: "Ummi is installed",
        text: "You can open it from its icon on this device.",
      },
    },
    {
      name: "privacy",
      slug: "privacy",
      url: "privacy",
      title: "We respect you<br />and your privacy",
      content: [
        "Any personal data you provide to us is stored <strong><u>only on your device.</u></strong>",
        "You can remove the data at anytime.",
        "If you agree, we count which parts of Ummi are used, to improve the app. Your name, your entries and your dates are never included. You can change this in Settings.",
        "<strong><u>We will never sell your data.</u></strong>",
      ],
      btnLabel: "",
      cta: {
        title: "We respect you<br />and your privacy",
        content: [
          "You are fully in control<br />of any data you provide whilst using Ummi and it's features.",
          "Some features can be used then hidden and shown to suit your needs.",
          "Visit Settings to see the features or to remove your data at any time",
        ],
        btnLabel: "Privacy Policy",
        label: {
          unused: "Privacy Policy",
          used: "Privacy Policy",
        },
      },
    },
    {
      name: "wallpapers",
      title: "Motivational Wallpapers",
      slug: "wallpapers",
      url: "wallpapers",
      anchorID: "",
      htmlContent: ["Download for free"],

      cta: {
        btnLabel: "Wallpapers",
        title: "Motivational Wallpapers",
        content: [
          'View our <strong>gallery of motivational wallpapers</strong> and <strong class="yellow">download them for free</strong> straight to your device.',
        ],
        btn: {
          label: {
            unused: "View wallpapers ",
            used: "Install",
          },
        },
      },
    },
    {
      name: "yourData",
      title: "Your Data",
      content: [],
      btnLabel: "Manage Your Data",
      cta: {
        title: "Manage your data",
        content: [
          "Any data you provide is stored<br /> only on your device.<br />You can remove the data at anytime.",
          "<strong><u>We will never sell your data.</u></strong>",
        ],
      },
    },
    {
      name: "settings",
      title: "Settings",
      slug: "settings",
      url: "settings",
      id: 14,

      btnLabel: "Settings",
      cta: {
        title: "",
        content: [""],
        label: {
          unused: "Settings",
          used: "",
        },
      },
      content: {
        section: {
          title: "Your privacy is very important to us.",
          content:
            '<p>For complete privacy you can show and hide all features listed below.</p>\
          <p>Uncheck the box next to a feature to hide it everywhere in the app.</p>\
          <p>Your data is not affected.</p>\
          <p>\
            To clear your data, use the <strong>"Clear your data"</strong> button at the bottom of this screen.\
          </p>',
        },
      },

      actions: {
        data: {
          delete: {
            title: "Confirm Clear Data",
            msg: "Are you sure you want to clear all data?<br /><br />This will reset some settings to their default values and cannot be undone.",
            buttons: {
              confirm: "Yes",
              cancel: "Cancel",
            },
            confirm: {
              title: "Data Cleared",
              msg: "All data has been permanently cleared.",
              buttons: {
                confirm: "Close",
                cancel: "",
              },
            },
          },
        },
        buttons: {
          closeActivity: "Close",
          deleteData: "Clear Your Data",
          footer: "",
        },
      },
    },
    {
      name: "recovery-timeline",
      title: "Detox &amp; Recovery Timeline",
      slug: "recovery-timeline",
      url: "recovery-timeline",
      anchorID: "",
      content: [
        "The timeline provides support information describing the emotional and physical recovery process. ",
        "Everybody is different so not everyone will experience the same symptoms during the process.",
        "<strong>Scroll down to explore the timeline</strong>",
      ],
      confirm: {
        title: "Detox &amp; Recovery Timeline",
        instruction:
          '<p>The information provided in the Recovery Timeline is for <u><strong>support purposes only</strong></u> and should not be considered as <strong><u>advice</u></strong>. </p><p>If you are seeking <strong><u>medical or recovery advice</u></strong> please consult a qualified professional such as a <strong><u class="yellow-ul">key worker or medical professional</u></strong>.</p>',
        confirmBtnLabel: "I understand <br />let's go",
        cancelBtnLabel: "Get me <br />out of here",
      },

      cta: {
        title: "Recovery Timeline",
        content: ["The Detox and Recovery Timeline is a support tool to help you understand the recovery journey."],
        btn: {
          label: {
            unused: "Recovery Timeline ",
            used: "Recovery Timeline",
          },
        },
      },
    },
    {
      name: "wheel-of-life",
      title: "Wheel of Life",

      slug: "wheel-of-life",
      url: "wheel-of-life",
      anchorID: "",
      content: {
        intro: {
          before: "Score the areas of your life on a scale of 0-10 to see your life balance. Click ",
          after: " to view more instructions.",
        },
        instructions: {
          title: "How to use the Wheel of Life",
          content: [
            {
              title: "Life Balance",
              content: "",
              html: (
                <div>
                  The Wheel of Life is <strong>a visual heads-up</strong> of your life balance.
                </div>
              ),
            },
            {
              title: "",
              content: "",
              html: (
                <div>
                  The wheel, and if wheels are saved, provide a
                  <strong> visualization of life balance over time.</strong>
                </div>
              ),
            },

            {
              title: "",
              content: "",
              html: (
                <div>
                  Use the wheels to <strong>think about areas of of life</strong>, and give them a score at that point
                  in time.
                </div>
              ),
            },
            {
              title: "Visualizing",
              content: "Once all areas are scored, a shape will connect them, visualizing the current life balance.",
            },
            {
              title: "Scoring",
              content:
                "Click on any segment to rate that area of life from 0 (center) to 10 (outer edge). With 10 being the best it can be and 0 the worse.",
            },

            {
              title: "Saving",
              content: "",
              html: (
                <div>
                  <strong>Check "Remember wheels" to save wheels</strong> over time.
                </div>
              ),
            },
            {
              title: "",
              content: "Add wheels at different days and times to be able to see how your life balance is changing.",
            },
            {
              title: "Buttons",
              content: "",
            },
            {
              title: "",
              content: "",
              html: (
                <div className='wol__instruction-btn-desc'>
                  <div className='wol__instruction-icon'>
                    <LayersIcon />
                    <strong>Compare</strong>
                  </div>
                  <div>Toggles between comparison mode and current wheel</div>
                </div>
              ),
            },

            {
              title: "",
              content: "",
              html: (
                <div className='wol__instruction-btn-desc'>
                  <div className='wol__instruction-icon'>
                    <DeleteForeverIcon />
                    <strong>Delete</strong>
                  </div>
                  <div>Deletes all wheels</div>
                </div>
              ),
            },
            {
              title: "",
              content: "",
              html: (
                <div className='wol__instruction-btn-desc'>
                  <div className='wol__instruction-icon'>
                    <DoneIcon />
                    <strong>Save</strong>
                  </div>

                  <div>
                    <p>Saves the current wheel. </p>
                    <p className='wol__instruction-note'>
                      {" "}
                      <strong>"Remember wheels on this device" </strong> must be checked.
                    </p>
                  </div>
                </div>
              ),
            },
            {
              title: "",
              content: "",
              html: (
                <div className='wol__instruction-btn-desc'>
                  <div className='wol__instruction-icon'>
                    <RestoreOutlinedIcon />
                    <strong>Clear</strong>
                  </div>
                  <div>Clears the current wheel.</div>
                </div>
              ),
            },

            {
              title: "Comparison Mode",
              content:
                "If wheels have been saved, clicking the Compare button will visualize the saved wheels over time.",
            },
            {
              title: "",
              content: "",
              html: (
                <div>
                  <p>
                    <strong>Thick Line:</strong>
                    Your average score over time.
                  </p>
                  <p>
                    <strong>Ghost Lines:</strong>
                    All saved wheels
                  </p>
                </div>
              ),
            },
            {
              title: "Line Colors",
              content: "",
              html: (
                <div>
                  <p>Red on a line = low score / needs attention.</p>
                  <p>Blue on a line = high score / doing well.</p>
                </div>
              ),
            },
            {
              title: "Arrows",
              content:
                "Arrows indicate your last entered life balance scores compared to the overall average in each area.",
            },
            {
              title: "",
              content: "",
              html: (
                <div>
                  <p>
                    <strong>
                      <u className='yellow-ul'>Blue arrow pointing outwards:</u>
                    </strong>
                    The current score is better than the average.
                  </p>
                </div>
              ),
            },
            {
              title: "",
              content: "",
              html: (
                <div>
                  <strong>
                    <u className='yellow-ul'>Red arrow pointing inwards:</u>
                  </strong>
                  The current score is below the average.
                </div>
              ),
            },
            {
              title: "Arrow size",
              content: "",
              html: (
                <div>
                  <p>Bigger arrows show a bigger change from the average score. </p>
                  <p>Smaller arrows show a smaller change.</p>
                </div>
              ),
            },

            {
              title: "Using the Scores",
              content: "",
            },
            {
              title: "",
              content: "",
              html: (
                <div>
                  <strong>
                    If some areas have very high scores and some low scores, it might mean that some of the attention
                    and effort in high scoring areas can be shared with the areas with low scores.
                  </strong>
                </div>
              ),
            },
            {
              title: "",
              content:
                "If some areas have low scores, it can help to think about what is causing the low scores, how they could be improved (if that's possible), and how to improve overall life balance.",
            },

            {
              title: "",
              content: "",
              html: (
                <div>
                  Sometimes, <strong>some things can't be controlled</strong> that affect certain areas of life. These
                  are often short-term, and they result in improvements to that area.
                </div>
              ),
            },
            {
              title: "",
              content:
                "For example, moving where we live often requires a process that be longer than we want or we expected. It might mean the current living situation isn't idea and so that area has a low score.",
            },
            {
              title: "",
              content:
                "However, when we do finish the process and change where we live improves, so does the score. The now score is low but the longer term score hopefully improves.",
            },
            {
              title: "",
              content:
                "Some people say they will never give a score of 10, because there is always room for improvement. This is good and a nice way to think.",
            },
            {
              title: "",
              content: "",
              html: (
                <div>
                  <p>
                    <strong>However, some days can be really amazing and deserve a 10.</strong> So always give the score
                    you think the area deserves, and <strong>always be honest with the score.</strong>
                  </p>
                  <p>The scores are for the individual, so it's best they are honest with themselves.</p>
                </div>
              ),
            },

            {
              title: "It's a heads up, not a criticism.",
              content:
                "If areas of life have a low score, this is where the life balance may do with a little love and attention. If that's possible",
            },
            {
              title: "",
              content:
                "If it isn't, that's cool - you're aware of it. If it helps, talk to somone you trust, like a key worker, about your scores and the wheels you have created.",
            },
            {
              title: "",
              content: "",
              html: (
                <div>
                  <strong>
                    Nobody's wheel of life will ever be perfectly round and perfectly balanced. That's natural.
                  </strong>
                </div>
              ),
            },
            {
              title: "",
              content: "",
              html: (
                <div>
                  It's normal for some areas of life to have lower scores than others.{" "}
                  <strong>
                    The important thing is to notice the areas with low scores, and, if possible, make changes to
                    improve them.
                  </strong>
                </div>
              ),
            },
            {
              title: "",
              content: "The wheel will continue to change shape over time and that's perfectly natural. ",
            },
          ],
        },
      },
      dimensions: [
        {
          id: "recovery",
          label: "Recovery",
          angleAdjust: 45, // Rotates clockwise
          edge: "bottom",
          offset: -16, // Pushes "up" away from line
        },
        {
          id: "family",
          label: "Family",
          angleAdjust: 45,
          edge: "bottom",
          offset: -16,
        },
        {
          id: "education",
          label: "Education Training Work",
          angleAdjust: 45,
          edge: "bottom",
          offset: -16,
        },
        {
          id: "health",
          label: "Health & Fitness",
          angleAdjust: 45,
          rotate180: true,
          edge: "bottom",
          offset: -16,
        },
        {
          id: "social",
          label: "Social Fun",
          angleAdjust: 45,
          edge: "top",
          offset: 20,
        },
        {
          id: "friends",
          label: "Friends & Relationships",
          angleAdjust: 45,
          edge: "top",
          offset: 20,
        },
        {
          id: "purpose",
          label: "Life Purpose",
          angleAdjust: 45,
          edge: "top",
          offset: 20,
        },
        {
          id: "environment",
          label: "Physical Environment",
          angleAdjust: 45,
          rotate180: true,
          edge: "top",
          offset: 20,
        },
      ],
      storage: {
        saved: "Saved Wheels",
      },

      actions: {
        instructions: {
          btns: {
            open: "Instructions",
            close: "Close",
          },
        },
        wheels: {
          checkbox: {
            label: "Remember wheels on this device",
          },
          save: {
            title: "",
            msg: "",
            incomplete: {
              title: "Incomplete Wheel",
              msg: "You must score all areas before saving.",
            },

            success: {
              title: "Success",
              msg: "Wheel has been saved to your device.",
            },
            disabled: {
              title: "Saving disabled",
              msg: 'Check "remember wheels on this device" to enable saving.',
            },

            confirm: {
              title: "Scores Saved",
              msg: "Your scores have been saved.",
              btn: {
                confirm: "Okay",
              },
            },
          },
          clear: {
            title: "Clear Current Wheel?",
            msg: "Are you sure you want to clear the current wheel?",
            btn: {
              confirm: "Okay",
              cancel: "Cancel",
            },
          },

          confirm: {
            title: "Wheel of Life saved",
            msg: "Your wheel of life has been saved.",
            btn: {
              confirm: "Okay",
              cancel: "Cancel",
            },
          },
          delete: {
            confirm: {
              title: "Delete all saved wheels?",
              msg: "Are you sure you want to delete all saved wheels? This cannot be undone.",
            },
            noneSaved: {
              title: "No saved wheels",
              msg: "There are no saved wheels to delete.",
            },
          },
        },
      },
      cta: {
        title: "Wheel of Life",
        content: [
          "Assess your life balance and find areas that could need work.",
          "Save wheels over time and see how your hard work is paying off.",
        ],
        btn: {
          label: {
            unused: "The Wheel of Life",
            used: "The Wheel of Life",
          },
        },
      },
    },
    {
      name: "book-of-small-wins",
      title: "Book Of Small Wins",
      slug: "book-of-small-wins",
      url: "book-of-small-wins",
      btnLabel: "Book of Small Wins",
      content: [],
      cta: {
        title: "Book of Small Wins",
        content: [
          "It's easy to forget the small wins and gains we make in our recovery journey. ",
          "Jot them down and use them to remind yourself how far you've come. Read them back if your day is a bit grey and glum.",
        ],
        btn: {
          label: {
            unused: "Book of Small Wins",
            used: "Record the small wins",
          },
        },
      },
    },
  ],
  themes: {
    label: "Choose a theme",
    names: { light: "Light", dark: "Dark", "full-colour": "Full colour" },
  },
  home: {
    seeTools: "See the tools",
    secure: "Secure",
    takeTour: "Take a quick tour",
    hintNone: "Save the tools that work for you and you can make them your home screen.",
    hintSaved: "Open My tools and you can make them your home screen.",
    welcome: {
      title: "Welcome to Ummi",
      intro: "Ummi is a free companion app for addiction recovery. It puts the tools taught in recovery groups in your pocket.",
      points: [
        { title: "Find what works for you", text: "Tools from ACT, CBT, DBT and SMART, explained in plain language." },
        { title: "Build your own toolbox", text: "Save the tools you like and make them your home screen." },
        { title: "Private", text: "No account needed. What you save stays on your device." },
      ],
    },
    tabs: { label: "Main", tools: "Tools", wins: "Wins", sos: "SOS", days: "Days", more: "More" },
    views: {
      label: "Which tools to show",
      mine: "My tools",
      all: "All tools",
      openOnMine: "Show <b>My Tools</b> when opening Ummi",
      empty: "Open a tool and tap Add to save it to your own tools.",
    },
    more: { title: "More", share: "Share Ummi" },
    tour: {
      next: "Next",
      back: "Back",
      done: "Done",
      skip: "Skip",
      open: "Show me around",
      // The quick tour. Each feature's own tour is in featureTours.js.
      // `target` is what a step points at. `feature` is an activity id: the step is left out when that
      // feature is turned off. `on: "more"` opens More first. The rest show on the tools.
      steps: [
        {
          target: ".toolbar",
          title: "Getting around",
          text: "These buttons stay at the bottom of the main screens. Tap one to go there.",
        },
        {
          target: ".tools-wrapper",
          title: "The tools",
          text: "Short exercises for cravings, tough feelings and big decisions. Swipe up and down, then tap one to open it.",
        },
        {
          target: ".tools .tour-btn",
          title: "A tour of each feature",
          text: "Look for this icon at the top of a feature. Tap it and we'll show you how that feature works.",
        },
        {
          target: '.toolbar [data-activity="25"]',
          title: "Book of Small Wins",
          text: "Write down what went well, however small. Read it back on a hard day.",
        },
        {
          target: '.toolbar [data-activity="27"]',
          title: "SOS",
          text: "For hard moments. Find helplines, call your own people and open the tools that help you most.",
        },
        {
          target: '.toolbar [data-activity="2"]',
          feature: 2,
          title: "Days Counter",
          text: "Count your days, and the money you've saved along the way.",
        },
        {
          on: "more",
          target: '.toolbar [data-activity="26"]',
          title: "More",
          text: "Everything else is here. These are the main ones.",
        },
        {
          on: "more",
          target: '.more [data-activity="21"]',
          title: "Recovery Timeline",
          text: "See what can change in your body and mind as time goes on.",
        },
        {
          on: "more",
          target: '.more [data-activity="22"]',
          feature: 22,
          title: "Wheel of Life",
          text: "Score each part of your life to see what's going well and what needs some care.",
        },
        {
          on: "more",
          target: '.more [data-activity="5"]',
          feature: 5,
          title: "Units Calculator",
          text: "Add up the units in your drinks. A daily tracker and a taper planner are there if you want them.",
        },
        {
          on: "more",
          target: '.more [data-activity="13"]',
          title: "Lingo & Phrases",
          text: "Look up the words and sayings you'll hear in recovery groups.",
        },
        {
          on: "more",
          target: '.more [data-activity="23"], .more [data-activity="24"]',
          title: "Take your mind off it",
          text: "Try the quiz or a game of Peng when you need a distraction.",
        },
        {
          on: "more",
          target: '.more [data-activity="secure"]',
          title: "Secure",
          text: "Lock Ummi behind a screen that looks like a calculator.",
        },
        {
          on: "more",
          target: ".quick-exit",
          title: "Quick exit",
          text: "One tap leaves Ummi and opens Google straight away. You can turn it off in Settings.",
        },
        {
          on: "more",
          target: '.more [data-activity="tour"]',
          title: "That's it",
          text: "Take this tour again from here at any time. For more on one feature, open it and tap the same icon at the top.",
        },
      ],
    },
  },
  quickExit: { label: "Quick exit" },
  usageConsent: {
    title: "Can we count how Ummi is used?",
    summary:
      "It shows us which tools help, so we can improve them. We never see your name, anything you write, or your dates. Ummi works the same if you say no.",
    detailsTitle: "What is counted",
    details: [
      "The screens you open and when, such as a tool or the quiz. Because Ummi is about recovery, this can say something about your health, so we only do it if you agree.",
      "Your type of device, browser, screen size and language, and your approximate location, worked out from your internet address.",
      "The website or short link, such as one on a leaflet, that brought you here.",
      "A service called Umami counts this for us. It sets no cookies, and we do not use it for advertising.",
    ],
    change: "You can change your mind at any time in Settings.",
    refuse: "No thanks",
    agree: "Yes, I agree",
  },
  updates: {
    button: "Update",
    idle: "Check for updates.",
    checking: "Checking for updates...",
    latest: "You have the latest version.",
    installing: "Installing the latest version. Ummi will reopen by itself.",
    offline: "You are offline. Connect to the internet and try again.",
    failed: "The update did not work. Please try again soon.",
  },
  unsupported: {
    title: "Browser not supported",
    text: "This app needs Web Crypto to encrypt your data. Please update your browser.",
  },
  biometrics: {
    enable: "Enter your current passcode to enable biometric unlock. Your device may ask for your fingerprint or face twice: to save a passkey, then to check it.",
    noSecureKey: "Your passkey app does not give Ummi the secure key it needs. Use your passcode instead, or try again and save the passkey in a different app, such as Google Password Manager.",
    notFinished: "Biometric unlock is not on yet. Please try again and approve both requests from your device.",
  },
  // Shown while locked. Never name the app, a feature or recovery here.
  lock: {
    tabTitle: "Calculator",
    title: "Enter passcode",
    input: "Passcode",
    show: "Show passcode",
    hide: "Hide passcode",
    entered: "entered",
    back: "Delete last digit",
    clear: "Clear",
    unlock: "Unlock",
    biometric: "Unlock with biometrics",
    wrong: "Incorrect passcode",
    biometricFailed: "Use your passcode",
    help: "Help",
    close: "Close",
    forgot: "Forgot passcode?",
    reset: {
      title: "Reset passcode",
      warning: "A forgotten passcode can't be recovered. Resetting it permanently deletes everything saved here on this device.",
      remember: "If you might remember it, cancel and try again.",
      type: "To confirm, type",
      phrase: "DELETE MY DATA",
      last: "Last chance. This can't be undone.",
      next: "Continue",
      wait: "Wait",
      confirm: "Delete everything",
      cancel: "Cancel",
      back: "Back",
      failed: "That didn't work. Please try again.",
    },
  },
  security: {
    title: "Secure",
    intro: "Choose how to lock Ummi, so only you can open it on this device.",
    offer: "You've added something personal. Would you like to lock Ummi, so only you can open it on this device?",
    passcode: "Passcode",
    passcodeHint: "Unlock with a number only you know.",
    biometrics: "Biometrics",
    biometricsHint: "Unlock with your fingerprint or face. You'll set a passcode first, as a backup.",
    unsupported: "Not supported on this device.",
    notNow: "Not now",
    close: "Close",
  },
  settingOff: "Off",
  // Shown when someone sets up or changes their passcode.
  lockExplained:
    "The passcode screen looks like a calculator and never mentions Ummi. Press = to unlock. Press ? for helplines, or if you forget your passcode.",
  sos: {
    title: "SOS",
    intro: "If you or someone else is in danger, call your local emergency number now.",
    urgent: "Get help now",
    moreHelp: "More help around the world",
    opens: "Opens",
    linksNote: "These open in your browser and need the internet. Your browser may keep them in its history.",
    contacts: {
      title: "My people",
      empty: "Add the people you'd want to reach in a hard moment, such as a friend, sponsor or key worker.",
      add: "Add a person",
      edit: "Edit",
      call: "Call",
      message: "Text",
      name: "Name",
      phone: "Phone number",
      private: "Kept encrypted on this device and never sent to Ummi.",
      error: "Add a name and a phone number.",
      save: "Save",
      cancel: "Cancel",
      remove: "Remove",
    },
    shortcuts: {
      title: "What helps me",
      empty: "Choose the tools and features that help you most, so they're one tap away.",
      choose: "Choose what helps",
      done: "Done",
      tools: "Tools",
      features: "Features",
    },
  },
  toolbox: {
    added: "Added to your toolbox",
    removed: "Removed from your toolbox",
    emergency: {
      added: "Added to your emergency toolbox",
      removed: "Removed from your emergency toolbox",
    },
  },
  tools: {
    list: {
      unfiltered: "Showing ALL tools",
      yourToolsFiltered: "Showing YOUR tools", //"Showing only the tools you selected"
    },
  },
}

export { cnf, activities, strings } //strings activities;
