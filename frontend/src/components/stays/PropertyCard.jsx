import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Heart, MapPin, Star, Users } from 'lucide-react';
import { Badge, Card } from '@/components/ui';
import { useStays } from '@/context/StayContext';
import { formatCurrency } from '@/utils/formatters';
import { cn } from '@/utils/cn';

export function PropertyCard({ property }) {
  const { isWishlisted, toggleWishlist } = useStays();
  const navigate = useNavigate();
  const [imgError, setImgError] = useState(false);

  const saved = isWishlisted(property.id);
  const coverImage = property.images?.[0];

  const handleWishlistClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const added = await toggleWishlist(property.id);
      toast.success(
        added ? `Saved "${property.title}" to wishlist` : 'Removed from wishlist'
      );
    } catch (err) {
      if (err.requiresAuth) {
        toast('Please log in to save stays to your wishlist.', { icon: '🔑' });
        navigate('/login');
      } else {
        toast.error(err.message || 'Could not update wishlist.');
      }
    }
  };

  return (
    <Link to={`/properties/${property.id}`} className="group block h-full">
      <Card hoverable padding="none" className="flex h-full flex-col overflow-hidden">
        {/* Image Frame */}
        <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-pine-700 to-brand-400">
          {coverImage && !imgError ? (
            <img
              src={coverImage}
              alt={property.title}
              loading="lazy"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover transition-transform duration-500 ease-gentle group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-end p-4 text-white">
              <span className="font-display text-lg font-semibold">
                {property.title}
              </span>
            </div>
          )}

          {/* Top Overlay Badges */}
          <div className="absolute inset-x-3 top-3 flex items-center justify-between">
            <Badge
              variant="sand"
              className="border-white/50 bg-white/95 text-sand-900 shadow-sm backdrop-blur-sm"
            >
              {property.category}
            </Badge>
            <button
              type="button"
              onClick={handleWishlistClick}
              aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-sand-900 shadow-sm backdrop-blur-sm transition hover:scale-105"
            >
              <Heart
                className={cn(
                  'h-4 w-4 transition-colors',
                  saved ? 'fill-brand-500 text-brand-500' : 'text-sand-700'
                )}
              />
            </button>
          </div>

          {property.host?.isSuperhost && (
            <span className="absolute bottom-3 left-3 rounded-full bg-pine-900/85 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
              Superhost
            </span>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-1 flex-col justify-between p-4">
          <div className="space-y-1.5">
            <div className="flex items-start justify-between gap-2">
              <h3 className="line-clamp-1 font-display text-lg font-semibold text-pine-900 transition-colors group-hover:text-brand-600">
                {property.title}
              </h3>
              <span className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-sand-900 tabular-nums">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {property.rating > 0 ? property.rating.toFixed(2) : 'New'}
              </span>
            </div>

            <p className="inline-flex items-center gap-1 text-sm text-sand-500">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-500" />
              <span className="truncate">{property.location}</span>
            </p>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-sand-100 pt-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-sand-500">
              <Users className="h-3.5 w-3.5" />
              Up to {property.maxGuests} guests · {property.bedrooms} bed
              {property.bedrooms > 1 ? 's' : ''}
            </span>
            <p className="text-base font-bold text-sand-900 tabular-nums">
              {formatCurrency(property.pricePerNight)}
              <span className="text-xs font-normal text-sand-500"> / night</span>
            </p>
          </div>
        </div>
      </Card>
    </Link>
  );
}
