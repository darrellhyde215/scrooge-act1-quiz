/* Static checks on the question banks in index.html - no browser needed.
 *   node .work/check-banks.js
 * Any line starting with FAIL is a real problem. test/drive.html covers the UI.
 */
const fs = require("fs");
const path = require("path");

const src = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const DECKS = eval(src.match(/const DECKS = (\[[\s\S]*?\n\]);/)[1]);
DECKS.forEach(d => d.bank.forEach(q => q.deck = d.id));
const ALL = DECKS.flatMap(d => d.bank);

let bad = 0;
const fail = m => { console.log("FAIL: " + m); bad++; };

console.log("decks: " + DECKS.map(d => d.id + "=" + d.bank.length).join(" ") + "  total=" + ALL.length);
console.log("by type: " + Object.entries(ALL.reduce((m, q) => (m[q.type] = (m[q.type] || 0) + 1, m), {}))
  .map(e => e[0] + "=" + e[1]).join(" "));

const byText = {};
ALL.forEach(q => (byText[q.q] = byText[q.q] || []).push(q));
Object.values(byText).filter(a => a.length > 1).forEach(a => fail("duplicate prompt: " + a[0].q));

// the page's own answer matcher, copied so a change there shows up as a failure here
const norm = s => s.toLowerCase().replace(/[^a-z]/g, "");
const accepts = (q, v0) => { const v = norm(v0); return q.accept.some(a => norm(a) === v || (v.length > 4 && norm(a).startsWith(v))); };

ALL.forEach(q => {
  const where = q.deck + " :: " + q.q;
  if (!q.why) fail("no explanation on " + where);
  if (!/[?.:…]$/.test(q.q)) fail("prompt does not end in punctuation: " + where);
  if (q.type === "mc") {
    if (!Array.isArray(q.opts) || q.opts.length < 2) fail("mc needs opts: " + where);
    else if (!(q.a >= 0 && q.a < q.opts.length)) fail("mc answer index out of range: " + where);
    else if (new Set(q.opts).size !== q.opts.length) fail("mc has a repeated option: " + where);
  } else if (q.type === "multi") {
    if (!Array.isArray(q.a) || !q.a.length) fail("multi needs answers: " + where);
    else if (q.a.some(i => !(i >= 0 && i < q.opts.length))) fail("multi index out of range: " + where);
    else if (new Set(q.a).size !== q.a.length) fail("multi has a repeated index: " + where);
    else if (q.a.length === q.opts.length) fail("multi answer is every option: " + where);
  } else if (q.type === "tf") {
    if (typeof q.a !== "boolean") fail("tf answer must be true/false: " + where);
  } else if (q.type === "type") {
    if (!Array.isArray(q.accept) || !q.accept.length) fail("type needs accept: " + where);
    else {
      q.accept.forEach(a => { if (!accepts(q, a)) fail("accepted answer “" + a + "” would be graded wrong: " + where); });
      if (accepts(q, "zzz")) fail("the matcher accepts gibberish: " + where);
    }
  } else if (q.type === "spot") {
    if (!Array.isArray(q.tokens) || !q.tokens.length) fail("spot needs tokens: " + where);
    else if (!Array.isArray(q.a) || !q.a.length) fail("spot needs answers: " + where);
    else if (q.a.some(i => !(i >= 0 && i < q.tokens.length))) fail("spot index out of range: " + where);
    else if (q.a.length >= q.tokens.length) fail("spot answer is every token: " + where);
    // repeated tokens are fine - a sentence can hold two commas, and the answer is by index
  } else fail("unknown question type " + q.type + ": " + where);
});

DECKS.forEach(d => {
  if (!d.study || !d.study.length) fail("deck " + d.id + " has no study guide");
  else d.study.forEach(sec => sec.items.forEach(it => {
    if (!it[0] || !it[1]) fail("empty study item in " + d.id + " / " + sec.h);
  }));
  if (d.bank.length < 12) console.log("note: deck " + d.id + " has only " + d.bank.length + " questions, so a quick round is short");
});

console.log("questions checked: " + ALL.length + ", problems: " + bad);
console.log(bad ? "CHECK FAILED" : "ALL CHECKS PASSED");
process.exit(bad ? 1 : 0);
