import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Briefcase,
  ChevronDown,
  Compass,
  Heart,
  Home,
  LogOut,
  Menu,
  Search,
  User,
  X,
} from 'lucide-react';
import { Avatar, Badge, BrandLogo, Button } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { useStays } from '@/context/StayContext';
import { cn } from '@/utils/cn';

export function Navbar() {
  const { user, isAuthenticated, isHost, logout } = useAuth();
  const { wishlistIds } = useStays();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
    setMobileOpen(false);
    toast.success('Signed out of Wanderlust');
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    cn(
      'rounded-full px-3.5 py-2 text-sm font-medium transition-colors',
      isActive
        ? 'bg-sand-200/80 text-pine-900 font-semibold'
        : 'text-sand-700 hover:bg-sand-100 hover:text-sand-900'
    );

  return (
    <header className="sticky top-0 z-40 border-b border-sand-200 bg-sand-50/90 backdrop-blur-md">
      <div className="container-app flex h-18 items-center justify-between gap-4 py-3">
        {/* Brand */}
        <Link to="/" className="shrink-0" aria-label="Wanderlust Home">
          <BrandLogo />
        </Link>

        {/* Center quick search trigger (desktop) */}
        <button
          type="button"
          onClick={() => navigate('/listings')}
          className="hidden items-center gap-3 rounded-full border border-sand-200 bg-white py-1.5 pl-4 pr-2 text-sm shadow-sm transition hover:shadow-card md:flex"
        >
          <span className="font-medium text-sand-900">Anywhere</span>
          <span className="h-4 w-px bg-sand-200" />
          <span className="text-sand-500">Any week</span>
          <span className="h-4 w-px bg-sand-200" />
          <span className="text-sand-500">Add guests</span>
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-500 text-white">
            <Search className="h-4 w-4" />
          </span>
        </button>

        {/* Desktop Nav Links + User Menu */}
        <div className="hidden items-center gap-1.5 lg:flex">
          <NavLink to="/listings" className={navLinkClass}>
            Explore
          </NavLink>
          <NavLink to="/wishlist" className={navLinkClass}>
            <span className="inline-flex items-center gap-1.5">
              Wishlist
              {wishlistIds.length > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-500 px-1.5 text-[11px] font-bold text-white">
                  {wishlistIds.length}
                </span>
              )}
            </span>
          </NavLink>
          {isAuthenticated && (
            <NavLink to="/bookings" className={navLinkClass}>
              Trips
            </NavLink>
          )}
          {isHost && (
            <NavLink to="/host" className={navLinkClass}>
              Host Dashboard
            </NavLink>
          )}

          {!isAuthenticated ? (
            <div className="ml-2 flex items-center gap-2">
              <Link to="/login">
                <Button variant="ghost" size="sm">
                  Log in
                </Button>
              </Link>
              <Link to="/register">
                <Button size="sm">Sign up</Button>
              </Link>
            </div>
          ) : (
            <div className="relative ml-2">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-full border border-sand-200 bg-white py-1 pl-1.5 pr-3 shadow-sm transition hover:border-sand-300"
              >
                <Avatar name={user.name} src={user.avatar} size="sm" />
                <span className="max-w-[110px] truncate text-sm font-semibold text-sand-900">
                  {user.name.split(' ')[0]}
                </span>
                <ChevronDown className="h-4 w-4 text-sand-500" />
              </button>

              {menuOpen && (
                <div
                  className="absolute right-0 mt-2 w-60 rounded-2xl border border-sand-200 bg-white p-2 shadow-floating"
                  onMouseLeave={() => setMenuOpen(false)}
                >
                  <div className="border-b border-sand-100 px-3 py-2.5">
                    <p className="truncate text-sm font-semibold text-sand-900">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-sand-500">{user.email}</p>
                    <Badge variant={isHost ? 'pine' : 'brand'} className="mt-1.5 capitalize">
                      {user.role} account
                    </Badge>
                  </div>
                  <div className="mt-1 space-y-0.5">
                    <Link
                      to="/profile"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-sand-700 hover:bg-sand-100 hover:text-sand-900"
                    >
                      <User className="h-4 w-4" /> Profile &amp; Account
                    </Link>
                    <Link
                      to="/bookings"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-sand-700 hover:bg-sand-100 hover:text-sand-900"
                    >
                      <Briefcase className="h-4 w-4" /> My Bookings
                    </Link>
                    <Link
                      to="/wishlist"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-sand-700 hover:bg-sand-100 hover:text-sand-900"
                    >
                      <Heart className="h-4 w-4" /> Saved Stays ({wishlistIds.length})
                    </Link>
                    {isHost && (
                      <Link
                        to="/host"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-pine-700 hover:bg-pine-50"
                      >
                        <Home className="h-4 w-4" /> Host Dashboard
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-status-danger hover:bg-rose-50"
                    >
                      <LogOut className="h-4 w-4" /> Log out
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-sand-200 bg-white text-sand-900 lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-sand-200 bg-white px-4 py-4 lg:hidden">
          <div className="space-y-1">
            <Link
              to="/listings"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-sand-900 hover:bg-sand-100"
            >
              <Compass className="h-4 w-4 text-brand-500" /> Explore Stays
            </Link>
            <Link
              to="/wishlist"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-sand-900 hover:bg-sand-100"
            >
              <span className="flex items-center gap-2.5">
                <Heart className="h-4 w-4 text-brand-500" /> Wishlist
              </span>
              {wishlistIds.length > 0 && (
                <Badge variant="brand">{wishlistIds.length}</Badge>
              )}
            </Link>
            {isAuthenticated ? (
              <>
                <Link
                  to="/bookings"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-sand-900 hover:bg-sand-100"
                >
                  <Briefcase className="h-4 w-4 text-pine-700" /> My Trips
                </Link>
                <Link
                  to="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-sand-900 hover:bg-sand-100"
                >
                  <User className="h-4 w-4 text-pine-700" /> Profile
                </Link>
                {isHost && (
                  <Link
                    to="/host"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-pine-700 hover:bg-pine-50"
                  >
                    <Home className="h-4 w-4" /> Host Dashboard
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-status-danger hover:bg-rose-50"
                >
                  <LogOut className="h-4 w-4" /> Log out
                </button>
              </>
            ) : (
              <div className="mt-3 grid grid-cols-2 gap-2 pt-2">
                <Link to="/login" onClick={() => setMobileOpen(false)}>
                  <Button variant="outline" className="w-full" size="sm">
                    Log in
                  </Button>
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)}>
                  <Button className="w-full" size="sm">
                    Sign up
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
