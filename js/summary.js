// A reading's key words, its name and the reading summary.
// Part of the app; the files in js/ load in the order listed in index.html.

// ── The key word under each card ────────────────────────
// Of a card's keywords, the one most connected to the other cards in the
// spread. Keywords are linked through shared themes: "rest" and "pause"
// both belong to stillness, "grief" and "healing" to the heart's work…
// A keyword shared word for word with another card counts most. With no
// links at all, the card's first (most central) keyword is used.

const THEMES = {
  beginnings: ["begin", "a new start", "spark", "seed", "potential", "opportunit", "venture", "dawn", "readiness", "preparation", "groundwork", "inspiration", "awakening", "calling", "first steps", "new ideas", "new offers", "noticing offers", "new story", "entrepreneur", "re-entry", "re-engagement"],
  intuition:  ["intuition", "inner knowing", "dream", "subconscious", "mystery", "unknown", "imagination", "insight", "perception", "recepti", "sensitiv", "listening", "inner guidance", "inner teacher", "night mind", "beneath the surface", "trust", "hidden knowing", "deeper meaning", "looking deeper", "messages", "memory", "memories", "spiritual", "hidden light", " flow ", "guidance"],
  heart:      ["love", "feelings, bonds", "feeling", "emotion", "compassion", "empathy", "romance", "connection", "union", "partnership", "attraction", "care", "kindness", "nurtur", "tender", "heart", "gentle", "forgiv", "room to feel", "nostalgia", "reconcil", "making amends", "relationships", "charm", "soften"],
  together:   ["community", "support", "family", "together", "belonging", "team", "collaborat", "cooperat", "sharing", "shared", "lineage", "heritage", "legacy", "group", "support", "partnership", "mutual", "friendship", "communication", "diplomacy", "reaching out", "asking for help", "accepting help", "debate", "diverse views", "delegation", "relationships", "respect", "roles"],
  stillness:  ["rest", "rest, patience", "pause", "patience", "calm", "serenity", "peace", "retreat", "recovery", "restoration", "waiting", "letting be", "solitude", "replenish", "pacing", "delays", "stillness", "pausing", "slower pace", "slow ", "the present moment", "tiredness", "relief", "timing", "setting down", "simplifying", "packing light", "making space", "slowly", "things down", "before leaping"],
  reflection: ["reflection", "looking inward", "contemplation", "review", "re-evaluation", "assessment", "awareness", "discernment", "perspective", "wisdom", "questioning", "inner", "lessons", "introspection", "looking within", "looking deeper", "memory", "memories", "nostalgia", "realism", "acknowledgement", "humility", "owning your part", "inherited beliefs", "values", "true search", "shadow as teacher", "what you carry", "what to carry", "what remains"],
  change:     ["change", "transition", "transition", "ending", "closure", "release", "moving on", "rebirth", "turning", "cycles", "sudden", "breakthrough", "revelation", "clearing", "letting go", "surrender", "liberation", "unfinished", "last step", "transformation", "releasing the past", "loosening", "completion", "resolution", "moving forward", "continuing on", "movement", "progress", "slow turns", "slow crossing", "adjusting", "adjustments", "truer shape", "what isn't yours"],
  renewal:    ["renewal", "healing, hope", "hope", "recovery", "rekindled", "restoration", "rebirth", "new dawn", "replenish", "faith", "serenity", "healing", "repair", "rebuilding", "easing", "wellbeing", "renewed", "the heart's spring", "growth", "acceptance", "relief"],
  truth:      ["truth", "clarity", "honest", "clear", "fairness", "accountab", "reason", "principles", "integrity", "insight", "revelation", "unspoken", "mental fog", "communication", "finding your voice", "lost words", "lifting fog", "clarifying", "seeing through", "new information", "news", "discretion", "debate", "quick thinking", "alertness", "realism"],
  will:       ["will", "courage", "determination", "ambition", "action", "courage", "boldness", "conviction", "focus", "momentum", "energy", "passion", "fire", "speed", "standing firm", "persever", "persist", "resilience", "endurance", "strength", "drive", "commitment", "resistance", "protection", "growth through challenge", "choosing battles", "moving forward", "movement", "progress"],
  structure:  ["structure", "stability", "security", "foundation", "discipline", "authority", "leadership", "control", "rigid", "routine", "responsibility", "boundaries", "tradition", "stewardship", "reliability", "steadiness", "conservation", "saving", "habits", "investment", "long-term", "protection", "safe footing", "grounded", "spiritual shelter", "times of need", "steady progress", "roles"],
  abundance:  ["abundance", "giving, receiving", "wealth", "generosity", "giving", "receiving", "reward", "fulfilment", "contentment", "satisfaction", "gratitude", "enough", "pleasure", "comfort", "investment", "worth beyond possessions", "hard to receive", "offers", "growth"],
  craft:      ["skill", "steady work", "mastery", "practice", "dedication", "diligence", "study", "learning", "effort", "work", "manifestation", "resourceful", "practical", "cultivation", "follow-through", "consistency", "craftsmanship", "creativity", "refinement", "strategy", "delegation", "steady progress", "slow growth", "unseen progress", "clarifying the goal"],
  joy:        ["joy", "celebration", "play", "pleasure", "happiness", "warmth", "vitality", "milestone", "enthusiasm", "innocence", "lightness", "creativity", "charm", "the heart's spring"],
  freedom:    ["freedom", "curiosity", "independence", "free spirit", "spontaneity", "adventure", "exploration", "journey", "discovery", "expansion", "unconventional", "seeking", "curiosity", "openness", "idealism", "ideals", "future", "true search", "seeing through limits", "loosening chains", "packing light"],
  shadow:     ["attachment", "tender places", "desire", "doubt", "worry", "fear", "self-limiting", "defensive", "conflict", "grief", "heartache", "exhaustion", "weariness", "isolation", "restless", "impatience", "perfectionism", "rigid", "urgency", "friction", "hesitation", "overwhelm", "tiredness", "holding on", "old pain", "unresolved baggage", "familiar loops", "neglected needs", "expectations", "hard to receive", "resistance", "lowering defences", "gentle facing", "shadow as teacher", "out of step", "too much or too little"],
  balance:    ["balance", "harmony", "moderation", "alignment", "adaptability", "flexibility", "priorities", "juggling", "integration", "wholeness", "heart and mind", "realignment", "rebalancing", "middle way", "too much or too little", "adjusting", "adjustments", " flow ", "out of step"],
  choice:     ["choice", "direction", "decision", "options", "weighing", "direction", "planning", "vision", "foresight", "intention", "discernment", "crossroad", "choosing", "strategy", "future", "timing", "clarifying the goal", "purpose", "before leaping"],
  self:       ["self-", "self-value", "confidence", "authenticity", "recognition", "visibility", "personal truth", "embodiment", "inner child", "validation", "your needs", "your own needs", "needs count", "charisma", "charm", "values", "worth", "finding your voice", "owning your part", "growing up", "gentleness with yourself"],
};

function themesOf(keyword) {
  const k = ` ${keyword.toLowerCase()} `;
  return Object.keys(THEMES).filter((t) => THEMES[t].some((stem) => k.includes(stem)));
}

// ── A reading's name ────────────────────────────────────
// Two words that describe the reading: an image for its strongest theme,
// coloured by a word from its second ("Quiet Dawn": stillness over renewal;
// "Clear Heart": truth over the heart). Hard themes get gentle words:
// comfort and resolve, not doom. The cards' keywords vote for their themes,
// the first (most central) keywords counting most. Which words are used
// depends on the cards themselves, so the same cards always get the same
// name, and different readings of one theme get different ones.
//   images – what the theme looks like (the name's second word)
//   tones  – how it colours another theme (the name's first word)
const THEME_NAMES = {
  // Images are things you could picture; tones are words that sit well
  // in front of almost any of them.
  beginnings: { images: ["Dawn", "Seed", "Spark", "Threshold", "Doorway", "Sunrise"],
                tones:  ["First", "Kindled", "Budding", "Early", "Waking"] },
  intuition:  { images: ["Moon", "Lantern", "Dream", "Oracle", "Mist", "Starlight"],
                tones:  ["Moonlit", "Dreaming", "Hidden", "Whispering", "Silver", "Veiled"] },
  heart:      { images: ["Heart", "Rose", "Chalice", "Bloom", "Embrace"],
                tones:  ["Tender", "Open", "Warm", "Heartfelt", "Beloved", "Gentle"] },
  together:   { images: ["Circle", "Hearth", "Bridge", "Table", "Campfire"],
                tones:  ["Shared", "Kindred", "Woven"] },
  stillness:  { images: ["Haven", "Harbour", "Stillwater", "Respite", "Snowfall", "Hush"],
                tones:  ["Quiet", "Still", "Resting", "Soft", "Hushed", "Slow"] },
  reflection: { images: ["Mirror", "Well", "Pool", "Lamp", "Hermitage"],
                tones:  ["Inward", "Deep", "Wise", "Patient", "Pensive"] },
  change:     { images: ["Tide", "Crossing", "Wheel", "Season", "Passage", "River"],
                tones:  ["Turning", "Shifting", "Rising", "Wakening", "Tidal"] },
  renewal:    { images: ["Spring", "Phoenix", "Bloom", "Sapling", "Morning", "Rain"],
                tones:  ["Healing", "Greening", "Rekindled", "Renewed", "Hopeful", "Reborn"] },
  truth:      { images: ["Sword", "Light", "Daybreak", "Beacon", "Window", "Bell"],
                tones:  ["Clear", "Bright", "Honest", "True", "Unveiled", "Lucid"] },
  will:       { images: ["Flame", "Torch", "Banner", "Arrow", "Forge", "Lion"],
                tones:  ["Brave", "Burning", "Steadfast", "Bold", "Fierce", "Unbowed"] },
  structure:  { images: ["Foundation", "Keystone", "Oak", "Pillar", "Cornerstone", "Mountain"],
                tones:  ["Steady", "Rooted", "Grounded", "Sturdy", "Enduring"] },
  abundance:  { images: ["Harvest", "Orchard", "Garden", "Bounty", "Cup", "Vineyard"],
                tones:  ["Golden", "Generous", "Blessed", "Ripening"] },
  craft:      { images: ["Workshop", "Loom", "Anvil", "Kiln", "Chisel"],
                tones:  ["Patient", "Devoted", "Careful"] },
  joy:        { images: ["Sun", "Feast", "Festival", "Dance", "Song", "Summer"],
                tones:  ["Sunlit", "Joyful", "Radiant", "Golden", "Bright", "Singing"] },
  freedom:    { images: ["Road", "Horizon", "Journey", "Wings", "Voyage", "Path"],
                tones:  ["Wandering", "Wild", "Roaming", "Untamed", "Free", "Windswept"] },
  shadow:     { images: ["Candle", "Shelter", "Night", "Ember", "Cloak", "Refuge"],
                tones:  ["Gentle", "Sheltered", "Soothing", "Candlelit", "Tender", "Mending"] },
  balance:    { images: ["Scales", "Equinox", "Twilight", "Halfmoon"],
                tones:  ["Balanced", "Poised"] },
  choice:     { images: ["Crossroads", "Compass", "Signpost", "Fork", "Key"],
                tones:  ["Chosen", "Guiding", "Seeking", "Wayfinding"] },
  self:       { images: ["Crown", "Star", "Voice", "Throne"],
                tones:  ["Radiant", "Whole", "True", "Shining", "Sovereign"] },
};
// When no card has a known theme.
const WILD_NAMES = ["Open Sky", "Starlit Road", "Quiet Wonder", "Wandering Star", "Unwritten Page"];

// Two words that don't say the same thing twice ("Rose Rose",
// "Mended Mending").
function nameFits(tone, image) {
  const a = tone.toLowerCase(), b = image.toLowerCase();
  return a.slice(0, 4) !== b.slice(0, 4);
}

// The names two themes make together, the first theme giving the image.
function namesFor(main, colour) {
  const { images } = THEME_NAMES[main];
  const { tones } = THEME_NAMES[colour || main];
  return images.flatMap((img) => tones.filter((tone) => nameFits(tone, img)).map((tone) => `${tone} ${img}`));
}

// A small number made from the cards, the same every time for the same cards.
function cardsHash(cards) {
  let h = 7;
  cards.forEach(({ card, reversed }) => {
    for (const ch of card.name + (reversed ? "~" : "")) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  });
  return h;
}

// The reading's themes, strongest first.
function readingThemes(cards) {
  const score = {};
  cards.forEach(({ card, reversed }) => {
    const seen = new Set();   // each theme counts once per keyword, at its best
    filled(keywordsFor(card, reversed)).forEach((k, i) => {
      themesOf(k).forEach((t) => {
        const w = i === 0 ? 3 : i === 1 ? 2 : 1;
        if (seen.has(t + w)) return;
        seen.add(t + w);
        score[t] = (score[t] || 0) + w;
      });
    });
  });
  const order = Object.keys(THEME_NAMES);   // ties go to the theme listed first
  return Object.keys(score).sort((a, b) => score[b] - score[a] || order.indexOf(a) - order.indexOf(b));
}

// cards: [{ card, reversed }]. "" with no cards.
function nameReading(cards) {
  if (!cards.length) return "";
  const [main, colour] = readingThemes(cards);
  if (!main) return WILD_NAMES[cardsHash(cards) % WILD_NAMES.length];
  const pool = namesFor(main, colour);
  return pool[cardsHash(cards) % pool.length];
}

// Other names that would suit the reading, offered while renaming: the
// pairings of its three strongest themes, each theme taking a turn as the
// image, so the row mixes them.
function nameIdeas(cards) {
  const top = readingThemes(cards).slice(0, 3);
  if (!top.length) return WILD_NAMES.slice();
  const h = cardsHash(cards);
  const pairs = top.length === 1 ? [[top[0], top[0]]]
    : top.flatMap((a) => top.filter((b) => b !== a).map((b) => [a, b]));
  const pools = pairs.map(([a, b], k) => {
    const p = namesFor(a, b);
    return p.map((_, i) => p[(i + h + k * 5) % p.length]);   // a different start per pairing
  });
  const ideas = [];
  for (let i = 0; ideas.length < 12 && i < 36; i++) pools.forEach((p) => p[i] && ideas.push(p[i]));
  return [...new Set(ideas)].slice(0, 12);
}

function spreadKeyword(slot) {
  return linkedKeyword(slot, S.slots.filter((s) => s.card));
}

// entry and spread: { card, reversed } — the card, and every card in its reading.
function linkedKeyword(entry, spread) {
  const own = filled(keywordsFor(entry.card, entry.reversed));
  if (!own.length) return "";
  const others = spread.filter((s) => s !== entry).map((s) => {
    const words = filled(keywordsFor(s.card, s.reversed)).map((w) => w.toLowerCase());
    // How many of that card's keywords fall under each theme.
    const themes = {};
    words.flatMap(themesOf).forEach((t) => { themes[t] = (themes[t] || 0) + 1; });
    return { words, themes };
  });
  let best = own[0], bestScore = 0;
  own.forEach((k) => {
    const mine = themesOf(k);
    const score = others.reduce((sum, o) =>
      sum + (o.words.includes(k.toLowerCase()) ? 3 : 0) + mine.reduce((n, t) => n + (o.themes[t] || 0), 0), 0);
    if (score > bestScore) { best = k; bestScore = score; }
  });
  return best;
}

// ── The reading's summary ───────────────────────────────
// Built from the cards themselves: the themes and words they share,
// their elements, numbers, stars and pictures, and what that adds up to.

const THEME_TEXT = {
  beginnings: ["Beginnings", "something to start", "What is ready to begin?"],
  intuition:  ["Intuition", "inner knowing", "What do you already sense, beneath the thinking?"],
  heart:      ["Heart", "feelings, bonds", "What is your heart asking for?"],
  together:   ["Belonging", "others, support", "Who walks this part of the path with you?"],
  stillness:  ["Stillness", "rest, patience", "Where could a pause serve you more than a push?"],
  reflection: ["Reflection", "looking inward", "What becomes clear when you look inward?"],
  change:     ["Change", "transitions", "What is ready to change, and what is it making room for?"],
  renewal:    ["Renewal", "healing, hope", "What is quietly healing in you?"],
  truth:      ["Truth", "honesty, clarity", "What truth would set things in order?"],
  will:       ["Will", "energy, courage", "Where does your energy want to go?"],
  structure:  ["Foundations", "stability, limits", "What foundation would help you feel secure?"],
  abundance:  ["Abundance", "giving, receiving", "What are you ready to receive?"],
  craft:      ["Craft", "skill, steady work", "What deserves your patient effort?"],
  joy:        ["Joy", "celebration", "What could you let yourself enjoy?"],
  freedom:    ["Exploration", "curiosity", "Where is curiosity leading you?"],
  shadow:     ["Inner work", "tender places", "What tender place is ready to be met with kindness?"],
  balance:    ["Balance", "harmony", "What needs rebalancing?"],
  choice:     ["Choice", "direction", "Which direction feels true to you?"],
  self:       ["Self-worth", "valuing yourself", "How could you value yourself a little more?"],
};

// Each theme's symbol, drawn in gold above its name, and given its own
// motion in style.css ([data-theme]). ︎ keeps a symbol from turning
// into a coloured emoji.
const THEME_GLYPH = {
  beginnings: "⚘", intuition: "⊙", heart: "♡", together: "⚭",
  stillness: "⧗", reflection: "◐", change: "⟳", renewal: "❀",
  truth: "✧", will: "✹", structure: "⌂", abundance: "⁂",
  craft: "⚒︎", joy: "♫", freedom: "➶", shadow: "☾",
  balance: "⚖︎", choice: "⋔", self: "◈",
};

const ELEMENT_TEXT = { Fire: "passion, will", Water: "feelings, dreams", Air: "thought, truth", Earth: "the body, work" };

// Each number's lesson (see NUMBER_LESSONS in js/card-pages.js).
const NUMBER_TEXT = {
  1: "potential", 2: "balance", 3: "connection", 4: "a pause", 5: "struggle",
  6: "rebalancing, giving", 7: "choices", 8: "rebalancing yourself", 9: "the inner self", 10: "a cycle completed",
};

const RANK_TEXT = { Page: "curiosity", Knight: "on the move", Queen: "growing it slowly", King: "planning, deciding" };

// What each planet and sign stands for, for the Symbols tips.
const STAR_TEXT = {
  Sun: "your energy and sense of self", Moon: "feelings and instinct", Mercury: "thinking and talk",
  Venus: "love and beauty", Mars: "drive and action", Jupiter: "luck and growth",
  Saturn: "rules and hard lessons", Uranus: "sudden change", Neptune: "dreams and longing", Pluto: "deep change",
  Aries: "boldness and beginnings", Taurus: "steadiness and the senses", Gemini: "curiosity and talk",
  Cancer: "home and care", Leo: "heart and self-expression", Virgo: "care in the details",
  Libra: "balance and fairness", Scorpio: "depth and transformation", Sagittarius: "adventure and meaning",
  Capricorn: "ambition and discipline", Aquarius: "ideas and independence", Pisces: "dreams and compassion",
};

// The small glyph on each Symbols tile, by what kind of symbol it is.
// (Picture symbols carry their own, in symbols.js.)
const SYM_GLYPH = {
  major: "❖", reversed: "⇅",
  numbers: ["", "Ⅰ", "Ⅱ", "Ⅲ", "Ⅳ", "Ⅴ", "Ⅵ", "Ⅶ", "Ⅷ", "Ⅸ", "Ⅹ"],
  ranks: { Page: "♙", Knight: "♘", Queen: "♕", King: "♔" },
  elements: { Fire: "🜂", Water: "🜄", Air: "🜁", Earth: "🜃" },
  stars: { Sun: "☉", Moon: "☽", Mercury: "☿", Venus: "♀", Mars: "♂", Jupiter: "♃", Saturn: "♄",
    Uranus: "♅", Neptune: "♆", Pluto: "♇", Aries: "♈", Taurus: "♉", Gemini: "♊", Cancer: "♋",
    Leo: "♌", Virgo: "♍", Libra: "♎", Scorpio: "♏", Sagittarius: "♐", Capricorn: "♑",
    Aquarius: "♒", Pisces: "♓" },
};

const isMajorCard = (card) => CARDS.indexOf(card) < 22;

