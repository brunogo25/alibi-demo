// Every word of the demo. This is the file to edit: save, and the page shows it.
//
// Whoever reads it has never heard of Alibi. So, on every step:
//   title   what Alibi does for you, as you would say it to a friend. Never an image, never a riddle.
//   line    what is on the screen right now: Lucía's example, and what to click.
//   done    what just happened, after they clicked.
// If a line needs the next one to be understood, it is wrong. No "things", no "it" with nothing before it, no bare number: say of what.
//
// A `title` is a list: the first is the one shown, the others wait behind the small arrow of `?words`. A title has nine words at
// most, a line sixteen, a button five. `act` is what the button says before the thing is done, `next` after: it names what comes.
// "Click" becomes "Tap" by itself on a phone. `app` says something else inside the Mac app. The lines people wrote are not here (they
// come from Lucía's archive, in data.js, by number); their English is, in `english`.
"use strict";
window.WORDS = {
  // Where the last button goes ("https://…"). Empty: no button.
  get: "",
  getLabel: "Get Alibi for Mac",

  frame: {
    who: "Example: Lucía", skip: "Skip to the map", back: "Back", left: "min left", soon: "Under a minute", again: "Start again", close: "Close",
    upright: "Turn your phone upright.",
    app: { skip: "Skip to the map" },
  },

  steps: {
    hello: {
      title: ["A map of your life, made from your chats.", "See your people, feelings and years on one map."],
      line: "Alibi is a Mac app. It shows your people, your years and how you felt.",
      next: "See how it works",
    },
    apps: {
      title: ["First, add your chats and apps.", "First, you add your apps."],
      line: "Lucía, an invented person, uses 14 apps. Click one to add it.",
      act: "Add all 14",
      done: "Her messages, videos, songs and searches are now in one place, on her Mac.",
      of: "of 14 apps",
      next: "See her map",
    },
    map: {
      title: ["Then Alibi draws your map.", "Everyone you know, on one map."],
      line: "Lucía is in the middle. The people she writes to most are closest.",
      act: "Turn the map",
      // A dot before the name of a feeling is drawn in that feeling’s colour.
      done: "Colours are feelings: •joy, •love, •sadness, •anger, •fear.",
      flat: "Flat", risen: "3D",
      next: "Open a person",
    },
    person: {
      title: ["See your history with each person.", "Open a person. See your history."],
      line: "Click Marc, the friend Lucía writes to most.",
      act: "Open Marc",
      named: "Marc, her friend since 2014.",
      done: "477 messages in 12 years. Lucía starts half of their chats.",
      wrote: "What Alibi wrote for Lucía:",
      next: "See how she felt",
    },
    feeling: {
      title: ["See how you felt, in your own words.", "Alibi finds the feeling in a message."],
      line: "Lucía wrote this to Marc. Click Joy to see which words show it.",
      act: "Show the words",
      done: "Alibi found joy in the yellow words.",
      feeling: "Joy",
      // The part of her line that the feeling rests on, as she wrote it, and in English.
      rests: "es lo mejor que me ha pasado en meses", restsEnglish: "it’s the best thing that’s happened to me in months",
      next: "See another year",
    },
    years: {
      title: ["Go back to any year.", "See who was there, year by year."],
      line: "Drag the white dot around the map to change the year.",
      act: "Play the years",
      done: "Drag it to any year.",
      next: "See a habit she repeats",
      year: {
        2015: "Lucía studies design and dreams of another city.",
        2016: "She graduates, starts work, and meets Tomás.",
        2017: "A design job, and a home with Tomás.",
        2018: "She signs up for a marathon.",
        2019: "She finishes the marathon. Life with Tomás gets harder.",
        2020: "She and Tomás break up. She spends lockdown alone.",
        2021: "She moves to Paris, and she is scared.",
        2022: "She falls in love with Hugo. She works late at night.",
        2023: "Work makes her ill. She stops, rests, and starts pottery.",
        2024: "She lives with Hugo and slows down.",
        2025: "Paris starts to feel like home.",
        2026: "She becomes lead designer and makes room for pottery.",
      },
    },
    bias: {
      title: ["Alibi finds habits you repeat.", "See what you do again and again."],
      line: "Three nights, three people. Click each clock to read what Lucía wrote.",
      act: "Open a clock",
      done: "Working late, again and again.",
      hour: "Always after 1 a.m.",
      name: "Later than planned",
      says: "Three people, five years, the same habit. Psychologists call it the planning fallacy.",
      next: "Ask a question",
    },
    ask: {
      title: ["Ask about your life.", "Ask a question. See the proof."],
      line: "Lucía asks, Alibi answers from her messages. Click a question.",
      act: "Ask the first one",
      done: "Click a number to read the message it comes from.",
      more: "Ask another question",
      next: "What about privacy?",
      questions: [
        { ask: "When did I burn out, and who helped me?",
          answer: "In March 2023. On the 14th you told Hugo you felt empty and your design app made your stomach hurt [560]. Two days later you were on sick leave [562]. Marc asked if you were all right; at 1:50 a.m. you said no [25682]. He offered to come that weekend [25683]." },
        { ask: "What made me happy after that?",
          answer: "Clay. After your first class in June you told Claire your hands were full of it and you were happy [13937]. Two days later you made a crooked bowl and called it the best thing in months [25685]. Marc wanted one, crooked too [25686]." },
        { ask: "What do I keep promising?",
          answer: "One more hour. To Hugo in November 2022 [522], and again near two in the morning [524]; in February you promised to slow down after the project [555]. To Tomás, five years before: nearly done [13372]." },
      ],
    },
    names: {
      title: ["Names are hidden from AI.", "Names are replaced before the AI reads."],
      line: "An AI writes the answers. Drag the line to see what it gets.",
      act: "Show what the AI gets",
      done: "Your data is saved on your Mac. The AI reads messages with the names hidden.",
      here: "On Lucía’s Mac", there: "What the AI gets",
      question: "When did I burn out, and who helped me?",
      // Each name of these lines, and what stands in its place.
      stand: { "Hugo Bernard": "Person A", "Marc Soler": "Person B", Hugo: "Person A" },
      to: "You to", next: "Try the map",
    },
    yours: {
      title: ["Now try it yourself.", "Your turn."],
      line: "Click any circle to read about it.",
      small: "Lucía is not real, and this demo does not use AI. In the app, the map is yours.",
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
