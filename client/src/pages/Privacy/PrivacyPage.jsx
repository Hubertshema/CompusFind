export default function PrivacyPage() {
  return (
    <article className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 sm:p-7 space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold text-[#1C1E21]">Privacy Notice</h1>
        <p className="text-sm text-[#65676B]">Last updated: December 19, 2026</p>
        <p className="text-sm text-[#4B5563] leading-relaxed">
          This notice describes information CampusFind handles to provide campus lost-and-found
          features. The institution or organization deploying CampusFind operates the service and
          should provide its privacy contact and any campus-specific terms.
        </p>
      </header>

      <section className="space-y-2">
        <h2 className="text-base font-bold text-[#1C1E21]">Information you provide</h2>
        <p className="text-sm text-[#4B5563] leading-relaxed">
          Account information can include your name, email address, campus, and password. Student
          ID number and phone number are optional account fields; profile photos may also be
          uploaded. Passwords are stored as password hashes rather than readable passwords.
        </p>
        <p className="text-sm text-[#4B5563] leading-relaxed">
          Reports can contain an item title, description, lost-or-found status, date, location, and
          photos. Claims, private ownership-verification details, messages, and notification data
          are processed when you use those features.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-bold text-[#1C1E21]">What other users can see</h2>
        <p className="text-sm text-[#4B5563] leading-relaxed">
          Public item reports show the report details and may show the reporter’s name, campus, and
          photos. A claimant can see their own submission. The item reporter and campus
          administrators can review claims and private verification details. Conversations are
          available to their participants. Do not include sensitive information in a public report
          or photo.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-bold text-[#1C1E21]">How information is used and stored</h2>
        <p className="text-sm text-[#4B5563] leading-relaxed">
          Information is used to operate accounts, publish and manage reports, support claims and
          conversations, deliver in-app notifications, and protect the service. The current
          deployment uses application and database hosting, and Cloudinary for uploaded images.
          Those providers process information needed to deliver their services.
        </p>
        <p className="text-sm text-[#4B5563] leading-relaxed">
          Sign-in credentials use a session token stored by the app in browser storage; the server
          also issues an authentication cookie. Sign out on shared devices and do not share
          authentication tokens.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-bold text-[#1C1E21]">Retention and your choices</h2>
        <p className="text-sm text-[#4B5563] leading-relaxed">
          You can update your profile and manage or delete your own reports using the available
          account features. CampusFind does not currently provide self-service account deletion or
          publish a fixed retention period for account, message, or claim records. For access,
          correction, or deletion requests, contact the institution operating your CampusFind
          deployment through its official support channel.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-bold text-[#1C1E21]">Changes and questions</h2>
        <p className="text-sm text-[#4B5563] leading-relaxed">
          The deploying institution should review this notice against its actual hosting setup,
          applicable privacy requirements, and retention practices before launch. Updated notices
          will be posted on this page. Contact that institution’s privacy or support contact with
          questions or requests.
        </p>
      </section>
    </article>
  );
}
