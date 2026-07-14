"use client";

import { useMemo, useState } from "react";
import { calcTacDoseBID } from "../lib/calcTacDose";
import { formatDose } from "../lib/formatDose";

type InputsState = {
  hematocrit: number | "";
  tbil: number | "";
  fluconazole: 0 | 1;
  r_cyp3a5: 0 | 1;
  d_cyp3a5: 0 | 1;
  targetTrough_ng_mL: number | "";
  roundingStep: 0.5 | 0.25;
};

export default function Page() {
  const [inputs, setInputs] = useState<InputsState>({
    hematocrit: "",
    tbil: "",
    fluconazole: 0,
    r_cyp3a5: 0,
    d_cyp3a5: 0,
    targetTrough_ng_mL: "",
    roundingStep: 0.5,
  });

  const result = useMemo(() => {
    if (inputs.hematocrit === "" || inputs.tbil === "" || inputs.targetTrough_ng_mL === "") return null;

    return calcTacDoseBID({
      hematocrit: Number(inputs.hematocrit),
      tbil: Number(inputs.tbil),
      fluconazole: inputs.fluconazole,
      r_cyp3a5: inputs.r_cyp3a5,
      d_cyp3a5: inputs.d_cyp3a5,
      targetTrough_ng_mL: Number(inputs.targetTrough_ng_mL),
      roundingStep: inputs.roundingStep,
    });
  }, [inputs]);

  return (
    <main style={{ maxWidth: 980, margin: "0 auto", padding: 20, fontFamily: "system-ui, Arial" }}>
      <h1 className="pageTitle">간이식 환자의 Tacrolimus 맞춤 용량 계산</h1>
      <p className="subtitle">입력값 변경 시 자동 계산됩니다. (단위: ng/mL)</p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 14 }}>
        <section style={{ border: "1px solid #ddd", borderRadius: 10, padding: 14 }}>
          <h2 style={{ marginTop: 0 }}>입력</h2>

          <Field
            label={
              <>
                Tacrolimus 목표 C<sub>trough</sub> (ng/mL)
              </>
            }
          >
            <input
              type="number"
              step="0.1"
              value={inputs.targetTrough_ng_mL}
              onChange={(e) =>
                setInputs((p) => ({ ...p, targetTrough_ng_mL: e.target.value === "" ? "" : Number(e.target.value) }))
              }
              style={inputStyle}
              placeholder="예: 8"
            />
          </Field>

          <Field label="Hematocrit (%)">
            <input
              type="number"
              step="0.1"
              value={inputs.hematocrit}
              onChange={(e) => setInputs((p) => ({ ...p, hematocrit: e.target.value === "" ? "" : Number(e.target.value) }))}
              style={inputStyle}
              placeholder="예: 32"
            />
          </Field>

          <Field label="Total bilirubin (mg/dL)">
            <input
              type="number"
              step="0.01"
              min="0"
              value={inputs.tbil}
              onChange={(e) => setInputs((p) => ({ ...p, tbil: e.target.value === "" ? "" : Number(e.target.value) }))}
              style={inputStyle}
              placeholder="예: 1.8"
            />
          </Field>

          <Field label="Fluconazole 병용">
            <select
              value={inputs.fluconazole}
              onChange={(e) => setInputs((p) => ({ ...p, fluconazole: Number(e.target.value) as 0 | 1 }))}
              style={inputStyle}
            >
              <option value={0}>0 (미사용)</option>
              <option value={1}>1 (사용)</option>
            </select>
          </Field>

          <Field label="수혜자 CYP3A5 유전형 (0/1)">
            <select
              value={inputs.r_cyp3a5}
              onChange={(e) => setInputs((p) => ({ ...p, r_cyp3a5: Number(e.target.value) as 0 | 1 }))}
              style={inputStyle}
            >
              <option value={0}>0 (*3/*3, non-expressor)</option>
              <option value={1}>1 (*1 allele, expressor)</option>
            </select>
          </Field>

          <Field label="기증자 CYP3A5 유전형 (0/1)">
            <select
              value={inputs.d_cyp3a5}
              onChange={(e) => setInputs((p) => ({ ...p, d_cyp3a5: Number(e.target.value) as 0 | 1 }))}
              style={inputStyle}
            >
              <option value={0}>0 (*3/*3, non-expressor)</option>
              <option value={1}>1 (*1 allele, expressor)</option>
            </select>
          </Field>

          <Field label="라운딩 단위">
            <select
              value={inputs.roundingStep}
              onChange={(e) => setInputs((p) => ({ ...p, roundingStep: Number(e.target.value) as 0.5 | 0.25 }))}
              style={inputStyle}
            >
              <option value={0.5}>0.5 mg (표시 1자리)</option>
              <option value={0.25}>0.25 mg (표시 2자리)</option>
            </select>
          </Field>
        </section>

        <section style={{ border: "1px solid #ddd", borderRadius: 10, padding: 14 }}>
          <h2 style={{ marginTop: 0 }}>결과</h2>

          {!result ? (
            <p style={{ color: "#777" }}>필수 입력을 채우면 자동으로 계산됩니다.</p>
          ) : (
            <>
              <ResultRow
                label="12시간 간격 투여 시 1회 용량"
                value={`${formatDose(result.doseEach_mg, inputs.roundingStep)} mg`}
              />
              <ResultRow
                label="1일 총 용량"
                value={`${formatDose(result.dailyDose_mg, inputs.roundingStep)} mg/day`}
              />

              {result.warnings.length > 0 && (
                <div style={{ marginTop: 12, padding: 12, borderRadius: 10, border: "1px solid #f2c94c", background: "#fff7db" }}>
                  <div style={{ fontWeight: 700, marginBottom: 6 }}>주의/확인</div>
                  <ul style={{ margin: 0, paddingLeft: 18 }}>
                    {result.warnings.map((w, i) => <li key={i}>{w}</li>)}
                  </ul>
                </div>
              )}

              <details style={{ marginTop: 12 }}>
                <summary style={{ cursor: "pointer" }}>중간값 보기</summary>
                <div style={{ marginTop: 8, display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px 10px", fontSize: 13 }}>
                  <div>버전</div><div>{result.calcVersion}</div>
                  <div>Ka (1/h)</div><div>{result.Ka.toFixed(3)}</div>
                  <div>V/F (L)</div><div>{result.V_over_F.toFixed(2)}</div>
                  <div>CL/F (L/h)</div><div>{result.CL_over_F.toFixed(3)}</div>
                  <div>K (1/h)</div><div>{result.K.toFixed(5)}</div>
                  <div>1회 용량(라운딩 전)</div><div>{result.doseEach_raw_mg.toFixed(4)} mg</div>
                </div>
              </details>

              <p style={{ marginTop: 12, color: "#777", fontSize: 12 }}>
                본 도구는 참고용이며 최종 처방은 의료진 판단 하에 결정되어야 합니다.
              </p>
            </>
          )}
        </section>
      </div>
    </main>
  );
}

function Field({ label, children }: { label: React.ReactNode; children: React.ReactNode }) {
  return (
    <div style={{ display: "grid", gap: 6, marginBottom: 12 }}>
      <label style={{ fontSize: 13, color: "#444" }}>{label}</label>
      {children}
    </div>
  );
}

function ResultRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 12px", border: "1px solid #eee", borderRadius: 10, marginBottom: 10 }}>
      <div style={{ color: "#666" }}>{label}</div>
      <div style={{ fontWeight: 800, fontSize: 18 }}>{value}</div>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "10px 12px",
  borderRadius: 10,
  border: "1px solid #ddd",
  backgroundColor: "#fff",
  color: "#000",
};