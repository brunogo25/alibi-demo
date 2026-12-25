// Every word of the demo. This is the file to edit: save, and the page shows it.
//
// A step's `title` is a list: the first is the one shown, the others wait behind the small arrow of `?words`. A title has
// eight words at most, a line sixteen. `act` is what the button says before the thing is done, `next` after: it names what
// comes. `app` says something else inside the Mac app. The lines people wrote are not here (they come from Lucía's archive, in
// data.js, by number); their English is, in `english`.
"use strict";
window.WORDS = {
  // Where the last button goes ("https://…"). Empty: no button.
  get: "",
  getLabel: "Get Alibi for Mac",

  frame: {
    who: "Lucía, invented", skip: "Skip to the map", back: "Back", left: "min left", soon: "Under a minute", again: "Start again", close: "Close",
    upright: "Turn your phone upright.",
    app: { skip: "Skip to the map" },
  },

  steps: {
    hello: {
      title: ["For four minutes, you are Lucía.", "You have already written your life down."],
      line: "She is invented. Her data is shaped like yours.",
      next: "Begin",
    },
    apps: {
      title: ["Your life is in fourteen apps.", "Every app keeps a piece of you."],
      line: "Touch one. Bring it home.",
      act: "Bring them all",
      done: "26,029 things, in one place. Yours.",
      next: "See what they make",
    },
    map: {
      title: ["They become one map.", "You, and everyone around you."],
      line: "The closer, the more you write to each other. Turn it.",
      act: "Turn it",
      done: "Time goes round the rim. The colours are what you felt.",
      flat: "Flat", risen: "3D",
      next: "Meet Marc",
    },
    person: {
      title: ["Marc, since 2014.", "Twelve years of one friend."],
      line: "Touch Marc.",
      act: "Touch Marc",
      done: "477 messages. You write first half the time.",
      next: "Look inside one night",
    },
    feeling: {
      title: ["It knows why.", "A crooked bowl."],
      line: "Every feeling opens the words it came from. Touch Joy.",
      act: "Touch Joy",
      done: "Real pleasure in making it, after hard months.",
      feeling: "Joy",
      // The part of her line that the feeling rests on, as she wrote it, and in English.
      rests: "es lo mejor que me ha pasado en meses", restsEnglish: "it’s the best thing that’s happened to me in months",
      next: "Go back to the start",
    },
    years: {
      title: ["Turn back the years.", "2015 to now, in one turn."],
      line: "Drag the light round.",
      act: "Play",
      done: "Drag it anywhere.",
      next: "See what repeats",
      year: {
        2015: "Design school, and wanting another city.",
        2016: "You graduate. You meet Tomás.",
        2017: "A first payroll. A flat with Tomás.",
        2018: "You say yes to a marathon.",
        2019: "You finish it. Home comes apart.",
        2020: "Alone, while the world was shut.",
        2021: "You leave for Paris, frightened.",
        2022: "Hugo. And work that keeps the nights.",
        2023: "The year you stopped, and began again.",
        2024: "A shared home, clay, a slower pace.",
        2025: "Paris begins to feel like yours.",
        2026: "Room for a wheel, and a bigger job.",
      },
    },
    bias: {
      title: ["Three people. Five years. The same night.", "One more hour."],
      line: "Touch each night.",
      act: "Open the night",
      done: "Nobody saw all three. The map did.",
      hour: "Always after one.",
      name: "Planning fallacy",
      says: "Thinking a task will take less time than it does.",
      next: "Ask it something",
    },
    ask: {
      title: ["Ask your life.", "Ask anything. See where it says so."],
      line: "Touch a question.",
      act: "Ask",
      done: "Every number opens the line it rests on.",
      more: "Ask something else",
      next: "What a model sees",
      questions: [
        { ask: "When did I burn out, and who was there?",
          answer: "In March 2023. On the 14th you told Hugo you felt empty and could not open Figma without your stomach hurting [560]. Two days later you were on sick leave [562]. Marc asked if you were really all right; at ten to two you said no [25682]. He offered to come that weekend [25683]." },
        { ask: "What made me happy after that?",
          answer: "Clay. After your first class in June you told Claire your hands were full of it and you were happy [13937]. Two days later you made a crooked bowl and called it the best thing in months [25685]. Marc wanted one, crooked too [25686]." },
        { ask: "What do I keep promising?",
          answer: "One more hour. To Hugo in November 2022 [522], and again near two in the morning [524]; in February you promised to slow down after the project [555]. To Tomás, five years before: nearly done [13372]." },
      ],
    },
    names: {
      title: ["Names are replaced first.", "It stays with you."],
      line: "Drag the line across.",
      act: "Drag it",
      done: "Your archive stays on your Mac. A model gets only the lines it needs.",
      here: "On this Mac", there: "What a model sees",
      question: "When did I burn out, and who was there?",
      // Each name of these lines, and what stands in its place.
      stand: { "Hugo Bernard": "Person A", "Marc Soler": "Person B", Hugo: "Person A" },
      to: "You to", next: "Now play",
    },
    yours: {
      title: ["Now play.", "Now imagine yours."],
      line: "Touch anything.",
      small: "What you saw: an invented life, answers written in advance, no model running.",
      tries: "Try", try: ["Mamá", "2020", "Anxiety"],
      flat: "Flat", risen: "3D", play: "Play the years", stop: "Stop", whole: "Whole map", ask: "Ask",
      app: { map: "Open my map", fiction: "Explore her life", fictionNote: "Alibi opens again on her life." },
    },
  },

  english: {
    521: "When are you coming home?",
    522: "One more hour… sorry",
    523: "Lucía, it’s one in the morning",
    524: "I’ll finish this slide and come home, promise",
    555: "I know. After this project I’ll slow down, promise",
    560: "I’m home. I feel empty. I can’t open Figma any more without my stomach hurting",
    562: "Sick leave. Three weeks. Burnout",
    12465: "Deadline tomorrow and here I am at all hours",
    12466: "Go to bed!!",
    12467: "Still at the studio. I won’t make dinner",
    12468: "Again?",
    13372: "I’m nearly done. Don’t wait up",
    13373: "Still at the studio? It’s one in the morning",
    13937: "Thank you for the class! My hands are full of clay and I’m happy",
    25682: "not really. I’m not sleeping, I can’t focus. I think I have to stop",
    25683: "stop. whatever it takes. do you want me to come this weekend?",
    25684: "thank you. really. Hugo is here. but thank you",
    25685: "today I made a bowl. crooked. it’s the best thing that’s happened to me in months",
    25686: "I want one. crooked too",
  },
};
