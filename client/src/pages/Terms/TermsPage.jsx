export default function TermsPage() {
  return (
    <article className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 sm:p-7 space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold text-[#1C1E21]">Terms of Use</h1>
        <p className="text-sm text-[#65676B]">Last updated: December 19, 2026</p>
        <p className="text-sm text-[#4B5563] leading-relaxed">
          These terms explain the basic rules for using CampusFind. Your campus may have additional
          policies that also apply. The institution or organization deploying CampusFind should
          review and approve these terms before launch.
        </p>
      </header>

      <section className="space-y-2">
        <h2 className="text-base font-bold text-[#1C1E21]">Use the service responsibly</h2>
        <p className="text-sm text-[#4B5563] leading-relaxed">
          Provide accurate information and use CampusFind for legitimate campus lost-and-found
          activity. Do not post content that is unlawful, abusive, misleading, or unrelated to
          finding or returning belongings. Do not impersonate another person, misuse another
          person’s information, or attempt to access accounts or conversations that are not yours.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-bold text-[#1C1E21]">Reports, claims, and messages</h2>
        <p className="text-sm text-[#4B5563] leading-relaxed">
          You are responsible for the text and images you submit and should only upload material you
          have permission to share. Public reports may be visible to other users. Keep sensitive
          ownership evidence out of public descriptions; submit it only through the private claim
          fields. Use messaging respectfully and do not send passwords, login codes, or unnecessary
          personal information.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-bold text-[#1C1E21]">Safe exchanges</h2>
        <p className="text-sm text-[#4B5563] leading-relaxed">
          CampusFind helps people connect but does not verify ownership or arrange handovers for
          them. Use your judgment, verify an item before returning it, and choose a public campus
          location. Do not share account credentials or meet somewhere you consider unsafe.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-bold text-[#1C1E21]">Moderation and availability</h2>
        <p className="text-sm text-[#4B5563] leading-relaxed">
          Campus administrators may review reports and claims, remove content, or restrict accounts
          under campus rules. The service and its listings are provided to help users connect; a
          listing, match, or claim does not guarantee that an item will be found or returned.
          Features may change or be unavailable from time to time.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-bold text-[#1C1E21]">Updates and questions</h2>
        <p className="text-sm text-[#4B5563] leading-relaxed">
          These terms may be updated as the service changes. Continued use after an updated version
          is posted is subject to the revised terms and any applicable campus requirements. Contact
          the institution operating your CampusFind deployment through its official support channel
          with questions.
        </p>
      </section>
    </article>
  );
}
