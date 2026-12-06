// Choosing a narration voice. Pure functions only (no browser APIs), so they
// can be tested in Node.
//
// On iPhone, Safari lists the voices installed under Settings > Accessibility >
// Spoken Content > Voices. High-quality downloads show up with "(Enhanced)" or
// "(Premium)" in the name, or "enhanced"/"premium" in the voiceURI
// (e.g. com.apple.voice.enhanced.en-US.Zoe). Siri voices are never offered to
// web pages.

/** The voice Rob picked as the one to use when nothing is saved. */
export const FAVORITE = "zoe";

// Joke voices and the robotic "Eloquence" set that iOS 17+ lists first.
const NOVELTY =
  /^(albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|ralph|kathy|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)\b/i;

const NATURAL = ["ava", "samantha", "allison", "susan", "evan", "nathan", "joelle", "noelle", "tom", "karen", "daniel", "serena", "moira", "tessa"];

export function isQuality(v) {
  return /enhanced|premium/i.test(`${v.name} ${v.voiceURI || ""}`);
}

export function isEnglish(v) {
  return Boolean(v.lang) && /^en([-_]|$)/i.test(v.lang);
}

/** Higher is better. */
export function scoreVoice(v) {
  const name = (v.name || "").toLowerCase();
  const uri = (v.voiceURI || "").toLowerCase();
  let s = 0;
  if (name.startsWith(FAVORITE) || uri.endsWith(`.${FAVORITE}`) || uri.includes(`.${FAVORITE}.`)) s += 100;
  if (/premium/.test(name + uri)) s += 60;
  else if (/enhanced/.test(name + uri)) s += 50;
  if (NOVELTY.test(v.name || "")) s -= 200;
  if (NATURAL.some((n) => name.startsWith(n))) s += 10;
  const lang = (v.lang || "").replace("_", "-").toLowerCase();
  if (lang === "en-us") s += 5;
  if (v.localService) s += 1;
  return s;
}

/** English voices, best first, without duplicates. */
export function englishVoices(voices) {
  const seen = new Set();
  return voices
    .filter(isEnglish)
    .filter((v) => {
      const key = v.voiceURI || v.name;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => scoreVoice(b) - scoreVoice(a) || a.name.localeCompare(b.name));
}

/**
 * The voice to use: the one saved in Settings if the phone still has it,
 * otherwise the best English voice.
 */
export function chooseVoice(voices, savedURI) {
  const list = englishVoices(voices);
  if (savedURI) {
    const saved = list.find((v) => v.voiceURI === savedURI) || list.find((v) => v.name === savedURI);
    if (saved) return saved;
  }
  return list[0] || null;
}
