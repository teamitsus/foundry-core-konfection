"use client";

import { useMemo, useState } from "react";

type Locale = "tr" | "en";
type FitPreference = "close" | "balanced" | "relaxed";

const text = {
  tr: {
    label: "Fit Finder · yerel ön izleme", privacy: "Bu ön izleme ölçünü yüklemez veya kaydetmez.",
    waist: "Bel çevresi", preference: "Nasıl dursun?", close: "Vücuda yakın",
    balanced: "Dengeli", relaxed: "Rahat", result: "Başlangıç aralığın",
    caveat: "Ürün kalıbı ve kumaş esnemesi doğrulandıktan sonra kesinleşecek.", status: "Prototip",
  },
  en: {
    label: "Fit Finder · local preview", privacy: "This preview does not upload or save your measurement.",
    waist: "Waist circumference", preference: "How should it sit?", close: "Close",
    balanced: "Balanced", relaxed: "Relaxed", result: "Your starting range",
    caveat: "To be confirmed after the product pattern and fabric stretch are validated.", status: "Prototype",
  },
} as const;

function getRange(waist: number, preference: FitPreference) {
  const adjusted = waist + (preference === "close" ? -2 : preference === "relaxed" ? 3 : 0);
  if (adjusted <= 74) return "S";
  if (adjusted <= 82) return "S / M";
  if (adjusted <= 90) return "M / L";
  if (adjusted <= 98) return "L / XL";
  if (adjusted <= 106) return "XL / 2XL";
  return "2XL+";
}

export function FitFinder({ locale }: { locale: Locale }) {
  const [waist, setWaist] = useState(84);
  const [preference, setPreference] = useState<FitPreference>("balanced");
  const labels = text[locale];
  const result = useMemo(() => getRange(waist, preference), [preference, waist]);

  return (
    <div className="fit-finder">
      <div className="fit-finder-controls">
        <div className="fit-finder-meta"><span>{labels.label}</span><b>{labels.status}</b></div>
        <label className="range-control">
          <span>{labels.waist}<output>{waist} cm</output></span>
          <input type="range" min="66" max="116" step="1" value={waist} onChange={(event) => setWaist(Number(event.target.value))} />
        </label>
        <fieldset className="fit-preference">
          <legend>{labels.preference}</legend>
          {(["close", "balanced", "relaxed"] as const).map((option) => (
            <button type="button" key={option} className={preference === option ? "is-active" : ""} aria-pressed={preference === option} onClick={() => setPreference(option)}>{labels[option]}</button>
          ))}
        </fieldset>
        <p className="fit-privacy"><span aria-hidden="true">●</span>{labels.privacy}</p>
      </div>
      <div className="fit-result" aria-live="polite"><span>{labels.result}</span><strong>{result}</strong><p>{labels.caveat}</p></div>
    </div>
  );
}
