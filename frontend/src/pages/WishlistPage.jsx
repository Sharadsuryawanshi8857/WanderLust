import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { Button, Card, Skeleton } from '@/components/ui';
import { PropertyCard } from '@/components/stays/PropertyCard';
import { useStays } from '@/context/StayContext';

export default function WishlistPage() {
  const { wishlistItems, wishlistLoading, fetchWishlist } = useStays();

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  return (
    <div className="container-app space-y-8 py-8 sm:py-10">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-semibold text-pine-900 sm:text-4xl">
            Saved Wishlist
          </h1>
          <p className="mt-1 text-sm text-sand-500">
            {wishlistItems.length} saved {wishlistItems.length === 1 ? 'stay' : 'stays'} ready for your next trip.
          </p>
        </div>
        <Link to="/listings">
          <Button variant="outline" size="sm">
            Explore More Stays
          </Button>
        </Link>
      </div>

      {wishlistLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <Skeleton key={item} className="h-80 w-full rounded-2xl" />
          ))}
        </div>
      ) : wishlistItems.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {wishlistItems.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      ) : (
        <Card className="py-16 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-500">
            <Heart className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-display text-2xl font-semibold text-pine-900">
            Your wishlist is empty
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-sand-500">
            Tap the heart icon on any stay to keep track of coastal retreats, mountain cabins, and villas you love.
          </p>
          <Link to="/listings">
            <Button className="mt-6">Discover Stays</Button>
          </Link>
        </Card>
      )}
    </div>
  );
}
