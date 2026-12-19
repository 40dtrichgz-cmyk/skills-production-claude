import React, { useMemo, useRef, useState } from 'react';
import { ArrowRight, Download, List, Map as MapIcon, Minus, Plus, RotateCcw, Search, Sparkles, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { ProductDTO } from '../shared/types';
import { SafeImage } from '../components/SafeImage';

export function SkillsMapPage() {
  const { products, navigate, me, startTrial, requestDownload } = useApp();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ทั้งหมด');
  const [selectedSlug, setSelectedSlug] = useState<string | null>('skills-map');
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [trialBusy, setTrialBusy] = useState(false);

  const draggingRef = useRef<{ startX: number; startY: number; originX: number; originY: number } | null>(null);

  const skillsMapProduct = useMemo(
    () => products.find((p) => p.slug === 'skills-map') ?? null,
    [products],
  );
  const skillsMapTrial = useMemo(
    () => (skillsMapProduct ? me?.trials.find((t) => t.productId === skillsMapProduct.id) ?? null : null),
    [me, skillsMapProduct],
  );

  const categories = useMemo(
    () => ['ทั้งหมด', ...Array.from(new Set(products.map((p) => p.categoryLabel)))],
    [products],
  );

  const visibleIds = useMemo(() => {
    const q = search.trim().toLowerCase();
    return new Set(
      products
        .filter((p) => {
          if (categoryFilter !== 'ทั้งหมด' && p.categoryLabel !== categoryFilter) return false;
          if (q) {
            return (
              p.name.toLowerCase().includes(q) ||
              p.categoryLabel.toLowerCase().includes(q) ||
              p.compatibleTools.some((t) => t.toLowerCase().includes(q))
            );
          }
          return true;
        })
        .map((p) => p.id),
    );
  }, [products, categoryFilter, search]);

  const selectedProduct: ProductDTO | null = useMemo(
    () => products.find((p) => p.slug === selectedSlug) ?? null,
    [products, selectedSlug],
  );

  // Deduplicated relationship edges based on documented relatedSlugs
  const edges = useMemo(() => {
    const seen = new Set<string>();
    const list: { from: ProductDTO; to: ProductDTO; key: string }[] = [];
    for (const p of products) {
      for (const rel of p.relatedSlugs) {
        const target = products.find((t) => t.slug === rel);
        if (!target) continue;
        const pairKey = [p.slug, target.slug].sort().join('--');
        if (seen.has(pairKey)) continue;
        seen.add(pairKey);
        list.push({ from: p, to: target, key: pairKey });
      }
    }
    return list;
  }, [products]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    draggingRef.current = { startX: e.clientX, startY: e.clientY, originX: pan.x, originY: pan.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - draggingRef.current.startX;
    const dy = e.clientY - draggingRef.current.startY;
    setPan({ x: draggingRef.current.originX + dx, y: draggingRef.current.originY + dy });
  };

  const onPointerUp = () => {
    draggingRef.current = null;
  };

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const onActivateSkillsMapTrial = async () => {
    if (!skillsMapProduct) return;
    setTrialBusy(true);
    try {
      await startTrial(skillsMapProduct.id);
    } finally {
      setTrialBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1360px] px-6 py-12 lg:px-10">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-display text-4xl font-bold tracking-tight silver-headline sm:text-5xl">
            แผนที่ทักษะ (Skills Map)
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#9299A3]">
            ลากเลื่อน ซูม กรอง และคลิกที่โหนดทักษะเพื่อสำรวจเส้นทางการส่งต่องานทั้งหมดในระบบ develop sitez - ai dea for u
          </p>
        </div>

        <div className="inline-flex items-center rounded-lg border border-white/[0.1] bg-[#121215] p-1 self-start">
          <button
            type="button"
            onClick={() => setViewMode('map')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
              viewMode === 'map' ? 'bg-[#7621B0] text-white' : 'text-[#9299A3] hover:text-white'
            }`}
          >
            <MapIcon className="h-3.5 w-3.5" />
            <span>มุมมองแผนที่</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
              viewMode === 'list' ? 'bg-[#7621B0] text-white' : 'text-[#9299A3] hover:text-white'
            }`}
          >
            <List className="h-3.5 w-3.5" />
            <span>มุมมองรายการ</span>
          </button>
        </div>
      </div>

      {/* Prominent free trial callout solely for Skills Map */}
      {skillsMapProduct ? (
        <div className="mt-6 flex flex-col gap-4 rounded-xl border border-emerald-500/25 bg-emerald-500/5 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-emerald-200">
              Skills Map คือสกิลเดียวที่เปิดให้ทดลองฟรี
            </p>
            <p className="mt-0.5 text-xs text-[#D7E2EA]/85">
              ทดลองใช้งานแผนที่ทักษะและดาวน์โหลดคู่มือเชื่อมโยงเวิร์กโฟลว์เริ่มต้นได้ฟรี 14 วัน ส่วนทักษะสายผลิตอื่นต้องใช้สมาชิก Creator หรือ Pro Studio
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            {skillsMapTrial ? (
              <button
                type="button"
                onClick={() => void requestDownload(skillsMapProduct.id)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#7621B0] px-4 py-2 text-xs font-semibold text-white hover:bg-[#8B29CC] cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>ดาวน์โหลดคู่มือ Skills Map</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={trialBusy}
                onClick={() => void onActivateSkillsMapTrial()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#7621B0] px-4 py-2 text-xs font-semibold text-white hover:bg-[#8B29CC] disabled:opacity-60 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>{trialBusy ? 'กำลังเปิดใช้สิทธิ์...' : 'เริ่มทดลองฟรี Skills Map'}</span>
              </button>
            )}
          </div>
        </div>
      ) : null}

      {/* Controls */}
      <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative max-w-xs w-full">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#646973]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ค้นหาทักษะหรือเครื่องมือ..."
            className="w-full rounded-lg border border-white/[0.12] bg-[#121215] py-2 pl-9 pr-3 text-sm text-white placeholder-[#646973] focus:border-[#7621B0] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-[#7621B0] text-white'
                  : 'border border-white/[0.08] bg-[#121215] text-[#9299A3] hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {viewMode === 'map' ? (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="relative lg:col-span-8 h-[520px] sm:h-[580px] overflow-hidden rounded-2xl border border-white/[0.1] bg-[#0F0F13]">
            {/* Pan/zoom toolbar */}
            <div className="absolute right-4 top-4 z-20 flex items-center gap-1 rounded-lg border border-white/10 bg-[#121215]/95 p-1">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.7, Number((z - 0.15).toFixed(2))))}
                className="p-1.5 text-[#D7E2EA] hover:bg-white/10 rounded"
                aria-label="ซูมออก"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="px-2 font-mono text-[11px] tabular-nums text-[#9299A3]">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
                className="p-1.5 text-[#D7E2EA] hover:bg-white/10 rounded"
                aria-label="ซูมเข้า"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={resetView}
                className="p-1.5 text-[#D7E2EA] hover:bg-white/10 rounded"
                aria-label="รีเซ็ตมุมมองแผนที่"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>

            <div
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              className="relative h-full w-full cursor-grab active:cursor-grabbing touch-none"
              style={{
                backgroundImage:
                  'radial-gradient(rgba(215,226,234,0.08) 1px, transparent 1px)',
                backgroundSize: '28px 28px',
              }}
            >
              <div
                className="relative h-full w-full origin-center transition-transform duration-100"
                style={{
                  transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                }}
              >
                {/* SVG workflow relationship edges */}
                <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                  {edges.map((edge) => {
                    const isActive =
                      selectedProduct &&
                      (edge.from.id === selectedProduct.id || edge.to.id === selectedProduct.id);
                    const bothVisible = visibleIds.has(edge.from.id) && visibleIds.has(edge.to.id);
                    return (
                      <line
                        key={edge.key}
                        x1={edge.from.mapX}
                        y1={edge.from.mapY}
                        x2={edge.to.mapX}
                        y2={edge.to.mapY}
                        stroke={isActive ? '#B600A8' : '#646973'}
                        strokeWidth={isActive ? 0.55 : 0.28}
                        strokeOpacity={isActive ? 0.95 : bothVisible ? 0.45 : 0.14}
                        strokeDasharray={isActive ? 'none' : '1.4 1.2'}
                      />
                    );
                  })}
                </svg>

                {/* Interactive Skill Nodes */}
                {products.map((node) => {
                  const isVisible = visibleIds.has(node.id);
                  const isSelected = selectedProduct?.id === node.id;
                  const isRelated = selectedProduct?.relatedSlugs.includes(node.slug) ?? false;

                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => setSelectedSlug(node.slug)}
                      style={{
                        left: `${node.mapX}%`,
                        top: `${node.mapY}%`,
                        transform: 'translate(-50%, -50%)',
                      }}
                      className={`absolute w-36 sm:w-44 rounded-xl border p-3 text-left transition-all duration-150 cursor-pointer ${
                        isSelected
                          ? 'z-20 border-[#B600A8] bg-[#1D1624] shadow-lg'
                          : isRelated
                            ? 'z-10 border-[#7621B0]/80 bg-[#17171C]'
                            : 'z-10 border-white/[0.12] bg-[#121215]/95 hover:border-white/30'
                      } ${isVisible ? 'opacity-100' : 'opacity-25'}`}
                    >
                      <div className="flex items-center justify-between text-[11px] text-[#646973]">
                        <span className="font-mono">{node.numberCode}</span>
                        <span className={node.trial?.enabled ? 'text-emerald-300 font-medium' : ''}>
                          {node.trial?.enabled
                            ? 'ทดลองฟรี'
                            : node.requiredPlanSlug === 'pro_studio'
                              ? 'Pro'
                              : 'Creator'}
                        </span>
                      </div>
                      <p className="mt-1 font-display text-sm font-semibold text-white truncate">
                        {node.name}
                      </p>
                      <p className="text-[11px] text-[#9299A3] truncate">{node.categoryLabel}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Detail side panel */}
          <aside className="lg:col-span-4 rounded-2xl border border-white/[0.1] bg-[#121215] p-6 flex flex-col">
            {selectedProduct ? (
              <>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#9299A3]">
                      {selectedProduct.numberCode} · {selectedProduct.categoryLabel}
                    </p>
                    <h2 className="mt-1 font-display text-2xl font-bold text-white">
                      {selectedProduct.name}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedSlug(null)}
                    className="p-1 text-[#646973] hover:text-white"
                    aria-label="ล้างโหนดที่เลือก"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <SafeImage
                  src={selectedProduct.coverImage}
                  alt={selectedProduct.name}
                  className="mt-4 aspect-[16/10] w-full rounded-xl object-cover border border-white/10"
                />

                <p className="mt-4 text-sm leading-relaxed text-[#9299A3]">
                  {selectedProduct.shortDescription}
                </p>

                <dl className="mt-4 grid grid-cols-2 gap-3 border-y border-white/[0.08] py-4 text-xs">
                  <div>
                    <dt className="text-[#646973]">ระดับความยาก</dt>
                    <dd className="mt-0.5 text-white font-medium">{selectedProduct.difficulty}</dd>
                  </div>
                  <div>
                    <dt className="text-[#646973]">สิทธิ์การเข้าถึง</dt>
                    <dd className="mt-0.5 text-white font-medium">
                      {selectedProduct.trial?.enabled
                        ? 'ทดลองฟรี (Skills Map)'
                        : selectedProduct.requiredPlanSlug === 'pro_studio'
                          ? 'Pro Studio'
                          : 'Creator'}
                    </dd>
                  </div>
                </dl>

                <div className="mt-4">
                  <p className="text-xs text-[#646973]">เครื่องมือที่รองรับ</p>
                  <p className="mt-1 text-xs text-[#D7E2EA]">{selectedProduct.compatibleTools.join(' · ')}</p>
                </div>

                <div className="mt-4">
                  <p className="text-xs text-[#646973]">ทักษะที่เชื่อมโยง</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {selectedProduct.relatedSlugs.map((slug) => {
                      const rel = products.find((p) => p.slug === slug);
                      if (!rel) return null;
                      return (
                        <button
                          key={slug}
                          type="button"
                          onClick={() => setSelectedSlug(slug)}
                          className="rounded-md border border-white/10 bg-[#17171C] px-2.5 py-1 text-xs text-[#D7E2EA] hover:border-[#B600A8] cursor-pointer"
                        >
                          {rel.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => navigate('product', selectedProduct.slug)}
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#7621B0] px-4 py-3 text-sm font-semibold text-white hover:bg-[#8B29CC] cursor-pointer"
                >
                  <span>เปิดรายละเอียดทักษะ</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center text-center py-12">
                <MapIcon className="h-8 w-8 text-[#646973] mb-3" />
                <h2 className="font-display text-lg font-semibold text-white">เลือกโหนดทักษะ</h2>
                <p className="mt-2 text-sm text-[#9299A3] max-w-xs">
                  คลิกโหนดใดก็ได้บนแผนที่เพื่อเน้นเส้นทางการทำงานที่เชื่อมโยงกันและดูเครื่องมือที่ใช้
                </p>
              </div>
            )}
          </aside>
        </div>
      ) : (
        /* Accessible mobile-friendly list alternative */
        <div className="mt-6 divide-y divide-white/[0.08] rounded-2xl border border-white/[0.08] bg-[#121215]">
          {products
            .filter((p) => visibleIds.has(p.id))
            .map((p) => (
              <div key={p.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4 min-w-0">
                  <SafeImage
                    src={p.coverImage}
                    alt={p.name}
                    className="h-14 w-20 shrink-0 rounded-lg object-cover border border-white/10"
                  />
                  <div className="min-w-0">
                    <p className="font-display text-base font-semibold text-white">
                      {p.numberCode}. {p.name}{' '}
                      {p.trial?.enabled ? <span className="ml-1.5 text-xs font-medium text-emerald-300">(ทดลองฟรี)</span> : null}
                    </p>
                    <p className="text-xs text-[#9299A3]">
                      {p.categoryLabel} · {p.difficulty} · เชื่อมต่อกับ:{' '}
                      {p.relatedSlugs
                        .map((s) => products.find((x) => x.slug === s)?.name)
                        .filter(Boolean)
                        .join(', ')}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('product', p.slug)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:text-[#BBCCD7] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>ดูรายละเอียด</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
