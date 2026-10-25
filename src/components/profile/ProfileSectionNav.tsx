"use client";

const LINKS = [
  { id: "profile-about", label: "About" },
  { id: "profile-expertise", label: "Expertise" },
  { id: "profile-reviews", label: "Reviews" },
  { id: "profile-contact", label: "Contact" },
] as const;

export default function ProfileSectionNav() {
  return (
    <div
      className="sticky z-30 mb-4 -mx-1 px-1 py-2 overflow-x-auto scrollbar-hide"
      style={{ top: 72, background: "var(--profile-nav-bg, var(--ground))" }}
    >
      <div className="flex gap-2 min-w-max border-b pb-0" style={{ borderColor: "var(--border)" }}>
        {LINKS.map((link) => (
          <a
            key={link.id}
            href={`#${link.id}`}
            className="text-sm font-medium px-3 py-2 no-underline border-b-2 -mb-px transition-colors"
            style={{
              color: "var(--text-secondary)",
              borderColor: "transparent",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = "var(--link)";
              e.currentTarget.style.borderColor = "var(--link)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = "var(--text-secondary)";
              e.currentTarget.style.borderColor = "transparent";
            }}
          >
            {link.label}
          </a>
        ))}
      </div>
    </div>
  );
}
