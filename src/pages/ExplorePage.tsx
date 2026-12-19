import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SkillCard } from '../components/SkillCard';

const FILTER_OPTIONS = [
  'ทั้งหมด',
  'การตัดต่อวิดีโอและแอนิเมชัน',
  '3D และแอนิเมชัน',
  'ภาพจำลองเชิงวิทยาศาสตร์',
  'ภาพยนตร์และงานภาพซินีมาติก',
  'แผนที่และภูมิศาสตร์',
  'วิศวกรรมและกลไก',
  'การเล่าเรื่องและบทวิดีโอ',
  'แผนที่ทักษะ',
  'ทดลองฟรี',
  'Pro Studio',
];

type SortOption = 'featured' | 'newest' | 'popular' | 'alpha';

export function ExplorePage() {
  const { products, loadingBootstrap, catalogQuery, setCatalogQuery } = useApp();
  const [activeFilter, setActiveFilter] = useState('ทั้งหมด');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const filtered = useMemo(() => {
    const q = catalogQuery.trim().toLowerCase();
    let list = products.filter((p) => {
      if (activeFilter !== 'ทั้งหมด') {
        const matchesCat = p.categoryLabel === activeFilter;
        const matchesTag = p.tags.includes(activeFilter);
        const matchesTrial = activeFilter === 'ทดลองฟรี' && Boolean(p.trial?.enabled);
        const matchesPremium = activeFilter === 'Pro Studio' && p.requiredPlanSlug === 'pro_studio';
        if (!matchesCat && !matchesTag && !matchesTrial && !matchesPremium) return false;
      }
      if (q) {
        return (
          p.name.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q) ||
          p.categoryLabel.toLowerCase().includes(q) ||
          p.compatibleTools.some((t) => t.toLowerCase().includes(q)) ||
          p.capabilities.some((c) => c.toLowerCase().includes(q))
        );
      }
      return true;
    });

    if (sortBy === 'featured') {
      list = [...list].sort((a, b) => a.featuredOrder - b.featuredOrder);
    } else if (sortBy === 'newest') {
      list = [...list].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else if (sortBy === 'popular') {
      list = [...list].sort((a, b) => b.popularityCount - a.popularityCount);
    } else if (sortBy === 'alpha') {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name, 'th'));
    }

    return list;
  }, [products, activeFilter, catalogQuery, sortBy]);

  return (
    <div className="mx-auto max-w-[1360px] px-6 py-14 lg:px-10">
      <div className="max-w-2xl">
        <h1 className="font-display text-4xl font-bold tracking-tight silver-headline sm:text-5xl">
          สำรวจทักษะทั้งหมด
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#9299A3] sm:text-base">
          ค้นหาทักษะ AI สายครีเอทีฟ การตัดต่อวิดีโอ และแอนิเมชันทั้งหมดบน develop sitez - ai dea for u โดยเปิดให้ทดลองฟรีเฉพาะ Skills Map เพียงสกิลเดียว
        </p>
      </div>

      {/* Search + Sort bar */}
      <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#646973]" />
          <input
            type="text"
            value={catalogQuery}
            onChange={(e) => setCatalogQuery(e.target.value)}
            placeholder="ค้นหาชื่อทักษะ ความสามารถ หรือเครื่องมือ..."
            className="w-full rounded-lg border border-white/[0.12] bg-[#121215] py-2.5 pl-10 pr-9 text-sm text-white placeholder-[#646973] focus:border-[#7621B0] focus:outline-none"
          />
          {catalogQuery ? (
            <button
              type="button"
              onClick={() => setCatalogQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#646973] hover:text-white"
              aria-label="ล้างคำค้นหา"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </div>

        <div className="flex items-center gap-3">
          <SlidersHorizontal className="h-4 w-4 text-[#9299A3]" />
          <label htmlFor="catalog-sort" className="text-xs text-[#9299A3] whitespace-nowrap">
            เรียงตาม
          </label>
          <select
            id="catalog-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="rounded-lg border border-white/[0.12] bg-[#121215] px-3 py-2 text-sm text-white focus:border-[#7621B0] focus:outline-none"
          >
            <option value="featured">แนะนำ</option>
            <option value="newest">มาใหม่ล่าสุด</option>
            <option value="popular">ยอดนิยม</option>
            <option value="alpha">ตัวอักษร A-Z / ก-ฮ</option>
          </select>
        </div>
      </div>

      {/* Category & Access filter buttons */}
      <div className="mt-6 flex flex-wrap gap-2">
        {FILTER_OPTIONS.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => setActiveFilter(opt)}
            className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeFilter === opt
                ? 'bg-[#7621B0] text-white'
                : 'border border-white/[0.08] bg-[#121215] text-[#9299A3] hover:text-white'
            }`}
          >
            {opt}
          </button>
        ))}
      </div>

      <div className="mt-6 text-xs text-[#646973] tabular-nums">
        แสดง {filtered.length} ทักษะ
      </div>

      {loadingBootstrap ? (
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-[430px] animate-pulse rounded-xl border border-white/[0.06] bg-[#121215]" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-white/[0.08] bg-[#121215] px-6 py-16 text-center">
          <p className="font-display text-lg font-semibold text-white">ไม่พบทักษะที่ตรงกับเงื่อนไข</p>
          <p className="mt-2 text-sm text-[#9299A3]">
            ลองล้างคำค้นหาหรือเปลี่ยนหมวดหมู่ตัวกรองด้านบน
          </p>
          <button
            type="button"
            onClick={() => {
              setCatalogQuery('');
              setActiveFilter('ทั้งหมด');
            }}
            className="mt-6 rounded-lg bg-[#7621B0] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#8B29CC] cursor-pointer"
          >
            ล้างตัวกรองทั้งหมด
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product) => (
            <SkillCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
