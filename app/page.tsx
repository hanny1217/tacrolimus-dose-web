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

  const [copyMsg, setCopyMsg] = useState<string>("");

  function buildCopyText() {
    if (!result) return "";

    const doseEach = formatDose(result.doseEach_mg, inputs.roundingStep);
    const daily = formatDose(result.dailyDose_mg, inputs.roundingStep);

    const target = inputs.targetTrough_ng_mL === "" ? "" : String(inputs.targetTrough_ng_mL);
    const hct = inputs.hematocrit === "" ? "" : String(inputs.hematocrit);
    const tbil = inputs.tbil === "" ? "" : String(inputs.tbil);

    const flu = inputs.fluconazole === 1 ? "사용" : "미사용";
    const rLabel = inputs.r_cyp3a5 === 1 ? "1 (*1 allele, expressor)" : "0 (*3/*3, non-expressor)";
    const dLabel = inputs.d_cyp3a5 === 1 ? "1 (*1 allele, expressor)" : "0 (*3/*3, non-expressor)";

    return [
      "간이식 환자의 Tacrolimus 맞춤 용량 계산",
      `버전: ${result.calcVersion}`,
      "",
      `목표 Ctrough: ${target} ng/mL`,
      `Hematocrit: ${hct} %`,
      `Total bilirubin: ${tbil} mg/dL`,
      `Fluconazole 병용: ${flu}`,
      `수혜자 CYP3A5: ${rLabel}`,
      `기증자 CYP3A5: ${dLabel}`,
      `라운딩 단위: ${inputs.roundingStep} mg`,
      "",
      `12시간 간격 투여 시 1회 용량: ${doseEach} mg`,
      `1일 총 용량: ${daily} mg/day`,
    ].join("\n");
  }

  async function handleCopy() {
    const text = buildCopyText();
    if (!text) return;

    try {
      await navigator.clipboard.writeText(text);
      setCopyMsg("복사했습니다.");
    } catch {
      window.prompt("아래 내용을 복사하세요 (Ctrl+C)", text);
    } finally {
      window.setTimeout(() => setCopyMsg(""), 1500);
    }
  }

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
    <main className="container">
      <h1 className="pageTitle">간이식 환자의 Tacrolimus 맞춤 용량 계산</h1>
      <p className="subtitle">입력값 변경 시 자동 계산됩니다. (단위: ng/mL)</p>

      <div className="grid">
        <section className="card">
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

          <Field label="약물 선택">
            <select
              value={inputs.roundingStep}
              onChange={(e) => setInputs((p) => ({ ...p, roundingStep: Number(e.target.value) as 0.5 | 0.25 }))}
              style={inputStyle}
            >
              <option value={0.5}>0.5 mg 및 1 mg 캡슐</option>
              <option value={0.25}>0.25 mg, 0.5 mg 및 1 mg 캡슐</option>
            </select>
          </Field>
        </section>

        <section className="card">
          <h2 style={{ marginTop: 0 }}>결과</h2>

          <div className="buttonRow noPrint">
            <button className="btn" onClick={handleCopy} disabled={!result}>
              결과 복사
            </button>
            <button className="btn" onClick={() => window.print()} disabled={!result}>
              인쇄
            </button>
            {copyMsg && <span className="copyMsg">{copyMsg}</span>}
          </div>          

          {!result ? (
            <p style={{ color: "#777" }}>필수 입력을 채우면 자동으로 계산됩니다.</p>
          ) : (
            <>
              <ResultRow
                label="계산된 1회 용량"
                value={`${result.doseEach_raw_mg.toFixed(2)} mg`}
              />

              <ResultRow
                label="1일 총 용량 (경구제)"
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