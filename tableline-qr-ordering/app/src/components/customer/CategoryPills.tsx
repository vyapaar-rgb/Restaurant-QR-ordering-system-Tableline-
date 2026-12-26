import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  Flame,
  Sparkles,
  Zap,
  FlameKindling,
  Utensils,
  Leaf,
  Soup,
  UtensilsCrossed,
  Cookie,
  Sandwich,
  GlassWater,
  Gift,
} from 'lucide-react';

const ICON_MAP: Record<string, React.ReactNode> = {
  'steamed-momos': <Flame className="w-3.5 h-3.5" />,
  'fried-momos': <Sparkles className="w-3.5 h-3.5" />,
  'kurkure-momos': <Zap className="w-3.5 h-3.5" />,
  'tandoori-momos': <FlameKindling className="w-3.5 h-3.5" />,
  'paneer-momos': <Utensils className="w-3.5 h-3.5" />,
  'veg-momos': <Leaf className="w-3.5 h-3.5" />,
  'chinese-food': <Soup className="w-3.5 h-3.5" />,
  'noodles': <UtensilsCrossed className="w-3.5 h-3.5" />,
  'spring-rolls': <Cookie className="w-3.5 h-3.5" />,
  'burgers': <Sandwich className="w-3.5 h-3.5" />,
  'beverages': <GlassWater className="w-3.5 h-3.5" />,
  'combos': <Gift className="w-3.5 h-3.5" />,
};

export const CategoryPills: React.FC = () => {
  const { categories, selectedCategory, setSelectedCategory, isVegOnly, setIsVegOnly } = useApp();

  return (
    <div className="sticky top-[112px] z-30 bg-white/95 backdrop-blur border-b border-[#E3DFD4] py-2.5 px-4">
      <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth py-0.5">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium transition-colors ${
              selectedCategory === 'all'
                ? 'bg-[#173D32] text-[#F8F6F0]'
                : 'bg-[#F8F6F0] text-[#3C443E] hover:bg-[#F1EDE3]'
            }`}
          >
            All Menu
          </button>

          {categories.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium transition-colors ${
                  active
                    ? 'bg-[#173D32] text-[#F8F6F0]'
                    : 'bg-[#F8F6F0] text-[#3C443E] hover:bg-[#F1EDE3]'
                }`}
              >
                <span className={active ? 'text-[#A9C7B4]' : 'text-[#3B7657]'}>
                  {ICON_MAP[cat.id] || <Utensils className="w-3.5 h-3.5" />}
                </span>
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>

        <div className="shrink-0 flex items-center pl-2.5 border-l border-[#E3DFD4]">
          <button
            type="button"
            onClick={() => setIsVegOnly(!isVegOnly)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[12px] font-medium border transition-colors ${
              isVegOnly
                ? 'bg-[#EAF1EC] text-[#173D32] border-[#3B7657]'
                : 'bg-white text-[#3C443E] border-[#E3DFD4] hover:bg-[#F8F6F0]'
            }`}
            title="Toggle Pure Veg Only"
          >
            <span className="w-3 h-3 border border-[#2D6A4F] flex items-center justify-center rounded-[2px] bg-white">
              <span className="w-1.5 h-1.5 rounded-full bg-[#2D6A4F]" />
            </span>
            <span className="hidden sm:inline">Veg</span>
          </button>
        </div>
      </div>
    </div>
  );
};
