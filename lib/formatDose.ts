export function formatDose(mg: number, step: 0.5 | 0.25) {
  const digits = step === 0.25 ? 2 : 1;
  return mg.toFixed(digits);
}