import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import { Button, Card, Skeleton } from '@/components/ui';
import { CategoryBar } from '@/components/stays/CategoryBar';
import { PropertyCard } from '@/components/stays/PropertyCard';
import { SearchBar } from '@/components/stays/SearchBar';
import { useStays } from '@/context/StayContext';
import { formatCurrency } from '@/utils/formatters';

export default function ListingsPage() {
  const { properties, propertiesLoading, fetchProperties } = useStays();
  const [searchParams, setSearchParams] = useSearchParams();

  const [location, setLocation] = useState(searchParams.get('location') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [checkIn, setCheckIn] = useState(searchParams.get('checkIn') || '');
  const [checkOut, setCheckOut] = useState(searchParams.get('checkOut') || '');
  const [guests, setGuests] = useState(Number(searchParams.get('guests')) || 1);
  const [maxPrice, setMaxPrice] = useState(500);
  const [sortBy, setSortBy] = useState('featured');

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProperties({
        location: location.trim() || undefined,
        category: category !== 'All' ? category : undefined,
        maxPrice: maxPrice < 500 ? maxPrice : undefined,
        guests: guests > 1 ? guests : undefined,
        checkIn: checkIn || undefined,
        checkOut: checkOut || undefined,
        sort: sortBy,
        limit: 40,
      });
    }, 220);

    return () => clearTimeout(timer);
  }, [location, category, maxPrice, guests, checkIn, checkOut, sortBy, fetchProperties]);

  const handleSearchBar = (values) => {
    setLocation(values.location);
    setCheckIn(values.checkIn);
    setCheckOut(values.checkOut);
    setGuests(values.guests);

    const nextParams = new URLSearchParams();
    if (values.location) nextParams.set('location', values.location);
    if (category !== 'All') nextParams.set('category', category);
    if (values.checkIn) nextParams.set('checkIn', values.checkIn);
    if (values.checkOut) nextParams.set('checkOut', values.checkOut);
    if (values.guests > 1) nextParams.set('guests', String(values.guests));
    setSearchParams(nextParams);
  };

  const resetFilters = () => {
    setLocation('');
    setCategory('All');
    setCheckIn('');
    setCheckOut('');
    setGuests(1);
    setMaxPrice(500);
    setSortBy('featured');
    setSearchParams({});
  };

  return (
    <div className="container-app space-y-8 py-8 sm:py-10">
      {/* Header & Search */}
      <div className="space-y-5">
        <div>
          <h1 className="font-display text-3xl font-semibold text-pine-900 sm:text-4xl">
            Explore Stays
          </h1>
          <p className="mt-1 text-sm text-sand-500">
            Search by destination, check availability, and refine by category, price, or guests.
          </p>
        </div>

        <SearchBar
          initialValues={{ location, checkIn, checkOut, guests }}
          onSearch={handleSearchBar}
        />
      </div>

      {/* Category Pills & Filter Bar */}
      <div className="space-y-4">
        <CategoryBar selected={category} onSelect={setCategory} />

        <Card padding="sm" className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-pine-900">
              <SlidersHorizontal className="h-4 w-4 text-brand-500" />
              <span>Filters</span>
            </div>

            {/* Max Price Slider */}
            <div className="flex items-center gap-3">
              <label htmlFor="price-filter" className="text-xs font-semibold text-sand-700">
                Max price: <span className="text-pine-900 tabular-nums">{formatCurrency(maxPrice)}</span>/night
              </label>
              <input
                id="price-filter"
                type="range"
                min={80}
                max={500}
                step={10}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-32 accent-brand-500"
              />
            </div>

            {/* Minimum Guests */}
            <div className="flex items-center gap-2">
              <label htmlFor="guests-filter" className="text-xs font-semibold text-sand-700">
                Min guests:
              </label>
              <select
                id="guests-filter"
                value={guests}
                onChange={(e) => setGuests(Number(e.target.value))}
                className="rounded-xl border border-sand-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-sand-900 focus:border-pine-700 focus:outline-none"
              >
                {[1, 2, 3, 4, 6, 8].map((num) => (
                  <option key={num} value={num}>
                    {num}+ guests
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Sort & Reset */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <label htmlFor="sort-select" className="text-xs font-semibold text-sand-700">
                Sort by:
              </label>
              <select
                id="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-xl border border-sand-300 bg-white px-3 py-1.5 text-xs font-semibold text-sand-900 focus:border-pine-700 focus:outline-none"
              >
                <option value="featured">Featured</option>
                <option value="newest">Newest</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>

            <Button
              variant="ghost"
              size="sm"
              leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
              onClick={resetFilters}
            >
              Reset
            </Button>
          </div>
        </Card>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-sm text-sand-700">
        <p>
          Showing <span className="font-semibold text-sand-900">{properties.length}</span>{' '}
          {properties.length === 1 ? 'stay' : 'stays'}
          {location && (
            <>
              {' '}
              matching <span className="font-semibold text-brand-600">&ldquo;{location}&rdquo;</span>
            </>
          )}
        </p>
      </div>

      {/* Results Grid */}
      {propertiesLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((item) => (
            <Skeleton key={item} className="h-80 w-full rounded-2xl" />
          ))}
        </div>
      ) : properties.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {properties.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      ) : (
        <Card className="py-14 text-center">
          <h2 className="font-display text-2xl font-semibold text-pine-900">
            No stays match these filters
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-sand-500">
            Try increasing your maximum nightly price, lowering guest count, or clearing your search query.
          </p>
          <Button className="mt-5" onClick={resetFilters}>
            Reset All Filters
          </Button>
        </Card>
      )}
    </div>
  );
}
