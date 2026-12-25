// Every word of the demo. This is the file to edit: save, and the page shows it.
//
// Whoever reads it has never heard of Alibi. The order is: what it is, a proof, how it works, then each part (steps.js). On every step:
//   part    where one is: "Step 2 of 3: Read".
//   title   what Alibi does. Never an image, never a riddle, never what happened to Lucía.
//   line    how it does it, or what is on the screen.
// Lucía is only the example, and what is hers is labelled so. No word before it has been explained. No bare number: say of what.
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
      title: ["An AI app that reads your chats.", "Ask questions about your own life."],
      line: "It runs on your Mac. Ask it what happened, who was there, how you felt.",
      next: "See an example",
    },
    proof: {
      title: ["Other AIs don’t know your life. Alibi does.", "Ask about your life. Alibi can answer."],
      line: "It has read your chats, so it can answer, and show you the messages.",
      asks: "Lucía asks",
      ask: "When did I have to stop working, and who helped me?",
      other: "Another AI",
      cannot: "I don’t know. I can’t see your messages.",
      ours: "Alibi",
      answer: "In March 2023. On the 14th you told Hugo you felt empty. Two days later you were on sick leave. On the 21st, Marc offered to come that weekend.",
      from: "The messages behind the answer",
      to: "To", by: "From",
      next: "How does it work?",
    },
    how: {
      title: ["It works in three steps.", "Three steps: add, read, see."],
      line: "From your chats to answers about your life.",
      steps: [
        ["Add", "You add your chats and apps."],
        ["Read", "Alibi reads them and takes notes."],
        ["See", "You see your people, your years and your habits, and ask questions."],
      ],
      notes: [["Who", "Marc"], ["When", "June 2023"], ["What", "She made a bowl"], ["Feeling", "•Joy"]],
      next: "Step 1: Add",
    },
    add: {
      part: "Step 1 of 3: Add",
      title: ["You add your chats and apps.", "First, add your chats and apps."],
      line: "Sign in to chat apps like WhatsApp. Ask the others for your data, then add it.",
      mac: "On Lucía’s Mac", copied: "apps copied",
      next: "Step 2: Read",
    },
    read: {
      part: "Step 2 of 3: Read",
      title: ["Alibi reads them and takes notes.", "Then Alibi reads, and takes notes."],
      line: "From each chat: who, when, what happened and how you felt.",
      chat: "One of Lucía’s chats", to: "Lucía to", notes: "Alibi’s notes",
      who: "Who", when: "When", what: "What", feeling: "Feeling",
      made: "She made a bowl", felt: "Joy",
      // The parts of her line that two of the notes rest on.
      restsWhat: "today I made a bowl", restsFeeling: "it’s the best thing that’s happened to me in months",
      next: "Step 3: See",
    },
    map: {
      part: "Step 3 of 3: See",
      title: ["The notes become a map of your life.", "All the notes, in one picture."],
      line: "Who was there, when, and how you felt, in one picture.",
      // Each lights its part of the map, one after the other. A dot before a feeling is drawn in that feeling’s colour.
      legend: [
        ["me", "You", "In the middle. Here, Lucía."],
        ["people", "Who", "The circles round you are people. The nearest have the most messages in Alibi."],
        ["years", "What, when", "The circles outside are what happened, by year."],
        ["all", "Feeling", "The colours: •joy, •love, •sadness, •anger, •fear."],
      ],
      // A few of her moments by name, as her map has them (their ids are its own).
      moments: { sf65932da: "First marathon", s7ec2564d: "Breakup", s429e8b57: "Move to Paris", s77bb3382: "Burnout", s909d3fdd: "Christmas at home" },
      next: "See one person",
    },
    person: {
      part: "Step 3 of 3: See",
      title: ["Alibi sums up each person in your life.", "Click a person. See what Alibi found."],
      line: "It reads all your chats with them, and finds this:",
      example: "Example:",
      since: "First message", messages: "Messages", first: "Who writes first", both: "Both, about equally",
      feelings: "Feelings in your chats", mostly: "Mostly", and: "and",
      noticed: "Alibi noticed",
      says: "When things go badly, Marc tends to notice before you have said much.",
      summary: "In short",
      lit: "Each line goes to a moment Marc was part of.",
      moments: { s82c2a0b4: "Job in Paris", s8ead8464: "Bowl video", sa488bab7: "New flat" },
      next: "See a habit",
    },
    habit: {
      part: "Step 3 of 3: See",
      title: ["Alibi finds habits you repeat.", "See what you do again and again."],
      line: "It compares your chats from different years.",
      wrote: "What Lucía wrote",
      found: "A habit Alibi found",
      says: "You plan to be home, and you are still at work after 1 a.m.",
      next: "What about privacy?",
    },
    names: {
      part: "Your privacy",
      title: ["Alibi hides names before the AI reads.", "Names are hidden from the AI."],
      line: "Alibi uses an online AI to read. The saved copy stays on your Mac.",
      here: "On your Mac", there: "What the online AI gets",
      note: "Names, emails, links and long numbers are hidden. The rest of the message is sent.",
      back: "Alibi puts the names back in what you see.",
      // Each name of these lines, and what stands in its place.
      stand: { "Marc Soler": "Person A", Hugo: "Person B" },
      to: "To", next: "Try it",
    },
    yours: {
      title: ["Now try it with Lucía’s life.", "Your turn."],
      line: "Click a circle to see what Alibi found, or ask a question.",
      small: "Lucía is not real, and her answers were written for this demo. In your own Alibi, you see your own life.",
      tries: "Try", try: ["Mamá", "Hugo Bernard", "Tomás Ruiz"],
      flat: "See it from above", risen: "See it in 3D", play: "Play the years", stop: "Stop", ask: "Ask a question", more: "Ask another question", asks: "Ask a question about Lucía’s life.",
      app: { map: "Open my map", fiction: "Explore her life", fictionNote: "Alibi opens again on her life." },
      questions: [
        { ask: "When did I have to stop working, and who helped me?",
          answer: "In March 2023. On the 14th you told Hugo you felt empty and your design app made your stomach hurt [560]. Two days later you were on sick leave [562]. Marc asked if you were all right; at 1:50 a.m. you said no [25682]. He offered to come that weekend [25683]." },
        { ask: "What made me happy in 2023?",
          answer: "Pottery. After your first class in June you told Claire your hands were full of clay and you were happy [13937]. Two days later you made a bowl and called it the best thing in months [25685]. Marc wanted one too [25686]." },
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
    522: "One more hour… sorry",
    524: "I’ll finish this slide and come home, promise",
    555: "I know. After this project I’ll slow down, promise",
    560: "I’m home. I feel empty. I can’t open Figma any more without my stomach hurting",
    562: "Sick leave. Three weeks. Burnout",
    12467: "Still at the studio. I can’t come to dinner",
    13372: "I’m nearly done. Don’t wait up",
    13937: "Thank you for the class! My hands are full of clay and I’m happy",
    25682: "not really. I’m not sleeping, I can’t focus. I think I have to stop",
    25683: "stop. whatever it takes. do you want me to come this weekend?",
    25684: "thank you. really. Hugo is here. but thank you",
    25685: "today I made a bowl. not straight at all. it’s the best thing that’s happened to me in months",
    25686: "I want one. not straight either",
  },
};
