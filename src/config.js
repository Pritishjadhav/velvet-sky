/**
 * Central configuration for Starlit Garden.
 * Edit her name, birthday date, chapter copy, photos, and music path here.
 */
export const CONFIG = {
  siteName: "Starlit Garden",
  recipientName: "Khushi",
  birthdayMonth: 12, // December
  birthdayDay: 27,   // 27 December
  birthdayLabel: "27 December",

  audio: {
    src: "/audio/birthday-melody.mp3",
    volume: 0.35,
  },

  // Chapter 0 (Gate): Magical Lantern Experience
  lanternGate: {
    title: "A Little Universe, Just for You ♡",
    subtitle: "Some nights are written in the stars. This one is written for you, Khushi.",
    holdPrompt: "Hold the lantern to light it",
    ctaBtn: "Light Up Your Little Universe",
    litMessage: "Lighting up your little universe…",
  },

  // Chapter 1: The Star Heart
  starHeart: {
    badge: "27 DECEMBER · A NIGHT FOR YOU",
    hint: "Touch the stars to draw the heart ✨",
    connectBtn: "Connect for me",
    titleTop: "Happy Birthday",
    titleName: "Khushi",
    quote: "Tonight, every star is quietly spelling out your name.",
    countdownLabels: {
      days: "Days",
      hours: "Hours",
      mins: "Minutes",
      secs: "Seconds",
      todayTitle: "It's today! 🎉",
    },
    cta: "Light the Birthday Cake",
  },

  // Chapter 2: Cake and Candles
  cake: {
    title: "Make a Birthday",
    titleAccent: "Wish",
    prompt: "Blow into your mic, or tap each flame",
    micBtn: "Blow to make a wish",
    micListening: "Listening… blow gently toward your phone",
    micDenied: "Tap each flame instead",
    doneHint: "Make a wish… ✨",
    cakeTopper: "Khushi",
    cta: "Release the Lanterns",
  },

  // Chapter 3: Floating Lanterns (Why She's Special)
  lanterns: {
    title: "Five Lanterns",
    titleAccent: "For You",
    subtitle: "Five little lights, five beautiful reasons why you're so special. ♡",
    prompt: "Touch each lantern to discover a little secret.",
    allLitMessage: "Five little lights, but none shine brighter than you, Khushi. ♡",
    lockedCta: "Light all five lanterns to continue",
    reasons: [
      {
        label: "Special",
        tag: "One of a Kind",
        text: "You hold a quiet magic that turns ordinary moments into memories I replay in my head. Nothing compares to your presence. 💖",
      },
      {
        label: "Beautiful",
        tag: "Grace & Radiance",
        text: "Your beauty goes far beyond what meets the eye — it lives in your warmth, your poise, and the gentle light you bring everywhere. 🌸",
      },
      {
        label: "Cute",
        tag: "Pure Joy",
        text: "Your sweet giggles and the way your eyes light up over little things are effortlessly the cutest part of any day. 🧸",
      },
      {
        label: "Intelligent",
        tag: "Brilliant Mind",
        text: "Watching you dive into your law books and speak with calm clarity is endlessly captivating. You were made to win every argument and every heart. ⚖️",
      },
      {
        label: "Inspiring",
        tag: "Unstoppable",
        text: "Your kindness, determination, and dreams inspire me to be better every single day. Just knowing you makes the world feel brighter. 💫",
      },
    ],
    cta: "Walk Under the Memory String ♡",
  },

  // Chapter 4: The Memory String
  memoryString: {
    title: "The Memory",
    titleAccent: "String",
    subtitle: "Drag or swipe along the fairy lights, and tap any frame to look closer.",
    memories: [
      {
        id: 1,
        src: "/images/birthday-celebration.webp",
        title: "Magical Day",
        icon: "cake",
        category: "27 December",
        subtitle: "Fairy lights, warm wishes, and a celebration as radiant as your smile.",
        sway: -2.6,
      },
      {
        id: 2,
        src: "/images/legal-aesthetic.webp",
        title: "Quiet Study Hours",
        icon: "scale",
        category: "Law & Coffee",
        subtitle: "Warm coffee beside highlighted casebooks and quiet admiration.",
        sway: 2.2,
      },
      {
        id: 3,
        src: "/images/magical-garden.webp",
        title: "Starlit Garden",
        icon: "sparkles",
        category: "Dreams",
        subtitle: "Gold and rose blooms under a gentle sky — just like you.",
        sway: -1.8,
      },
    ],
    cta: "Draw Your Wish Cards",
  },

  // Chapter 5: Wish Cards (5 face-down cards)
  wishCards: {
    title: "Five Secret",
    titleAccent: "Compliments",
    subtitle: "Five little secrets, each holding something beautiful about you.",
    cards: [
      {
        front: "I",
        title: "Your Smile",
        text: "Your smile brightens every room before you even say a word.",
        gradient: "linear-gradient(145deg, #ff4d94, #c2488d)",
      },
      {
        front: "II",
        title: "Your Drive",
        text: "Every chapter you study brings you closer to the courtroom of your dreams.",
        gradient: "linear-gradient(145deg, #7c3aed, #a66cff)",
      },
      {
        front: "III",
        title: "Your Kindness",
        text: "Your kindness makes people feel seen, safe, and genuinely happy.",
        gradient: "linear-gradient(145deg, #e04bd8, #ff8fab)",
      },
      {
        front: "IV",
        title: "Your Grace",
        text: "You balance intelligence, warmth, and elegance effortlessly.",
        gradient: "linear-gradient(145deg, #f59e0b, #ffd27a)",
      },
      {
        front: "V",
        title: "Your Magic",
        text: "Simply being yourself is your greatest superpower.",
        gradient: "linear-gradient(145deg, #ec4899, #ffd1a6)",
      },
    ],
    cta: "One More Thing…",
  },

  // Chapter 6: The Letter
  giftLetter: {
    giftTitle: "A Letter",
    giftAccent: "For You",
    giftHint: "Tap to unwrap",
    sealHint: "A little letter, just for you ♡",
    dateLabel: "27 December",
    salutation: "Dearest Khushi,",
    paragraphs: [
      "As the night softens around us, I wanted to leave you a quiet note — drafted with care, like my favorite brief — to tell you how deeply special you are to me.",
      "Watching your kindness, your lovely laughter, and the sharp, graceful focus you bring to your law studies is endlessly inspiring. You carry a rare harmony of sweetness and strength.",
      "Beyond every page you turn and every dream you chase, it is your genuine warmth and the sparkle in your smile that make my world feel softer and brighter.",
      "May this 27 December bring you endless joy, gentle mornings, and every victory your heart hopes for. In the court of my heart, you are forever my favorite verdict.",
    ],
    signOff: "With all my admiration,",
    signature: "Always Yours ❤️",
    cta: "Step Into the Celebration",
  },

  // Chapter 7: Celebrate Now Finale
  finale: {
    arrivalTitle: "Let's Celebrate…",
    celebrateBtn: "CELEBRATE NOW",
    skyTitleTop: "Happy Birthday",
    skyTitleName: "Khushi",
    handwrittenLine: "May every dream you carry come true. 💖",
    replayFireworksBtn: "Replay the fireworks",
    reliveBtn: "Relive the Journey",
  },

  footer: "Starlit Garden · 27 December · Made with ♥",

  easterEgg: {
    title: "Secret Verdict Unlocked ⚖️💖",
    message:
      "Case #2712: Found guilty of turning an ordinary night into a sky full of fireworks just by smiling. Happy Birthday, Khushi!",
  },
};
