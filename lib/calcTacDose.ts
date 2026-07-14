export type Inputs = {
  hematocrit: number;           // %
  tbil: number;                 // mg/dL (must be > 0)
  fluconazole: 0 | 1;           // 0/1
  r_cyp3a5: 0 | 1;              // recipient (0/1)
  d_cyp3a5: 0 | 1;              // donor (0/1)
  targetTrough_ng_mL: number;   // ng/mL
  roundingStep: 0.5 | 0.25;     // mg
};

export type Output = {
  calcVersion: string;
  Ka: number;
  tau: number;
  V_over_F: number;    // L
  CL_over_F: number;   // L/h
  K: number;           // 1/h
  doseEach_raw_mg: number;
  doseEach_mg: number; // rounded
  dailyDose_mg: number; // BID total/day
  warnings: string[];
};

function roundToStep(x: number, step: number) {
  return Math.round(x / step) * step;
}

function calcG(r: 0 | 1, d: 0 | 1) {
  if (r === 1 && d === 1) return 1.58;  // R_E D_E
  if (r === 1 && d === 0) return 0.543; // R_E D_N
  if (r === 0 && d === 1) return 0.449; // R_N D_E
  return 0;                              // R_N D_N
}

export function calcTacDoseBID(inputs: Inputs): Output {
  const warnings: string[] = [];
  const calcVersion = "2026-07-14";

  const Ka = 4.48;
  const tau = 12;

  if (!(inputs.hematocrit > 0 && inputs.hematocrit <= 80)) warnings.push("Hematocrit(%) 값 범위 확인 필요");
  if (!(inputs.tbil > 0)) warnings.push("Total bilirubin은 0보다 커야 합니다.");
  if (!(inputs.targetTrough_ng_mL > 0)) warnings.push("목표 trough는 0보다 커야 합니다.");

  const V_over_F = 160 * Math.exp(-0.0125 * (inputs.hematocrit - 40.01));

  const G = calcG(inputs.r_cyp3a5, inputs.d_cyp3a5);
  const fluFactor = Math.exp(-0.583 * inputs.fluconazole);
  const tbilFactor = Math.pow(inputs.tbil / 1.24, -0.399);
  const CL_over_F = 2.38 * Math.exp(G) * fluFactor * tbilFactor;

  const K = CL_over_F / V_over_F;

  const Ctarget_mg_L = inputs.targetTrough_ng_mL / 1000;

  const bracket = 1 / (Math.exp(K * tau) - 1) - 1 / (Math.exp(Ka * tau) - 1);

  if (Math.abs(Ka - K) < 1e-6) warnings.push("Ka와 K가 매우 가까워 수치적으로 불안정할 수 있습니다.");
  if (!(bracket > 0)) warnings.push("계산 항(bracket)이 0 이하입니다. 입력값/식 확인 필요");

const doseEach_raw_mg =
  Ctarget_mg_L * V_over_F * ((Ka - K) / Ka) / bracket;

// ✅ 1일 총용량만 라운딩
const dailyDoseRaw_mg = 2 * doseEach_raw_mg;
const dailyDose_mg = Math.max(0, roundToStep(dailyDoseRaw_mg, inputs.roundingStep));

// ✅ 권장 1회 용량은 (라운딩된 1일 총용량)/2
const doseEach_mg = dailyDose_mg / 2;

  return {
    calcVersion,
    Ka,
    tau,
    V_over_F,
    CL_over_F,
    K,
    doseEach_raw_mg,
    doseEach_mg,
    dailyDose_mg,
    warnings,
  };
}