export const MATH_SUBJECT = {
  id: "maths",
  title: { en: "Mathematics", te: "గణితం", hi: "गणित" },
  blurb: {
    en: "Maths Magic labs. Predict, experiment, calculate, verify, then a quiz.",
    te: "మ్యాత్స్ మ్యాజిక్ ల్యాబ్‌లు. ఊహించు, ప్రయోగం, లెక్క, సరిచూడు, క్విజ్.",
    hi: "मैथ्स मैजिक लैब। अनुमान, प्रयोग, गणना, जाँच, फिर क्विज़।",
  },
};

export const MATH_SEMESTERS = [
  {
    id: "math-sem1",
    mark: "1",
    title: { en: "Semester 1", te: "సెమిస్టర్ 1", hi: "सेमेस्टर 1" },
    blurb: {
      en: "Place value, operations, rounding, LCM and HCF.",
      te: "స్థాన విలువ, ప్రక్రియలు, రౌండింగ్, LCM మరియు HCF.",
      hi: "स्थानीय मान, संक्रियाएँ, पूर्णांक, LCM और HCF।",
    },
    labs: [
      { href: "/maths/abacus.html", title: { en: "Place Value & Abacus", te: "స్థాన విలువ & అబాకస్", hi: "स्थानीय मान और अबेकस" }, topic: { en: "2 · My Number World", te: "2 · నా సంఖ్యల ప్రపంచం", hi: "2 · मेरी संख्या दुनिया" } },
      { href: "/maths/grouping.html", title: { en: "Multiplication & Equal Distribution", te: "గుణకారం & సమాన పంపిణీ", hi: "गुणा और बराबर बाँटना" }, topic: { en: "4 · Multiplication and Division", te: "4 · గుణకారం మరియు భాగహారం", hi: "4 · गुणा और भाग" } },
      { href: "/maths/regrouping.html", title: { en: "Addition & Subtraction", te: "కూడిక & తీసివేత", hi: "जोड़ और घटाना" }, topic: { en: "3 · Addition and Subtraction", te: "3 · కూడిక మరియు తీసివేత", hi: "3 · जोड़ और घटाना" } },
      { href: "/maths/rounding.html", title: { en: "Rounding Numbers", te: "సంఖ్యలను రౌండ్ చేయడం", hi: "संख्याएँ पूर्णांक करना" }, topic: { en: "1 · Let’s Recall", te: "1 · గుర్తుచేసుకుందాం", hi: "1 · याद करें" } },
      { href: "/maths/lcm-hcf.html", title: { en: "LCM & HCF Discovery", te: "LCM & HCF", hi: "LCM और HCF" }, topic: { en: "5 · Multiples and Factors", te: "5 · గుణిజాలు మరియు కారకాలు", hi: "5 · गुणज और गुणनखंड" } },
    ],
  },
  {
    id: "math-sem2",
    mark: "2",
    title: { en: "Semester 2", te: "సెమిస్టర్ 2", hi: "सेमेस्टर 2" },
    blurb: {
      en: "Geometry, data, fractions, measurements, and time.",
      te: "జ్యామితి, దత్తాంశం, భిన్నాలు, కొలతలు, సమయం.",
      hi: "ज्यामिति, आँकड़े, भिन्न, माप और समय।",
    },
    labs: [
      { href: "/maths/geometry.html", title: { en: "Lines, Angles & Shapes", te: "రేఖలు, కోణాలు & ఆకారాలు", hi: "रेखाएँ, कोण और आकृतियाँ" }, topic: { en: "6 · Geometry", te: "6 · జ్యామితి", hi: "6 · ज्यामिति" } },
      { href: "/maths/data.html", title: { en: "Tally to Bar Graph", te: "టాలీ నుండి బార్ గ్రాఫ్", hi: "टैली से दंड आलेख" }, topic: { en: "7 · Data Handling", te: "7 · దత్తాంశ నిర్వహణ", hi: "7 · आँकड़े" } },
      { href: "/maths/fractions.html", title: { en: "Fold & Shade Fractions", te: "మడత & షేడ్ భిన్నాలు", hi: "मोड़ो और भिन्न छायांकित करो" }, topic: { en: "8 · Fractions", te: "8 · భిన్నాలు", hi: "8 · भिन्न" } },
      { href: "/maths/measure.html", title: { en: "Length & Perimeter", te: "పొడవు & చుట్టుకొలత", hi: "लंबाई और परिमाप" }, topic: { en: "9 · Measurements", te: "9 · కొలతలు", hi: "9 · माप" } },
      { href: "/maths/time.html", title: { en: "Clock & Duration", te: "గడియారం & వ్యవధి", hi: "घड़ी और अवधि" }, topic: { en: "10 · Time", te: "10 · సమయం", hi: "10 · समय" } },
    ],
  },
];
