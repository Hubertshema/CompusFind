import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';

export default function NotFoundPage() {
  return (
    <section className="bg-white rounded-xl border border-gray-200 p-8 text-center space-y-3">
      <SEOHead title="Page Not Found" description="This CampusFind page could not be found." noindex />
      <h1 className="text-xl font-bold text-[#1C1E21]">Page not found</h1>
      <p className="text-sm text-[#65676B]">The page may have moved or no longer exists.</p>
      <Link to="/" className="inline-block text-sm font-semibold text-[#1877F2] hover:underline">
        Return to CampusFind
      </Link>
    </section>
  );
}
