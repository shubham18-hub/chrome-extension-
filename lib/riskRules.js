export const CONTRAINDICATIONS = {
  hypertension: ["nsaid", "pseudoephedrine", "ibuprofen", "diclofenac"],
  diabetes: ["high sugar syrup", "steroid syrup", "glucocorticoid"],
  kidney: ["contrast agent", "certain nsaids"],
  pregnancy: ["isotretinoin", "misoprostol", "tretinoin"],
  generic: ["alcohol content >5%"]
};

export function similarity(a, b) {
  const sa = a.toLowerCase();
  const sb = b.toLowerCase();
  if (sa === sb) return 1;
  const as = sa.split(/\s+/);
  const bs = sb.split(/\s+/);
  const aset = new Set(as);
  let inter = 0;
  bs.forEach(w => {
    if (aset.has(w)) inter++;
  });
  const union = new Set([...as, ...bs]).size;
  return inter / union;
}

export function fuzzyMatch(text, term, threshold = 0.8) {
  const t = text.toLowerCase();
  const tokens = term.toLowerCase().split(/\s+/);
  if (tokens.every(w => t.includes(w))) return true;
  return similarity(text, term) >= threshold;
}

export function severityScore(detail) {
  if (detail.type === 'allergy') return 5;
  if (detail.type === 'medication') return 4;
  if (detail.type === 'contraindication') return 4;
  if (detail.type === 'disease') return 3;
  return 1;
}
