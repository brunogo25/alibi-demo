// Every word of the demo. This is the file to edit: save, and the page shows it.
//
// Whoever reads it has never heard of Alibi. The demo says WHAT ALIBI IS, HOW IT WORKS and EVERYTHING ONE CAN DO WITH IT, in that
// order, one part of the app after the other (Bruno, 25 Dec 2026: "la demo esta es para que la gente entienda
// cómo funciona Alibi, todo lo que se puede hacer, el propósito principal, todo; estás fijándote en funciones particulares").
//   part    which of the three steps this is, small, over the title
//   tab     its name in the list at the top
//   title   what you can do there, said to whoever reads
//   line    one more sentence
//   points  what one does there; each is drawn as it is said (scenes.js)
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
    upright: "Turn your phone upright.",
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
      ask: "When was I happy this year?", answer: "In October, the day your sister asked for your bowl.",
      next: "Start with step 1",
    },
    connect: {
      part: "1. Connect your apps", tab: "Connect",
      title: ["Bring in the apps you already use."],
      line: "The copy is kept on your Mac. An online AI helps, with names hidden.",
      points: [
        "Sign in to WhatsApp, Instagram, Telegram and others, and pick your chats.",
        "Add files from Google, Spotify, Netflix, TikTok and others.",
      ],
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
      says: "Marc notices you are not OK before you say much. He asks directly, and offers to come. Your answers start short. Then, late at night, you tell him everything.",
      messages: "messages", until: "to",
      next: "And yourself",
    },
    you: {
      part: "3. Use it", tab: "You",
      title: ["Understand yourself."],
      line: "Alibi tells you what you keep doing, and shows you when you did it.",
      points: [
        "Who you are, from everything you wrote.",
        "Habits you may not see, like hiding that you are not OK.",
        "What makes you happy, sad, angry or afraid.",
        "If it gets something wrong, you correct it.",
      ],
      who: "You give yourself fully to what you want to do well. You are learning, not yet for good, to keep enough back for your own life.",
      habit: { name: "Going it alone", says: "When it is hard, you keep it to yourself and say you are fine.", times: [[[12717, 12718], "with your mum"], [[475], "in your notes"], [[12783, 12784], "with your mum"]] },
      felt: { joy: ["Joy", "your pottery, a finished run, good news"], love: ["Love", "your family, Hugo, Marc"], sadness: ["Sadness", "the break-up, being ill"], fear: ["Fear", "showing your work, moving to Paris"], anger: ["Anger", "when they say you are never there"] },
      fix: { before: "Alibi says", wrong: "You told nobody that you were not OK.", you: "I told Marc.", after: "Now it says", right: "You told Marc, late at night. To the others you said you were fine." },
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
      ask: "What do I do when I’m not OK?",
      answer: "You say you are fine. You told your mum so four times, and Hugo the day you cried on the metro. Your mum heard about your sick leave from your sister.",
      mum: "with your mum", notes: "in your notes",
      call: [["You", "Who was there when I had to stop working?"], ["Alibi", "Marc. He offered to come that weekend."]],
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
      last: [[689, "Hugo Bernard"], [12849, "Mamá"], [12668, "Marc Soler"], [18657, "Laia Ferrer"], [13904, "Claire Dubois"]], called: { "Mamá": "Mum" },
      moods: [[25682, "sadness"], [25683, "love"], [25685, "joy"]], feel: { sadness: "Sadness", love: "Love", joy: "Joy" },
      means: "What it may mean",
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
      today: "Today", line1: "Coffee with Marc before work. He was quieter than usual.", kept: "Now it is on your map.",
      nowTitle: "What matters now", now: ["Marc is quiet, and you noticed.", "Your mum is getting better.", "You sleep badly when a work email is not answered."],
      next: "Look back at a year",
    },
    year: {
      part: "3. Use it", tab: "Your year",
      title: ["Look back at any year."],
      line: "Alibi makes it from your own messages.",
      points: [
        "Your year, in a few pages.",
        "Who was there, and how much you wrote to each other.",
        "A year with one person, to share with them.",
      ],
      cover: "Your year, from your own messages.", messages: "messages", called: { "Mamá": "Mum" }, both: "You and Marc", days: "You wrote to each other on {n} days this year.",
      months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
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
      calendar: { title: "December", days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], on: { 2: "Dentist", 5: "Lisbon", 6: "Lisbon", 7: "Lisbon", 10: "Yoga", 15: "Show work", 17: "Yoga", 22: "Fly home", 25: "Christmas", 28: "Pottery" } },
      tasks: { title: "Today", list: ["Buy bread", "Answer the landlord", "Pay the rent", "Call the bank", "Water the plants"] },
      trip: { title: "Lisbon", when: "5 to 7 December, with Inès", plan: [["Saturday 5", "7:05 Flight", "15:00 Check in", "20:30 Dinner by the river"], ["Sunday 6", "10:00 Tram to Belém", "21:00 Fado"], ["Monday 7", "10:30 Oceanarium", "15:30 Museum of tiles"]] },
      make: { ask: "Make me an app to log my runs", title: "My runs", runs: [["Mon", 5], ["Wed", 7], ["Fri", 4], ["Sat", 12], ["Tue", 6]] },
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
      talk: [[1, "What did Marc say about Thursday?"], [0, "At one, in the usual place."], [1, "Have I answered my mum?"], [0, "Not yet. She asked about Christmas."]],
      called: { "Mamá": "Mum" }, far: ["Claire Dubois", "Jordi Puig", "Tomás Ruiz"],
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
      next: "Finish",
      app: { fiction: "Explore her life", fictionNote: "Alibi opens again on her life." },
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
    // The last: all that comes out of one's own life, by its name in the list at the top, and a few words on each.
    end: {
      title: ["Now, your own life.", "Your life is next."],
      line: "Connect your apps once, and all of this is about you.",
      you: "You",
      gives: { map: "your whole life", people: "what is between you", you: "what you repeat", talk: "ask anything", chats: "all in one place", diary: "how your day went", year: "look back", apps: "made by asking", phone: "with you" },
      app: { map: "Open my map" },
    },
  },

  english: {
    689: "Tickets for Christmas booked ✈️ 22 December",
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
    12668: "Done. At one, in the usual place",
    13904: "Reminder: on Thursday we glaze",
    18657: "it’s lovely. I want it for Christmas",
    13372: "I’m nearly done. Don’t wait up",
    25682: "not really. I’m not sleeping, I can’t focus. I think I have to stop",
    25683: "stop. whatever it takes. do you want me to come this weekend?",
    25684: "thank you. really. Hugo is here. but thank you",
    25685: "today I made a bowl. not straight at all. it’s the best thing that’s happened to me in months",
  },
};
