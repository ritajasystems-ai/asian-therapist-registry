"use client";
export default function PurgeButton({ id }: { id: string }) {
  return (
    <form
      action={`/api/admin/clinicians/${id}/purge`}
      method="POST"
      onSubmit={(e) => {
        if (!confirm("Permanently delete this clinician? This removes their account entirely and cannot be undone.")) e.preventDefault();
      }}
      style={{ display: "inline" }}
    >
      <button type="submit" style={{ background: "none", border: "none", color: "#F43F5E", fontSize: 12, cursor: "pointer", padding: 0, fontFamily: "inherit" }}>
        Delete permanently
      </button>
    </form>
  );
}
