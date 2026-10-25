type Props = {
  clinicianType: string | null;
  degree: string | null;
  languages: string[];
  sessionFormats: string[];
  accepting: boolean;
  feeSummary: string | null;
};

const FORMAT_LABELS: Record<string, string> = {
  online: "Online video",
  in_person: "In-person",
  phone: "Phone",
};

export default function ProfileAtGlance({
  clinicianType,
  degree,
  languages,
  sessionFormats,
  accepting,
  feeSummary,
}: Props) {
  const profession = clinicianType
    ? clinicianType.charAt(0).toUpperCase() + clinicianType.slice(1)
    : null;

  return (
    <div
      className="rounded-xl border p-4 mb-4"
      style={{ background: "var(--surface)", borderColor: "var(--border)" }}
    >
      <div
        className="text-xs font-bold tracking-widest uppercase mb-3"
        style={{ color: "var(--text-secondary)" }}
      >
        At a glance
      </div>
      <dl className="m-0 space-y-3 text-sm">
        {profession && (
          <div>
            <dt className="text-xs m-0" style={{ color: "var(--text-muted)" }}>
              Profession
            </dt>
            <dd className="m-0 mt-0.5" style={{ color: "var(--text-primary)" }}>
              {degree ? `${degree} · ${profession}` : profession}
            </dd>
          </div>
        )}
        {languages.length > 0 && (
          <div>
            <dt className="text-xs m-0" style={{ color: "var(--text-muted)" }}>
              Languages
            </dt>
            <dd className="m-0 mt-0.5" style={{ color: "var(--text-primary)" }}>
              {languages.join(", ")}
            </dd>
          </div>
        )}
        {sessionFormats.length > 0 && (
          <div>
            <dt className="text-xs m-0" style={{ color: "var(--text-muted)" }}>
              Formats
            </dt>
            <dd className="m-0 mt-0.5" style={{ color: "var(--text-primary)" }}>
              {sessionFormats.map((f) => FORMAT_LABELS[f] ?? f).join(" · ")}
            </dd>
          </div>
        )}
        {feeSummary && (
          <div>
            <dt className="text-xs m-0" style={{ color: "var(--text-muted)" }}>
              Session fee
            </dt>
            <dd className="m-0 mt-0.5 font-medium" style={{ color: "var(--text-primary)" }}>
              {feeSummary}
            </dd>
          </div>
        )}
        <div>
          <dt className="text-xs m-0" style={{ color: "var(--text-muted)" }}>
            Availability
          </dt>
          <dd className="m-0 mt-0.5" style={{ color: accepting ? "#059669" : "var(--text-secondary)" }}>
            {accepting ? "Accepting new clients" : "Limited availability"}
          </dd>
        </div>
      </dl>
    </div>
  );
}
