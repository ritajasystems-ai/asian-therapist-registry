"use client";
export default function DeleteButton({ id }: { id: string }) {
  return (
    <form
      action={`/api/admin/clinicians/${id}/delete`}
      method="POST"
      onSubmit={(e) => {
        if (!confirm("Delete this clinician? They'll be hidden everywhere but can be restored from the Deleted tab.")) e.preventDefault();
      }}
      style={{ marginLeft: 12 }}
    >
      <button
        type="submit"
        style={{ fontSize: 12, padding: "6px 14px", borderRadius: 6, background: "rgba(244,63,94,0.12)", color: "#F43F5E", border: "1px solid rgba(244,63,94,0.3)", cursor: "pointer", fontWeight: 600 }}
      >
        Delete clinician
      </button>
    </form>
  );
}
