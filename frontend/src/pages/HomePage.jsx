import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Compass, ShieldCheck, Sparkles } from 'lucide-react';
import { Badge, Button, Skeleton } from '@/components/ui';
import { CategoryBar } from '@/components/stays/CategoryBar';
import { PropertyCard } from '@/components/stays/PropertyCard';
import { SearchBar } from '@/components/stays/SearchBar';
import { useStays } from '@/context/StayContext';
import { FEATURED_DESTINATIONS } from '@/data/mockData';

export default function HomePage() {
  const { properties, propertiesLoading } = useStays();
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState('All');

  const popularStays = properties
    .filter((p) => (selectedCategory === 'All' ? p.isPopular : p.category === selectedCategory))
    .slice(0, 4);

  const recentStays = [...properties]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 4);

  const handleCategoryChange = (categoryId) => {
    setSelectedCategory(categoryId);
  };

  return (
    <div className="space-y-16 pb-6">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-sand-200 bg-gradient-to-b from-sand-100/80 via-sand-50 to-sand-50 pt-10 pb-14 sm:pt-14 sm:pb-16">
        <div className="container-app space-y-8">
          <div className="max-w-3xl space-y-4">
            <Badge variant="brand">
              <Sparkles className="h-3.5 w-3.5" />
              Curated Stays Across 25+ Destinations
            </Badge>
            <h1 className="font-display text-4xl font-semibold leading-[1.1] text-pine-900 sm:text-5xl lg:text-6xl">
              Discover stays. <span className="text-brand-500">Create memories.</span>
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-sand-700 sm:text-lg">
              Handpicked coastal villas, quiet mountain cabins, desert domes, and sunlit city lofts hosted by people who care about every detail.
            </p>
          </div>

          {/* Search Bar */}
          <SearchBar />

          {/* Trust Pills */}
          <div className="flex flex-wrap items-center gap-6 pt-1 text-xs font-medium text-sand-700 sm:text-sm">
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-pine-700" />
              Verified hosts &amp; instant availability checks
            </span>
            <span className="inline-flex items-center gap-2">
              <Compass className="h-4 w-4 text-brand-500" />
              No hidden booking surprises
            </span>
          </div>
        </div>
      </section>

      {/* Categories & Popular Stays */}
      <section className="container-app space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-2xl font-semibold text-pine-900 sm:text-3xl">
              Popular Accommodations
            </h2>
            <p className="mt-1 text-sm text-sand-500">
              Filter by travel mood or explore all curated stays.
            </p>
          </div>
          <Link
            to={
              selectedCategory === 'All'
                ? '/listings'
                : `/listings?category=${encodeURIComponent(selectedCategory)}`
            }
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700"
          >
            Explore all stays
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <CategoryBar selected={selectedCategory} onSelect={handleCategoryChange} />

        {propertiesLoading && properties.length === 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <Skeleton key={item} className="h-80 w-full rounded-2xl" />
            ))}
          </div>
        ) : popularStays.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {popularStays.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-sand-200 bg-white p-8 text-center">
            <p className="text-sm text-sand-700">
              No stays matched that category yet. Try browsing all properties.
            </p>
          </div>
        )}
      </section>

      {/* Featured Destinations */}
      <section className="container-app space-y-6">
        <div>
          <h2 className="font-display text-2xl font-semibold text-pine-900 sm:text-3xl">
            Featured Destinations
          </h2>
          <p className="mt-1 text-sm text-sand-500">
            Regions travelers are falling in love with this season.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURED_DESTINATIONS.map((dest) => (
            <button
              key={dest.name}
              type="button"
              onClick={() =>
                navigate(`/listings?location=${encodeURIComponent(dest.name)}`)
              }
              className="group relative aspect-[4/5] overflow-hidden rounded-3xl bg-pine-900 text-left shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover"
            >
              <img
                src={dest.image}
                alt={`${dest.name}, ${dest.country}`}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-sand-900/85 via-sand-900/20 to-transparent" />
              <div className="absolute inset-x-5 bottom-5 space-y-1 text-white">
                <span className="inline-block rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-sm">
                  {dest.staysCount} stays
                </span>
                <h3 className="font-display text-2xl font-semibold">
                  {dest.name}, {dest.country}
                </h3>
                <p className="text-xs text-white/85">{dest.tagline}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Recently Added Properties */}
      <section className="container-app space-y-6">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-display text-2xl font-semibold text-pine-900 sm:text-3xl">
              Recently Added Properties
            </h2>
            <p className="mt-1 text-sm text-sand-500">
              Fresh sanctuaries just welcomed onto Wanderlust.
            </p>
          </div>
          <Link
            to="/listings"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700"
          >
            View all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {recentStays.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      </section>

      {/* Become a Host Banner */}
      <section className="container-app">
        <div className="relative overflow-hidden rounded-3xl bg-pine-900 px-6 py-10 text-white sm:px-12 sm:py-14">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="space-y-4 lg:col-span-8">
              <Badge
                variant="brand"
                className="border-brand-400/40 bg-brand-500/20 text-brand-100"
              >
                Host on Wanderlust
              </Badge>
              <h2 className="font-display text-3xl font-semibold sm:text-4xl">
                Share your home with curious travelers worldwide.
              </h2>
              <p className="max-w-xl text-sm leading-relaxed text-pine-100 sm:text-base">
                List your villa, mountain cabin, or city studio in minutes. Manage availability, pricing, and booking requests from one clean Host Dashboard.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
              <Link to="/register">
                <Button size="lg">Start Hosting</Button>
              </Link>
              <Link to="/host">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                >
                  Host Dashboard
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