function elementOf(card) {
  const suit = card.name.split(" of ")[1];
  if (suit) return { Wands: "Fire", Cups: "Water", Swords: "Air", Pentacles: "Earth" }[suit] || null;
  const e = (card.correspondences || {}).element || "";
  return ["Fire", "Water", "Air", "Earth"].find((x) => e.includes(x)) || null;
}

const listNames = (xs) => xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`;

// ── Reading the spread through a lens ───────────────────
// A lens gives each place in the spread a meaning (Past, Challenge,
// Advice…), and each card is read in that place using its inReading
// phrases from cards.js. The summary's buttons switch between lenses.

// How a card reads in each kind of place. {g} = what the card brings,
// {a} = its advice, {c} = its challenge. Two wordings for variety.
const PLACES = {
  past:      ["Past",        ["Behind you: {g}.", "Where you come from: {g}."]],
  present:   ["Present",     ["Now: {g}.", "At the centre right now: {g}."]],
  future:    ["Future",      ["Ahead: {g}.", "Coming into view: {g}."]],
  situation: ["Situation",   ["The situation: {g}.", "What's here: {g}."]],
  challenge: ["Challenge",   ["The challenge: {c}.", "What asks you to grow: {c}."]],
  advice:    ["Advice",      ["The advice: {a}.", "What helps: {a}."]],
  outcome:   ["Outcome",     ["Where this leads: {g}.", "The direction it's taking: {g}."]],
  hidden:    ["Hidden",      ["Beneath the surface: {g}."]],
  root:      ["Root",        ["At the root of it: {g}."]],
  self:      ["You",         ["What you bring: {g}."]],
  other:     ["Them",        ["What they bring: {g}."]],
  between:   ["Between you", ["Between you: {g}."]],
  mind:      ["Mind",        ["In your thoughts: {g}."]],
  body:      ["Body",        ["In your body and daily life: {g}."]],
  heart:     ["Heart",       ["In your heart: {g}."]],
  spirit:    ["Spirit",      ["In your spirit: {g}."]],
  keep:      ["Keep",        ["Worth keeping: {g}."]],
  release:   ["Release",     ["Ready to release: whatever stands in the way of {c}."]],
  welcome:   ["Welcome",     ["Ready to welcome: {g}."]],
  strength:  ["Gift",        ["Your gift: {g}."]],
  pathA:     ["Path A",      ["One path: {g}."]],
  pathB:     ["Path B",      ["The other path: {g}."]],
  message:   ["Message",     ["The message: {g}."]],
  lesson:    ["Lesson",      ["The lesson: {c}."]],
};

// Recognises a spread position's own label ("Past", "The obstacle"…).
const PLACE_WORDS = [
  ["past", /\bpast|behind|before\b/i], ["present", /\bpresent|now|today\b/i], ["future", /\bfuture|next|ahead|coming\b/i],
  ["challenge", /\bchallenge|obstacle|block/i], ["advice", /\badvice|guidance|what to do|action\b/i],
  ["outcome", /\boutcome|result|where it leads/i], ["hidden", /\bhidden|subconscious|unseen\b/i],
  ["root", /\broot|foundation|cause\b/i], ["self", /^(you|yourself|self)$/i], ["other", /\bthem|other|partner\b/i],
  ["between", /\bbetween|relationship\b/i], ["mind", /\bmind\b/i], ["body", /\bbody\b/i], ["heart", /\bheart\b/i],
  ["spirit", /\bspirit|soul\b/i], ["strength", /\bstrength|gift\b/i],
];

function placeOf(label) {
  const hit = PLACE_WORDS.find(([, re]) => re.test(label || ""));
  return hit ? hit[0] : null;
}

// A lens from labelled places: each label is read for the kind of place it
// names (placeOf), and kept as the place's heading, with its question.
const labelLens = (name, labels, questions, theme = null) =>
  ({ name, places: labels.map((l) => placeOf(l) || "own"), own: true, labels, questions, theme });
// The spread as it was laid out, if its positions say something.
function laidOutLens(entries) {
  const labelled = entries.some((e) => e.label && !/^card \d+$/i.test(e.label) && e.label !== "Your card");
  return labelled ? labelLens("As laid out", entries.map((e) => e.label), entries.map((e) => e.question || "")) : null;
}
// One of the table's themes, laid over a spread of n cards (as on the table).
function themeLens(theme, n) {
  const ps = themePlaces(theme, n);
  return labelLens(theme.name, ps.map((p) => p.label), ps.map((p) => p.question), theme);
}

function phrases(card, reversed) {
  const r = card.inReading || {};
  const g = (reversed ? r.reversed : r.upright) || filled(keywordsFor(card, reversed)).slice(0, 2).join(" and ");
  const a = (reversed ? r.reversedAdvice : r.advice) || r.advice || `stay with ${g}`;
  const c = (reversed && r.reversedChallenge) || r.challenge || g;
  return { g, a, c };
}

// A theme place's own question answered by its card, the way a typed
// one-card question is: the side of the card it asks for, then what the
// card brings. null when the question doesn't say what it wants.
function placeAnswer(entry, question) {
  const q = normalAsk((question || "").trim());
  if (!q) return null;
  const { g, a, has, k, either } = readAsk(entry, q);
  if (!k || either) return null;
  const out = [(ASK_LEADS[k] || ANSWER[k])(has(k)), `${cap(g)}.`];
  // A reversed card also carries its advice, so it always points somewhere.
  if (entry.reversed && k !== "advice" && ASK_SIDES[k] !== "advice") out.push(`${cap(a)}.`);
  return out.join(" ");
}

// One card read in one place of the lens; with the place's question,
// answered from the card's matching side when the question is clear.
function placeLine(entry, place, i, label, question = "") {
  const asked = placeAnswer(entry, question);
  if (asked) return `${label || entry.label}: ${asked}`;
  const { g, a, c } = phrases(entry.card, entry.reversed);
  // A reversed card also carries its advice, so it always points somewhere.
  const withAdvice = (line) => (entry.reversed ? `${line.slice(0, -1)}; ${a}.` : line);
  if (place === "own") return withAdvice(`${label || entry.label}: ${g}.`);
  const forms = PLACES[place][1];
  const form = forms[(CARDS.indexOf(entry.card) + i) % forms.length];
  const line = form.replace("{g}", g).replace("{a}", a).replace("{c}", c);
  return form.includes("{g}") ? withAdvice(line) : line;
}

// What a theme's question asks for, so the card can answer it with the
// matching side of its meaning (cards.js inReading). First match wins.
const ASKS_FOR = [
  ["feeling",   /\bfeel|feeling|emotion|heart|body|grief|anger|mood/i],
  ["challenge", /\bfear|worr|block|hold(s|ing)? me back|grip|cost|avoid|obstacle|challenge|stuck|protect/i],
  ["action",    /\bstep|what can i do|how can i|act\b|action|meet (it|that)|release|let it move|practice|begin/i],
  ["advice",    /\bhelp|support|advice|guid|trust|courage|need from me|what would/i],
  ["you",       /\bwho am i|part of me|myself|my self|strength|gift|worth|value/i],
];
const ANSWER = {
  feeling:   (x) => `Beneath the surface, you may be feeling ${x}.`,
  challenge: (x) => `What asks you to grow here: ${x}.`,
  action:    (x) => `A way in: ${x}.`,
  advice:    (x) => `What helps: ${x}.`,
  you:       (x) => `It speaks to ${x}.`,
};


// One card read in its themed place, for a one-card reading's page: the
// place's question answered by the card, then what the card brings, then
// its advice. { title, text }, or null when the card has no theme place.
function themedReading(item, title) {
  if (!item.label || item.label === "Your card") return null;
  const r = item.card.inReading || {}, rev = item.reversed;
  const { g, a } = phrases(item.card, rev);
  const side = {
    feeling: rev ? r.reversedFeeling : r.feeling,
    challenge: (rev && r.reversedChallenge) || r.challenge,
    action: rev ? r.reversedAction : r.action,
    advice: a,
    you: rev ? r.reversedYou : r.you,
  };
  // The place's question read the way a typed question is, first.
  const q = normalAsk((item.question || "").trim());
  const read = q ? readAsk(item, q) : null;
  if (read && read.k && !read.either) {
    const k = read.k, out = [(ASK_LEADS[k] || ANSWER[k])(read.has(k)), `${cap(g)}.`];
    if (k !== "advice" && ASK_SIDES[k] !== "advice") out.push(`${cap(a)}.`);
    return { title: title || "The reading", text: out.join(" ") };
  }
  const ask = `${item.label} ${item.question || ""}`;
  const hit = ASKS_FOR.find(([k, re]) => re.test(ask) && (side[k] || "").trim());
  const out = [];
  // Said directly: no "the card sees…" or "let it guide you". With no
  // matching side, the card is read as the place itself ("The worry: …").
  if (hit) out.push(ANSWER[hit[0]](side[hit[0]].trim()), `${cap(g)}.`);
  else out.push(`${cap(item.label)}: ${g}.`);
  if (!hit || hit[0] !== "advice") out.push(`${cap(a)}.`);
  return { title: title || "The reading", text: out.join(" ") };
}

// ── A question you type for a one-card reading ──────────
// Read in layers, first match wins: how the question opens ("should I…",
// "why do I…"), then its words (ASKS_FOR), then a yes/no or "will it"
// question gets turned back to what you need, then its topic (THEMES).
// Kept apart from ASKS_FOR so theme spreads read as before.

const TALK = [
  [/\bwhat's\b/g, "what is"], [/\bwho's\b/g, "who is"], [/\bhow's\b/g, "how is"], [/\bwhere's\b/g, "where is"],
  [/\bi'm\b/g, "i am"], [/\bi've\b/g, "i have"], [/\bi'll\b/g, "i will"], [/\bcan't\b/g, "cannot"],
  [/\bwon't\b/g, "will not"], [/\bdon't\b/g, "do not"], [/\bdoesn't\b/g, "does not"], [/\bisn't\b/g, "is not"],
  // typed without the apostrophe, as on a phone
  [/\bwhats\b/g, "what is"], [/\bim\b/g, "i am"], [/\bive\b/g, "i have"], [/\bcant\b/g, "cannot"],
  [/\bwont\b/g, "will not"], [/\bdont\b/g, "do not"], [/\bdoesnt\b/g, "does not"], [/\bisnt\b/g, "is not"],
];
const normalAsk = (q) => TALK.reduce((s, [re, to]) => s.replace(re, to), q.toLowerCase().replace(/[’‘]/g, "'"))
  .replace(/^\s*((so|and|but|ok|okay|hey|well|tarot|cards?)[,\s]+)+/, "").trim();

const OPENERS = [
  // Asked of the card itself: other people's minds, what is coming, its message.
  ["message",   /(message|trying to tell me|want me to know|wants me to know|need to know|should i know|what is the (vibe|energy)|what is my energy|cards? want me to|what am i (being shown|meant to (understand|see))|what should i take from)/],
  // What pulls you toward someone or something: answered from your own side.
  ["drawn",     /(\b(drew|draws|drawing|drawn|pulled|pulls|attracts?|attracted|attraction|magnet\w*|chemistry|connection) (me|us)?\s*(to|toward|towards|in)\b|\bwhy (am|was|do|did) i (so )?(drawn|attracted|pulled|hooked)|\bwhat (is|was) (the |this |that )?(source of the )?(pull|attraction|magnetism|chemistry|connection|spark)\b)/],
  ["others",    /^(what (does|do|did|will|would|is|are) (he|she|they|him|her|them|my (?!soul|heart|inner|deeper|higher|authentic|intuition|subconscious|gut|anger|fear|grief|sadness|jealousy|worry|anxiety|shame|guilt|feeling|mind|body|dream|need|pain)\w+|others|people|everyone|(?!i\b|this\b|that\b|it\b|the\b|my\b)\w+) (think|see|want|do|hiding|plan|intend|really)\b|how do (others|people|they|he|she) (see|perceive|view|feel)|what are (his|her|their) intentions|(what|how) (are|is|do|does|did|will|would) (they|he|she|their|his|her)\b)/],
  ["lesson",    /^(what (can|should|do|must|am) i (meant to )?learn|what (is the |is my )?lesson|what is my (weakness|shadow|wound|(spiritual |emotional )?blind spot)|what lesson|what is my (greatest )?area of growth|what do i need to unlearn|what belief)|\blesson\b|\bteach(ing)? me\b/],
  ["purpose",   /^(what is my (purpose|calling|path|soul purpose|role|mission|gift|deeper purpose)|what do i (really |truly )?want\b|what is my (spirit|power|totem) animal|what do i deserve|what makes me (happy|whole|me)|what gives me (meaning|purpose)|what am i (being called|meant to embody|growing into|becoming)|what version of myself)|\b(suits? me|aligns? with my|life'?s purpose|spiritual path|talent|hobby|what (new )?experience would|complement me|make me happ\w*|look like for me|mean to me|makes me (different|unique|special)|my (greatest )?(untapped )?potential)\b/],
  // About someone else ("this person", "my former partner", "my family"):
  // answered from your own side.
  ["others",    /^(what|how|who|why|is|does|do|did|has|was|would|will|can)\b( [\w']+){0,3}? (this person|this friend|my (former partner|ex|family|mother|mom|mum|father|dad|parents?|manager|boss|colleagues?|co-?workers?|partner|friends?))('s)?\b|\b(to|in) this person|\b(impression|reputation|perceive(s)? me|each other|role do i play)\b/],
  // "What is my relationship with money / rest / control?"
  ["bond",      /^what is (my|the) relationship (with|between)|\bmy relationship with (home|myself)\b/],
  // What is stirring inside you: answered from the part of you the card is.
  ["within",    /(within me|\bin me\b|internally|inner (self|world|wisdom|voice|child|critic)|\b(shadow|adult|wounded) (self|child)|identity|chang(ed|ing) me\b|growing toward|replenish|(deeper|authentic|higher|true) self|my soul|my intuition|subconscious|awaken|emerging from|ready to be (transformed|integrated|healed)|needs to be (healed|integrated)|asking to be (acknowledged|integrated)|asking for compassion|(deeper|inner) truth)/],
  // What lies under a feeling is still a feeling.
  ["feeling",   /(beneath|underneath|under|root of)\b.*\b(emotion|feeling|mood)/],
  // What lies under the question: also answered from the part of you it is.
  ["hidden",    /(beneath|underneath|underlying|really (going on|happening|about)|\bhidden\b|unseen|conceal|unspoken|left unsaid|behind the scenes|overlook|not seeing|cannot (yet )?see|blind spot|influencing|bigger picture|root of|what am i sensing|remains|still unclear|happening externally|being ignored|being avoided|reveal|\binfluenc(e my|es my|e on))/],
  // What stands in the way: met as the card's challenge (not "should I…"
  // or "what would help…", which still ask for advice).
  ["challenge", /^(?!should i|what would (help|remove)|how (can|do|should) i).*(standing (in my way|between)|block|prevent|delay|complicat|resist|working against|\brisk|go wrong|caution|undermin|weak(est|ness)|instabilit|confus|distort|tension|distance|pull(ing)? (this|us|it|me) apart|hesitat|unresolved|difficult|dilemma|\bcost\b|\bpattern\b|repeating|feeding|reinforc|contradiction|inconvenient|vulnerable|disappoint|out of reach|taking longer|struggl|obstacle|holding (me|this|things) back|might i lose|most challenging|worst|in the way|keeping (me|things)|harder than|too much power|underestimat|overestimat|misunderstand|failing to|unwilling|not recogni|suppress|discomfort|weighing on|draining|real challenge|needs? to be confronted|ready to confront|survival|relying on|abandon|approval|missing|disrupt|mistake|breakdown|caused|bothers|reservation|insecur|uncomfortable|helpless|undeserving|shame|conflict|challenge\b)/],
  ["future",    /^(what is (coming|ahead|next|the outcome|in store)|what will (happen|come)|what does the future|what lies ahead|where (is|could|will|might) (this|it|my \w+) (going|heading|lead)|how (will|might|could|would) (it|this|things|today|tomorrow|the \w+|this \w+) (go|turn out|end|unfold|develop|play out|affect)|what (happens|will happen|would happen|could happen) (next|if|when)|what (can|should) i (expect|anticipate|prepare for)|what (could|might|will|would) (come|change|develop|emerge|happen|surprise|become)|what might i (gain|discover|find)|what am i (approaching|likely|attracting|waiting for|about to|moving (away|toward))|what is this leading|what is (not )?ready|what is (likely|about|approaching|beginning|accelerating|developing|entering|preparing|taking shape|still (possible|unfolding)|unfolding|waiting|gaining|becoming|fading|losing|leaving|reaching|ready to|changing|the next|on the other side)|what is the (likely|potential|probable|most (likely|probable|promising)|best possible|natural|eventual|long-term|short-term|future|timing|trajectory|outlook|direction of|likelihood|significance of this timing)|what are my chances|what (unexpected )?possibilit|what phase|what is (my )?(current )?(cycle|transition)|when (will|might|does|do(?! i\b)|is|should|can)\b|what is (within|available)|what is the universe|what is aligning|what is working in my favou?r|what opportunit|what is (still )?possible|what is the next (cycle|chapter))/],
  // Ahead, anywhere in the question.
  ["future",    /(lie ahead|coming my way|might occur|might i experience|about to|fortunate|surprise|attracting|moving toward|run (its|their) course|my next (?!step)\w+|future partner|will i fall in love|transition|will i (meet|recognize)|where am i likely|unexpected|how might)/],
  ["where",     /^(where (should|would) i|which (path|way|road|choice|option|direction)|which one (should|do i|would|is (best|right|better))|what (path|way|direction) should|what is the (more meaningful )?path|where would)/],
  ["feeling",   /^(everything|things|life|it all|all) (is|are|feels?|has been|seems?)\b/],
  ["feeling",   /^(how do i (really |truly )?feel|how am i (really )?feeling|what am i (really )?feeling|why do i feel|what do i feel)/],
  ["advice",    /^(should i|what should|do i need|what do i need|is it (wise|right|time|worth|okay|ok)|what would help|what is best|how can i trust)/],
  ["action",    /^(how (do|can|should|could|will) i|what can i do|what do i do|where do i (start|begin)|what is (my|the) (next|first)|what step)/],
  ["challenge", /^(why (do|am|did|can|cannot|does|is|was|has|have|will not|does not|do not)|what is (stopping|blocking|holding|in the way)|what am i (missing|avoiding|afraid|not seeing)|what keeps)/],
  ["you",       /^(who am i|what am i\b|who is (the real )?me|what (part|side) of me|what do i (bring|offer|have))/],
  // Statements, not questions: "I feel…", "I keep…", "I want…", "I need…"
  ["feeling",   /^(i (feel|am feeling|have been feeling)\b)/],
  ["challenge", /^(i (keep|always|never|cannot (stop|seem|let go|move on)|am stuck|am afraid|am scared)\b)/],
  ["advice",    /^(i (need|do not know|am not sure|cannot decide|cannot choose|have to decide)\b|help me\b)/],
  ["you",       /^(i (want|wish|long|hope|dream)\b)/],
  // What matters most now, or the best way to meet it: met as its advice.
  ["focus",     /^what (is|are) (important|the (best|right|most|healthiest|deciding|current state|central|bigger|significance)|being asked|my best)|asking of me|deserves?|significan|central theme|\bshould i (recogni[sz]e|reconsider|explore|develop|change|pursue|emphasi[sz]e)\b|achievement|greatest opportunity|would (improve|benefit)|what needs (more|to)|worth (exploring|knowing|pursuing|hoping)|approach|attitude|response|adjustment|use of my time|initiative|patience|quality|cultivate|insight|second thought|what is the current|what is my best move|what is the most/],
  // Between you and someone: answered from your own side.
  ["others",    /\b(between us|our (connection|relationship|bond)|this (dynamic|connection|relationship|encounter)|bringing us|the (current )?dynamic)\b/],
  // What you need: met as its advice.
  ["need",      /\b(needs?|require|requires)\b/],
];
// A choice between two things: "stay or go?", "him or her?"
const EITHER = /\b(?!yes\b)\w+,? or (?!no\b|not\b)(\w+)\b/;
// A hello or a thank-you: met kindly, not logged as a missed question.
const GREETING = /^(hi|hello|hey|thanks?|thank you|thank u|ty|good (morning|night|evening)|bye)\b[\s!.,]*(\w+[\s!.,]*){0,3}$/;
// The ways of asking above that the card answers from one of its sides,
// with their own opening words.
const ASK_SIDES = { drawn: "you", others: "you", lesson: "challenge", purpose: "you", future: "advice", message: "advice", where: "advice",
  within: "you", hidden: "you", focus: "advice", bond: "you", need: "advice" };
const ASK_LEADS = {
  drawn:   (x) => `What pulls you is something of your own, reflected back: ${x}.`,
  others:  (x) => `What is yours to know here is your own side: ${x}.`,
  lesson:  (x) => `The lesson here: ${x}.`,
  purpose: (x) => `It points you to ${x}.`,
  future:  (x) => `What comes next grows from this: ${x}.`,
  message: (x) => `Its message for you: ${x}.`,
  where:   (x) => `Whichever way you go, go as the card advises: ${x}.`,
  within:  (x) => `Stirring within you: ${x}.`,
  hidden:  (x) => `Beneath the surface: ${x}.`,
  focus:   (x) => `What matters most now: ${x}.`,
  bond:    (x) => `In this relationship, look to ${x}.`,
  need:    (x) => `What you need here: ${x}.`,
};
// Hard feelings named outright: met as the card's challenge.
const HARD_WORDS = /\b(scared|afraid|anxious|nervous|worried|worry|stress(ed)?|dread|panic|stuck|lost|hurt|jealous|angry|ashamed|guilty|lonely|overwhelmed)\b/;
const YES_NO = /^(will|is|are|does|do|did|can|could|would|am|was|were|when|has|have)\b/;
// Everyday words for a question's topic, adding to what THEMES finds.
const TOPIC_WORDS = {
  craft:     /\b(jobs?|work(ing)?|career|boss|co-?workers?|office|business|projects?|school|college|uni(versity)?|exams?|study(ing)?|degree|interview|promotion)\b/,
  abundance: /\b(money|rent|debts?|bills?|salary|pay|raise|savings?|afford|buy(ing)?|financ\w*|income)\b/,
  heart:     /\b(partner|relationship|boyfriend|girlfriend|husband|wife|ex|crush|dating|date|love|marriage|married|him|her|soulmate)\b/,
  together:  /\b(baby|babies|pregnan\w*|mum|mom|dad|mother|father|parents?|family|sister|brother|siblings?|friends?|friendship|kids?|children|son|daughter)\b/,
  change:    /\b(move|moving|quit(ting)?|leave|leaving|break ?up|divorce|relocat\w*|new (city|place|home|job|start))\b/,
  stillness: /\b(sleep|tired|exhausted|rest|health|ill|sick|burn(ed|t)? ?out)\b/,
  renewal:   /\b(heal(ing)?|recover(y|ing)?|get over|moving on)\b/,
  self:      /\b(confidence|confident|self-esteem|worth|enough|myself)\b/,
};
const topicsOf = (q) => [...new Set([...themesOf(q.replace(/\b(will|would)\b/g, "")), ...Object.keys(TOPIC_WORDS).filter((t) => TOPIC_WORDS[t].test(q))])];

// Questions that fell through to the general answer, kept on this device
// (newest first) so you can see which words to teach it next (history: Patterns).
const MISSED_KEY = "tarot-missed-asks";
const missedAsks = () => readJSON(MISSED_KEY, []);
function noteMissed(typed) {
  const list = missedAsks().filter((x) => x.toLowerCase() !== typed.toLowerCase());
  writeJSON(MISSED_KEY, [typed, ...list].slice(0, 40));
}

const THEME_SIDES = [   // a topic's theme → the side of the card that answers it
  ["shadow", "challenge"], ["heart", "feeling"], ["joy", "feeling"], ["self", "you"],
  ["will", "action"], ["craft", "action"], ["beginnings", "action"],
  ["choice", "advice"], ["truth", "advice"], ["balance", "advice"],
  ["change", "action"], ["freedom", "action"], ["together", "feeling"], ["stillness", "advice"], ["abundance", "advice"], ["renewal", "feeling"],
];

// How a question is asked, and the side of the card that answers it.
// Shared by typed one-card questions and the questions of a theme's places.
function readAsk(item, q) {
  const r = item.card.inReading || {}, rev = item.reversed;
  const { g, a } = phrases(item.card, rev);
  const side = {
    feeling: rev ? r.reversedFeeling : r.feeling,
    challenge: (rev && r.reversedChallenge) || r.challenge,
    action: rev ? r.reversedAction : r.action,
    advice: a,
    you: rev ? r.reversedYou : r.you,
  };
  for (const [kind, s] of Object.entries(ASK_SIDES)) side[kind] = side[s];
  const has = (k) => (side[k] || "").trim();
  const pick = (list) => (list.find(([k, re]) => re.test(q) && has(k)) || [])[0];
  const askThemes = topicsOf(q);
  const either = EITHER.test(q) && !/^(what|who|why|how|where)\b(?!.*\b(better|choose|pick|prefer)\b)/.test(q) && EITHER.exec(q)[1] !== "something";
  let k = either ? null : pick(OPENERS) || (HARD_WORDS.test(q) && has("challenge") ? "challenge" : null) || pick(ASKS_FOR);
  const whether = !k && !either && (YES_NO.test(q) || /\byes or no\b/.test(q));
  const hello = !k && !either && GREETING.test(q);
  if (!k && !whether && !either && !hello) k = (THEME_SIDES.find(([t, s]) => askThemes.includes(t) && has(s)) || [])[1];
  return { g, a, has, k, either, whether, hello };
}

function askedReading(item, question) {
  const typed = (question || "").trim();
  const q = normalAsk(typed);
  if (!q) return null;
  const { g, a, has, k, either, whether, hello } = readAsk(item, q);
  const out = [];
  // Said directly: the answer, the card's meaning, then its advice, with
  // no "the card sees…", "let it guide you" or notes about the card.
  if (either) out.push("Both roads are yours.", `${cap(g)}.`, `${cap(a)}.`);
  else if (k) out.push((ASK_LEADS[k] || ANSWER[k])(has(k)), `${cap(g)}.`);
  else { out.push(`${cap(g)}.`); if (!whether && !hello) noteMissed(typed); }
  if (!either && (whether || (k !== "advice" && ASK_SIDES[k] !== "advice"))) out.push(`${cap(a)}.`);
  return { title: cap(typed), text: out.join(" ") };
}

const placeName = (lens, i, entry) => (lens.own ? (lens.labels ? lens.labels[i] : entry.label) : PLACES[lens.places[i]][0]);

const numberOf = (card) => (card.court ? null : +((card.correspondences || {}).number || NaN));

// ── The summary itself ──────────────────────────────────
// Card names stay in the row of cards at the top; the text speaks of
// places and patterns instead.

const countOf = (k, n) => (n === 2 && k === 2 ? "both cards" : `${k} of the ${n} cards`);
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// The places (0, 1, 2…) of the cards in a spread that pass a test.
const whichCards = (entries, test) => entries.map((e, i) => (test(e, i) ? i : -1)).filter((i) => i >= 0);

// The themes each card's keywords touch, one set per card.
const themeSets = (entries) =>
  entries.map((e) => new Set(filled(keywordsFor(e.card, e.reversed)).map((w) => w.toLowerCase()).flatMap(themesOf)));

// A section of the summary. Its items are either list lines
// { head, text, cards } or, with tiles: true, small tiles seen at a glance:
// { top, n, main, note, tone, cards } — e.g. n 2, main "crowns".
// perCard: one tile per card, lined up like the row of cards.
// Every item's `cards` are the places it is found in, so tapping it can
// light them up (see the threads in openSummary).
const part = (title, items, opts = {}) => ({ title, items, ...opts });

const NUMBER_WORDS = ["", "aces", "twos", "threes", "fours", "fives", "sixes", "sevens", "eights", "nines", "tens"];
const ELEMENTS = ["Fire", "Water", "Air", "Earth"];

// A reading of one card has nothing to compare, so its summary is built
// from the card alone: its themes, then what's in its picture and its
// symbolism (number or rank, element, stars). No counts: everything is in
// the one card.
const ONE_WORDS = ["", "Ace", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
function oneCardParts(e) {
  const parts = [];
  const themes = [...themeSets([e])[0]];
  if (themes.length) {
    parts.push(part("Themes", themes.slice(0, 4).map((t) => ({
      glyph: THEME_GLYPH[t], theme: t, main: THEME_TEXT[t][0], note: THEME_TEXT[t][1], cards: [0],
    })), { orbit: true }));
  }
  const symbols = oneCardSymbols(e);
  if (symbols) parts.push(symbols);
  const elem = elementFor(e.card);
  return { parts, themes, topEl: elem, els: elem ? { [elem]: 1 } : {}, majors: isMajorCard(e.card) ? 1 : 0, revs: e.reversed ? 1 : 0 };
}

// One card's Symbols: its symbolism (Major, number or rank, element, stars,
// reversed) and what's in its picture, each tile with its meaning as a tip
// and, below the tiles, in full. Used by a one-card summary and card pages.
function oneCardSymbols(e) {
  const c = e.card, the = isMajorCard(c) ? c.name : `the ${c.name}`;
  const sym = [];
  const k = numberOf(c);
  if (isMajorCard(c)) sym.push({ glyph: SYM_GLYPH.major, main: "Major", note: "a life lesson", cards: [0],
    tip: `The Major Arcana are the big lessons of a life: ${the} marks a chapter for you, not a passing day.` });
  else if (c.court) {
    const r = rankOf(c);
    sym.push({ glyph: SYM_GLYPH.ranks[r], main: r, note: RANK_TEXT[r], cards: [0], tip: `${RANK_LESSONS[r] || `The ${r}`}, here as ${the}.` });
  } else if (k >= 1 && k <= 10) {
    const how = (NUMBER_LESSONS[k] || [])[2]?.[suitName(c)];
    sym.push({ glyph: SYM_GLYPH.numbers[k], main: ONE_WORDS[k], note: NUMBER_TEXT[k], cards: [0],
      tip: `${cap(NUMBER_WORDS[k])} are ${NUMBER_TEXT[k]}${how ? `: in ${the}, ${how}` : ""}.` });
  }
  const elem = elementFor(c);
  if (elem) sym.push({ glyph: SYM_GLYPH.elements[elem], main: elem, note: ELEMENT_TEXT[elem].split(",")[0], cards: [0],
    tip: `${elem} is ${ELEMENT_TEXT[elem].replace(", ", " and ")}: the part of you ${the} speaks to.` });
  starsOf(c).forEach((s) => {
    const what = STAR_TEXT[s];
    sym.push({ glyph: SYM_GLYPH.stars[s], main: s, note: "astrology", cards: [0], tip: `${s}${what ? ` stands for ${what}` : ""}.` });
  });
  if (e.reversed) sym.push({ glyph: SYM_GLYPH.reversed, main: "Reversed", note: "still forming", cards: [0],
    tip: "Reversed, this card is energy still forming, or turned inward: much of it is still taking shape in you." });
  const pics = ((PICTURES[c.name] || {}).symbols || []).filter((x) => SYMBOLS[x])
    .map((x) => ({ glyph: SYMBOLS[x].glyph, main: cap(SYMBOLS[x].name), note: SYMBOLS[x].meaning, cards: [0],
      tip: (typeof SYMBOL_TIPS !== "undefined" && SYMBOL_TIPS[x]) || "" }));
  // Every one: 6 shown (two calm rows), the rest behind "All 9 symbols".
  const symbols = [...sym, ...pics];
  if (!symbols.length) return null;
  // Two tiles across, each with its meaning in full inside.
  return part("Symbols", symbols, { tiles: true, show: 6, cols: 2, inside: true, side: true });
}

function patternParts(entries) {
  const n = entries.length;
  if (n === 1) return oneCardParts(entries[0]);
  const parts = [];
  const kw = entries.map((e) => filled(keywordsFor(e.card, e.reversed)).map((w) => w.toLowerCase()));
  const sets = themeSets(entries);
  const tally = (lists) => {
    const c = {};
    lists.forEach((s) => new Set(s).forEach((x) => (c[x] = (c[x] || 0) + 1)));
    return c;
  };
  const top = (c, k) => Object.keys(c).filter((x) => c[x] >= 2).sort((a, b) => c[b] - c[a]).slice(0, k);

  // Themes.
  const themeCount = tally(sets);
  const themes = top(themeCount, 4);
  if (themes.length) {
    parts.push(part("Themes", themes.map((t) => ({
      n: themeCount[t], glyph: THEME_GLYPH[t], theme: t, main: THEME_TEXT[t][0], note: THEME_TEXT[t][1],
      cards: whichCards(entries, (e, i) => sets[i].has(t)),
    })), { orbit: true }));
  }

  // Words shared by two or more cards: whole keywords, or words inside them.
  const STOP = new Set(["with", "from", "into", "your", "self", "that", "the", "and", "what", "inner", "new"]);
  const seen = kw.map((words) => {
    const s = new Set();
    words.forEach((k) => {
      s.add(k);
      k.split(/[\s-]+/).filter((w) => w.length > 3 && !STOP.has(w)).forEach((w) => s.add(w));
    });
    return s;
  });
  const wordCount = tally(seen);
  const words = Object.keys(wordCount).filter((w) => wordCount[w] >= 2)
    .sort((a, b) => wordCount[b] - wordCount[a] || b.length - a.length);
  const shown = words.filter((w) => !words.some((o) => o !== w && o.includes(w) && wordCount[o] === wordCount[w])).slice(0, 6);
  if (shown.length) {
    parts.push(part("Shared words", shown.map((w) => ({
      n: wordCount[w], main: w, cards: whichCards(entries, (e, i) => seen[i].has(w)),
      // Its theme's symbol (momentum → Will's ✹), or a plain star.
      ...((t) => ({ glyph: t ? THEME_GLYPH[t] : "✦", theme: t }))(themesOf(w)[0]),
    })), { tiles: true }));
  }

  // What's in the pictures (symbols.js).
  const pics = entries.map((e) => new Set((PICTURES[e.card.name] || {}).symbols || []));
  const symCount = tally(pics);
  const syms = top(symCount, Infinity).filter((x) => SYMBOLS[x]);
  // (Shown together with the symbolism below, as "Symbols".)
  // The cards a tile is found in, by name: "Death, the Two of Cups and The Sun".
  const namesOf = (idx) => {
    const a = idx.map((i) => { const c = entries[i].card; return isMajorCard(c) ? c.name : `the ${c.name}`; });
    return a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a.at(-1)}`;
  };
  const picTiles = syms.map((x) => {
    const cards = whichCards(entries, (e, i) => pics[i].has(x));
    return {
      n: symCount[x], glyph: SYMBOLS[x].glyph, main: SYMBOLS[x].name, note: SYMBOLS[x].meaning, cards,
      tip: [(typeof SYMBOL_TIPS !== "undefined" && SYMBOL_TIPS[x]) || "", `In ${namesOf(cards)}.`].filter(Boolean).join(" "),
    };
  });

  // Elements: all four, the missing ones dimmed.
  const els = {};
  entries.forEach((e) => { const x = elementFor(e.card); if (x) els[x] = (els[x] || 0) + 1; });
  const topEl = Object.keys(els).sort((a, b) => els[b] - els[a])[0];
  // Shown as a compass (see compassSection): each card pulls a star toward its element.
  if (n >= 2) {
    parts.push(part("Elements", ELEMENTS.map((x) => {
      const cards = whichCards(entries, (e) => elementFor(e.card) === x);
      const k = els[x] || 0;
      return {
        n: k, main: x, cards,
        tip: k ? `${x}, ${ELEMENT_TEXT[x].replace(", ", " and ")}: in ${namesOf(cards)}.`
          : `No ${x} in these cards: ${ELEMENT_TEXT[x].replace(", ", " and ")} are quiet in you for now.`,
      };
    }), { compass: true }));
  }

  // Symbolism: Major cards, numbers, ranks, stars, reversals.
  const sym = [];
  const majorCards = whichCards(entries, (e) => isMajorCard(e.card));
  const majors = majorCards.length;
  // Each with a tip: what it means, and where it shows in these cards.
  if (majors >= 2 && majors >= Math.ceil(n / 2)) sym.push({ n: majors, glyph: SYM_GLYPH.major, main: "Major", note: "life lessons", cards: majorCards,
    tip: `The Major Arcana are the big lessons of a life. With ${namesOf(majorCards)} here, this is a chapter for you, not a passing day.` });
  else if (!majors && n >= 3) sym.push({ n: 0, glyph: SYM_GLYPH.major, main: "Major", note: "everyday matters", tone: "quiet",
    tip: "No Major Arcana: this is about your day-to-day, and much of it is in your hands." });
  const nums = tally(entries.map((e) => { const x = numberOf(e.card); return x >= 1 && x <= 10 ? [x] : []; }));
  top(nums, Infinity).forEach((k) => {
    const cards = whichCards(entries, (e) => numberOf(e.card) === +k);
    // How each suit shows the number's lesson (NUMBER_LESSONS, js/card-pages.js).
    const how = cards.map((i) => {
      const c = entries[i].card, s = (NUMBER_LESSONS[k] || [])[2]?.[suitName(c)];
      return s ? `in the ${c.name}, ${s}` : "";
    }).filter(Boolean);
    const lead = `${cap(NUMBER_WORDS[k])} are ${NUMBER_TEXT[k]}`;
    sym.push({ n: nums[k], glyph: SYM_GLYPH.numbers[k], main: NUMBER_WORDS[k], note: NUMBER_TEXT[k], cards,
      tip: how.length ? `${lead}: ${how.join("; ")}.` : `${lead}. In ${namesOf(cards)}.` });
  });
  const ranks = tally(entries.map((e) => (e.card.court ? [rankOf(e.card)] : [])));
  top(ranks, Infinity).forEach((r) => {
    const cards = whichCards(entries, (e) => e.card.court && rankOf(e.card) === r);
    sym.push({ n: ranks[r], glyph: SYM_GLYPH.ranks[r], main: `${r}s`, note: RANK_TEXT[r], cards,
      tip: `${RANK_LESSONS[r] || `The ${r}`}, here as ${namesOf(cards)}.` });
  });
  const stars = tally(entries.map((e) => starsOf(e.card)));
  top(stars, Infinity).forEach((s) => {
    const cards = whichCards(entries, (e) => starsOf(e.card).includes(s));
    const what = STAR_TEXT[s];
    sym.push({ n: stars[s], glyph: SYM_GLYPH.stars[s], main: s, note: "astrology", cards,
      tip: `${s}${what ? ` stands for ${what}` : ""}. It touches ${namesOf(cards)}.` });
  });
  const revCards = whichCards(entries, (e) => e.reversed);
  const revs = revCards.length;
  if (revs && revs >= Math.ceil(n / 2)) sym.push({ n: revs, glyph: SYM_GLYPH.reversed, main: "reversed", note: "still forming", cards: revCards,
    tip: `Reversed cards are energy still forming, or turned inward. With ${namesOf(revCards)} reversed, much of this is still taking shape.` });
  // Symbols: what's in the pictures and the cards' symbolism, as one set of
  // tiles, the most shared first (the sort keeps ties in order): every one
  // shared by two or more cards, 6 shown (two rows), the rest behind "All".
  const symbols = [...picTiles, ...sym].sort((a, b) => b.n - a.n);
  // Two tiles across, each with its meaning in full inside.
  if (symbols.length) parts.push(part("Symbols", symbols, { tiles: true, show: 6, cols: 2, inside: true, side: true }));
  return { parts, themes, topEl, els, majors, revs };
}

