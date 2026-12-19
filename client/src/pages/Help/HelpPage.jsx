import { Link } from 'react-router-dom';

const helpTopics = [
  {
    title: 'Find a lost item',
    content:
      'Browse lost and found reports, then narrow the listings using the available category, location, and date filters. Open a report to review its details and contact the reporter.',
  },
  {
    title: 'Report something lost or found',
    content:
      'Sign in, choose the report type, and include a clear title, a useful description, the campus location, and the date. Photos can help someone recognize an item. Keep serial numbers, passwords, and other proof of ownership out of the public description.',
  },
  {
    title: 'Claim an item',
    content:
      'Open the found-item report and submit a claim with details that help the reporter verify ownership. The claim description and private verification details are for the reporter and campus administrators; do not put those details in a public report or message.',
  },
  {
    title: 'Arrange a safe handover',
    content:
      'Agree on a public, familiar campus location and verify ownership before handing an item over. Do not share account passwords, login codes, or sensitive personal information.',
  },
  {
    title: 'Account or report issue',
    content:
      'Check that you are signed in with the account used to create the report. You can update your profile and manage your own reports in the account pages. For a suspended account, privacy request, or safety concern, contact your campus administrator through your institution’s official support channel.',
  },
];

export default function HelpPage() {
  return (
    <article className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 sm:p-7 space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold text-[#1C1E21]">CampusFind Help</h1>
        <p className="text-sm text-[#65676B] leading-relaxed">
          Get help finding, reporting, and safely returning campus belongings.
        </p>
      </header>

      <nav aria-label="Quick links" className="flex flex-wrap gap-3 text-sm font-semibold">
        <Link to="/lost" className="text-[#1877F2] hover:underline">
          Browse lost reports
        </Link>
        <Link to="/found" className="text-[#1877F2] hover:underline">
          Browse found reports
        </Link>
        <Link to="/auth" className="text-[#1877F2] hover:underline">
          Sign in or register
        </Link>
      </nav>

      <div className="space-y-5">
        {helpTopics.map(({ title, content }) => (
          <section key={title} className="space-y-1.5">
            <h2 className="text-base font-bold text-[#1C1E21]">{title}</h2>
            <p className="text-sm text-[#4B5563] leading-relaxed">{content}</p>
          </section>
        ))}
      </div>
    </article>
  );
}
