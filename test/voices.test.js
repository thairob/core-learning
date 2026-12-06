import { test } from "node:test";
import assert from "node:assert/strict";
import { chooseVoice, englishVoices } from "../public/js/voices.js";

const V = (name, lang, voiceURI = `com.apple.voice.compact.${lang}.${name}`) => ({ name, lang, voiceURI, localService: true });

// Roughly what iOS 17+ Safari reports: robotic Eloquence voices first.
const iphone = [
  V("Eddy (English (US))", "en-US", "com.apple.eloquence.en-US.Eddy"),
  V("Albert", "en-US", "com.apple.speech.synthesis.voice.Albert"),
  V("Samantha", "en-US"),
  V("Daniel", "en-GB"),
  V("Amélie", "fr-CA"),
  V("Zoe (Enhanced)", "en-US", "com.apple.voice.enhanced.en-US.Zoe"),
  V("Ava (Premium)", "en-US", "com.apple.voice.premium.en-US.Ava"),
];

test("prefers Zoe when installed", () => {
  assert.equal(chooseVoice(iphone).name, "Zoe (Enhanced)");
});

test("recognises Zoe by voiceURI even if the name is plain", () => {
  const list = [V("Samantha", "en-US"), V("Zoe", "en-US", "com.apple.voice.enhanced.en-US.Zoe")];
  assert.equal(chooseVoice(list).name, "Zoe");
});

test("without Zoe, picks a Premium/Enhanced voice over compact and novelty ones", () => {
  const noZoe = iphone.filter((v) => !v.name.startsWith("Zoe"));
  assert.equal(chooseVoice(noZoe).name, "Ava (Premium)");
  const compactOnly = noZoe.filter((v) => !v.name.startsWith("Ava"));
  assert.equal(chooseVoice(compactOnly).name, "Samantha");
});

test("a saved choice wins, and falls back if that voice is gone", () => {
  assert.equal(chooseVoice(iphone, "com.apple.voice.compact.en-GB.Daniel").name, "Daniel");
  assert.equal(chooseVoice(iphone, "com.apple.voice.gone").name, "Zoe (Enhanced)");
});

test("empty list gives null; non-English and duplicates are dropped", () => {
  assert.equal(chooseVoice([]), null);
  const list = englishVoices([...iphone, iphone[5]]);
  assert.ok(list.every((v) => v.lang.startsWith("en")));
  assert.equal(list.filter((v) => v.name.startsWith("Zoe")).length, 1);
});