// ── Deeper patterns: how the cards act on each other ────
// These name the cards by their place in the spread, so they follow
// the lens: nameOf(i) gives the name of place i.

// Where the figures look. The spread is laid out left to right, so a
// figure looking right looks toward the next card, one looking left
// toward the card before. A reversed card turns its gaze around.
function facingOf(e) {
  const f = (PICTURES[e.card.name] || {}).facing || "";
  if (!e.reversed) return f;
  return f === "left" ? "right" : f === "right" ? "left" : f;
}

// What the eyes rest on (symbols.js): you, a blindfold, a hidden face,
// closed eyes, or a thing held. Each with its glyph and a brief meaning.
// The third of each is what that gaze means, shown on hover (or a tap).
const EYE_MARK = {
  you:    ["◉", "at you", "The figure looks straight at you: this card speaks to you directly. Meet its eye, and listen."],
  blind:  ["⊘", "unseeing", "Blindfolded: you can't see the whole picture yet. For now, trust what you sense within you."],
  hidden: ["◌", "hiding", "The face is hidden: something feels too much to look at yet. You can look when you're ready."],
  closed: ["◡", "within", "Eyes closed: you turn inward to rest. What you need now isn't out there; it's found within."],
};
// [what the eyes rest on, what that means]
function eyesOf(e) {
  const y = (typeof EYES !== "undefined" && EYES[e.card.name]) || "";
  return Array.isArray(y) ? y : [y, ""];   // a third "up": looks up to it
}
// What the way a figure looks means, by where it sits in the row.
const WAY_WHY = {
  back:   "It looks back toward the card before it: what came before still holds your attention here.",
  past:   "It looks back, out of the reading: part of you is still with the past, and what it taught you.",
  next:   "It looks ahead toward the next card: you're already moving toward what comes next, step by step.",
  future: "It looks ahead, out of the reading: your attention is already on the future, and what it holds.",
  away:   "It is turned away from you: you're looking out over your own world, or leaving something behind.",
};
// The same in a few words, for after what the eyes rest on, so every
// card's gaze text runs about the same length.
const WAY_SHORT = {
  back:   "It looks back to what came.",
  past:   "It looks to the past.",
  next:   "It looks to what's next.",
  future: "It looks to the future.",
  away:   "It turns away.",
};

