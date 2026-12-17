// Stable shuffled order for quiz options. Most stored answers are option A, so
// showing options as stored would let a learner pass by always picking the
// first one. The order depends only on the question id: the same everywhere
// (quiz and results), and it never changes on reload. Returns the ORIGINAL
// option indexes in display order, so marking still uses the stored index.
export function optionOrder(questionId: string | number, count: number): number[] {
  let h = 2166136261;
  const s = `dgg-quiz:${questionId}`;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let seed = h >>> 0;
  const rand = () => {
    seed = (seed + 0x6d2b79f5) >>> 0;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const order = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}
