"use client";
import { useState } from "react";

const ethnicities = ["South Asian","East Asian","Southeast Asian","Central Asian","Diaspora","Mixed"];
const languages = [
  { label: "Nepali", count: 34 }, { label: "Hindi", count: 91 }, { label: "Mandarin", count: 67 },
  { label: "Bengali", count: 28 }, { label: "Tagalog", count: 19 }, { label: "Tamil", count: 22 }, { label: "Urdu", count: 31 },
];
const specialties = [
  { label: "Anxiety & stress", count: 112 }, { label: "Depression", count: 98 }, { label: "Trauma & PTSD", count: 56 },
  { label: "Family & couples", count: 44 }, { label: "ADHD", count: 38 }, { label: "Immigration stress", count: 29 }, { label: "Cultural identity", count: 51 },
];
const feeRanges = ["Under 1,000","1,000 – 2,500","2,500 – 5,000","5,000+"];

export default function FilterPanel() {
  const [selEthnicities, setSelEthnicities] = useState<string[]>(["South Asian","East Asian"]);
  const [selLangs, setSelLangs] = useState<string[]>(["Nepali","Hindi"]);
  const [selSpecs, setSelSpecs] = useState<string[]>(["Anxiety & stress"]);
  const [selFee, setSelFee] = useState("1,000 – 2,500");
  const [onlineOnly, setOnlineOnly] = useState(true);
  const [accepting, setAccepting] = useState(true);

  const toggleArr = (arr: string[], set: (v: string[]) => void, val: string) =>
    arr.includes(val) ? set(arr.filter((x) => x !== val)) : set([...arr, val]);

  return (
    <aside className="sticky rounded-2xl border overflow-hidden" style={{ top: 100, background: "var(--surface)", borderColor: "var(--border)" }}>
      <div className="px-4 py-3 border-b text-xs font-medium tracking-widest uppercase" style={{ background: "var(--teal-50)", borderColor: "var(--border)", color: "var(--teal-500)" }}>
        Refine results
      </div>

      {/* Ethnicity */}
      <div className="px-4 py-4 border-b" style={{ borderColor: "var(--border)" }}>
        <div className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: "var(--text-secondary)" }}>Clinician ethnicity</div>
        <div className="flex flex-wrap gap-1.5">
          {ethnicities.map((e) => (
            <button key={e} onClick={() => toggleArr(selEthnicities, setSelEthnicities, e)}
              className="text-xs px-2.5 py-1 rounded-full border transition-colors"
              style={selEthnicities.includes(e)
                ? { background: "var(--teal-700)", borderColor: "var(--teal-700)", color: "white" }
                : { background: "var(--teal-50)", borderColor: "var(--border)", color: "var(--teal-700)" }}>
              {e}
            </button>
          ))}
        </div>
      </div>

      {/* Language */}
      <div className="px-4 py-4 border-b" style={{ borderColor: "var(--border)" }}>
        <div className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: "var(--text-secondary)" }}>Language</div>
        <div className="flex flex-col gap-2">
          {languages.map((l) => (
            <label key={l.label} className="flex items-center gap-2 text-xs cursor-pointer" style={{ color: selLangs.includes(l.label) ? "var(--teal-700)" : "var(--text-secondary)" }}>
              <input type="checkbox" checked={selLangs.includes(l.label)} onChange={() => toggleArr(selLangs, setSelLangs, l.label)} className="w-3.5 h-3.5" style={{ accentColor: "var(--teal-500)" }} />
              <span className={selLangs.includes(l.label) ? "font-medium" : ""}>{l.label}</span>
              <span className="ml-auto tabular-nums" style={{ color: "var(--text-muted)" }}>{l.count}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Specialty */}
      <div className="px-4 py-4 border-b" style={{ borderColor: "var(--border)" }}>
        <div className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: "var(--text-secondary)" }}>Specialty</div>
        <div className="flex flex-col gap-2">
          {specialties.map((s) => (
            <label key={s.label} className="flex items-center gap-2 text-xs cursor-pointer" style={{ color: selSpecs.includes(s.label) ? "var(--teal-700)" : "var(--text-secondary)" }}>
              <input type="checkbox" checked={selSpecs.includes(s.label)} onChange={() => toggleArr(selSpecs, setSelSpecs, s.label)} className="w-3.5 h-3.5" style={{ accentColor: "var(--teal-500)" }} />
              <span className={selSpecs.includes(s.label) ? "font-medium" : ""}>{s.label}</span>
              <span className="ml-auto tabular-nums" style={{ color: "var(--text-muted)" }}>{s.count}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Session type */}
      <div className="px-4 py-4 border-b" style={{ borderColor: "var(--border)" }}>
        <div className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: "var(--text-secondary)" }}>Session type</div>
        <div className="flex flex-col gap-2">
          {[["Online video", true, setOnlineOnly, onlineOnly], ["In-person", false, null, false], ["Phone", false, null, false]].map(([label, , , checked]) => (
            <label key={label as string} className="flex items-center gap-2 text-xs cursor-pointer" style={{ color: "var(--text-secondary)" }}>
              <input type="checkbox" defaultChecked={checked as boolean} className="w-3.5 h-3.5" style={{ accentColor: "var(--teal-500)" }} />
              {label as string}
            </label>
          ))}
        </div>
      </div>

      {/* Availability */}
      <div className="px-4 py-4 border-b" style={{ borderColor: "var(--border)" }}>
        <div className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: "var(--text-secondary)" }}>Availability</div>
        <div className="flex flex-col gap-2">
          {["Accepting new patients","This week","Weekends","Evenings"].map((a, i) => (
            <label key={a} className="flex items-center gap-2 text-xs cursor-pointer" style={{ color: "var(--text-secondary)" }}>
              <input type="checkbox" defaultChecked={i === 0} className="w-3.5 h-3.5" style={{ accentColor: "var(--teal-500)" }} />
              {a}
            </label>
          ))}
        </div>
      </div>

      {/* Fee range */}
      <div className="px-4 py-4">
        <div className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: "var(--text-secondary)" }}>Fee range (NPR/session)</div>
        <div className="flex flex-col gap-2">
          {feeRanges.map((f) => (
            <label key={f} className="flex items-center gap-2 text-xs cursor-pointer" style={{ color: selFee === f ? "var(--teal-700)" : "var(--text-secondary)" }}>
              <input type="radio" name="fee" checked={selFee === f} onChange={() => setSelFee(f)} className="w-3.5 h-3.5" style={{ accentColor: "var(--teal-500)" }} />
              <span className={selFee === f ? "font-medium" : ""}>{f}</span>
            </label>
          ))}
        </div>
      </div>
    </aside>
  );
}
