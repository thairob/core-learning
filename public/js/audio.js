// Sound effects (made on the fly with Web Audio, no sound files) and spoken
// narration (the phone's built-in voice, free and offline). iPhones only allow
// sound after a tap, so everything starts from tap handlers.

import { chooseVoice, englishVoices } from "./voices.js";

const PREFS_KEY = "core-learning.audio";
const prefs = loadPrefs();

function loadPrefs() {
  try {
    return { sound: true, voice: true, ...JSON.parse(localStorage.getItem(PREFS_KEY) || "{}") };
  } catch {
    return { sound: true, voice: true };
  }
}
function savePrefs() {
  localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
}

export function soundOn() {
  return prefs.sound;
}
export function voiceOn() {
  return prefs.voice && voiceAvailable();
}
export function voiceAvailable() {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}
export function toggleSound() {
  prefs.sound = !prefs.sound;
  savePrefs();
  if (prefs.sound) sfx("tap");
}
export function toggleVoice() {
  prefs.voice = !prefs.voice;
  savePrefs();
  if (!prefs.voice) stopSpeaking();
}

// ---------- sound effects ----------

let ctx = null;
function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

/** Call from the first tap so iOS lets sound play later. */
export function unlockAudio() {
  const a = audio();
  if (a) {
    const b = a.createBuffer(1, 1, 22050);
    const s = a.createBufferSource();
    s.buffer = b;
    s.connect(a.destination);
    s.start(0);
  }
  if (voiceAvailable() && !unlockAudio.done) {
    // A silent utterance inside a tap unlocks speech on iOS.
    const u = new SpeechSynthesisUtterance(" ");
    u.volume = 0;
    speechSynthesis.speak(u);
    unlockAudio.done = true;
  }
}

function tone(a, { freq, start = 0, dur = 0.12, type = "sine", vol = 0.18, slideTo }) {
  const t = a.currentTime + start;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function noise(a, { start = 0, dur = 0.4, vol = 0.12, from = 400, to = 2400 }) {
  const t = a.currentTime + start;
  const len = Math.floor(a.sampleRate * dur);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource();
  src.buffer = buf;
  const f = a.createBiquadFilter();
  f.type = "bandpass";
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(to, t + dur);
  const g = a.createGain();
  g.gain.value = vol;
  src.connect(f).connect(g).connect(a.destination);
  src.start(t);
}

const EFFECTS = {
  tap: (a) => tone(a, { freq: 660, dur: 0.05, vol: 0.08, type: "triangle" }),
  whoosh: (a) => noise(a, { dur: 0.25, vol: 0.06, from: 300, to: 3000 }),
  coin: (a) => {
    tone(a, { freq: 1320, dur: 0.08, type: "square", vol: 0.06 });
    tone(a, { freq: 1760, start: 0.07, dur: 0.18, type: "square", vol: 0.06 });
  },
  correct: (a) => [523, 659, 784].forEach((f, i) => tone(a, { freq: f, start: i * 0.09, dur: 0.18, type: "triangle", vol: 0.16 })),
  partial: (a) => [523, 587].forEach((f, i) => tone(a, { freq: f, start: i * 0.1, dur: 0.16, type: "triangle", vol: 0.14 })),
  wrong: (a) => {
    tone(a, { freq: 220, dur: 0.22, type: "sawtooth", vol: 0.08, slideTo: 150 });
  },
  pour: (a) => noise(a, { dur: 0.5, vol: 0.08, from: 800, to: 300 }),
  drop: (a) => tone(a, { freq: 880, dur: 0.15, vol: 0.12, slideTo: 440 }),
  pop: (a) => tone(a, { freq: 400, dur: 0.08, vol: 0.12, slideTo: 900, type: "triangle" }),
  levelup: (a) => [523, 659, 784, 1047].forEach((f, i) => tone(a, { freq: f, start: i * 0.11, dur: 0.25, type: "triangle", vol: 0.15 })),
};

export function sfx(name) {
  if (!prefs.sound) return;
  try {
    const a = audio();
    if (a && EFFECTS[name]) EFFECTS[name](a);
  } catch {
    /* sound is optional */
  }
}

// ---------- narration ----------

// iPhone Safari fills the voice list a moment after the page loads (sometimes
// without firing "voiceschanged"), so we keep checking for a few seconds and
// never lock in a fallback voice picked from an empty list.
let voices = [];
let voice = null;
const listeners = new Set();

function refreshVoices() {
  if (!voiceAvailable()) return;
  const now = speechSynthesis.getVoices() || [];
  if (now.length === voices.length && now.every((v, i) => v === voices[i])) return;
  voices = now;
  voice = chooseVoice(voices, prefs.voiceURI);
  listeners.forEach((fn) => fn());
}

if (voiceAvailable()) {
  refreshVoices();
  speechSynthesis.addEventListener?.("voiceschanged", refreshVoices);
  let tries = 0;
  const poll = setInterval(() => {
    refreshVoices();
    if (++tries >= 20) clearInterval(poll);
  }, 250);
}

/** Resolves once the phone has reported its voices (or after ~3 seconds). */
export function voicesReady() {
  refreshVoices();
  if (voices.length || !voiceAvailable()) return Promise.resolve(voices);
  return new Promise((resolve) => {
    const done = () => {
      listeners.delete(done);
      clearTimeout(timer);
      resolve(voices);
    };
    const timer = setTimeout(done, 3000);
    listeners.add(done);
  });
}

/** Every voice the browser reports (all languages), for the Settings list. */
export function allVoices() {
  refreshVoices();
  return voices.slice();
}

/** English voices, best first. */
export function narrationVoices() {
  refreshVoices();
  return englishVoices(voices);
}

/** The voice narration will use right now (null = phone default). */
export function currentVoice() {
  refreshVoices();
  return voice || chooseVoice(voices, prefs.voiceURI);
}

/** The voiceURI saved in Settings, or "" for automatic. */
export function savedVoiceURI() {
  return prefs.voiceURI || "";
}

/** Save a voice choice ("" = pick automatically). */
export function setVoiceURI(uri) {
  if (uri) prefs.voiceURI = uri;
  else delete prefs.voiceURI;
  savePrefs();
  voice = chooseVoice(voices, prefs.voiceURI);
}

function utterance(text, v) {
  const u = new SpeechSynthesisUtterance(text);
  if (v) {
    u.voice = v;
    // iOS can ignore .voice when the language doesn't match it.
    u.lang = v.lang;
  }
  u.rate = 1;
  u.pitch = 1;
  return u;
}

/** Plays a sample of a voice, even if narration is switched off. */
export function previewVoice(uri) {
  if (!voiceAvailable()) return;
  stopSpeaking();
  const v = chooseVoice(voices, uri || prefs.voiceURI);
  speechSynthesis.speak(utterance("Why does a steel ship float? Let's find out together.", v));
}

/** Reads text aloud (if the voice is on). Strips formatting marks first. */
export function speak(text) {
  if (!voiceOn() || !text) return;
  stopSpeaking();
  const clean = String(text)
    .replace(/\*\*/g, "")
    .replace(/^\s*[-•]\s+/gm, "")
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "")
    .trim();
  if (!clean) return;
  speechSynthesis.speak(utterance(clean, currentVoice()));
}

export function stopSpeaking() {
  if (voiceAvailable()) speechSynthesis.cancel();
}
