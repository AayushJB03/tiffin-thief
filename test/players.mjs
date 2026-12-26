// Simulated players. They measure these bots, not real people, but show if a day is fair.
export const seeded = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// cap: how full they let their cheeks get. react: seconds to notice a cue. lapse: chance of missing one.
export const PLAYERS = {
  timid: { cap: 0.3, react: 0.45, lapse: 0.03 },
  beginner: { cap: 0.6, react: 0.5, lapse: 0.12 },
  average: { cap: 0.65, react: 0.38, lapse: 0.05 },
  expert: { cap: 0.75, react: 0.27, lapse: 0.01 },
};

export function play({ Period }, day, player, rng) {
  const p = new Period(day, rng), dt = 1 / 60;
  let resting = false, cue = null, delay = 0, missed = false;
  while (!p.result) {
    const danger = p.teacher !== 'writing' || p.monitor !== 'reading';
    if (danger !== !!cue) {
      cue = danger; delay = player.react * (0.8 + rng() * 0.5); missed = danger && rng() < player.lapse;
      if (missed) delay += 0.5;
    }
    delay -= dt;
    const stop = delay > 0 ? !danger : danger;
    if (p.cheeks >= player.cap * (p.sticky ? 0.7 : 1)) resting = true;
    if (p.cheeks <= Math.max(0.05, player.cap - 0.3)) resting = false;
    const order = p.foods.map((f, i) => i).filter((i) => p.foods[i].eaten < p.foods[i].pieces);
    const crunchy = (i) => p.foods[i].kind === 'crunchy';
    let pick = order.find((i) => crunchy(i) === p.train > 0) ?? order[0];
    if (crunchy(pick) && p.train <= 0 && p.noise > 0.65) resting = true;
    p.step(dt, stop || resting ? null : pick);
  }
  return p;
}
