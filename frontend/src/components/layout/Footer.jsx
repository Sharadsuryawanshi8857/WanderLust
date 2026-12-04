import { Link } from 'react-router-dom';
import { BrandLogo } from '@/components/ui';

export function Footer() {
  return (
    <footer className="mt-20 border-t border-sand-200 bg-sand-100/70">
      <div className="container-app py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3 sm:col-span-2 lg:col-span-1">
            <BrandLogo showTagline />
            <p className="max-w-xs text-sm leading-relaxed text-sand-700">
              Curated coastal bungalows, mountain cabins, and architectural homes designed for meaningful travel.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-sand-900">
              Discover
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-sand-700">
              <li>
                <Link to="/listings?category=Beach" className="hover:text-brand-600">
                  Beach Retreats
                </Link>
              </li>
              <li>
                <Link to="/listings?category=Mountains" className="hover:text-brand-600">
                  Mountain Cabins
                </Link>
              </li>
              <li>
                <Link to="/listings?category=Villas" className="hover:text-brand-600">
                  Private Villas
                </Link>
              </li>
              <li>
                <Link to="/listings?category=Camping" className="hover:text-brand-600">
                  Glamping &amp; Domes
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-sand-900">
              Guest Experience
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-sand-700">
              <li>
                <Link to="/listings" className="hover:text-brand-600">
                  Browse All Stays
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="hover:text-brand-600">
                  Saved Wishlist
                </Link>
              </li>
              <li>
                <Link to="/bookings" className="hover:text-brand-600">
                  Manage Bookings
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-brand-600">
                  Account Profile
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-sand-900">
              Hosting
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-sand-700">
              <li>
                <Link to="/register" className="hover:text-brand-600">
                  Become a Host
                </Link>
              </li>
              <li>
                <Link to="/host" className="hover:text-brand-600">
                  Host Dashboard
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-brand-600">
                  Host Sign In
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-sand-200 pt-6 text-xs text-sand-500 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Wanderlust Hospitality. All rights reserved.</p>
          <p>Discover stays. Create memories.</p>
        </div>
      </div>
    </footer>
  );
}
