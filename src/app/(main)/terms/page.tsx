import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Use | AsianTherapist",
  description: "Terms and conditions for using the AsianTherapist directory platform.",
};

export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-16">
      <h1 className="font-serif text-3xl font-normal mb-2" style={{ color: "var(--text-primary)" }}>Terms of Use</h1>
      <p className="text-sm mb-10" style={{ color: "var(--text-muted)" }}>Last updated: August 2026</p>

      {[
        {
          title: "1. About AsianTherapist",
          body: `AsianTherapist is a directory platform that connects patients with Asian psychologists, psychiatrists, and counsellors worldwide. We are not a healthcare provider. We do not provide medical advice, diagnosis, or treatment. Use of this platform does not establish a doctor-patient relationship with AsianTherapist.`,
        },
        {
          title: "2. Eligibility",
          body: `You must be at least 18 years old to create an account. By registering, you confirm that the information you provide is accurate and complete. Clinicians must hold valid professional credentials in their jurisdiction and are solely responsible for the accuracy of their profile.`,
        },
        {
          title: "3. Clinician accounts",
          body: `Clinicians listed on AsianTherapist are independent practitioners. AsianTherapist does not employ clinicians and is not responsible for the quality, safety, or outcomes of any clinical services. All credentials submitted during registration are subject to manual verification before a profile is marked Verified. AsianTherapist reserves the right to remove any listing that violates these terms or appears inaccurate.`,
        },
        {
          title: "4. Patient accounts",
          body: `Patients use AsianTherapist to discover and contact clinicians. Any therapeutic relationship you establish is directly between you and the clinician. AsianTherapist is not a party to that relationship and accepts no liability for clinical outcomes. In a mental health emergency, please contact your local emergency services immediately.`,
        },
        {
          title: "5. Reviews",
          body: `Reviews may only be submitted by verified patients who have had at least one session with the clinician. Reviews must be honest and based on personal experience. Defamatory, false, or abusive reviews will be removed. AsianTherapist reserves the right to moderate all reviews.`,
        },
        {
          title: "6. Prohibited use",
          body: `You may not use AsianTherapist to post false or misleading information, impersonate another person, harvest contact details for spam, attempt to circumvent our security measures, or use the platform for any unlawful purpose.`,
        },
        {
          title: "7. Intellectual property",
          body: `The AsianTherapist name, logo, and platform design are the property of AsianTherapist. Clinician-submitted content (bio, photos, credentials) remains the property of the clinician. By submitting content, you grant AsianTherapist a non-exclusive licence to display it on the platform.`,
        },
        {
          title: "8. Limitation of liability",
          body: `AsianTherapist is provided "as is" without warranties of any kind. To the fullest extent permitted by law, AsianTherapist shall not be liable for any indirect, incidental, or consequential damages arising from your use of the platform.`,
        },
        {
          title: "9. Changes to these terms",
          body: `We may update these terms from time to time. Continued use of the platform after changes are posted constitutes acceptance of the revised terms.`,
        },
        {
          title: "10. Contact",
          body: `For questions about these terms, email hello@asiantherapist.app.`,
        },
      ].map(({ title, body }) => (
        <section key={title} className="mb-8">
          <h2 className="font-serif text-lg font-normal mb-3" style={{ color: "var(--text-primary)" }}>{title}</h2>
          <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>{body}</p>
        </section>
      ))}
    </div>
  );
}
