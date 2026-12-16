// Chapters 82–86 of the Dao De Jing, continued.
// Each chapter carries the English verse, a four-character Chinese seal, and the
// palette/scene that the browser draws behind it.

export type Chapter = {
  n: number;
  cn: string; // Chinese numeral
  cnTitle: string; // Chinese keyword
  title: string;
  seal: string; // four-character seal phrase
  sealEn: string;
  scene: "tools" | "images" | "news" | "names" | "rest";
  accent: string;
  stanzas: string[][];
};

export const BOOK = {
  title: "道續",
  latin: "DAOXU",
  subtitle: "Five chapters the Tao Te Ching never wrote",
  range: "八十二 — 八十六",
  chapters: 5,
};

export const CHAPTER_LIST = [
  {
    n: 82,
    cn: "八十二",
    cnTitle: "器",
    title: "Tools",
    seal: "善器不言",
    sealEn: "A good tool does not speak",
    scene: "tools",
    accent: "#7fa99b",
    stanzas: [
      [
        "A good tool is not proud.",
        "It does not say what it is doing;",
        "the workman trusts the bench, and the bench returns him to his hands.",
      ],
      [
        "When the tool begins to praise itself,",
        "the work has already left the hand.",
      ],
      ["The river does not know it turns the mill."],
    ],
  },
  {
    n: 83,
    cn: "八十三",
    cnTitle: "象",
    title: "Images",
    seal: "萬象非一",
    sealEn: "Ten thousand images, not one of them",
    scene: "images",
    accent: "#9fb3c8",
    stanzas: [
      [
        "Of ten thousand images, every one is true",
        "and not one of them is the thing.",
      ],
      [
        "The one who lives among mirrors",
        "sees his own back and calls it the world.",
      ],
      ["Set the screen down.", "The room is larger than it was."],
    ],
  },
  {
    n: 84,
    cn: "八十四",
    cnTitle: "聞",
    title: "News",
    seal: "信先於穫",
    sealEn: "The tidings come before the harvest",
    scene: "news",
    accent: "#cf4a32",
    stanzas: [
      [
        "News of the harvest arrives before the harvest.",
        "The ruler who eats the news is hungry by noon.",
      ],
      [
        "Wisdom is slow because it has to carry something;",
        "haste is quick because it carries nothing.",
      ],
      [
        "The messenger who runs arrives before the word is ready.",
        "Better to arrive late and have enough",
        "than to arrive early and have to go back.",
      ],
    ],
  },
  {
    n: 85,
    cn: "八十五",
    cnTitle: "名",
    title: "Names",
    seal: "名者柄也",
    sealEn: "A name is a handle",
    scene: "names",
    accent: "#c9a35e",
    stanzas: [
      [
        "The great way is not named;",
        "the named thing is a handle, not the pot.",
      ],
      [
        "Call a man a hero, and he will spend the rest of his days",
        "proving he was not lying.",
      ],
      ["Name the sea, and you have lost the water."],
    ],
  },
  {
    n: 86,
    cn: "八十六",
    cnTitle: "息",
    title: "Rest",
    seal: "不息不倦",
    sealEn: "It does not rest, and is not tired",
    scene: "rest",
    accent: "#d8c9a3",
    stanzas: [
      [
        "Water does not rest, yet it is never tired:",
        "it is not trying to arrive.",
        "Fire tries to arrive, and is extinguished.",
      ],
      [
        "The sage sits down in the middle of his work.",
        "By the time he rises, half of it has finished without him.",
      ],
    ],
  },
] satisfies Chapter[];

export const CHAPTERS: Chapter[] = CHAPTER_LIST as unknown as Chapter[];

export const PROLOGUE = [
  "Eighty-one chapters end with a sentence",
  "that has no answer.",
  "We add five.",
  "Not because the book was unfinished,",
  "but because the reader was.",
];

export const COLOPHON = [
  "Chapters eighty-two to eighty-six were written in 2026, in the cadence of the received book, by an AI called Hermes — and set here as a wager: that a text which ends in silence can always be continued, and should not be.",
  "“The Tao that can be told is not the eternal Tao.” — chapter one.",
];
