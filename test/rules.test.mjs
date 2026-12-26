import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { play, PLAYERS, seeded } from './players.mjs';

const page = new URL('../index.html', import.meta.url);
const source = readFileSync(page, 'utf8').match(/<script id="rules">([\s\S]*?)<\/script>/)[1];
const rules = new Function(`${source}; return { Period, DAYS, FOODS, TUNE };`)();
const { Period, DAYS, TUNE } = rules;
const run = (p, seconds, want = null) => { for (let t = 0; t < seconds; t += 1 / 60) p.step(1 / 60, want); };
const until = (p, state) => { for (let i = 0; i < 6000 && p.teacher !== state; i++) p.step(1 / 60, null); };
const types = (p) => p.events.map((e) => e.type);

test('eating fills cheeks and letting go empties them', () => {
  const p = new Period(DAYS[0], seeded(1));
  run(p, 1, 0);
  assert.ok(p.foods[0].eaten > 0.6 && p.cheeks > 0.5);
  run(p, 1);
  assert.equal(p.cheeks, 0);
});
test('full cheeks stop you until you let go', () => {
  const p = new Period({ ...DAYS[0], pace: { ...DAYS[0].pace, write: [30, 30] } }, seeded(1));
  run(p, 2.5, 0);
  const { eaten } = p.foods[0];
  run(p, 1, 0);
  assert.equal(p.foods[0].eaten, eaten);
});
test('eating while watched is a strike, sitting still is not', () => {
  const p = new Period(DAYS[0], seeded(2));
  until(p, 'watching'); run(p, 0.5);
  assert.equal(p.strikes, 0);
  run(p, 0.1, 0);
  assert.equal(p.strikes, 1);
  assert.equal(p.teacher, 'scolding');
});
test('stuffed cheeks give you away even after letting go', () => {
  const p = new Period(DAYS[0], seeded(3));
  until(p, 'watching'); p.cheeks = 0.9; run(p, 0.2);
  assert.equal(p.strikes, 1);
});
test('crunchy food gets heard, unless a train is passing', () => {
  const day = { ...DAYS[1], train: false, pace: { ...DAYS[1].pace, write: [30, 30] } };
  const chew = (p) => { for (let i = 0; i < 240; i++) { p.cheeks = 0; p.step(1 / 60, 1); } return types(p); };
  assert.ok(chew(new Period(day, seeded(4))).includes('heard'));
  const covered = new Period(day, seeded(4)); covered.train = 10;
  assert.ok(!chew(covered).includes('heard'));
});
test('a tattle always brings the teacher round', () => {
  const p = new Period({ ...DAYS[4], pace: { ...DAYS[4].pace, write: [30, 30], bluff: 1 } }, seeded(5));
  p.monitor = 'peeking'; p.monitorLeft = 1.2; p.step(1 / 60, 0);
  assert.ok(types(p).includes('tattle'));
  run(p, 1);
  assert.equal(p.teacher, 'watching');
});
test('three strikes, the bell and an empty tiffin each end the period', () => {
  const greedy = new Period(DAYS[0], seeded(6)); // holds the button down and never lets go
  for (let i = 0; i < 6000 && !greedy.result; i++) greedy.step(1 / 60, greedy.foods.findIndex((f) => f.eaten < f.pieces));
  assert.equal(greedy.result, 'sentOut');
  assert.equal(greedy.stars(), 0);
  const idle = new Period(DAYS[0], seeded(7)); run(idle, 60);
  assert.equal(idle.result, 'bell');
  const p = new Period(DAYS[0], seeded(8));
  p.foods.forEach((f) => { f.eaten = f.pieces; }); p.step(1 / 60, null);
  assert.equal(p.result, 'won');
  assert.equal(p.stars(), 3);
});
test('the week is winnable and gets harder', () => {
  const rows = DAYS.map((day) => Object.fromEntries(Object.entries(PLAYERS).map(([name, player]) => {
    const games = Array.from({ length: 300 }, (_, i) => play(rules, day, player, seeded(i * 7 + 1)));
    const won = games.filter((g) => g.result === 'won');
    const left = won.map((g) => g.left).sort((a, b) => a - b);
    return [name, { win: won.length / 300, stars3: games.filter((g) => g.stars() === 3).length / 300, clean: games.filter((g) => !g.strikes).length / 300, left: left[left.length >> 1] ?? 0 }];
  })));
  rows.forEach((r, i) => console.log(DAYS[i].day.padEnd(10), Object.entries(r).map(([n, v]) =>
    `${n}: win ${Math.round(v.win * 100)}% clean ${Math.round(v.clean * 100)}% 3* ${Math.round(v.stars3 * 100)}% left ${v.left.toFixed(0)}s`).join(' | ')));
  assert.ok(rows[0].beginner.win > 0.75, 'Monday should welcome beginners');
  assert.ok(rows.every((r) => r.expert.win > 0.8), 'every day should be winnable');
  assert.ok(rows[5].beginner.win > 0.6 && rows[5].average.clean < rows[0].average.clean - 0.15, 'Saturday should be hard, but fair');
  assert.ok(rows[5].timid.win < 0.5, 'tiny safe nibbles should not beat Saturday');
  assert.ok(rows.every((r) => r.expert.stars3 > 0.6) && rows[5].expert.stars3 < 0.8 && rows.slice(1).every((r) => r.beginner.stars3 < 0.6), 'three stars should take skill, but be possible');
});