// One card's gaze as a little picture: the card, the figure's eye, and a
// moving dotted sightline to where it looks: out to the past or future,
// away, toward you (a ring rippling out), or down to what it holds.
// A blindfold, closed eyes or a hidden face show on the eye itself.
// (What moves is laid over the still drawing as pieces of its own, and only
// slides, grows or fades, so the graphics card does it alone. Moved inside
// the drawing, it made the browser lay the whole page out again on every
// frame for as long as the page was open.)
const SIGHT_GOLD = "#c9a96e", SIGHT_DIM = "#a59c88";
function sightSvg({ d, y, up }) {
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 0 240 130");
  const box = el("div", "gaze-sight");
  box.setAttribute("aria-hidden", "true");
  box.append(svg);
  const add = (tag, at, parent = svg) => {
    const n = document.createElementNS(NS, tag);
    Object.entries(at).forEach(([k, v]) => n.setAttribute(k, v));
    parent.append(n);
    return n;
  };
  // Another drawing over this one, `w` by `h` of its units, from (x, y).
  const over = (cls, x, y, w, h, view) => {
    const o = document.createElementNS(NS, "svg");
    o.setAttribute("viewBox", view);
    o.setAttribute("class", cls);
    o.style.cssText = `left:calc(var(--u) * ${x});top:calc(var(--u) * ${y});width:calc(var(--u) * ${w});height:calc(var(--u) * ${h})`;
    return o;
  };
  const label = (x, yy, text, anchor = "middle") => {
    add("text", { x, y: yy, "text-anchor": anchor, class: "gaze-sight-label" }).textContent = text;
  };
  const line = (x1, y1, x2, y2) => {
    // a window as long as the line, its dots sliding along behind it
    const len = Math.hypot(x2 - x1, y2 - y1), slot = el("div", "gaze-line");
    slot.style.cssText = `left:calc(var(--u) * ${x1});top:calc(var(--u) * ${y1 - 2});width:calc(var(--u) * ${len.toFixed(1)});height:calc(var(--u) * 4);`
      + `transform:rotate(${Math.atan2(y2 - y1, x2 - x1).toFixed(4)}rad)`;
    const dots = over("gaze-dots", -14, 0, len + 14, 4, `-14 -2 ${len + 14} 4`);
    add("line", { x1: -14, y1: 0, x2: len, y2: 0, stroke: SIGHT_GOLD, "stroke-width": 1.2, "stroke-dasharray": "3 4", "stroke-linecap": "round" }, dots);
    slot.append(dots);
    box.append(slot);
  };
  const star = (x, yy) => add("text", { x, y: yy + 4, "text-anchor": "middle", fill: SIGHT_GOLD, "font-size": 13 }).textContent = "✧";
  const ex = 120, ey = 36;   // the eye
  add("rect", { x: 90, y: 6, width: 60, height: 96, rx: 3, fill: "none", stroke: SIGHT_GOLD, "stroke-opacity": .8 });
  const thing = y && !EYE_MARK[y];
  // Where the figure faces.
  if (d === "left" || d === "right") {
    const s = d === "left" ? -1 : 1;
    line(ex + s * 12, ey, ex + s * 82, ey);
    star(ex + s * 92, ey);
    label(s < 0 ? 2 : 238, ey + 26, d === "left" ? "the past" : "the future", s < 0 ? "start" : "end");
  } else if (d === "back") {
    line(ex + 8, ey - 8, 200, 4);
    label(208, 24, "away", "end");
  }
  // What the eyes rest on.
  if (y === "you") {
    const ring = over("gaze-ring", ex - 41, ey - 41, 82, 82, "-41 -41 82 82");
    add("circle", { r: 40, fill: "none", stroke: SIGHT_GOLD, "stroke-width": 1.4 }, ring);
    box.append(ring);
    label(ex, 124, "you");
  } else if (thing && up) {
    // Looking up to it: the line rises above the card, the name beside it.
    line(ex + 6, ey - 6, ex + 46, 6);
    star(ex + 52, 4);
    label(238, 28, y, "end");
  } else if (thing) {
    const s = d === "right" ? -1 : 1;   // down the side the figure doesn't face
    line(ex + s * 10, ey + 10, ex + s * 50, 100);
    star(ex + s * 56, 106);
    label(ex + s * 56, 126, y);
  } else if (y) {
    label(ex, 124, EYE_MARK[y][1]);
  }
  // The eye: a blindfold, closed lid or hidden face, or an open eye.
  // (all but the open eye fade slowly out and in, on a layer of their own)
  let on = svg;
  if (y === "blind" || y === "closed" || y === "hidden") { on = over("gaze-eye", 0, 0, 240, 130, "0 0 240 130"); box.append(on); }
  if (y === "blind") add("line", { x1: ex - 16, y1: ey, x2: ex + 16, y2: ey, stroke: SIGHT_GOLD, "stroke-width": 4.5, "stroke-linecap": "round" }, on);
  else if (y === "closed") add("path", { d: `M${ex - 10} ${ey - 1}q10 10 20 0`, fill: "none", stroke: SIGHT_GOLD, "stroke-width": 2.4, "stroke-linecap": "round" }, on);
  else if (y === "hidden") add("circle", { cx: ex, cy: ey, r: 9, fill: "none", stroke: SIGHT_GOLD, "stroke-width": 1.6, "stroke-dasharray": "3 3" }, on);
  else add("circle", { cx: ex, cy: ey, r: 5.5, fill: SIGHT_GOLD }, on);
  return box;
}

function gazePart(entries, nameOf) {
  const n = entries.length;
  const f = entries.map(facingOf);
  const seen = entries.map(eyesOf);
  const eyes = seen.map((y) => y[0]);
  if (!n || !f.some(Boolean) && !eyes.some(Boolean)) return null;
  const tiles = f.map((d, i) => {
    const [y, yWhy] = seen[i], mark = EYE_MARK[y];
    const arrow = { left: "←", right: "→", back: "↑" }[d];
    // Where the figure looks, as a brief meaning.
    const w = d === "left" ? (i ? "back" : "past")
      : d === "right" ? (i < n - 1 ? "next" : "future")
      : d === "back" ? "away" : "";
    const way = { back: "what came", past: "the past", next: "what's next", future: "the future", away: "away" }[w] || "";
    return {
      top: nameOf(i),
      main: arrow || (mark ? mark[0] : y ? "↓" : "·"),
      note: mark ? mark[1] : y || way,
      tip: (mark ? mark[2] : yWhy) && w
        ? `${mark ? mark[2] : yWhy} ${WAY_SHORT[w]}`
        : (mark ? mark[2] : yWhy) || WAY_WHY[w] || "",
      sight: { d, y, up: seen[i][2] === "up" },
      tone: d || y ? "" : "quiet",
      cards: d === "left" && i ? [i - 1, i] : d === "right" && i < n - 1 ? [i, i + 1] : [i],
    };
  });
  const list = [];
  const lefts = whichCards(entries, (e, i) => f[i] === "left");
  const rights = whichCards(entries, (e, i) => f[i] === "right");
  // Each line is stacked (place, in listItems): the place and the card's
  // own name on one clear heading line, the meaning below at full width.
  const cardName = (i) => entries[i].card.name;
  if (n >= 3 && lefts.length >= Math.ceil(n * 0.6)) list.push({ place: "", head: "Most look back", text: "The past holds the attention.", cards: lefts });
  else if (n >= 3 && rights.length >= Math.ceil(n * 0.6)) list.push({ place: "", head: "Most look ahead", text: "The reading leans forward.", cards: rights });
  // Each card's gaze, with what it means (the same words as its tile's tip).
  tiles.forEach((t, i) => {
    if (!t.tip) return;
    list.push({ place: t.top, head: cardName(i), text: t.tip, sight: t.sight, cards: t.cards });
  });
  for (let i = 0; i < n - 1; i++) {
    const place = `${nameOf(i)} & ${nameOf(i + 1)}`, both = `${cardName(i)} and ${cardName(i + 1)}`;
    if (f[i] === "right" && f[i + 1] === "left") list.push({ place, head: "Face to face", tag: "→ ←", text: `${both} look at each other: read them together.`, cards: [i, i + 1] });
    if (f[i] === "left" && f[i + 1] === "right") list.push({ place, head: "Back to back", tag: "← →", text: `${both} look away from each other: not yet speaking.`, cards: [i, i + 1] });
  }
  // One card: its tile shows its meaning in full (no list). More cards:
  // each card framed as on its own page (its sightline picture, then what
  // that means), then the lines about pairs and the whole row.
  if (n === 1) return part("Gaze", tiles, { tiles: true, perCard: true, inside: true, cls: "gaze-one" });
  return part("Gaze", list, { cls: "gaze-many" });
}

// Cards that mirror each other: the same force seen from two sides.
const MIRRORS = [
  ["The Magician", "The High Priestess", "doing and knowing"],
  ["The Empress", "The Emperor", "nurture and structure"],
  ["The High Priestess", "The Hierophant", "inner and taught wisdom"],
  ["The Lovers", "The Devil", "a chosen bond, a binding one"],
  ["The Chariot", "Strength", "force and gentleness"],
  ["Justice", "The Hanged Man", "deciding and surrendering"],
  ["Death", "Judgement", "an ending, then an awakening"],
  ["Temperance", "The Devil", "moderation and excess"],
  ["The Tower", "The Star", "the fall, then hope"],
  ["The Moon", "The Sun", "fear and clarity"],
  ["The Fool", "The World", "the start and the completion"],
  ["Wheel of Fortune", "The World", "a turn and an arrival"],
];

// Themes that pull against each other when different cards carry them.
const TENSIONS = [
  ["stillness", "will", "Rest ↔ action", "pause or push?", "How could rest and action both have their place?"],
  ["freedom", "structure", "Freedom ↔ roots", "roam or settle?", "How could you be free and still feel held?"],
  ["heart", "truth", "Heart ↔ head", "feeling and thinking disagree", "Where do your heart and your head disagree?"],
  ["joy", "shadow", "Joy ↔ hurt", "both are here", "Can joy and what still hurts sit side by side?"],
  ["self", "together", "Self ↔ others", "both need room", "How could you honour yourself and the people around you?"],
  ["change", "structure", "Change ↔ stability", "move or hold?", "What needs to change, and what needs to stay?"],
  ["intuition", "craft", "Dream ↔ work", "vision needs practice", "How could a dream be given a practical first step?"],
];

function tensionsOf(entries) {
  const sets = themeSets(entries);
  return TENSIONS.map(([a, b, head, text, ask]) => {
    const A = whichCards(entries, (e, i) => sets[i].has(a) && !sets[i].has(b));
    const B = whichCards(entries, (e, i) => sets[i].has(b) && !sets[i].has(a));
    return A.length && B.length ? { head, text, ask, a: A, b: B, cards: [...A, ...B].sort((x, y) => x - y) } : null;
  }).filter(Boolean).slice(0, 2);
}

// As compact tiles: { top, main, note, cards } — e.g. main "Rest ↔ action",
// note "pause or push?".
function mirrorItems(entries, nameOf) {
  const items = [];
  const sorted = (...xs) => xs.sort((x, y) => x - y);
  const at = (name) => entries.findIndex((e) => e.card.name === name);
  const short = (name) => name.replace(/^The /, "");
  MIRRORS.forEach(([a, b, text]) => {
    const i = at(a), j = at(b);
    if (i >= 0 && j >= 0) items.push({ main: `${short(a)} ↔ ${short(b)}`, note: text, cards: sorted(i, j) });
  });
  // The beginning and the end of a suit; the inner and outer mastery of an element.
  entries.forEach((e, i) => {
    const suit = e.card.name.split(" of ")[1];
    if (!suit) return;
    entries.forEach((g, j) => {
      if (j === i || g.card.name.split(" of ")[1] !== suit) return;
      if (e.card.name.startsWith("Ace") && g.card.name.startsWith("Ten")) {
        items.push({ top: suit, main: "Ace ↔ Ten", note: "seed to harvest", cards: sorted(i, j) });
      }
      if (rankOf(e.card) === "Queen" && rankOf(g.card) === "King") {
        items.push({ top: suit, main: "Queen ↔ King", note: "inner, outer mastery", cards: sorted(i, j) });
      }
    });
  });
  // A Major card's number echoed by a Minor card.
  entries.forEach((e, i) => {
    const k = CARDS.indexOf(e.card);
    if (k < 1 || k > 10) return;
    const echo = whichCards(entries, (g) => !isMajorCard(g.card) && numberOf(g.card) === k);
    if (echo.length) items.push({ top: [i, ...echo].map(nameOf).join(" ↔ "), main: `${k} ↔ ${k}`, note: "lesson in daily life", cards: sorted(i, ...echo) });
  });
  tensionsOf(entries).forEach(({ head, text, cards }) => items.push({ main: head, note: text, cards }));
  return items.slice(0, 5);
}

// What the reading asks: one short list, the questions that belong most to
// this spread, drawn from the spread as a whole and from the cards' own
// questions alike. Each is one plain sentence (no quotes); the spread's own
// never name cards (the row of cards above shows them) but weave in the
// cards' ideas and advice, or count the cards that raised them.
const ELEMENT_ASK = {
  Fire:  ["where is that drive pulling you?", "where could a little more passion or courage help?"],
  Water: ["what are those feelings telling you?", "what would change if you let yourself feel this fully?"],
  Air:   ["what would an honest, clear look show you?", "what thought or conversation is waiting to be had?"],
  Earth: ["what practical step would ground this?", "what would help this take root in daily life?"],
};
function summaryQuestions(entries, lens) {
  const n = entries.length;
  const { themes, topEl, els, majors, revs } = patternParts(entries);
  const sets = themeSets(entries);
  const lower = (q) => q[0].toLowerCase() + q.slice(1);
  const kw = (e) => (filled(keywordsFor(e.card, e.reversed))[0] || "").toLowerCase();
  // Every question is one plain sentence, with how strongly it belongs to
  // this spread (how many cards stand behind it).
  const whole = [];
  // idx: the cards that raised it, shown above the question as a meter of
  // how strongly it runs through the spread (1 to 5 pips), in place of "3 of the 5 cards".
  const ask = (q, score, idx) => whole.push({ q, score, idx });

  // The two cards most strongly linked, and the question their shared tag
  // raises: "Imagination and choice: what choice are you circling…?"
  const linked = connectedIdeas(entries, 3);
  let bridge = null;
  connectedIdeas(entries, 3, true).forEach((xs, i) => xs.forEach((l) => {
    if (l.tag && (!bridge || l.score > bridge.score)) bridge = { i, j: l.with, tag: l.tag, score: l.score };
  }));
  if (bridge) {
    const { i, j, tag } = bridge;
    // Each card's own keyword for what they share. When both cards have
    // one (and they differ), they lead: "Imagination and choice: …".
    // Otherwise the shared idea leads ("Choosing: …"), with pips for the
    // cards that speak of it.
    const word = (e) => (filled(keywordsFor(e.card, e.reversed)).find((k) => linkTagsOf(k).includes(tag)) || "").toLowerCase();
    const [w1, w2] = [word(entries[i]), word(entries[j])];
    const idx = whichCards(entries, (e) => {
      const { ideas } = ideasFor(e.card, e.reversed);
      return [...filled(keywordsFor(e.card, e.reversed)), ...ideas].some((x) => linkTagsOf(x).includes(tag));
    });
    const q = w1 && w2 && w1 !== w2
      ? `${cap(w1)} and ${w2}: ${lower(LINK_TEXT[tag][1])}`
      : `${cap(LINK_TEXT[tag][0])}: ${lower(LINK_TEXT[tag][1])}`;
    ask(q, 10, idx);
    bridge.themes = themesOf(q);
  }

  // The lens's challenge and advice, in the card's own words.
  const placeAt = (p) => (lens ? lens.places.indexOf(p) : -1);
  const ci = placeAt("challenge"), ai = placeAt("advice");
  if (ci >= 0) ask(`Where is ${phrases(entries[ci].card, entries[ci].reversed).c} asking the most of you right now?`, 8, [ci]);
  if (ai >= 0) {
    ask(`What would it look like this week to ${phrases(entries[ai].card, entries[ai].reversed).a}?`, 8, [ai]);
  } else if (n >= 2) {
    // No advice place: the first and last cards' advice, side by side.
    const [a1, a2] = [entries[0], entries[n - 1]].map((e) => (e.card.inReading || {})[e.reversed ? "reversedAdvice" : "advice"] || (e.card.inReading || {}).advice);
    // Short advice reads as a real either/or; long advice would bury it,
    // so the cards' key words stand in.
    // A hard key word ("self-doubt", "delays") is no path to choose.
    const hard = (k) => linkTagsOf(k).some((t) => HARD_TAGS.includes(t)) || themesOf(k).includes("shadow")
      || /delay|setback|obstacle|unfinished|restless|hesitat/.test(k);
    const short = (x) => x && x.split(/\s+/).length <= 7 && !/[;,]/.test(x.replace(/[.;\s]+$/, ""));
    if (a1 && a2 && a1 !== a2) {
      if (short(a1) && short(a2)) ask(`Is it time to ${a1.replace(/[.;\s]+$/, '')}, or to ${a2.replace(/[.;\s]+$/, '')}?`, 6, [0, n - 1]);
      else if (kw(entries[0]) && kw(entries[n - 1]) && kw(entries[0]) !== kw(entries[n - 1]) && !hard(kw(entries[0])) && !hard(kw(entries[n - 1]))) ask(`Is it time for ${kw(entries[0])}, or for ${kw(entries[n - 1])}?`, 6, [0, n - 1]);
    }
  }

  themes.slice(0, 3).forEach((t) => {
    if (bridge && bridge.themes.includes(t)) return;   // already asked, by the two linked cards
    const idx = whichCards(entries, (e, i) => sets[i].has(t));
    const what = t === "heart" ? "the heart" : THEME_TEXT[t][0].toLowerCase();
    if (idx.length < n || n <= 3) ask(`${cap(what)}: ${lower(THEME_TEXT[t][2])}`, idx.length * 2 + (idx.length === n ? 1 : 0), idx);
  });
  const t = tensionsOf(entries)[0];
  if (t) ask(cap(t.ask), 5, t.cards);
  if (n >= 3) {
    // By the first and last cards' key words ("How could conflict lead to teamwork?").
    const [f0, fN] = [kw(entries[0]), kw(entries[n - 1])];
    if (f0 && fN && f0 !== fN) ask(`How could ${f0} lead to ${fN}?`, 4, [0, n - 1]);
  }
  if (topEl && els[topEl] >= 2) {
    const idx = whichCards(entries, (e) => elementFor(e.card) === topEl);
    ask(`${topEl}: ${ELEMENT_ASK[topEl][0]}`, idx.length * 1.5, idx);
  }
  const missing = Object.keys(ELEMENT_ASK).filter((x) => !els[x]);
  if (n >= 4 && missing.length === 1) ask(`No ${missing[0]}: ${ELEMENT_ASK[missing[0]][1]}`, 3, entries.map((_, i) => i));   // every card lacks it
  if (majors >= 2 && majors >= Math.ceil(n / 2)) {
    ask("Major Arcana: what larger lesson is this chapter teaching?", majors * 1.5, whichCards(entries, (e) => isMajorCard(e.card)));
  }
  if (revs && revs >= Math.ceil(n / 2)) {
    ask("Reversed: what is still forming, and needs time rather than pressure?", revs * 1.5, whichCards(entries, (e) => e.reversed));
  }
  // Two figures facing each other.
  const nameOf = (i) => (lens ? placeName(lens, i, entries[i]) : entries[i].label || "");
  const f = entries.map(facingOf);
  const meet = f.findIndex((d, i) => d === "right" && f[i + 1] === "left");
  if (meet >= 0 && nameOf(meet) && nameOf(meet + 1)) ask(`What are ${nameOf(meet)} and ${nameOf(meet + 1)} saying to each other?`.replace(/ The /g, " the "), 5, [meet, meet + 1]);

  // The cards' own questions join the same list, scored by how many of the
  // other cards share their themes (keywords, key ideas, how they read),
  // plus one for this card's own connecting ideas. A question that touches
  // no other card scores low and rarely makes the cut.
  const rich = entries.map((e) => {
    const { ideas } = ideasFor(e.card, e.reversed);
    const { g, a, c } = phrases(e.card, e.reversed);
    return new Set([...filled(keywordsFor(e.card, e.reversed)), ...ideas, g, a, c].flatMap(themesOf));
  });
  entries.forEach((e, i) => {
    const mine = new Set(linked[i].flatMap(themesOf));
    filled(questionsFor(e.card, e.reversed)).slice(0, 1).forEach((q) => {   // each card asks one question
      const ts = themesOf(q);
      const others = rich.map((r, j) => j).filter((j) => j !== i && ts.some((t) => rich[j].has(t)));
      whole.push({ q, score: others.length * 2 + (ts.some((t) => mine.has(t)) ? 1 : 0), card: i, idx: [i, ...others] });
    });
  });

  // The strongest two, one list: a question whose themes were already
  // asked about drops back, and each card gives at most one of its own.
  const count = 2;
  const pool = whole.map((w, k) => ({ ...w, k, ts: themesOf(w.q) }));
  const picked = [], seen = new Set(), cardsUsed = new Set(), covered = new Set();
  while (picked.length < count) {
    let best = null, bestScore = -Infinity;
    pool.forEach((w) => {
      if (seen.has(w.q) || (w.card !== undefined && cardsUsed.has(w.card))) return;
      const s = w.score - (w.ts.length && w.ts.every((t) => covered.has(t)) ? 4 : 0);
      if (s > bestScore || (s === bestScore && w.k < best.k)) { best = w; bestScore = s; }
    });
    if (!best) break;
    picked.push(best);
    seen.add(best.q);
    if (best.card !== undefined) cardsUsed.add(best.card);
    best.ts.forEach((t) => covered.add(t));
  }
  // The most relevant on top: the question that runs through the most
  // cards first (its pips), the stronger score breaking a tie.
  picked.sort((x, y) => y.idx.length - x.idx.length || y.score - x.score);
  // Each question says what it asks straight away, without first naming
  // its theme ("Healing: what in you…?" reads "What in you…?").
  const plain = (q) => cap(q.replace(/^[^:?]{1,48}:\s+/, ""));
  return picked.map((w) => ({ q: plain(w.q), idx: w.idx, n }));
}
// The questions, in one box: for one card, its single one; for a spread,
// the two most related of the reading's and the cards' questions together.
function fillSummaryAsks(box, entries, lens) {
  // One card: its single question, on one line, as on its page.
  if (entries.length === 1) return fillQuestions(box, questionsFor(entries[0].card, entries[0].reversed));
  box.classList.remove("ask-one");
  const qs = summaryQuestions(entries, lens);
  box.innerHTML = "";
  box.hidden = !qs.length;
  const ul = el("ul");
  // Each question numbered in small Roman numerals (i., ii., …) in gold.
  const ROMAN = ["i", "ii", "iii", "iv", "v"];
  qs.forEach((q, k) => {
    const li = el("li");
    li.append(el("span", "ask-num", `${ROMAN[k] || k + 1}.`), typeof q === "string" ? q : q.q);
    ul.append(li);
  });
  // The title between two small ornaments: ─ ✦ ─  The reading asks  ─ ✦ ─
  const title = el("p", "asks-title");
  const orn = () => { const o = el("span", "asks-orn", "─ ✦ ─"); o.setAttribute("aria-hidden", "true"); return o; };
  title.append(orn(), el("span", "", "The reading asks"), orn());
  box.append(title, ul);
}

