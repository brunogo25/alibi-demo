// Every word of the demo. This is the file to edit: save, and the page shows it.
//
// Whoever reads it has never heard of Alibi. The demo says WHAT ALIBI IS, HOW IT WORKS and EVERYTHING ONE CAN DO WITH IT, in that
// order, one part of the app after the other, in the app itself (Bruno, 25 Dec 2026: "la demo esta es para que la gente entienda
// cómo funciona Alibi, todo lo que se puede hacer, el propósito principal, todo; estás fijándote en funciones particulares").
//   part    which of the three steps this is, small, over the title
//   tab     its name in the list at the top
//   title   what you can do there, said to whoever reads
//   line    one more sentence
//   points  what one does there; each is shown in the app as it is said
// Lucía is only the example, and what is hers is labelled so. No bare number: say of what.
//
// A `title` is a list: the first is the one shown, the others wait behind the small arrow of `?words`. A title has nine words at
// most, a line and a point sixteen, a button five. `next` is the button: it names what comes. "Click" becomes "Tap" on a phone.
// `app` says something else inside the Mac app. The lines people wrote are not here (they come from Lucía's archive, in data.js, by
// number); their English is, in `english`. What each point shows is in steps.js.
"use strict";
window.WORDS = {
  // Where the last button goes ("https://…"). Empty: no button.
  get: "",
  getLabel: "Get Alibi for Mac",

  frame: {
    who: "Example: Lucía, an invented person", skip: "Skip to the end", back: "Back", again: "Start again", close: "Close",
    upright: "Turn your phone upright.", bar: ["Talk", "Map", "Chats", "Apps", "Settings"],
  },

  steps: {
    hello: {
      title: ["Alibi helps you understand your own life.", "Your whole life in one app you can ask."],
      line: "It puts your chats, music, searches and notes in one place, and shows you what they say about you.",
      next: "See how it works",
    },
    how: {
      tab: "How it works",
      title: ["How it works, in three steps."],
      line: "Alibi is an app for your Mac, and for your phone.",
      steps: [
        ["Connect your apps", "Sign in to WhatsApp, Instagram and others. Years of your life come in."],
        ["Get your map", "Alibi finds your people, your feelings, your habits and what happened each year."],
        ["Use it", "Ask about your life, answer your chats, keep a diary, look back, make small apps."],
      ],
      next: "Start with step 1",
    },
    connect: {
      part: "1. Connect your apps", tab: "Connect",
      title: ["Bring in the apps you already use."],
      line: "The copy is kept on your Mac. An online AI helps, with names hidden.",
      points: [
        "Sign in to WhatsApp, Instagram, Telegram or Signal, and pick your chats.",
        "Add files from Google, Spotify, Netflix, TikTok and others.",
      ],
      brought: "What Lucía brought",
      next: "Step 2: the map",
    },
    map: {
      part: "2. Get your map", tab: "Map",
      title: ["See your whole life on one map."],
      line: "Each dot is a person, a moment or a habit. The colours show how it felt.",
      points: [
        "In the middle: you, and the people in your life.",
        "Around them: every year, and what happened in it.",
        "On the outside: your feelings, your habits and the parts of your life.",
        "Look at it from above or in 3D, for one year or for all of them.",
      ],
      next: "Step 3: use it",
    },
    people: {
      part: "3. Use it", tab: "People",
      title: ["Understand each person in your life."],
      line: "Click someone on the map, and Alibi sums up your story together.",
      points: [
        "What you are to each other, in plain words.",
        "Every conversation you had, year by year, and how it felt.",
      ],
      next: "And yourself",
    },
    you: {
      part: "3. Use it", tab: "You",
      title: ["Understand yourself."],
      line: "Alibi tells you what you keep doing, and shows you when you did it.",
      points: [
        "Who you are, from everything you wrote.",
        "Habits you may not see, like hiding that you are not OK.",
        "If it gets something wrong, you correct it.",
        "What makes you happy, sad, angry or afraid.",
      ],
      next: "Ask it something",
    },
    talk: {
      part: "3. Use it", tab: "Talk",
      title: ["Ask it anything about your life."],
      line: "It already knows your life, so you do not have to explain it.",
      points: [
        "Ask in your own words.",
        "It answers, and shows you the messages it found.",
        "Or call it and talk out loud: the map moves as you speak.",
      ],
      field: "Talk to Alibi about your life", send: "Send", alibi: "Alibi",
      ask: "What do I do when I’m not OK?",
      answer: "You say you are fine. You told your mum so four times, and Hugo the day you cried on the metro. Your mum heard about your sick leave from your sister.",
      from: "Where it happened", mum: "with your mum", notes: "in your notes",
      next: "See the chats",
    },
    chats: {
      part: "3. Use it", tab: "Chats",
      title: ["Have all your chats in one place."],
      line: "Read them and answer them without leaving Alibi.",
      points: [
        "WhatsApp, Instagram, Telegram and the rest, in one list.",
        "Ask what someone may really mean.",
        "Find the moments of joy, love, sadness or anger in a chat.",
      ],
      with: "Mum", means: "What it may mean",
      reads: { 12847: "I’m thinking of you. I want to know you’re looking after yourself, even if I only ask about food.", 12849: "I miss you and I’m counting the days. I want to be sure you’re coming." },
      next: "Keep a diary",
    },
    diary: {
      part: "3. Use it", tab: "Diary",
      title: ["Tell it how your day went."],
      line: "Write a line or say it out loud. It goes on your map too.",
      points: [
        "Your days, in your own words.",
        "What matters now, summed up for you.",
      ],
      next: "Look back at a year",
    },
    year: {
      part: "3. Use it", tab: "Your year",
      title: ["Look back at any year."],
      line: "Alibi makes it from your own messages.",
      points: [
        "Your year, page by page.",
        "Who was there, and how much you wrote to each other.",
        "A year with one person, to share with them.",
      ],
      next: "Make small apps",
    },
    apps: {
      part: "3. Use it", tab: "Apps",
      title: ["Make the small apps you need."],
      line: "They live inside Alibi. Some are ready when you start.",
      points: [
        "A calendar.",
        "Your tasks.",
        "A trip: its plan, its bookings and what it costs.",
        "For anything else, say what you want and Alibi makes it.",
      ],
      next: "On your phone",
    },
    phone: {
      part: "3. Use it", tab: "Phone",
      title: ["Take it with you on your phone."],
      line: "Your phone shows what is on your Mac: iPhone or Android.",
      points: [
        "Your map and your people.",
        "Your chats, and your questions to Alibi.",
      ],
      next: "Is it private?",
    },
    names: {
      tab: "Privacy",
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
      tab: "Try it",
      title: ["Now try it with Lucía’s life.", "Your turn."],
      line: "Click a person to see what Alibi found, or ask a question.",
      key: "The colours are how it felt: •joy, •love, •sadness, •anger, •fear.",
      small: "Lucía is not real, and her answers were written for this demo. In your own Alibi, you see your own life.",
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
      far: ["Claire Dubois", "Jordi Puig"],
      tries: "Try", try: ["Hugo Bernard", "Tomás Ruiz", "Inès Martin"],
      flat: "See it from above", risen: "See it in 3D", play: "See her years", stop: "Stop", ask: "Ask a question", more: "Ask another question", asks: "Ask a question about Lucía’s life.",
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
    555: "I know. After this project I’ll slow down, promise",
    560: "I’m home. I feel empty. I can’t open Figma any more without my stomach hurting",
    562: "Sick leave. Three weeks. Burnout",
    12717: "Are you OK? I haven’t heard from you in days",
    12718: "Yes mum, lots of work. I’ll call you on Sunday",
    12783: "Laia says you’re on sick leave. Why didn’t you tell me?",
    12784: "I didn’t want to worry you, mum",
    12847: "Have you eaten?",
    12848: "Yes mum",
    12849: "Not long until Christmas. I’m expecting you!",
    13372: "I’m nearly done. Don’t wait up",
    25682: "not really. I’m not sleeping, I can’t focus. I think I have to stop",
    25683: "stop. whatever it takes. do you want me to come this weekend?",
    25684: "thank you. really. Hugo is here. but thank you",
    25685: "today I made a bowl. not straight at all. it’s the best thing that’s happened to me in months",
  },
};
