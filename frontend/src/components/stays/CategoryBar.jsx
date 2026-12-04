import {
  Building2,
  Compass,
  Home,
  Mountain,
  Tent,
  Umbrella,
} from 'lucide-react';
import { PROPERTY_CATEGORIES } from '@/data/mockData';
import { cn } from '@/utils/cn';

const CATEGORY_ICONS = {
  All: Compass,
  Beach: Umbrella,
  Mountains: Mountain,
  Villas: Home,
  Camping: Tent,
  Apartments: Building2,
};

export function CategoryBar({ selected = 'All', onSelect }) {
  return (
    <div
      className="flex items-center gap-2.5 overflow-x-auto pb-2"
      role="tablist"
      aria-label="Property categories"
    >
      {PROPERTY_CATEGORIES.map((category) => {
        const Icon = CATEGORY_ICONS[category.id] || Compass;
        const active = selected === category.id;

        return (
          <button
            key={category.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onSelect(category.id)}
            className={cn(
              'inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-all duration-200',
              active
                ? 'border-pine-700 bg-pine-700 text-white shadow-sm'
                : 'border-sand-200 bg-white text-sand-700 hover:border-sand-300 hover:bg-sand-100 hover:text-sand-900'
            )}
          >
            <Icon className="h-4 w-4" />
            <span>{category.label}</span>
          </button>
        );
      })}
    </div>
  );
}