// Buttons that belong together stay one line each, all at the same size:
// the text shrinks together until the longest one fits.
// keepHeight: the line keeps its full height while its text shrinks, so the box around it doesn't move.
function fitOneLine(buttons, keepHeight = false) {
  const fit = () => {
    if (!buttons[0] || !buttons[0].isConnected) return;
    buttons.forEach((b) => { b.style.fontSize = ""; if (keepHeight) b.style.height = b.style.lineHeight = ""; });
    const heights = keepHeight ? buttons.map((b) => b.getBoundingClientRect().height) : [];
    const base = parseFloat(getComputedStyle(buttons[0]).fontSize);
    let k = 1;
    buttons.forEach((b) => {
      const cs = getComputedStyle(b);
      const room = b.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const need = b.scrollWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      if (need > room && room > 0) k = Math.min(k, room / need);
    });
    if (k < 1) buttons.forEach((b, i) => {
      b.style.fontSize = `${Math.max(10, Math.floor(base * k * 0.98 * 2) / 2)}px`;
      if (keepHeight) b.style.height = b.style.lineHeight = `${heights[i]}px`;
    });
  };
  requestAnimationFrame(fit);
  document.fonts?.ready.then(fit);
  const ro = new ResizeObserver(fit);
  ro.observe(buttons[0]);
}

// A pattern found in certain cards can be tapped to light them up.
function threadable(node, cards, head) {
  if (!cards || !cards.length) return;
  node.dataset.cards = cards.join(",");
  node.dataset.head = head || "";
  node.tabIndex = 0;
  node.setAttribute("role", "button");
  node.setAttribute("aria-pressed", "false");
}

function listItems(items) {
  const ul = el("ul");
  items.forEach(({ head, place, tag, text, ideas, sub, sight, cards }) => {
    const li = el("li");
    threadable(li, cards, head);
    // A stacked entry (it carries a place): one heading line, left-aligned,
    // with the place small above-left of the name and a tag after it; the
    // text below at full width, beside a gold hairline.
    if (place != null) {
      li.classList.add("stack-entry");
      const top = el("div", "stack-head");
      if (place) top.append(el("span", "stack-place", place));
      top.append(el("strong", "", head));
      if (tag) top.append(el("span", "stack-tag", tag));
      li.append(top);
      // A card's gaze: framed as on its page, its sightline picture first.
      if (sight) { li.classList.add("gaze-entry"); li.append(sightSvg(sight)); }
      if (text) li.append(el("p", "stack-text", text));
      ul.append(li);
      return;
    }
    // A card's entry (it carries an ideas list, even an empty one): the name
    // hangs in its own column on two lines, its line and ideas beside it.
    const entry = Array.isArray(ideas);
    let body = li;
    if (entry) {
      // Its turn in the wave (the name, its gold words and the hairline
      // glint all take it from here).
      li.style.setProperty("--i", ul.querySelectorAll(".card-entry").length);
      li.classList.add("card-entry");
      body = el("div", "entry-body");
      warmWhenSeen(ul);
    }
    if (head) {
      const name = el("strong");
      if (entry) {
        const m = head.match(/^(.+? of|The) (.+)$/);
        // "The" and "of" in white, the rest of the name in gold.
        const first = !m ? [] : m[1] === "The" ? [el("span", "name-small", "The")]
          : [m[1].slice(0, -3) + " ", el("span", "name-small", "of")];
        if (m) name.append(...first, el("br"), el("span", "nowrap", m[2])); else name.textContent = head;
      } else name.textContent = head;
      li.append(name);
    }
    if (entry) li.append(body);
    if (text && entry) {
      // The card's line: its first half gold, warming in a wave like the
      // key ideas on the card page (same split, ideaLead).
      const [lead, rest] = ideaLead(text);
      const line = el("span", "entry-line");
      if (lead) {
        line.append(el("span", "entry-lead", lead), rest ? " " : "");
      }
      line.append(rest);
      body.append(line);
    } else if (text) body.append(el("span", "", text));
    // ideas: the card's key ideas that connect to the rest of the reading
    // (Plain strings, or { x, cards, head }: an idea that links to another
    // card; tapping it draws the thread between the two cards.)
    if (ideas && ideas.length) {
      const box = el("span", "summary-ideas");
      ideas.forEach((d) => {
        const one = el("span", "summary-idea", typeof d === "string" ? d : d.x);
        if (d.cards) threadable(one, d.cards, d.head);
        box.append(one);
      });
      body.append(box);
    }
    if (sub) body.append(el("em", "summary-q", sub));
    // A thin rail over the hairline, for the glint that runs down it.
    if (entry) {
      const rail = el("i", "entry-rail");
      rail.setAttribute("aria-hidden", "true");
      body.append(rail);
    }
    ul.append(li);
  });
  return ul;
}

// The gold half sentences start their warm wave once the list is scrolled to.
function warmWhenSeen(ul) {
  if (ul.dataset.warm) return;
  ul.dataset.warm = "1";
  if (!("IntersectionObserver" in window)) { ul.classList.add("ki-seen"); return; }
  const io = new IntersectionObserver((seen) => {
    if (!seen.some((e) => e.isIntersecting)) return;
    ul.classList.add("ki-seen");
    io.disconnect();
  }, { threshold: 0.3 });
  io.observe(ul);
}

function listSection(title, items, cls) {
  const sec = el("section", `summary-part${cls ? ` ${cls}` : ""}`);
  sec.append(el("p", "asks-title", title));
  // The cards' gazes side by side in one row (three in view, the rest a
  // sideways scroll), then the lines about pairs and the whole row.
  const row = items.filter((t) => t.sight), rest = items.filter((t) => !t.sight);
  if (row.length) {
    const ul = listItems(row);
    ul.classList.add("gaze-row");
    sec.append(ul);
  }
  if (rest.length) sec.append(listItems(rest));
  return sec;
}

