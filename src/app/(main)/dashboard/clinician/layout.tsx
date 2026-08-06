import Link from "next/link";

const navLinks = [
  { href: "/dashboard/clinician",                label: "Overview" },
  { href: "/dashboard/clinician/inquiries",      label: "Inquiries" },
  { href: "/dashboard/clinician/reviews",        label: "Reviews" },
  { href: "/dashboard/clinician/edit-profile",   label: "Edit Profile" },
];

export default function ClinicianDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div>
      <nav
        style={{
          borderBottom: "1px solid var(--border)",
          background: "var(--surface)",
          paddingLeft: 24,
          display: "flex",
          gap: 0,
        }}
      >
        {navLinks.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            style={{
              display: "inline-block",
              padding: "12px 20px",
              fontSize: 14,
              fontWeight: 500,
              color: "var(--text-secondary)",
              textDecoration: "none",
              borderBottom: "2px solid transparent",
            }}
          >
            {l.label}
          </Link>
        ))}
      </nav>
      {children}
    </div>
  );
}
