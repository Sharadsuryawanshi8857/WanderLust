import { useState } from 'react';
import toast from 'react-hot-toast';
import {
  Compass,
  Heart,
  MapPin,
  Search,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';
import {
  Avatar,
  Badge,
  BrandLogo,
  Button,
  Card,
  Input,
  Skeleton,
} from '@/components/ui';
import { formatCurrency } from '@/utils/formatters';

const COLOR_SWATCHES = [
  { name: 'Terracotta 500', hex: '#C85A32', role: 'Primary Action', bg: 'bg-brand-500' },
  { name: 'Terracotta 50', hex: '#FDF4F0', role: 'Warm Tint', bg: 'bg-brand-50 border border-brand-200' },
  { name: 'Forest Pine 700', hex: '#1F3A3D', role: 'Brand Anchor', bg: 'bg-pine-700' },
  { name: 'Alabaster 50', hex: '#FAF8F5', role: 'Page Canvas', bg: 'bg-sand-50 border border-sand-300' },
  { name: 'Warm Stone 200', hex: '#E7E0D5', role: 'Hairline Borders', bg: 'bg-sand-200' },
  { name: 'Charcoal Ink 900', hex: '#1C1917', role: 'Primary Text', bg: 'bg-sand-900' },
];

export default function DesignSystemPage() {
  const [isLoadingDemo, setIsLoadingDemo] = useState(false);
  const [locationQuery, setLocationQuery] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [savedPreview, setSavedPreview] = useState(false);

  const handleLoadingTest = () => {
    setIsLoadingDemo(true);
    setTimeout(() => {
      setIsLoadingDemo(false);
      toast.success('Design system interactions verified!');
    }, 800);
  };

  return (
    <div className="min-h-screen bg-sand-50 text-sand-900">
      {/* Top Preview Bar */}
      <header className="sticky top-0 z-30 border-b border-sand-200 bg-sand-50/90 backdrop-blur-md">
        <div className="container-app flex h-16 items-center justify-between">
          <BrandLogo showTagline />
          <div className="flex items-center gap-3">
            <Badge variant="pine">Phase 1 · Design System</Badge>
            <Button
              size="sm"
              variant="outline"
              onClick={() => toast('Wanderlust toast notifications ready!', { icon: '🧭' })}
            >
              Test Toast
            </Button>
          </div>
        </div>
      </header>

      <main className="container-app space-y-12 py-10 sm:py-14">
        {/* Hero Intro */}
        <section className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="space-y-4 lg:col-span-7">
            <Badge variant="brand">
              <Sparkles className="h-3.5 w-3.5" />
              Editorial Hospitality Aesthetic
            </Badge>
            <h1 className="font-display text-4xl font-semibold leading-tight text-pine-900 sm:text-5xl">
              Discover stays. Create memories.
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-sand-700 sm:text-lg">
              Phase 1 establishes Wanderlust&apos;s project architecture, warm terracotta &amp;
              forest-pine color tokens, editorial typography (<code className="rounded bg-sand-200/70 px-1.5 py-0.5 text-sm">Fraunces</code> +{' '}
              <code className="rounded bg-sand-200/70 px-1.5 py-0.5 text-sm">Plus Jakarta Sans</code>),
              and reusable UI primitives.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button leftIcon={<Compass className="h-4 w-4" />} onClick={handleLoadingTest} isLoading={isLoadingDemo}>
                Primary CTA
              </Button>
              <Button variant="secondary">Host Action</Button>
              <Button variant="outline">Secondary Outline</Button>
              <Button variant="ghost">Ghost Link</Button>
            </div>
          </div>

          {/* Sample Card Preview */}
          <div className="lg:col-span-5">
            <Card hoverable padding="none" className="overflow-hidden">
              <div className="relative aspect-[16/10] bg-gradient-to-br from-pine-700 via-pine-500 to-brand-400 p-5 text-white">
                <div className="flex items-start justify-between">
                  <Badge variant="sand" className="bg-white/95 text-sand-900 backdrop-blur">
                    Mountain Cabin
                  </Badge>
                  <button
                    type="button"
                    onClick={() => {
                      setSavedPreview((prev) => !prev);
                      toast.success(
                        !savedPreview ? 'Saved to preview wishlist' : 'Removed from preview'
                      );
                    }}
                    aria-label="Toggle favorite preview"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-sand-900 shadow-sm transition hover:scale-105"
                  >
                    <Heart
                      className={
                        savedPreview ? 'h-4 w-4 fill-brand-500 text-brand-500' : 'h-4 w-4'
                      }
                    />
                  </button>
                </div>
                <div className="mt-16">
                  <p className="text-xs font-medium uppercase tracking-widest text-white/80">
                    Design Token Preview
                  </p>
                  <p className="font-display text-2xl font-semibold">
                    Cedar Ridge A-Frame
                  </p>
                </div>
              </div>

              <div className="space-y-3 p-5">
                <div className="flex items-center justify-between text-sm">
                  <span className="inline-flex items-center gap-1.5 font-medium text-sand-700">
                    <MapPin className="h-4 w-4 text-brand-500" />
                    Manali, Himachal Pradesh
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-sand-900 tabular-nums">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    4.92
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-sand-100 pt-3">
                  <div className="flex items-center gap-2 text-xs text-sand-500">
                    <Avatar name="Aarav Mehta" size="sm" />
                    <span>Hosted by Aarav</span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" /> 4 guests
                    </span>
                  </div>
                  <p className="text-base font-bold text-sand-900 tabular-nums">
                    {formatCurrency(145)}
                    <span className="text-xs font-normal text-sand-500"> / night</span>
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </section>

        {/* Color Palette */}
        <section className="space-y-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-pine-900">
              Color Palette
            </h2>
            <p className="text-sm text-sand-500">
              Warm alabaster surfaces paired with terracotta accents and deep forest pine.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {COLOR_SWATCHES.map((swatch) => (
              <Card key={swatch.name} padding="sm" className="space-y-2.5">
                <div className={`h-16 w-full rounded-xl ${swatch.bg}`} />
                <div>
                  <p className="text-sm font-semibold text-sand-900">{swatch.name}</p>
                  <p className="text-xs text-sand-500">{swatch.role}</p>
                  <p className="mt-0.5 font-mono text-[11px] text-sand-700">{swatch.hex}</p>
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* Form Controls, Badges & Loading States */}
        <section className="grid gap-6 lg:grid-cols-2">
          <Card className="space-y-5">
            <div>
              <h2 className="font-display text-xl font-semibold text-pine-900">
                Form Inputs &amp; Validation States
              </h2>
              <p className="text-sm text-sand-500">
                Accessible labels, icons, helper guidance, and error feedback.
              </p>
            </div>
            <Input
              label="Destination"
              placeholder="Search coastal towns, cabins, or cities..."
              value={locationQuery}
              onChange={(e) => setLocationQuery(e.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
              helperText="Used in the hero search bar and listings filter."
            />
            <Input
              label="Email validation preview"
              type="email"
              placeholder="you@example.com"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              error={
                emailInput && !emailInput.includes('@')
                  ? 'Please enter a valid email address.'
                  : undefined
              }
            />
          </Card>

          <Card className="space-y-5">
            <div>
              <h2 className="font-display text-xl font-semibold text-pine-900">
                Badges, Avatars &amp; Skeletons
              </h2>
              <p className="text-sm text-sand-500">
                Status indicators and smooth loading placeholders.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge variant="brand">Beachfront</Badge>
              <Badge variant="pine">Superhost</Badge>
              <Badge variant="sand">Villas</Badge>
              <Badge variant="success">Confirmed</Badge>
              <Badge variant="warning">Pending</Badge>
              <Badge variant="danger">Cancelled</Badge>
            </div>
            <div className="flex items-center gap-3">
              <Avatar name="Maya Lin" size="sm" />
              <Avatar name="Sharad Sharma" size="md" />
              <Avatar name="Elena Vance" size="lg" />
            </div>
            <div className="space-y-2 pt-1">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          </Card>
        </section>
      </main>
    </div>
  );
}
