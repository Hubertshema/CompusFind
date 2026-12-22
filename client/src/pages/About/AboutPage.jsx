import {
  Bell,
  CheckCircle2,
  Code2,
  Compass,
  ExternalLink,
  Globe,
  HeartHandshake,
  Lock,
  Mail,
  MessageCircle,
  PlusCircle,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';

const PILLARS = [
  {
    icon: ShieldCheck,
    title: 'Verified Ownership',
    description:
      'Private claim details such as serial numbers, lock screens, or unique marks stay visible only to the reporter and campus administrators.',
  },
  {
    icon: Sparkles,
    title: 'Real-Time Discovery',
    description:
      'Instant feed updates, automated lost-and-found match suggestions, and structured campus filters help reunite belongings faster.',
  },
  {
    icon: Lock,
    title: 'Safe Campus Handovers',
    description:
      'Built-in direct messaging lets students coordinate exchanges safely in public campus spaces like the library desk or student center.',
  },
  {
    icon: Users,
    title: 'Community Powered',
    description:
      'Designed around everyday student life—replacing scattered group chats and paper flyers with one organized campus network.',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    icon: PlusCircle,
    title: 'Post a Report',
    description:
      'Share clear photos, the campus building or location, category, and date when an item is lost or found.',
  },
  {
    step: '02',
    icon: Search,
    title: 'Match & Connect',
    description:
      'Browse filtered listings, receive automated match suggestions, and reach out directly through private messaging.',
  },
  {
    step: '03',
    icon: CheckCircle2,
    title: 'Verify & Return',
    description:
      'Confirm ownership through private claim review, meet at a public campus spot, and mark the item as returned.',
  },
];

const AUDIENCE = [
  {
    icon: Compass,
    role: 'For Students',
    detail:
      'Quickly search lost belongings by building, date, and category instead of scrolling through dozens of unrelated chats.',
  },
  {
    icon: HeartHandshake,
    role: 'For Good Samaritans',
    detail:
      'Post a found item in under a minute and review private ownership claims so it gets back to the right person.',
  },
  {
    icon: Bell,
    role: 'For Campus Teams',
    detail:
      'Manage campuses, categories, moderation reports, and student feedback from a dedicated administration workspace.',
  },
];

const DEVELOPERS = [
  {
    initials: 'PA',
    avatar: '/team/paccy.jpg',
    name: 'Paccy',
    handle: '@tpaccy6-star',
    role: 'Full-Stack Developer & Co-Creator',
    bio: 'Led core product architecture, responsive UI/UX, real-time feed experience, and full-stack deployment across Vercel and Render.',
    email: 'tpaccy6@gmail.com',
    github: 'https://github.com/tpaccy6-star',
    portfolio: 'https://paccyportifolio.vercel.app/',
  },
  {
    initials: 'SH',
    avatar: '/team/hubert.jpg',
    name: 'Shema Hubert',
    handle: '@Hubertshema',
    role: 'Full-Stack Developer & Co-Creator',
    bio: 'Engineered backend services, authentication & email workflows, post engagement analytics, SEO infrastructure, and automated test coverage.',
    email: 'shemahubert2021@gmail.com',
    github: 'https://github.com/Hubertshema',
  },
];

const TECH_STACK = [
  'React',
  'Tailwind CSS',
  'TanStack Query',
  'Node.js & Express',
  'PostgreSQL (Neon)',
  'Socket.IO',
  'Cloudinary',
];

export default function AboutPage() {
  return (
    <article className="space-y-4 w-full min-w-0">
      {/* Hero Section */}
      <section className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gradient-to-br from-[#1877F2] to-[#1259B8] px-5 py-7 sm:px-8 sm:py-9 text-white">
          <div className="flex items-center gap-3 mb-4">
            <img
              src="/campusfind-icon.png"
              alt="CampusFind logo"
              className="w-11 h-11 rounded-xl bg-white p-1.5 shadow-sm shrink-0"
            />
            <div>
              <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-white/85">
                About CampusFind
              </span>
              <p className="text-sm font-bold leading-tight">Campus Lost &amp; Found Network</p>
            </div>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight max-w-xl">
            Reuniting campus communities with what matters most.
          </h1>
          <p className="mt-3 text-sm sm:text-base text-white/90 leading-relaxed max-w-2xl">
            CampusFind is a dedicated lost-and-found platform built for university and college
            campuses. We bring lost reports, found items, private ownership verification, and
            real-time messaging together in one trusted place.
          </p>

          <div className="mt-6 flex flex-wrap gap-2.5">
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-lg bg-white text-[#1877F2] hover:bg-gray-100 text-sm font-bold transition"
            >
              <Search className="w-4 h-4 shrink-0" />
              Browse Reports
            </Link>
            <Link
              to="/create?type=FOUND"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-lg bg-white/15 hover:bg-white/25 text-white border border-white/25 text-sm font-semibold transition"
            >
              <PlusCircle className="w-4 h-4 shrink-0" />
              Report an Item
            </Link>
          </div>
        </div>

        {/* Mission Statement */}
        <div className="p-5 sm:p-7 space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-[#1C1E21]">Our Mission</h2>
          <p className="text-sm text-[#4B5563] leading-relaxed">
            Losing a student ID, laptop charger, notebook, or set of keys on campus is stressful—and
            finding out where it ended up shouldn&apos;t depend on luck. CampusFind replaces
            fragmented notice boards and noisy chat groups with a structured, searchable feed so
            honest finders and anxious owners can connect quickly and safely.
          </p>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 sm:p-7 space-y-4">
        <div className="space-y-1">
          <h2 className="text-base sm:text-lg font-bold text-[#1C1E21]">How CampusFind Works</h2>
          <p className="text-xs sm:text-sm text-[#65676B]">
            Three straightforward steps from reporting an item to a safe return.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {HOW_IT_WORKS.map(({ step, icon: Icon, title, description }) => (
            <div
              key={step}
              className="rounded-xl border border-gray-200 bg-[#F0F2F5]/50 p-4 space-y-2.5 min-w-0"
            >
              <div className="flex items-center justify-between">
                <span className="w-9 h-9 rounded-lg bg-[#1877F2]/10 text-[#1877F2] flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </span>
                <span className="text-xs font-extrabold text-[#1877F2]/70 tracking-wider">
                  {step}
                </span>
              </div>
              <h3 className="text-sm font-bold text-[#1C1E21]">{title}</h3>
              <p className="text-xs text-[#4B5563] leading-relaxed">{description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Core Pillars */}
      <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 sm:p-7 space-y-4">
        <div className="space-y-1">
          <h2 className="text-base sm:text-lg font-bold text-[#1C1E21]">
            What Makes CampusFind Different
          </h2>
          <p className="text-xs sm:text-sm text-[#65676B]">
            Built with privacy, speed, and everyday campus safety at the core.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {PILLARS.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="rounded-xl border border-gray-200 p-4 flex items-start gap-3 min-w-0"
            >
              <div className="w-9 h-9 rounded-lg bg-[#1877F2]/10 text-[#1877F2] flex items-center justify-center shrink-0 mt-0.5">
                <Icon className="w-4 h-4" />
              </div>
              <div className="min-w-0 space-y-1">
                <h3 className="text-sm font-bold text-[#1C1E21]">{title}</h3>
                <p className="text-xs text-[#4B5563] leading-relaxed">{description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Built for Everyone on Campus */}
      <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 sm:p-7 space-y-4">
        <h2 className="text-base sm:text-lg font-bold text-[#1C1E21]">
          Built for Every Part of Campus
        </h2>
        <div className="divide-y divide-gray-100">
          {AUDIENCE.map(({ icon: Icon, role, detail }) => (
            <div key={role} className="py-3 first:pt-0 last:pb-0 flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-[#F0F2F5] text-[#1877F2] flex items-center justify-center shrink-0 mt-0.5">
                <Icon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-[#1C1E21]">{role}</h3>
                <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed mt-0.5">{detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Meet the Developers */}
      <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-1">
            <h2 className="text-base sm:text-lg font-bold text-[#1C1E21]">Meet the Developers</h2>
            <p className="text-xs sm:text-sm text-[#65676B]">
              Designed and engineered by students passionate about solving everyday campus
              problems.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#1877F2]/10 text-[#1877F2] text-xs font-semibold shrink-0">
            <Code2 className="w-3.5 h-3.5" />
            Core Team
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {DEVELOPERS.map((dev) => (
            <div
              key={dev.name}
              className="rounded-xl border border-gray-200 bg-[#F0F2F5]/40 p-4 flex flex-col justify-between gap-3.5 min-w-0"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-3 min-w-0">
                  {dev.avatar ? (
                    <img
                      src={dev.avatar}
                      alt={dev.name}
                      loading="lazy"
                      className="w-14 h-14 rounded-full object-cover object-top ring-2 ring-[#1877F2]/20 shrink-0 shadow-xs"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-full bg-[#1877F2] text-white font-bold text-sm flex items-center justify-center shrink-0 shadow-xs">
                      {dev.initials}
                    </div>
                  )}
                  <div className="min-w-0">
                    <h3 className="text-sm sm:text-base font-bold text-[#1C1E21] truncate">
                      {dev.name}
                    </h3>
                    <p className="text-xs font-semibold text-[#1877F2] truncate">{dev.role}</p>
                    <p className="text-[11px] text-[#65676B] truncate">{dev.handle}</p>
                  </div>
                </div>

                <p className="text-xs text-[#4B5563] leading-relaxed">{dev.bio}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-gray-200/80">
                <a
                  href={`mailto:${dev.email}`}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white border border-gray-200 hover:border-[#1877F2] text-xs font-semibold text-[#1C1E21] hover:text-[#1877F2] transition"
                >
                  <Mail className="w-3.5 h-3.5 shrink-0" />
                  Email
                </a>
                {dev.github && (
                  <a
                    href={dev.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white border border-gray-200 hover:border-[#1877F2] text-xs font-semibold text-[#1C1E21] hover:text-[#1877F2] transition"
                  >
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    GitHub
                  </a>
                )}
                {dev.portfolio && (
                  <a
                    href={dev.portfolio}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white border border-gray-200 hover:border-[#1877F2] text-xs font-semibold text-[#1C1E21] hover:text-[#1877F2] transition"
                  >
                    <Globe className="w-3.5 h-3.5 shrink-0" />
                    Portfolio
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="pt-2 border-t border-gray-100 space-y-2">
          <p className="text-xs font-semibold text-[#65676B] uppercase tracking-wide">
            Built With
          </p>
          <div className="flex flex-wrap gap-1.5">
            {TECH_STACK.map((tech) => (
              <span
                key={tech}
                className="px-2.5 py-1 rounded-full bg-[#F0F2F5] text-[#1C1E21] text-xs font-medium"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Contact & Feedback CTA */}
      <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <h2 className="text-base font-bold text-[#1C1E21]">Questions or Suggestions?</h2>
          <p className="text-xs sm:text-sm text-[#65676B]">
            Help us improve CampusFind for your campus community, or reach out directly.
          </p>
          <a
            href="mailto:find.campusrwanda@gmail.com"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#1877F2] hover:underline pt-1"
          >
            <Mail className="w-4 h-4 shrink-0" />
            find.campusrwanda@gmail.com
          </a>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <Link
            to="/feedback"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[40px] rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-xs sm:text-sm font-semibold transition"
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            Share Feedback
          </Link>
          <Link
            to="/help"
            className="inline-flex items-center justify-center px-4 py-2.5 min-h-[40px] rounded-lg bg-[#F0F2F5] hover:bg-gray-200 text-[#1C1E21] text-xs sm:text-sm font-semibold transition"
          >
            Help Center
          </Link>
        </div>
      </section>
    </article>
  );
}