// A symbol, drawn on a small canvas so every one comes out the same size
// and in the very middle, whatever font it comes from: it is measured by
// its ink (not the font's box), scaled so its longer side fills the same
// share of the square, and centred on that ink. The Noto symbol fonts
// (index.html) give the phone and the computer the same shapes.
const GLYPH_FONT = '"Noto Sans Symbols", "Noto Sans Symbols 2", "Noto Sans Math", "Segoe UI Symbol", "Apple Symbols", serif';
const GLYPH_PX = 120;    // the canvas's own pixels (sharp at 3× on a phone)
const GLYPH_FILL = .5;   // the ink's longer side, as a share of the square
// glow (0 to 1): a warm halo drawn into the canvas once, so it costs
// nothing as the symbol moves.
function glyphCanvas(ch, glow = 0) {
  const c = el("canvas", "glyph-canvas");
  c.width = c.height = GLYPH_PX;
  const draw = () => {
    const x = c.getContext("2d");
    x.font = `100px ${GLYPH_FONT}`;
    const m = x.measureText(ch);
    const w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
    const h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
    if (!w || !h) return;
    const s = Math.min(GLYPH_FILL * GLYPH_PX / Math.max(w, h), 3);
    const mid = GLYPH_PX / 2;
    x.clearRect(0, 0, GLYPH_PX, GLYPH_PX);
    x.fillStyle = "#c9a96e";
    if (glow) { x.shadowColor = `rgba(255, 190, 90, ${.35 + .55 * glow})`; x.shadowBlur = 4 + 18 * glow; }
    x.setTransform(s, 0, 0, s,
      mid - s * (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2,
      mid + s * (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
    x.fillText(ch, 0, 0);
  };
  document.fonts.load(`100px ${GLYPH_FONT}`, ch).then(draw, draw);
  return c;
}

// A section from part(): small tiles in a grid (one per card, lined up
// like the row of cards, when perCard), or plain list lines.
function partSection(p, cardCols) {
  if (p.compass) return compassSection(p);
  if (p.orbit) return orbitSection(p);
  if (p.mirror) return mirrorSection(p);
  if (!p.tiles) return listSection(p.title, p.items, p.cls);
  const sec = el("section", `summary-part tile-part${p.cls ? ` ${p.cls}` : ""}`);
  sec.append(el("p", "asks-title", p.title));
  // Per card: one column per card, like the row of cards. Otherwise tiles
  // share the full width in balanced rows (1, 2, 3 across; 4 → 2 + 2,
  // 5 → 3 + 2); a fixed count (the four elements) sets its own columns.
  // wrap: a tile's lines may wrap (for longer pairs like card names).
  const grid = el("div", `tiles${p.perCard ? " per-card" : p.cols ? " wide" : ""}${p.wrap ? " wrap" : ""}`);
  if (p.perCard) grid.style.setProperty("--cols", cardCols);
  const tiles = [];
  // Lays out the first k tiles (the rest hidden). A short last row
  // (5 → 3 + 2) stretches to the full width: the grid gets per × left
  // columns, each tile spans `left` of them, the last row's `per`.
  const layout = (k) => {
    tiles.forEach((tile, i) => (tile.hidden = i >= k));
    if (p.perCard) return;
    const per = p.cols || (k <= 3 ? k : Math.ceil(k / Math.ceil(k / 3)));
    const left = k % per;
    grid.style.setProperty("--per", per);
    grid.style.gridTemplateColumns = left ? `repeat(${per * left}, minmax(0, 1fr))` : "";
    tiles.forEach((tile, i) => (tile.style.gridColumn = left ? `span ${i >= k - left ? per : left}` : ""));
  };
  p.items.forEach((t) => {
    const tile = el("div", `tile${t.tone ? ` ${t.tone}` : ""}`);
    tiles.push(tile);
    if (t.top) tile.append(el("span", "tile-top", t.top));
    const main = el("span", "tile-main", t.n != null ? cap(String(t.main)) : t.main);
    // Its glyph, above the word: a symbol, never a coloured emoji (︎).
    if (t.glyph) {
      const g = el("span", "tile-glyph");
      g.append(glyphCanvas(t.glyph));
      g.setAttribute("aria-hidden", "true");
      main.prepend(g);
    }
    tile.append(main);
    // The count as pips, one for each card it is found in (a ring for none).
    // (Not on Symbols tiles, which keep to the symbol and its word.)
    if (t.n != null && !p.side) {
      const pips = el("span", "tile-pips", t.n ? Array(t.n).fill("●").join("\u200b") : "○");
      pips.setAttribute("aria-label", `in ${t.n} card${t.n === 1 ? "" : "s"}`);
      tile.append(pips);
    }
    if (t.note) tile.append(el("span", "tile-note", t.note));
    // side: glyph, name, pips and word sit together on the left, and the
    // meaning wraps around them, from beside them to under them.
    if (p.side) {
      const head = el("div", "tile-head");
      head.append(...[...tile.children]);
      tile.append(head);
    }
    // inside: the tip shows in full inside the tile, not in a bubble.
    if (t.sight && p.inside) tile.prepend(sightSvg(t.sight));
    if (t.tip && p.inside) tile.append(el("span", "tile-full", t.tip));
    else if (t.tip) { tile.dataset.tip = t.tip; tile.setAttribute("aria-description", t.tip); }
    threadable(tile, t.cards, [t.top, t.n, t.main].filter((x) => x != null && x !== "").join(" "));
    grid.append(tile);
  });
  sec.append(grid);
  // The tiles wait, then rise in one by one when the grid scrolls into view.
  tiles.forEach((tile, i) => tile.style.setProperty("--i", i % 6));
  grid.classList.add("tiles-wait");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((seen) => {
      if (!seen.some((e) => e.isIntersecting)) return;
      grid.classList.add("tiles-seen");
      io.disconnect();
    }, { threshold: 0.15 });
    io.observe(grid);
  } else grid.classList.add("tiles-seen");
  // show: only the first few tiles, the rest behind "All 9 symbols".
  const show = p.show && p.items.length > p.show ? p.show : p.items.length;
  layout(show);
  if (show < p.items.length) {
    const more = el("button", "link small gold list-more tiles-more");
    const set = (open) => {
      layout(open ? p.items.length : show);
      more.textContent = open ? "Fewer ▴" : `All ${p.items.length} ${p.title.toLowerCase()} ▾`;
      more.setAttribute("aria-expanded", open);
    };
    more.addEventListener("click", () => { set(more.getAttribute("aria-expanded") !== "true"); placeAsksSoon(); });
    set(false);
    sec.append(more);
  }
  if (p.legend) sec.append(el("p", "tile-legend", p.legend));
  if (p.list && p.list.length) {
    const ul = listItems(p.list);
    sec.append(ul);
    // fold: show only the first few lines, the rest behind "See all".
    if (p.fold && p.list.length > p.fold) {
      const rest = [...ul.children].slice(p.fold);
      const more = el("button", "link small gold list-more");
      const set = (open) => {
        rest.forEach((li) => (li.hidden = !open));
        more.textContent = open ? "Show fewer ▴" : `See all ${p.list.length} ▾`;
        more.setAttribute("aria-expanded", open);
      };
      more.addEventListener("click", () => { set(more.getAttribute("aria-expanded") !== "true"); placeAsksSoon(); });
      set(false);
      sec.append(more);
    }
  }
  return sec;
}
// ── The elements' compass ───────────────────────────────
// The old square of the elements: each sits between two qualities.
// Fire and Air act, Water and Earth hold; Fire and Earth are firm,
// Air and Water flow. Each card pulls a star toward its element's corner,
// so where the star rests is where the reading leans; its name and line
// say what that lean means for you.
const COMPASS_AT = { Fire: [-1, 1], Air: [1, 1], Water: [1, -1], Earth: [-1, -1] };   // x: firm → flow, y: hold → act
const COMPASS_READS = [   // by the star's direction (degrees, 0 = flow, 90 = act)
  { at: 90, name: "The Rising Sky", line: "You are all reach and motion: thinking, wanting, doing. What in you is asking to rest?" },
  { at: 45, name: "The Open Air", line: "Your mind leads: you are weighing, naming and seeing clearly. Let your heart catch up." },
  { at: 0, name: "The Mist", line: "You are flowing: imagining, feeling, linking one thing to the next. Little in you holds a firm shape yet." },
  { at: -45, name: "The Deep Well", line: "Your feelings lead: you are turned inward, listening to what moves underneath." },
  { at: -90, name: "The Quiet Garden", line: "You are holding and tending: patient, open, letting things grow at their own pace." },
  { at: -135, name: "The Mountain", line: "Your body and your work lead: you are steady and building. Ask whether steady has become stuck." },
  { at: 180, name: "The Forge", line: "You are shaping: will pressed into matter, firm choices, hard work. Little in you is flowing." },
  { at: 135, name: "The Kindled Flame", line: "Your will leads: drive, courage and desire burn bright in you. Watch what they burn through." },
];
const COMPASS_STILL = { name: "The Still Point", line: "Your four sides are in balance: no one part of you is louder than the rest." };

function compassReading(items) {
  const total = items.reduce((s, t) => s + t.n, 0) || 1;
  let x = 0, y = 0;
  items.forEach((t) => { x += COMPASS_AT[t.main][0] * t.n; y += COMPASS_AT[t.main][1] * t.n; });
  x /= total * Math.SQRT2; y /= total * Math.SQRT2;   // a corner sits on the unit circle
  const r = Math.hypot(x, y);
  if (r < 0.2) return { x, y, r, ...COMPASS_STILL, pull: "" };
  const deg = Math.atan2(y, x) * 180 / Math.PI;
  const off = (a) => Math.abs(((deg - a + 540) % 360) - 180);
  const best = COMPASS_READS.reduce((a, b) => (off(b.at) < off(a.at) ? b : a));
  return { x, y, r, ...best, pull: r > 0.55 ? "a strong pull" : "a gentle pull" };
}

// Themes as an orbit: the strongest theme at the centre, the others on a
// faint circle, slowly going round it. Every theme
// keeps its symbol and its own motion (style.css, .orb[data-theme]); tap
// one to light its cards. Rises in when scrolled to, and the turning
// pauses off screen or while a theme is lit, so the phone stays smooth.
// Mirrors & tensions, with no boxes: the pairs sit side by side, one
// column each: one name, a small diamond, the other name, the note under it.
function mirrorSection(p) {
  const sec = el("section", "summary-part mirror-part");
  sec.append(el("p", "asks-title", p.title));
  const axis = el("div", "mirror-axis");
  p.items.forEach((t) => {
    const row = el("div", "mirror-row");
    if (t.top) row.append(el("span", "mirror-top", t.top));
    const [a, b = ""] = String(t.main).split(/\s*↔\s*/);
    const pair = el("div", "mirror-pair");
    const gem = el("span", "mirror-gem");
    gem.setAttribute("aria-label", "against");
    pair.append(el("span", "mirror-a", a), gem, el("span", "mirror-b", b));
    row.append(pair);
    if (t.note) row.append(el("span", "mirror-note", t.note));
    threadable(row, t.cards, [t.top, t.main].filter(Boolean).join(" "));
    axis.append(row);
  });
  sec.append(axis);
  return sec;
}

function orbitSection(p) {
  const sec = el("section", "summary-part orbit-part");
  sec.append(el("p", "asks-title", p.title));
  const orbit = el("div", `orbit${p.items.length > 1 ? "" : " alone"}`);
  // How strongly each runs through the spread (its cards, against the
  // strongest), shown as how brightly its name and symbol glow.
  const most = Math.max(1, ...p.items.map((t) => t.n || 0));
  const orb = (t, cls) => {
    const o = el("div", `orb ${cls}`);
    if (t.theme) o.dataset.theme = t.theme;
    const glow = t.n ? t.n / most : 1;
    o.style.setProperty("--s", glow.toFixed(2));
    if (t.glyph) {
      const g = el("span", "orb-glyph");
      g.append(glyphCanvas(t.glyph, glow));
      g.setAttribute("aria-hidden", "true");
      o.append(g);
    }
    const name = el("span", "orb-name", t.main);
    if (t.n != null) name.setAttribute("aria-label", `${t.main}, in ${t.n} card${t.n === 1 ? "" : "s"}`);
    o.append(name);
    if (t.note) o.append(el("span", "orb-note", t.note));
    threadable(o, t.cards, [t.n, t.main].filter((x) => x != null).join(" "));
    return o;
  };
  const [core, ...moons] = p.items;
  if (moons.length) orbit.append(el("div", "orbit-ring"));
  orbit.append(orb(core, "orb-core"));
  if (moons.length) {
    const track = el("div", "orbit-track");
    // Each theme rides two movers, side to side and up and down, a
    // quarter-turn apart: together a circle, the theme upright.
    // --p spaces them evenly around it.
    moons.forEach((t, i) => {
      const slot = el("div", "orb-slot");
      slot.style.setProperty("--p", i / moons.length);
      slot.style.setProperty("--i", i + 1);
      const x = el("div", "orb-x"), y = el("div", "orb-y");
      y.append(orb(t, "orb-moon"));
      x.append(y);
      slot.append(x);
      track.append(slot);
    });
    orbit.append(track);
  }
  sec.append(orbit);
  orbit.classList.add("orbit-wait");
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((seen) => {
      const on = seen.some((e) => e.isIntersecting);
      if (on) orbit.classList.add("orbit-seen");
      orbit.classList.toggle("orbit-off", !on);
    }, { threshold: 0.1 }).observe(orbit);
  } else orbit.classList.add("orbit-seen");
  return sec;
}

function compassSection(p) {
  const NS = "http://www.w3.org/2000/svg";
  const s = (tag, attrs = {}, parent) => {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
    if (parent) parent.append(node);
    return node;
  };
  const C = 120, R = 62;   // centre, and the square's half-diagonal reach
  const read = compassReading(p.items);
  const sec = el("section", "summary-part compass-part");
  sec.append(el("p", "asks-title", p.title));
  const svg = s("svg", { viewBox: "0 0 240 240", class: "compass", role: "img",
    "aria-label": `Elements compass: ${p.items.map((t) => `${t.main} ${t.n}`).join(", ")}. ${read.name}.` });
  const defs = s("defs", {}, svg);
  const glow = s("radialGradient", { id: "compass-glow" }, defs);
  s("stop", { offset: "0", "stop-color": "#f3dca6", "stop-opacity": ".75" }, glow);
  s("stop", { offset: ".4", "stop-color": "#c9a96e", "stop-opacity": ".22" }, glow);
  s("stop", { offset: "1", "stop-color": "#c9a96e", "stop-opacity": "0" }, glow);

  // The slow outer ring: a double circle with its ticks, turning.
  const ring = s("g", { class: "compass-ring" }, svg);
  s("circle", { cx: C, cy: C, r: 112, class: "c-line" }, ring);
  s("circle", { cx: C, cy: C, r: 104, class: "c-line" }, ring);
  for (let i = 0; i < 72; i++) {
    const a = (i * 5) * Math.PI / 180, long = i % 9 === 0, r0 = long ? 101 : 104, r1 = long ? 115 : 108;
    s("line", { x1: C + r0 * Math.cos(a), y1: C + r0 * Math.sin(a), x2: C + r1 * Math.cos(a), y2: C + r1 * Math.sin(a), class: long ? "c-tick long" : "c-tick" }, ring);
  }
  // The inner, counter-turning ring of small stars.
  const inner = s("g", { class: "compass-inner" }, svg);
  s("circle", { cx: C, cy: C, r: 40, class: "c-faint" }, inner);
  for (let i = 0; i < 8; i++) {
    const a = (i * 45 + 22.5) * Math.PI / 180;
    s("circle", { cx: C + 40 * Math.cos(a), cy: C + 40 * Math.sin(a), r: 1.1, class: "c-dot" }, inner);
  }

  // The qualities, on the four sides.
  [["act", C, 30], ["hold", C, 216], ["firm", 26, C + 3], ["flow", 214, C + 3]].forEach(([w, x, y]) => {
    const t = s("text", { x, y, class: "c-quality", "text-anchor": "middle" }, svg);
    t.textContent = w;
  });

  // The square of the elements, and a ray from the centre to each one present.
  const at = (name, k = 1) => [C + COMPASS_AT[name][0] * R * k, C - COMPASS_AT[name][1] * R * k];
  s("polygon", { points: ["Fire", "Air", "Water", "Earth"].map((e) => at(e).join(",")).join(" "), class: "c-square" }, svg);
  p.items.forEach((t) => {
    if (!t.n) return;
    const [x, y] = at(t.main, 0.8);
    s("line", { x1: C, y1: C, x2: x, y2: y, class: "c-ray", "stroke-width": 0.5 + t.n * 0.45, "stroke-opacity": Math.min(0.9, 0.25 + t.n * 0.18) }, svg);
  });

  // Each element as its alchemical sign: a triangle up for Fire and Air
  // (barred for Air), down for Water and Earth (barred for Earth); larger
  // for every card it is in. Tap one to light its cards.
  p.items.forEach((t) => {
    const [x, y] = at(t.main);
    const g = s("g", { class: `c-el${t.n ? "" : " missing"}` }, svg);
    g.dataset.tip = t.tip;
    threadable(g, t.cards, t.main);
    const up = t.main === "Fire" || t.main === "Air";
    const h = 9 + Math.min(t.n, 4) * 2.2, w = h * 1.15, d = up ? -1 : 1;
    s("circle", { cx: x, cy: y, r: h + 4, class: "c-hit" }, g);
    s("polygon", { class: "c-glyph", points: [[x, y + d * h * 0.62], [x - w / 2, y - d * h * 0.38], [x + w / 2, y - d * h * 0.38]].map((q) => q.join(",")).join(" ") }, g);
    if (t.main === "Air" || t.main === "Earth") s("line", { class: "c-glyph-bar", x1: x - w * 0.36, x2: x + w * 0.36, y1: y + d * h * 0.06, y2: y + d * h * 0.06 }, g);
    const label = s("text", { x, y: y + (up ? h * 0.38 + 13 : -h * 0.38 - 7), class: "c-name", "text-anchor": "middle" }, g);
    label.textContent = t.n ? `${t.main} ${"•".repeat(t.n)}` : t.main;
  });

  // The star: where the cards' pulls come to rest. It rises from the centre.
  const sx = read.x * R * Math.SQRT2, sy = -read.y * R * Math.SQRT2;
  if (read.r >= 0.2) s("line", { x1: C, y1: C, x2: C + sx, y2: C + sy, class: "c-trail" }, svg);
  const home = s("g", { transform: `translate(${C} ${C})` }, svg);
  const star = s("g", { class: "c-star" }, home);
  star.style.setProperty("--sx", `${sx}px`);
  star.style.setProperty("--sy", `${sy}px`);
  s("circle", { r: 22, fill: "url(#compass-glow)", class: "c-halo" }, star);
  const pts = [];
  for (let i = 0; i < 16; i++) {
    const rr = i % 2 ? 2.4 : (i % 4 ? 5.5 : 9), a = (i * 22.5 - 90) * Math.PI / 180;
    pts.push(`${rr * Math.cos(a)},${rr * Math.sin(a)}`);
  }
  s("polygon", { points: pts.join(" "), class: "c-starshape" }, star);

  // The words sit on both sides of the chart: the name and the start of
  // the line on the left, the rest on the right, split so both sides hold
  // about the same amount (the name counts a little more, being larger).
  const words = read.line.split(" ");
  const nameLen = (read.name.length + (read.pull ? read.pull.length * 0.7 : 0)) * 1.2;
  const total = nameLen + read.line.length;
  let cut = 0, best = Infinity;
  for (let i = 0; i <= words.length; i++) {
    const left = nameLen + words.slice(0, i).join(" ").length;
    const diff = Math.abs(total - 2 * left);
    if (diff < best) { best = diff; cut = i; }
  }
  const leftSide = el("div", "compass-side left");
  const name = el("p", "compass-name", read.name);
  if (read.pull) name.append(el("span", "compass-pull", ` · ${read.pull}`));
  leftSide.append(name, el("p", "compass-line", words.slice(0, cut).join(" ")));
  const rightSide = el("div", "compass-side right");
  rightSide.append(el("p", "compass-line", words.slice(cut).join(" ")));
  const row = el("div", "compass-row");
  row.append(leftSide, svg, rightSide);
  sec.append(row);
  return sec;
}

// Re-place the question box once a section's height changed (see openSummary).
let placeAsksSoon = () => {};

// A tile's tip (data-tip): what it means, in a small bubble above it.
// With a mouse it shows on hover; on a phone a tap shows it (tap again,
// or anywhere else, to hide it). Scrolling hides it.
const tileTip = (() => {
  let bubble = null, on = null, touch = false;
  const hide = () => { if (bubble) bubble.hidden = true; on = null; };
  const show = (node) => {
    if (!bubble) { bubble = el("div", "tile-tip"); bubble.setAttribute("role", "tooltip"); document.body.append(bubble); }
    bubble.textContent = node.dataset.tip;
    bubble.hidden = false;
    on = node;
    const r = node.getBoundingClientRect(), b = bubble.getBoundingClientRect();
    const x = Math.min(Math.max(8, r.left + r.width / 2 - b.width / 2), innerWidth - b.width - 8);
    const y = r.top - b.height - 8 >= 8 ? r.top - b.height - 8 : r.bottom + 8;
    bubble.style.left = `${x}px`;
    bubble.style.top = `${y}px`;
  };
  document.addEventListener("pointerdown", (ev) => { touch = ev.pointerType !== "mouse"; }, true);
  document.addEventListener("pointermove", (ev) => {
    if (ev.pointerType !== "mouse") return;
    const t = ev.target.closest && ev.target.closest("[data-tip]");
    if (t && t !== on) show(t); else if (!t && on) hide();
  }, { passive: true });
  document.addEventListener("pointerout", (ev) => { if (ev.pointerType === "mouse" && on && !ev.relatedTarget) hide(); });
  document.addEventListener("click", (ev) => {
    if (!touch) return;
    const t = ev.target.closest("[data-tip]");
    if (t && t !== on) show(t); else hide();
  });
  document.addEventListener("focusin", (ev) => { const t = ev.target.closest && ev.target.closest("[data-tip]"); if (t && !touch) show(t); });
  document.addEventListener("focusout", () => { if (!touch) hide(); });
  document.addEventListener("scroll", hide, true);
  addEventListener("resize", hide);
  return { hide };
})();

// A golden thread through the lit cards of a row: a gentle arc from one
// card's centre to the next, drawn over the row in an SVG of its own.
const SVG_NS = "http://www.w3.org/2000/svg";
function drawThread(box, targets, lit, animate) {
  box.querySelectorAll(":scope > .thread-svg").forEach((s) => s.remove());
  if (lit.length < 2) return;
  const r = box.getBoundingClientRect();
  if (!r.width) return;
  // Each star sits a little above or below its card's centre, so the line
  // zig-zags like a real constellation instead of running flat.
  const SWAY = [-0.2, 0.14, -0.08, 0.22, -0.16, 0.06, -0.22, 0.16];
  const pts = lit.map((i, k) => {
    const b = targets[i].getBoundingClientRect();
    return [b.left - r.left + b.width / 2, b.top - r.top + b.height * (0.5 + SWAY[k % SWAY.length])];
  });
  // A constellation: straight hairlines from star to star, as on a sky chart.
  const d = pts.map(([x, y], k) => `${k ? "L" : "M"}${x},${y}`).join(" ");
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("class", "thread-svg");
  svg.setAttribute("viewBox", `0 0 ${r.width} ${r.height}`);
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS(SVG_NS, "path");
  path.setAttribute("d", d);
  svg.append(path);
  const node = (tag, attrs, cls) => {
    const n = document.createElementNS(SVG_NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (cls) n.setAttribute("class", cls);
    return n;
  };
  // Stardust: a few faint specks scattered near each line.
  for (let k = 1; k < pts.length; k++) {
    const [x0, y0] = pts[k - 1], [x1, y1] = pts[k];
    for (let j = 0; j < 4; j++) {
      const t = 0.15 + Math.random() * 0.7;
      const dust = node("circle", {
        cx: x0 + (x1 - x0) * t + (Math.random() - 0.5) * 14,
        cy: y0 + (y1 - y0) * t + (Math.random() - 0.5) * 14,
        r: 0.6 + Math.random() * 0.8,
      }, "dust");
      dust.style.animationDelay = `${(-Math.random() * 3).toFixed(2)}s`;
      svg.append(dust);
    }
  }
  // A four-pointed star at each card, twinkling at its own pace.
  const S = 9, s = 1.8;
  const ray = `M0,${-S} L${s},${-s} L${S},0 L${s},${s} L0,${S} L${-s},${s} L${-S},0 L${-s},${-s} Z`;
  pts.forEach(([x, y]) => {
    const g = node("g", { transform: `translate(${x},${y})` });
    const inner = node("g", {}, "star");
    inner.style.animationDelay = `${(-Math.random() * 3).toFixed(2)}s`;
    inner.append(node("path", { d: ray }), node("circle", { r: 2.4 }));
    g.append(inner);
    svg.append(g);
  });
  box.append(svg);
  if (animate && !calm) {
    const len = path.getTotalLength();
    path.style.strokeDasharray = len;
    path.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }],
      { duration: 500 + 140 * pts.length, easing: "cubic-bezier(.4,0,.2,1)" });
    [...svg.querySelectorAll(":scope > g")].forEach((g, k) => g.animate(
      [{ opacity: 0 }, { opacity: 1 }],
      { duration: 300, delay: k * 140, fill: "backwards", easing: "ease-out" }));
  }
}

// ── Ideas that connect ──────────────────────────────────
// Links between cards use their own, narrower tags than THEMES (which name
// and colour the reading): "grief" and "romance" rather than one broad
// "heart", so two cards only meet over something they really share.
// A word ending in * is a stem ("heal*": heal, healing, healed); any other
// is matched as a whole word, so "rest" can't be found inside "restless".
// "-" inside a word stands for a space or a hyphen.
const LINK_TAGS = {
  romance:     "romance romantic attraction lover lovers partner* falling* union relationship* soulmate*",
  selfLove:    "self-love self-care self-worth self-respect worth worthiness self-compassion",
  compassion:  "compassion* empath* kindness kind gentle* tender* warmth",
  feelings:    "emotion* feeling* feelings heart* intimacy",
  grief:       "grief griev* heartache heartbreak sorrow* loss pain painful hurt* disappoint* regret* mourn* wound*",
  healing:     "heal heals healed healing healer recover* restor* mend* repair*",
  hope:        "hope* optimis* faith new-dawn dawn",
  fear:        "fear* anxi* worry worries worrying dread nightmare* panic*",
  doubt:       "doubt* self-doubt hesitat* uncertain* insecur* indecis*",
  rest:        "rest resting pause* recharg* replenish* sleep*",
  patience:    "patience patient* waiting wait delay* slow* timing pace",
  peace:       "peace* calm* serenity serene quiet* stillness tranquil* mindful*",
  solitude:    "solitude alone withdraw* retreat* isolat* privat* hermit* lonel*",
  inward:      "inner inward* reflect* contemplat* introspect* soul-search*",
  intuition:   "intuition* intuitive instinct* gut psychic* sixth inner-knowing",
  dreams:      "dream* imagin* fantas* illusion* wishful daydream*",
  spirit:      "spiritu* sacred divine higher meditat* prayer*",
  wisdom:      "wisdom wise lesson* learn* study* studying teach* mentor* guidance advice",
  truth:       "truth* honest* integrity authentic* sincer*",
  clarity:     "clarity clear* fog* confus* insight*",
  justice:     "fair* justice accountab* consequence* karma law* responsib*",
  choice:      "choice* choos* decid* decision* option* crossroad* weigh*",
  plans:       "plan* planning goal* strateg* long-term foresight direction purpose*",
  beginnings:  "begin* start* fresh seed* potential opportunit* new-start new-beginning*",
  endings:     "end ending* endings closure finish* complet* leav* walk-away walking-away moving-on",
  lettingGo:   "letting-go let-go release* surrender* detach* loosen*",
  change:      "change* transform* transition* shift* rebirth cycle* evolv*",
  upheaval:    "sudden* unexpected upheaval shock* breakthrough* revelation* collapse* chaos",
  courage:     "courage* brave* bold* risk* dare* daring",
  resilience:  "strength strong* resilien* persever* endur* persist* stamina",
  drive:       "action* energy energetic momentum motivat* drive* fast speed* movement swift*",
  passion:     "passion* desire* fire enthusias* excite* excitement inspir* spark*",
  power:       "control* power* authority dominan* command* leader* leadership",
  discipline:  "discipline* routine* habit* diligen* consisten* steady steadi* commitment* commit*",
  work:        "work* skill* career* craft* effort* job* practice* master* apprentic*",
  money:       "money financ* income wealth* abundance prosper* invest* saving* material* business*",
  generosity:  "generos* receiv* charit* sharing share* gift* giving-back giving-and",
  security:    "secur* stabil* stable safe* safety foundation* ground* grounded",
  home:        "home* family famil* roots heritage legacy inherit* children",
  past:        "past memor* nostalg* childhood inner-child old return* returning",
  community:   "community friend* friendship* team* teamwork collaborat* cooperat* belong* group*",
  joy:         "joy* happi* fun play* playful delight* celebrat* milestone*",
  success:     "success* recognition victor* win wins winning achiev* reward* acknowledg* pride proud",
  confidence:  "confiden* self-assur* self-belief self-trust",
  freedom:     "freedom free independen* liberat*",
  adventure:   "adventur* travel* journey* explor* horizon* curio* discover* seek*",
  conflict:    "conflict* compet* argument* tension* struggle* fight* battle* rival*",
  boundaries:  "boundar* protect* guard* defen* limit limits limiting",
  words:       "word* speak* voice* communicat* conversation* news message* listen*",
  mind:        "mind minds mindset thought* think* mental* overthink* logic* reason* intellect* idea ideas",
  stuck:       "stuck trap* restrict* helpless* victim* cage* stagnat* bound",
  balance:     "balanc* harmon* moderat* temperance middle juggl* priorit* align*",
  deception:   "decept* lie lies secret* hidden trick* manipulat* dishonest* betray*",
  burden:      "burden* overwhelm* exhaust* weary weariness tired burnout carry* carrying",
  content:     "content* satisf* enough gratitude grateful enjoy* comfort* pleasure* luxur*",
  apathy:      "apathy apathetic boredom bored dissatisf* discontent* overlook* stagnant",
  body:        "nature natural body health* physical* earth* earthy",
  creativity:  "creativ* art* artist* express* expression*",
  nurture:     "nurtur* care caring mother* tend tending tended fertil*",
  growth:      "growth grow* progress* develop* expand* expansion",
  acceptance:  "accept* embrac* allow*",
  forgiveness: "forgiv* reconcil* amends",
  patterns:    "pattern* addict* attachment* obsess* compuls* tempt* shadow*",
  trust:       "trust*",
};
const LINK_TAG_RE = Object.fromEntries(Object.entries(LINK_TAGS).map(([t, words]) => {
  const alts = words.split(/\s+/).map((w) => {
    const stem = w.endsWith("*");
    const body = (stem ? w.slice(0, -1) : w).replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/-/g, "[ -]");
    return stem ? `${body}[a-z'-]*` : body;
  });
  return [t, new RegExp(`(?<![a-z])(?:${alts.join("|")})(?![a-z])`, "i")];
}));
const linkTagsOf = (text) => Object.keys(LINK_TAG_RE).filter((t) => LINK_TAG_RE[t].test(text));

