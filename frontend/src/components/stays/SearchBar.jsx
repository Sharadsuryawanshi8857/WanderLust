import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, MapPin, Minus, Plus, Search, Users } from 'lucide-react';
import { Button } from '@/components/ui';

export function SearchBar({ initialValues = {}, onSearch }) {
  const navigate = useNavigate();
  const [location, setLocation] = useState(initialValues.location || '');
  const [checkIn, setCheckIn] = useState(initialValues.checkIn || '');
  const [checkOut, setCheckOut] = useState(initialValues.checkOut || '');
  const [guests, setGuests] = useState(Number(initialValues.guests) || 1);

  const today = new Date().toISOString().split('T')[0];

  const handleSubmit = (e) => {
    e.preventDefault();
    const values = {
      location: location.trim(),
      checkIn,
      checkOut,
      guests,
    };

    if (onSearch) {
      onSearch(values);
      return;
    }

    const params = new URLSearchParams();
    if (values.location) params.set('location', values.location);
    if (values.checkIn) params.set('checkIn', values.checkIn);
    if (values.checkOut) params.set('checkOut', values.checkOut);
    if (values.guests > 1) params.set('guests', String(values.guests));

    navigate(`/listings${params.toString() ? `?${params.toString()}` : ''}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-3 rounded-3xl border border-sand-200 bg-white p-3 shadow-floating sm:grid-cols-2 lg:grid-cols-12 lg:items-center lg:gap-0 lg:p-2"
    >
      {/* Location */}
      <div className="flex items-center gap-3 rounded-2xl px-3.5 py-2 hover:bg-sand-50 lg:col-span-4">
        <MapPin className="h-5 w-5 shrink-0 text-brand-500" />
        <div className="min-w-0 flex-1">
          <label
            htmlFor="search-location"
            className="block text-[11px] font-bold uppercase tracking-wider text-sand-700"
          >
            Where
          </label>
          <input
            id="search-location"
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Search destinations (Goa, Kyoto...)"
            className="w-full bg-transparent text-sm font-medium text-sand-900 placeholder:text-sand-400 focus:outline-none"
          />
        </div>
      </div>

      {/* Check-in */}
      <div className="flex items-center gap-2.5 rounded-2xl border-sand-200 px-3.5 py-2 hover:bg-sand-50 lg:col-span-2 lg:border-l">
        <Calendar className="h-4 w-4 shrink-0 text-pine-700" />
        <div className="min-w-0 flex-1">
          <label
            htmlFor="search-checkin"
            className="block text-[11px] font-bold uppercase tracking-wider text-sand-700"
          >
            Check in
          </label>
          <input
            id="search-checkin"
            type="date"
            min={today}
            value={checkIn}
            onChange={(e) => {
              setCheckIn(e.target.value);
              if (checkOut && e.target.value >= checkOut) {
                setCheckOut('');
              }
            }}
            className="w-full bg-transparent text-xs font-medium text-sand-900 focus:outline-none"
          />
        </div>
      </div>

      {/* Check-out */}
      <div className="flex items-center gap-2.5 rounded-2xl border-sand-200 px-3.5 py-2 hover:bg-sand-50 lg:col-span-2 lg:border-l">
        <Calendar className="h-4 w-4 shrink-0 text-pine-700" />
        <div className="min-w-0 flex-1">
          <label
            htmlFor="search-checkout"
            className="block text-[11px] font-bold uppercase tracking-wider text-sand-700"
          >
            Check out
          </label>
          <input
            id="search-checkout"
            type="date"
            min={checkIn || today}
            value={checkOut}
            onChange={(e) => setCheckOut(e.target.value)}
            className="w-full bg-transparent text-xs font-medium text-sand-900 focus:outline-none"
          />
        </div>
      </div>

      {/* Guests */}
      <div className="flex items-center justify-between gap-2 rounded-2xl border-sand-200 px-3.5 py-2 lg:col-span-2 lg:border-l">
        <div className="flex items-center gap-2.5">
          <Users className="h-4 w-4 shrink-0 text-pine-700" />
          <div>
            <span className="block text-[11px] font-bold uppercase tracking-wider text-sand-700">
              Guests
            </span>
            <span className="text-sm font-semibold text-sand-900 tabular-nums">
              {guests} {guests === 1 ? 'guest' : 'guests'}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Decrease guests"
            onClick={() => setGuests((g) => Math.max(1, g - 1))}
            className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-sand-300 text-sand-700 transition hover:bg-sand-100"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            aria-label="Increase guests"
            onClick={() => setGuests((g) => Math.min(12, g + 1))}
            className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-sand-300 text-sand-700 transition hover:bg-sand-100"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Submit */}
      <div className="lg:col-span-2 lg:pl-2">
        <Button
          type="submit"
          size="lg"
          className="w-full rounded-2xl"
          leftIcon={<Search className="h-4 w-4" />}
        >
          Search
        </Button>
      </div>
    </form>
  );
}
