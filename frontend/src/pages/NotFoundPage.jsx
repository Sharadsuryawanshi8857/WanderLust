import { Link } from 'react-router-dom';
import { Button } from '@/components/ui';

export default function NotFoundPage() {
  return (
    <div className="container-app flex min-h-[65vh] flex-col items-center justify-center py-16 text-center">
      <p className="text-xs font-bold uppercase tracking-widest text-brand-500">
        404 · Off the Map
      </p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-pine-900">
        We couldn&apos;t find that page
      </h1>
      <p className="mt-2 max-w-md text-sm text-sand-500">
        The route you entered doesn&apos;t exist, or the stay has moved elsewhere.
      </p>
      <Link to="/">
        <Button className="mt-6">Return Home</Button>
      </Link>
    </div>
  );
}