// How rare each tag is across the deck: a tag on few card sides says more
// when two cards share it than one on many. log2(sides / sides with it).
let linkWeights = null;
function linkWeight(t) {
  if (!linkWeights) {
    const seen = {};
    let sides = 0;
    CARDS.forEach((c) => [false, true].forEach((rev) => {
      sides++;
      const { ideas } = ideasFor(c, rev);
      new Set([...filled(keywordsFor(c, rev)), ...ideas].flatMap(linkTagsOf)).forEach((x) => { seen[x] = (seen[x] || 0) + 1; });
    }));
    linkWeights = Object.fromEntries(Object.keys(LINK_TAGS).map((x) => [x, Math.log2(sides / (seen[x] || 1))]));
  }
  return linkWeights[t] || 0;
}
// What two cards linked by a tag have in common: [topic, question].
// The topic follows a link ("— with The Lovers, on choosing"); the question
// is asked when two cards meet over the tag. Both point to the self first.
const LINK_TEXT = {
  romance:     ["love and partnership", "What do you hope to be given in love, and do you give it to yourself?"],
  selfLove:    ["how you treat yourself", "What would change if you treated yourself as someone worth caring for?"],
  compassion:  ["kindness", "Where could you be as gentle with yourself as you are with others?"],
  feelings:    ["feelings", "Which feeling have you been carrying without naming it?"],
  grief:       ["loss and hurt", "What loss is still asking to be felt, before it can soften?"],
  healing:     ["healing", "What in you is already mending, and how can you give it room?"],
  hope:        ["hope", "What small light are you willing to trust right now?"],
  fear:        ["fear", "Which of your fears is about now, and which is about a story you tell yourself?"],
  doubt:       ["doubt", "What would you do if you trusted your own judgement a little more?"],
  rest:        ["rest", "What would real rest look like for you this week?"],
  patience:    ["patience and timing", "What are you rushing that would ripen on its own?"],
  peace:       ["calm", "Where do you find the quiet that steadies you?"],
  solitude:    ["time alone", "Is your time alone restoring you, or keeping you apart?"],
  inward:      ["looking inward", "What do you notice when you stop and look inward?"],
  intuition:   ["intuition", "What does your quiet inner knowing keep telling you?"],
  dreams:      ["dreams and imagining", "Which of your dreams is a wish, and which is a plan waiting to begin?"],
  spirit:      ["the spirit", "What gives your life a sense of meaning beyond the everyday?"],
  wisdom:      ["learning", "What lesson are you ready to take to heart?"],
  truth:       ["honesty", "What truth about yourself are you ready to say out loud?"],
  clarity:     ["seeing clearly", "What would you see if you looked at this without hope or fear?"],
  justice:     ["fairness", "Where are you being asked to be fair, to others and to yourself?"],
  choice:      ["choosing", "What choice are you circling, and what do you really want from it?"],
  plans:       ["plans and direction", "Where are you heading, and is it still your own direction?"],
  beginnings:  ["beginnings", "What is ready to begin in you, if you let it?"],
  endings:     ["endings", "What is ready to end, and what will it make room for?"],
  lettingGo:   ["letting go", "What are you holding that you could set down?"],
  change:      ["change", "What change in you is already under way?"],
  upheaval:    ["sudden change", "What could this shake-up be clearing away for you?"],
  courage:     ["courage", "What would you do now if you were a little braver with yourself?"],
  resilience:  ["staying strong", "What has kept you standing so far, and does it still serve you?"],
  drive:       ["energy and action", "Where does your energy want to go first?"],
  passion:     ["passion", "What lights you up when no one is asking anything of you?"],
  power:       ["power and control", "Where do you need to take charge, and where to loosen your grip?"],
  discipline:  ["steady effort", "Which small habit, kept every day, would carry you furthest?"],
  work:        ["work and skill", "What work feels like your own, and how can you give it more of you?"],
  money:       ["money and resources", "What does enough look like for you?"],
  generosity:  ["giving and receiving", "Is it easier for you to give or to receive, and why?"],
  security:    ["security", "What makes you feel safe, and can you build more of it yourself?"],
  home:        ["home and family", "What did you inherit that you want to keep, and what can you leave behind?"],
  past:        ["the past", "What from your past is asking to be seen with kinder eyes?"],
  community:   ["belonging", "Where do you feel you truly belong, and who belongs with you?"],
  joy:         ["joy", "What joy could you let yourself have today?"],
  success:     ["success", "What have you achieved that you haven't let yourself feel proud of?"],
  confidence:  ["confidence", "Where could you back yourself without waiting for approval?"],
  freedom:     ["freedom", "What would freedom feel like here, and what stands in its way?"],
  adventure:   ["exploring", "Where is your curiosity pulling you?"],
  conflict:    ["conflict", "Which struggle is worth your energy, and which can you let settle?"],
  boundaries:  ["boundaries", "Which boundary would protect your peace without closing your heart?"],
  words:       ["speaking and listening", "What needs saying, and who needs to hear it, you included?"],
  mind:        ["the mind", "Which thoughts help you, and which keep you going in circles?"],
  stuck:       ["feeling stuck", "What is one small step that is already open to you?"],
  balance:     ["balance", "What in your life needs a fairer share of you?"],
  deception:   ["what's hidden", "What might you be hiding, even from yourself?"],
  burden:      ["what you carry", "Which of the loads you carry are truly yours?"],
  content:     ["contentment", "What do you already have that you could enjoy more fully?"],
  apathy:      ["restlessness", "What have you stopped noticing that once delighted you?"],
  body:        ["the body and nature", "What is your body asking you for?"],
  creativity:  ["creating", "What wants to be made through you?"],
  nurture:     ["nurturing", "What are you tending, and who is tending you?"],
  growth:      ["growth", "Where are you growing, even if it feels slow?"],
  acceptance:  ["acceptance", "What could you accept as it is, so you can move on from it?"],
  forgiveness: ["forgiveness", "Who could you forgive, yourself included?"],
  patterns:    ["patterns and attachments", "Which pattern keeps returning, and what does it give you?"],
  trust:       ["trust", "Where could you trust yourself, or someone else, a little more?"],
};

// Tags for what weighs on you: never offered as a path to choose.
const HARD_TAGS = ["grief", "fear", "doubt", "conflict", "stuck", "burden", "deception", "patterns", "apathy"];

// The least an idea must share with a card to be shown as linked to it.
const MIN_LINK = 2;

// For each card, the key ideas (of the side it fell on) that speak most to
// the other cards: an idea scores for each tag it shares with another card's
// keywords and ideas (rare tags far more than common ones), and more when it
// names one of that card's keywords outright. One card alone simply shows its first few ideas.
// withLinks: each idea as { x, with, tag, score }, `with` the place of the
// card it speaks to most and `tag` what they share (null when only a
// keyword joins them); ideas that link to no card strongly enough are left out.
// A line that names the lack of what its tag is about ("Low confidence"),
// rather than its presence. Two ideas on the same tag but on opposite sides
// of this are a tension, not a match.
// The lack must sit right against the tagged word: just before it ("Low
// confidence", "lack of trust") or just after it ("creativity feels blocked").
// ("Lost in thought" is absorbed, not lacking; "not a lost spark" denies the lack.)
const LACK_BEFORE = "(?<!\\b(?:not|without) (?:a |an )?)(?:low|lack(?:ing)?|lacks|no|not|without|lost(?! in\\b)|losing|loss of|little|missing|false|absent|neglected|withheld|blocked|drained|shaken)";
const LACK_AFTER = "(?:blocked|drained|missing|lost|stuck|absent|lacking|shaken|withheld|neglected|fades?|fading|gone)";
const lacksOn = (x, tag) => {
  const w = LINK_TAG_RE[tag].source.replace(/^\(\?<!\[a-z\]\)/, "").replace(/\(\?!\[a-z\]\)$/, "");
  return new RegExp(`\\b${LACK_BEFORE}\\s+(?:of\\s+|in\\s+|your\\s+|any\\s+)?(?:[a-z-]+\\s+)?${w}(?![a-z])`, "i").test(x)
      || new RegExp(`(?<![a-z])${w}(?:\\s+[a-z]+){0,3}?\\s+${LACK_AFTER}\\b`, "i").test(x);
};

function connectedIdeas(entries, per = 2, withLinks = false) {
  const linesOf = (e) => ideasFor(e.card, e.reversed);
  const profile = entries.map((e) => {
    const words = filled(keywordsFor(e.card, e.reversed)).map((w) => w.toLowerCase());
    const { ideas } = linesOf(e);
    const all = [...words, ...ideas];
    return { words, tags: new Set(all.flatMap(linkTagsOf)), lines: all };
  });
  // Whether idea x meets card j on `tag` from the opposite side: every line
  // of that card carrying the tag lacks it where x has it, or the reverse.
  const opposed = (x, j, tag) => {
    if (!tag) return false;
    const on = profile[j].lines.filter((l) => LINK_TAG_RE[tag].test(l));
    const mine = lacksOn(x, tag);
    return on.length > 0 && on.every((l) => lacksOn(l, tag) !== mine);
  };
  return entries.map((e, i) => {
    const { ideas } = linesOf(e);
    if (entries.length === 1) return ideas.slice(0, 3).map((x) => (withLinks ? { x, with: null } : x));
    const scored = ideas.map((x, k) => {
      const low = x.toLowerCase(), mine = linkTagsOf(x);
      // How much this idea speaks to each other card; the strongest is its link.
      // tag: the rarest tag the two share, which names what joins them.
      let best = null, bestScore = 0, tag = null;
      profile.forEach((o, j) => {
        if (j === i) return;
        const shared = mine.filter((t) => o.tags.has(t)).sort((a, b) => linkWeight(b) - linkWeight(a));
        const s = shared.reduce((s, t) => s + linkWeight(t), 0)
                + o.words.filter((w) => w.length > 3 && low.includes(w)).length * 3;
        if (s > bestScore) { bestScore = s; best = j; tag = shared[0] || null; }
      });
      return { x, raw: bestScore, score: bestScore, k, with: best, tag };
    });
    const linked = scored.filter((s) => s.raw >= MIN_LINK).sort((a, b) => b.score - a.score || a.k - b.k);
    // tension: the two cards meet on the tag from opposite sides (one has it, one lacks it);
    // lack: this idea is the side that lacks it.
    if (withLinks) return linked.slice(0, per).map(({ x, with: w, tag, score }) =>
      ({ x, with: w, tag, score, tension: opposed(x, w, tag), lack: !!tag && lacksOn(x, tag) }));
    return (linked.length ? linked : scored).slice(0, per).map((s) => s.x);
  });
}

// ── The pair that speaks loudest ────────────────────────
// Of the spread's pairs that have their own written line (pairs.js), the
// one whose cards share the most: rare tags count most, and two Major
// Arcana a little more. When either card is reversed, the pair's reversed
// line is used (pairs-reversed.js), if it has one. { i, j, text } or null.
function strongestPair(entries) {
  if (typeof PAIR_LINES === "undefined" || entries.length < 2) return null;
  const tags = entries.map((e) => {
    const { ideas } = ideasFor(e.card, e.reversed);
    return new Set([...filled(keywordsFor(e.card, e.reversed)), ...ideas].flatMap(linkTagsOf));
  });
  let best = null;
  entries.forEach((a, i) => entries.forEach((b, j) => {
    if (j <= i) return;
    const [x, y] = [CARDS.indexOf(a.card), CARDS.indexOf(b.card)].sort((m, k) => m - k);
    const rev = a.reversed || b.reversed;
    const text = rev ? (typeof PAIR_LINES_REV !== "undefined" && PAIR_LINES_REV[`${x}-${y}`]) : PAIR_LINES[`${x}-${y}`];
    if (!text) return;
    const score = [...tags[i]].filter((t) => tags[j].has(t)).reduce((s, t) => s + linkWeight(t), 0)
                + (isMajorCard(a.card) && isMajorCard(b.card) ? 2 : 0);
    if (!best || score > best.score) best = { i, j, text, score };
  }));
  return best;
}

// The whole reading in one paragraph, before the cards one by one: what
// it is about (its strongest themes), where it moves (first card to last),
// the strongest pair's line, and its weight (Major cards, reversals,
// a leading element). Turned toward the self, as the card lines are.
function readingOverview(entries, pair) {
  const n = entries.length;
  if (n < 2) return "";
  const lower = (s) => s.charAt(0).toLowerCase() + s.slice(1);
  const out = [];
  const { themes, topEl, els, majors, revs } = patternParts(entries);
  // Straight into the themes: the section's title already says this is the reading as a whole.
  // The tiles already name the themes, so this says what the two do to each
  // other instead (theme-lines.js), never "x and y meet in you".
  const top = (themes.length ? themes : readingThemes(entries)).slice(0, 2);
  const opening = top.length === 2 ? themeLine(top[0], top[1]) : top.length ? THEME_SOLO[top[0]] : null;
  if (opening) out.push(opening);
  // (A phrase with its own comma gets one after it too, so the sentence still parses.)
  const g = (e) => { const s = phrases(e.card, e.reversed).g.replace(/[.;]+$/, ""); return s.includes(",") ? `${s},` : s; };
  out.push(n === 2
    ? `It moves from ${g(entries[0])} toward ${g(entries[1]).replace(/,$/, "")}.`
    : `It begins with ${g(entries[0])} and leads toward ${g(entries[n - 1]).replace(/,$/, "")}.`);
  if (pair) out.push(`${pair.text.replace(/\s*$/, "")}`.replace(/([^.!?])$/, "$1."));
  if (majors >= Math.ceil(n / 2) && majors >= 2) out.push("With so many Major cards, this is a lesson for you, not a passing moment.");
  // (Reversed cards: the symbolism already says they are still forming.)
  else if (topEl && els[topEl] >= 2 && els[topEl] > n / 2) out.push(`${topEl} leads, so look first to ${lower(ELEMENT_TEXT[topEl].replace(", ", " and "))}.`);
  return out.join(" ");
}

