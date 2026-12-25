// Every word of the demo. This is the file to edit: save, and the page shows it.
//
// Whoever reads it has never heard of Alibi. What Alibi is WORTH comes first and takes most of the walk: what you keep doing, what goes on
// between you and each person, what makes you happy. Reading your chats is only how it gets there: it is said once, near the end (Bruno,
// 25 Dec 2026, of "An AI app that reads your chats": "leer tus chats es lo inicial que tiene que hacer para poder hacer todo el resto que
// realmente aporta valor"). On every step:
//   title   what you get. Never how it is made, never an image, never a riddle.
//   line    where it comes from, or what is on the screen.
// Lucía is only the example, and what is hers is labelled so. No bare number: say of what.
//
// A `title` is a list: the first is the one shown, the others wait behind the small arrow of `?words`. A title has nine words at
// most, a line sixteen, a button five. `next` is the button: it names what comes. "Click" becomes "Tap" by itself on a phone.
// `app` says something else inside the Mac app. The lines people wrote are not here (they come from Lucía's archive, in data.js, by
// number); their English is, in `english`.
"use strict";
window.WORDS = {
  // Where the last button goes ("https://…"). Empty: no button.
  get: "",
  getLabel: "Get Alibi for Mac",

  frame: {
    who: "Example: Lucía, an invented person", skip: "Skip to the end", back: "Back", left: "min left", soon: "Under a minute", again: "Start again", close: "Close",
    upright: "Turn your phone upright.",
  },

  steps: {
    hello: {
      title: ["What do you keep doing with the people close to you?", "See what goes on between you and each person.", "See how you are with the people you love."],
      line: "Alibi finds what you keep repeating, and shows you the messages where it happened.",
      next: "See an example",
    },
    proof: {
      title: ["Ask Alibi something about yourself.", "Ask what you never asked anyone."],
      line: "Another AI only knows what you tell it today. Alibi knows what you said for years.",
      asks: "Lucía asks",
      ask: "What do I do when I’m not OK?",
      other: "Another AI",
      cannot: "I don’t know. I only know what you tell me here.",
      ours: "Alibi",
      answer: "You say you are fine. You told your mum so four times, and Hugo the day you cried on the metro. Your mum heard about your sick leave from your sister.",
      from: "Where it happened",
      mum: "with her mum", notes: "in her notes",
      next: "See her people",
    },
    people: {
      title: ["See what goes on between you and each person.", "Every person, and what happens between you."],
      line: "Alibi works it out from what you both wrote, over the years.",
      example: "Example: Lucía and", mum: "her mum", messages: "messages", until: "to",
      found: "Four times her mum asked if she was OK. Four times, the same answer.",
      times: "It happened on",
      // A few words under each person of her map, from what their page says there.
      says: {
        "Mamá": ["asks if you’re OK,", "you say “lots of work”"],
        "Marc Soler": ["notices you’re not OK", "before you say it"],
        "Hugo Bernard": ["says you work", "too much"],
        "Laia Ferrer": ["your sister,", "your line home"],
        "Inès Martin": ["saw it when you", "played it down"],
        "Tomás Ruiz": ["said you were", "never there"],
        "Claire Dubois": ["taught you", "pottery"],
        "Jordi Puig": ["got you", "running"],
      },
      called: { "Mamá": "Mum" },
      next: "See what she repeats",
    },
    repeat: {
      title: ["See what you repeat with different people.", "See when it happens again."],
      line: "Two of Lucía’s partners, three years apart.",
      found: "What Alibi found",
      says: "Both said work takes you away from them. Both times you said it would change.",
      next: "See what makes her happy",
    },
    felt: {
      title: ["See what makes you happy and what tires you.", "Know what does you good."],
      line: "Alibi finds how you felt in your chats, and what you were doing.",
      happy: "Makes Lucía happy", tired: "Wears Lucía down",
      gives: [["Making things with clay", 25685], ["Running slowly", 25753]],
      takes: [["Working at night", 12573], ["Work that never stops", 560]],
      next: "How does it work?",
    },
    how: {
      title: ["You connect your apps. Alibi does the rest.", "How it works."],
      line: "Three steps, and only the first one is yours.",
      apps: ["WhatsApp", "Instagram", "Telegram", "Spotify", "and more"],
      steps: [
        ["Connect", "On your Mac, sign in to your chats. Add your data from other apps."],
        ["Alibi looks", "It finds your people, how you felt and what keeps happening."],
        ["You ask", "Ask it anything, or open a person. The messages are always there."],
      ],
      asks: "What do I do when I’m not OK?", says: "You say you are fine.",
      next: "Is it private?",
    },
    names: {
      title: ["Alibi hides names before the AI reads.", "Names are hidden from the AI."],
      line: "Alibi uses an online AI. The saved copy of your messages stays on your Mac.",
      here: "On your Mac", there: "What the online AI gets",
      note: "Names, emails, links and long numbers are hidden. The rest of the message is sent.",
      back: "Alibi puts the names back in what you see.",
      // Each name of these lines, and what stands in its place.
      stand: { "Marc Soler": "Person A", Hugo: "Person B" },
      to: "To", next: "Try it",
    },
    yours: {
      title: ["Now try it with Lucía’s life.", "Your turn."],
      line: "Click a person to see what Alibi found, or ask a question.",
      key: "The colours are how it felt: •joy, •love, •sadness, •anger, •fear.",
      small: "Lucía is not real, and her answers were written for this demo. In your own Alibi, you see your own life.",
      tries: "Try", try: ["Mamá", "Hugo Bernard", "Tomás Ruiz"],
      flat: "See it from above", risen: "See it in 3D", play: "Play the years", stop: "Stop", ask: "Ask a question", more: "Ask another question", asks: "Ask a question about Lucía’s life.",
      app: { map: "Open my map", fiction: "Explore her life", fictionNote: "Alibi opens again on her life." },
      questions: [
        { ask: "What do I do when I’m not OK?",
          answer: "You say you are fine. When your mum asked, you said it was a lot of work [12718]. She heard about your sick leave from your sister [12783]; you had not wanted to worry her [12784]. With Marc, at 1:50 a.m., you said it [25682]." },
        { ask: "When did I have to stop working, and who helped me?",
          answer: "In March 2023. On the 14th you told Hugo you felt empty and your design app made your stomach hurt [560]. Two days later you were on sick leave [562]. Marc asked if you were really all right [25682], and offered to come that weekend [25683]." },
        { ask: "What do I keep promising?",
          answer: "One more hour. To Hugo in November 2022 [522], and again near two in the morning [524]; in February you promised to slow down after the project [555]. To Tomás, five years before: nearly done [13372]." },
      ],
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
  },

  english: {
    475: "Today on the metro I started crying for no reason. … I told Hugo I’m fine.",
    522: "One more hour… sorry",
    524: "I’ll finish this slide and come home, promise",
    554: "You work too much. I’m really worried",
    555: "I know. After this project I’ll slow down, promise",
    560: "I’m home. I feel empty. I can’t open Figma any more without my stomach hurting",
    562: "Sick leave. Three weeks. Burnout",
    12573: "This week I’ve slept maybe 20 hours in total",
    12676: "Are you OK? I haven’t heard from you in days",
    12677: "Yes mum, lots of work. I’ll call you on Sunday",
    12680: "Are you OK? I haven’t heard from you in days",
    12681: "Yes mum, lots of work. I’ll call you on Sunday",
    12693: "Are you OK? I haven’t heard from you in days",
    12694: "Yes mum, lots of work. I’ll call you on Sunday",
    12717: "Are you OK? I haven’t heard from you in days",
    12718: "Yes mum, lots of work. I’ll call you on Sunday",
    12783: "Laia says you’re on sick leave. Why didn’t you tell me?",
    12784: "I didn’t want to worry you, mum",
    13318: "That’s not fair. You know I’m trying to change projects",
    13319: "You’re never here. We live together, but it’s like living alone",
    13372: "I’m nearly done. Don’t wait up",
    25682: "not really. I’m not sleeping, I can’t focus. I think I have to stop",
    25683: "stop. whatever it takes. do you want me to come this weekend?",
    25684: "thank you. really. Hugo is here. but thank you",
    25685: "today I made a bowl. not straight at all. it’s the best thing that’s happened to me in months",
    25753: "10 km by the canal today, 6:20 a km. Slower and happier",
  },
};