// entries: [{ card, reversed, label, question }]
// magic = arrive out of the light of the summon, instead of sliding up.
// named: { id, onRename } for a saved reading, so its name can be changed here too.
function openSummary(entries, title, magic = false, named = null) {
  const n = entries.length;
  const sheet = el("div", "sheet details");
  const bar = el("header", "bar");
  const back = el("button", "link", "‹ Back");
  const share = el("button", "link bar-end", "Share");
  share.setAttribute("aria-label", "Share this reading as a picture");
  share.addEventListener("click", () => shareReading(entries, title, named && loadHistory().find((r) => r.id === named.id)?.t));
  bar.append(barStart(bar, back), el("span", "bar-title", "Reading summary"), share);

  // Two columns on a wide screen: the cards and the lens on the left,
  // the reading on the right. On a phone they stack.
  const body = el("div", "details-body two-col summary-page");
  const side = el("div", "col-side"), main = el("div", "col-main");
  body.append(side, main);
  if (named) {
    // The reading's name: tap to rename, as on the table and in the history.
    const h = el("h2", "summary-title");
    const b = el("button", "reading-title summary-name");
    const show = () => {
      b.replaceChildren(el("span", "reading-title-text", title), el("span", "rename-mark", "✎"));
      b.setAttribute("aria-label", `${title}. Tap to rename`);
    };
    show();
    b.addEventListener("click", () => renameInPlace(b, title, (name) => {
      if (!updateReading(named.id, { title: name })) return;
      title = name;
      show();
      named.onRename?.(name);
    }, nameIdeas(entries)));
    h.append(b);
    side.append(h);
  } else side.append(el("h2", "summary-title", title));

  // The cards, with the place each one holds in the chosen lens.
  const items = entries.map((e) => detailsItem(e.card, e.reversed, e.label, e.question || ""));
  // All the cards in view at once, never a sideways scroll: one row up
  // to five, then two (or more) even rows.
  const row = el("div", "summary-cards");
  const cardCols = n <= 5 ? n : Math.min(5, Math.ceil(n / 2));
  row.style.setProperty("--cols", cardCols);
  const placeLabels = entries.map((e, i) => {
    const b = el("button", "related-card");
    const lab = el("span", "related-label");
    const pic = el("div", "related-pic");
    const face = cardFace(e.card, true, e.reversed);
    face.style.height = "100%";
    pic.append(face);
    b.append(lab, pic, el("span", "related-name", e.card.name));
    const k = linkedKeyword(e, entries);
    if (k) b.append(el("span", "summary-kw", k));
    b.addEventListener("click", () => openDetails(items, i));
    row.append(b);
    return lab;
  });
  side.append(row);

  // Threads: tapping a pattern lights up the cards it is found in, joined
  // by a golden thread. When the row of cards has scrolled out of view (on
  // a phone), a slim strip of the cards rises at the bottom to show it.
  const cardEls = [...row.children];
  const strip = el("div", "thread-strip");
  strip.hidden = true;
  const stripHead = el("span", "thread-strip-head");
  const stripRow = el("div", "thread-strip-row");
  const stripClose = el("button", "thread-strip-close", "×");
  stripClose.setAttribute("aria-label", "Hide the thread");
  const minis = entries.map((e, i) => {
    const m = el("button", "thread-mini");
    m.setAttribute("aria-label", e.card.name);
    const face = cardFace(e.card, true, e.reversed);
    face.style.height = "100%";
    m.append(face);
    m.addEventListener("click", () => openDetails(items, i));
    stripRow.append(m);
    return m;
  });
  strip.append(stripHead, stripRow, stripClose);
  let thread = null;     // { li, cards, head }
  let rowInView = true;
  const showThread = (animate = false) => {
    if (thread && !thread.li.isConnected) thread = null;   // its section was redrawn
    const lit = thread ? thread.cards : [];
    [[row, cardEls], [stripRow, minis]].forEach(([box, list]) => {
      box.classList.toggle("threading", !!thread);
      list.forEach((c, i) => c.classList.toggle("lit", lit.includes(i)));
    });
    strip.hidden = !thread || rowInView;
    sheet.classList.toggle("has-strip", !strip.hidden);
    if (thread) stripHead.textContent = thread.head;
    drawThread(row, cardEls.map((c) => c.querySelector(".related-pic")), lit, animate);
    drawThread(stripRow, minis, strip.hidden ? [] : lit, animate);
  };
  const pickThread = (li) => {   // li: any tappable pattern, line or tile
    if (thread) { thread.li.classList.remove("on"); thread.li.setAttribute("aria-pressed", "false"); }
    if (!li || (thread && thread.li === li)) { thread = null; showThread(); return; }
    li.classList.add("on");
    li.setAttribute("aria-pressed", "true");
    thread = { li, cards: li.dataset.cards.split(",").map(Number), head: li.dataset.head };
    rowInView = rowShows();
    showThread(true);
  };
  main.addEventListener("click", (ev) => {
    const li = ev.target.closest("[data-cards]");
    if (li) pickThread(li);
  });
  main.addEventListener("keydown", (ev) => {
    const li = ev.target.closest("[data-cards]");
    if (li && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); pickThread(li); }
  });
  stripClose.addEventListener("click", () => pickThread(null));
  // Is most of the row of cards still on screen?
  const rowShows = () => {
    const r = row.getBoundingClientRect(), s = sheet.getBoundingClientRect();
    const seen = Math.min(r.bottom, s.bottom) - Math.max(r.top, s.top);
    return r.height > 0 && seen > r.height * 0.4;
  };
  let ticking = false;
  sheet.addEventListener("scroll", () => {
    if (ticking || !thread) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const now = rowShows();
      if (now !== rowInView) { rowInView = now; showThread(!now); }
    });
  }, { passive: true });
  new ResizeObserver(() => thread && showThread()).observe(row);

  // "Read it as": the spread as laid out, or any of the table's themes,
  // chosen in two steps (a topic, then one of its themes). The chosen one
  // is lit, and the parts that change with it follow.
  const laidOut = laidOutLens(entries);
  const lensBox = el("div", "lens");
  lensBox.setAttribute("role", "group");
  lensBox.setAttribute("aria-label", "Read it as");
  // The page's layout, top to bottom (side by side on a wide screen):
  //   left:  the reading (shared words right under its title), themes
  //   right: symbols, mirrors & tensions, gaze, elements
  //   below: what the reading asks (one list)
  // Slots marked "lens" are refilled when the lens changes.
  const leftCol = el("div", "sum-col"), rightCol = el("div", "sum-col");
  const lensPart = el("div", "sum-slot");     // lens
  const gazeSlot = el("div", "sum-slot");     // lens
  const mirrorSlot = el("div", "sum-slot");   // lens
  const asks = el("div", "asks summary-asks");
  // The patterns that don't depend on the lens, by their titles.
  const patterns = {};
  patternParts(entries).parts.forEach((p) => (patterns[p.title] = p));
  // The Themes as an orbit, then the shared words as tiles (no titles of
  // their own), under the reading's overview. A fresh copy each time the
  // reading is redrawn.
  const sharedTiles = () => {
    const themes = patterns["Themes"] ? patterns["Themes"].items : [];
    const words = patterns["Shared words"] ? patterns["Shared words"].items : [];
    if (!themes.length && !words.length) return null;
    // The shared words ride the same ring as the themes, no boxes.
    const box = el("div", "shared-tiles");
    const orbit = orbitSection(part("", [...themes, ...words], { orbit: true }));
    orbit.querySelector(".asks-title").remove();
    box.append(orbit);
    return box;
  };
  // The strongest written pair, under the reading's title: the two cards'
  // names in gold, then their line. Tap to light the two cards up.
  const pair = strongestPair(entries);
  // The whole reading in a paragraph, first under the title; it carries the
  // pair's line, so the pair block is only shown when there is no paragraph.
  const overview = readingOverview(entries, pair);
  const overviewEl = () => overview && el("p", "summary-overview", overview);
  const pairEl = () => {
    if (!pair || overview) return null;
    const p = el("p", "summary-pair");
    threadable(p, [pair.i, pair.j], "");
    const nm = (e) => `${e.card.name}${e.reversed ? ", reversed" : ""}`;
    p.append(el("span", "pair-names", `${nm(entries[pair.i])} · ${nm(entries[pair.j])}`), el("span", "pair-text", pair.text));
    return p;
  };
  // Each card's key ideas that relate most to the other cards, shown under
  // its line in "The reading".
  // Each idea with the card it links to: tap it to draw the thread between
  // the two cards (the strip names them, and what they share).
  const linked = connectedIdeas(entries, 2, true).map((list, i) =>
    list.map(({ x, with: j, tag, tension, lack }) => (j === null ? x : {
      x,
      cards: [i, j],
      // A tension reads as such: one card lacks what the other has.
      head: tension
        ? `${entries[i].card.name} ↔ ${entries[j].card.name}, ${LINK_TEXT[tag][0]} ${lack ? "lacking ↔ found" : "found ↔ lacking"}`
        : `${entries[i].card.name} · ${entries[j].card.name}${tag ? `, on ${LINK_TEXT[tag][0]}` : ""}`,
    })));
  let lens = laidOut;
  let topic = null;           // the topic whose themes are listed, or null for the topics
  let menuOpen = false;       // the themes are shown only once "Select a theme" is pressed
  let placeAsks = () => {};   // set once the columns are built (below)
  const render = () => {
    drawLensBox();
    // (One card: its place is already the lit lens button and the reading's heading.)
    entries.forEach((e, i) => { placeLabels[i].textContent = n === 1 ? "" : lens ? placeName(lens, i, e) : e.label || ""; });
    // The deeper patterns name the cards by their place, so they follow the lens.
    const nameOf = (i) => (lens ? placeName(lens, i, entries[i]) : entries[i].label || entries[i].card.name);
    const fill = (slot, p) => {
      slot.innerHTML = "";
      if (p && p.items.length) slot.append(partSection(p, cardCols));
    };
    fill(gazeSlot, gazePart(entries, nameOf));
    fill(mirrorSlot, part("Mirrors & tensions", mirrorItems(entries, nameOf), { mirror: true }));
    fillSummaryAsks(asks, entries, lens);
    lensPart.innerHTML = "";
    if (lens) {
      // One section: each card in its place.
      const sec = listSection("The reading", entries.map((e, i) => ({
        head: placeName(lens, i, e),
        // The place is already the heading, so drop the line's own "Ahead: " lead-in.
        text: (() => { const t = placeLine(e, lens.places[i], i, placeName(lens, i, e), lens.own ? lens.questions[i] : "").replace(/^[^:]+:\s*/, ""); return t.charAt(0).toUpperCase() + t.slice(1); })(),
        ideas: linked[i],
        sub: lens.own ? lens.questions[i] || "" : "",
        cards: [i],
      })));
      const title = sec.querySelector(".asks-title");
      const sw = sharedTiles();
      const pl = pairEl();
      if (pl) title.after(pl);
      if (sw) title.after(sw);
      const ov = overviewEl();
      if (ov) title.after(ov);
      lensPart.append(sec);
    } else {
      // No theme: each card by its name, with what it brings (and, reversed,
      // its advice) and its connecting ideas.
      const sec = el("section", "summary-part");
      sec.append(el("p", "asks-title", "The reading"));
      const ov = overviewEl();
      if (ov) sec.append(ov);
      const sw = sharedTiles();
      if (sw) sec.append(sw);
      const pl = pairEl();
      if (pl) sec.append(pl);
      sec.append(listItems(entries.map((e, i) => {
        const { g, a } = phrases(e.card, e.reversed);
        return { head: e.card.name, text: `${cap(g)}${e.reversed ? `; ${a}` : ""}.`, ideas: linked[i], cards: [i] };
      })));
      lensPart.append(sec);
    }
    showThread();
    placeAsks();
  };
  function drawLensBox() {
    lensBox.innerHTML = "";
    const btn = (text, on, go, cls = "lens-btn") => {
      const b = el("button", cls, text);
      if (on !== null) { b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false"); }
      b.addEventListener("click", go);
      return b;
    };
    // Picking a way of reading closes the theme menu.
    const pick = (l) => () => { lens = l; menuOpen = false; topic = null; render(); };
    // One button: it names how the reading is read now (the plain way or the
    // chosen theme) and opens the menu, where the plain way is the first choice.
    const row = el("div", "lens-row");
    const plainName = laidOut ? "As laid out" : "No theme";
    const plainOn = laidOut ? lens === laidOut : !lens;
    const chosen = lens && lens.theme;
    const toggle = btn(`${chosen ? chosen.name : plainName} ${menuOpen ? "▴" : "▾"}`, !!chosen,
      () => { menuOpen = !menuOpen; topic = null; drawLensBox(); }, "lens-btn lens-open");
    toggle.setAttribute("aria-expanded", menuOpen ? "true" : "false");
    row.append(toggle);
    lensBox.append(row);
    if (!menuOpen) { fitOneLine([...row.querySelectorAll(".lens-btn")]); return; }
    if (!topic) {
      // The topics, as small tiles; the one holding the chosen theme is marked.
      const grid = el("div", "lens-topics");
      grid.append(btn(plainName, plainOn, pick(laidOut || null), "lens-btn lens-topic"));
      Object.keys(THEME_TOPICS).filter((t) => THEMES_LIST.some((th) => th.topic === t)).forEach((t) => {
        const b = btn(t, lens && lens.theme ? lens.theme.topic === t : false, () => { topic = t; drawLensBox(); }, "lens-btn lens-topic");
        grid.append(b);
      });
      lensBox.append(grid);
    } else {
      lensBox.append(btn(`‹ ${topic}`, null, () => { topic = null; drawLensBox(); }, "lens-back"));
      const themes = THEMES_LIST.filter((th) => th.topic === topic);
      themes.forEach((th) => lensBox.append(btn(th.name, !!(lens && lens.theme === th), pick(themeLens(th, n)))));
    }
    fitOneLine([...lensBox.querySelectorAll(".lens-btn:not(.lens-topic)")]);
  }
  side.append(el("p", "lens-title", "Read it as"), lensBox);
  render();

  const sectionOf = (title) => patterns[title] && partSection(patterns[title], cardCols);
  const put = (col, ...xs) => xs.forEach((x) => x && col.append(x));
  put(leftCol, lensPart);   // (the Themes are in the reading, beside the shared words)
  put(rightCol, sectionOf("Symbols"), mirrorSlot, gazeSlot, sectionOf("Elements"));
  const asksRow = el("div", "sum-asks");
  asksRow.append(asks);
  main.append(leftCol, rightCol, asksRow);
  if (named) main.append(reflectionPart(named.id));
  // LAYOUT RULE: no empty space under the shorter column on a wide screen.
  // The question box always sits in one column, under the shorter one
  // (never full width). On a phone it stays below.
  const wide = matchMedia("(min-width: 1340px)");
  placeAsks = () => {
    // Measure the panels at their own heights: the small fill (below) is off while they're moved.
    main.classList.remove("sum-fill");
    asksRow.append(asks);
    mirrorSlot.after(gazeSlot);   // (back in its place, under Mirrors & tensions)
    if (!wide.matches) return;
    // (The columns stretch to the same height, so measure what's in them.)
    const filled = (col) => Math.max(0, ...[...col.children].map((c) => c.getBoundingClientRect().bottom));
    // The Gaze section (long, with its lines) goes under the reading when
    // that evens the columns out, so the question box isn't left filling
    // a tall gap under the shorter one.
    const g = gazeSlot.getBoundingClientRect().height, L = filled(leftCol), R = filled(rightCol);
    if (Math.abs(L + g - (R - g)) < Math.abs(L - R)) leftCol.append(gazeSlot);
    if (!asks.hidden) {
      const l = filled(leftCol), r = filled(rightCol);
      (l <= r ? leftCol : rightCol).append(asks);
    }
    // Only a small gap left under the reading's column: its card rows
    // spread a little to close it. A bigger one is left alone (panels
    // moving evens the columns, not one stretched panel).
    const gap = filled(rightCol) - filled(leftCol);
    if (gap > 0 && gap <= 140) main.classList.add("sum-fill");
  };
  wide.addEventListener("change", placeAsks);
  placeAsksSoon = () => requestAnimationFrame(placeAsks);

  // Long press (phone) or right click (computer) anywhere on the page
  // copies the cards' names: "1: Six of Cups 2: Five of Swords …".
  const copyNames = () => copyText(
    entries.map((e, i) => `${i + 1}: ${e.card.name}`).join(" "),
    n === 1 ? "Card name copied" : "Card names copied"
  );
  onLongPress(sheet, copyNames);

  sheet.append(bar, body, strip);
  document.body.append(sheet);
  placeAsks();   // again, now that the columns can be measured
  // ("later": built ahead, out of sight; the portal calls sheet.appear() as its window opens.)
  if (magic === "later") sheet.appear = (C) => appearWithMagic(sheet, body, C);
  else if (magic && !calm) appearWithMagic(sheet, body);
  else slideIn(sheet);
  back.addEventListener("click", async () => {
    // Opened through the circle, it goes back into the light the same way.
    await (magic && !calm ? vanishWithMagic(sheet) : slideOut(sheet));
    sheet.remove();
  });
  return sheet;
}

// Right click, or a long press on a touch screen, on el (but not in a text
// box). The copy runs when the finger lifts, since phones only let a page
// write to the clipboard right after a touch ends.
function onLongPress(el, fn, hold = 500) {
  let start = null, last = 0;
  const run = () => { if (Date.now() - last > 800) { last = Date.now(); fn(); } };
  const typing = (t) => t.closest && t.closest("input, textarea, [contenteditable]");
  el.addEventListener("contextmenu", (ev) => {
    if (typing(ev.target)) return;
    ev.preventDefault();
    // A touch's own long press is handled when the finger lifts.
    if (!start) run();
  });
  el.addEventListener("touchstart", (ev) => {
    if (ev.touches.length !== 1 || typing(ev.target)) { start = null; return; }
    const t = ev.touches[0];
    start = { x: t.clientX, y: t.clientY, at: Date.now() };
  }, { passive: true });
  el.addEventListener("touchmove", (ev) => {
    if (!start) return;
    const t = ev.touches[0];
    if (Math.hypot(t.clientX - start.x, t.clientY - start.y) > 10) start = null;
  }, { passive: true });
  el.addEventListener("touchcancel", () => { start = null; });
  el.addEventListener("touchend", (ev) => {
    const s = start;
    start = null;
    if (!s || Date.now() - s.at < hold) return;
    ev.preventDefault();   // no click on whatever was held
    run();
  });
}

// Put text on the clipboard and say so in a short note at the bottom.
async function copyText(text, note = "Copied") {
  let ok = false;
  try { await navigator.clipboard.writeText(text); ok = true; } catch {
    const ta = el("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;opacity:0;top:0;left:0";
    document.body.append(ta);
    ta.select();
    try { ok = document.execCommand("copy"); } catch {}
    ta.remove();
  }
  const t = el("div", "copy-note", ok ? note : "Couldn't copy");
  t.style.zIndex = ++Z + 10;
  document.body.append(t);
  setTimeout(() => t.classList.add("gone"), 1400);
  setTimeout(() => t.remove(), 1800);
}

// The summary page's pieces (those a burning front makes or unmakes): the
// bar's buttons and title, the name, the cards' labels, each part of the reading.
// (The cards' pictures fly in and out on their own: see emergeCards.)
const summaryParts = (sheet) => [...sheet.querySelectorAll(
  ".bar > *, .col-side > :not(.summary-cards):not(.details-card), .related-label, .related-name, .summary-kw, .sum-col > *, .sum-asks > *, " +
  // (a one-card reading's card page: each part of its main column)
  ".card-page .col-main > :not(.meanings), .card-page .meanings > *")];
// The middle of the great circle behind the spread (or of the screen, without one).
const circleMiddle = () => (MG.great ? { x: MG.great.cx, y: MG.great.cy } : { x: innerWidth / 2, y: fullHeight() * 0.46 });

// The summary page arriving through the arcane portal: the page itself is
// revealed by the widening window, while its pieces are made by burning
// fronts, as home's are after the black hole: dust flies out of the
// portal's heart to each piece and its ragged ember front lays it down,
// sweeping across it from its side nearest the heart, nearest pieces first.
// (Drawn inside the page, so the window's edge and zoom carry it too.)
function appearWithMagic(sheet, body, C = circleMiddle()) {
  sheet.hidden = false;
  sheet.style.zIndex = ++Z;
  sheet.scrollTop = 0;
  sheet.animate(
    [{ filter: "brightness(1.7)" }, { filter: "brightness(1)" }],
    { duration: 900 / portalPace, easing: "cubic-bezier(.2,.8,.2,1)" }
  );
  const k = portalPace;
  burnFronts(summaryParts(sheet), C, { mode: "build", at: 120 / k, fly: BURN_FX.fly / k, build: BURN_FX.build / k, host: sheet, z: 50 });
}

// Back to the table: the summary unmade by fire, the table made by it.
// Each of the summary's pieces burns away behind a ragged ember front
// sweeping out from the great circle's middle, its dust lifting off the
// front and drawn into that point, nearest pieces first. As the last goes
// in it flashes; the empty page fades off the table, and the table's
// pieces (its bar, each card's place, the buttons) are made again as
// home's are: dust flies out of the flash and each piece's front lays it down.
// The first time in a visit it plays in full; after that, three times as
// fast (as the portal goes quicker: see summonSummary).
// Resolves once the page is gone. (Timers, so a paused page never waits.)
const BACK_FX = { fly: 300, burn: 480, fade: 220 };
let backSeen = false;   // (per visit: a fresh page load plays it in full again)
function vanishWithMagic(sheet) {
  const k = backSeen ? 3 : 1;
  backSeen = true;
  MG.cover = null;   // (the table's circle shows again as the page burns away)
  const C = circleMiddle();
  sheet.style.pointerEvents = "none";
  // The lines between the columns aren't pieces of their own: they fade as the pieces burn.
  sheet.style.setProperty("--unmake", `${Math.round((BACK_FX.fly + BACK_FX.burn) / k)}ms`);
  sheet.classList.add("unmaking");
  // (each card goes whole, picture and labels, as one piece)
  // (and a golden thread drawn between the cards, and the strip at the
  // bottom that shows it, burn as pieces too: else they hang on till the end)
  const pieces = [...summaryParts(sheet).filter((p) => !p.closest(".related-card")),
    ...sheet.querySelectorAll(".related-card, .details-card, .thread-svg, .thread-strip:not([hidden])")];
  const { end } = burnFronts(pieces, C, { mode: "burn", fly: BACK_FX.fly / k, build: BACK_FX.burn / k, z: ++Z });
  const onTable = S && !$("table").hidden;
  return new Promise((done) => setTimeout(() => {
    // The table's pieces, laid down from nothing (still under the page as it fades).
    if (onTable) burnFronts(tableParts(), C, { mode: "build", at: BACK_FX.fade * 0.6 / k, fly: BURN_FX.fly / k, build: BURN_FX.build / k, z: ++Z, flash: { at: 0, ms: 300 / k } });
    sheet.animate([{ opacity: 1 }, { opacity: 0 }], { duration: BACK_FX.fade / k, easing: "ease-out", fill: "forwards" });
    setTimeout(done, BACK_FX.fade / k);
  }, Math.max(0, end - 120 / k)));
}
// The table's pieces, as a burning front makes them: the bar's buttons, each
// card's place (with its name), the hint, and the buttons at the end.
function tableParts() {
  const t = $("table");
  return [...t.querySelectorAll(".bar > button"), ...$("slots").children, $("hint"), ...$("endActions").children]
    .filter((p) => p && p.getClientRects().length && (p.id !== "hint" || p.textContent.trim()));
}

// Opening the summary: the black hole that takes you home (playGreatHole,
// in js/greater-hole.js) swallows the table (or the History) and its cards,
// crumbling them to dust; the moment the last grain is in, the summary is
// there, and its pieces are laid down by burning fronts out of the closing
// hole, as home's are. `key` names the reading (its id in the history, or the
// reading itself before it's saved).
// (arcanePortal, in js/portal.js, was the way in before: no longer used.)
// (portalPace: read by appearWithMagic and the old portal; always the first pace now.)
let summoning = false, portalPace = 1;
function summonSummary(open, key = null) {
  if (calm) { open(false); return; }
  if (summoning || swallowing) return;   // already on its way
  summoning = true;
  swallowing = true;
  document.activeElement?.blur();
  // What's showing: the table, or the page the summary was asked from.
  const onTable = S && !$("table").hidden;
  const from = onTable ? $("table")
    : [...document.querySelectorAll("body > .sheet:not([hidden]), body > .overlay:not([hidden])")].pop() || null;
  // The page is built now, kept out of sight until the hole has eaten
  // everything; its card pictures start decoding now too, so they're ready.
  let sheet;
  try { sheet = open("later"); } catch (err) {
    console.warn("The summary couldn't be built.", err);
    summoning = swallowing = false;
    return;
  }
  sheet.readingKey = key;   // (for the way back: see vanishWithMagic)
  sheet.style.visibility = "hidden";
  sheet.querySelectorAll("img").forEach((img) => img.decode?.().catch(() => {}));
  // (the table's circle, under the hole, needn't be drawn meanwhile: see startMagic)
  if (onTable) MG.cover = $("table");
  const done = () => { summoning = false; };
  let landed = false;
  const way = {
    land: () => {
      if (landed) return;
      landed = true;
      sheet.hidden = false;
      sheet.style.visibility = "";
      sheet.style.zIndex = ++Z;
      sheet.scrollTop = 0;
      if (onTable) MG.cover = sheet;   // (hidden under the summary until it goes)
      done();
    },
    build: (C, o) => burnFronts(summaryParts(sheet), C, { ...o, host: sheet, z: 50 }),
  };
  swallowPage(from, way).catch((err) => { console.warn(err); skipHole(way); });
  // Whatever happens, the summary is there in the end, and the button answers again.
  setTimeout(() => { if (!landed) skipHole(way); done(); }, 6000);
}
