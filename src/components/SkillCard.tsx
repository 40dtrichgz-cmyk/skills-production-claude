import { ArrowUpRight, Bookmark } from 'lucide-react';
import type { ProductDTO } from '../shared/types';
import { useApp } from '../context/AppContext';
import { SafeImage } from './SafeImage';

interface SkillCardProps {
  product: ProductDTO;
}

export function SkillCard({ product }: SkillCardProps) {
  const { navigate, me, toggleSaveProduct } = useApp();
  const isSaved = me?.savedProductIds.includes(product.id) ?? false;

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-white/[0.08] bg-[#121215]/78 transition-transform duration-200 ease-out hover:-translate-y-0.5 hover:border-white/[0.18]">
      <button
        type="button"
        onClick={() => navigate('product', product.slug)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#0C0C0C] text-left cursor-pointer"
      >
        <SafeImage
          src={product.coverImage}
          alt={`ตัวอย่างเวิร์กโฟลว์ ${product.name}`}
          label={product.name}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#121215]/75 via-transparent to-transparent" />
      </button>

      <div className="flex flex-1 flex-col p-6">
        {/* Clean unboxed editorial metadata */}
        <div className="flex items-center justify-between gap-2 text-xs text-[#9299A3]">
          <div className="flex items-center gap-2 truncate">
            <span className="font-mono tabular-nums text-[#646973]">{product.numberCode}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{product.categoryLabel}</span>
          </div>
          <button
            type="button"
            onClick={() => void toggleSaveProduct(product.id)}
            className={`p-1 transition-colors cursor-pointer ${isSaved ? 'text-[#B600A8]' : 'text-[#646973] hover:text-white'}`}
            aria-label={isSaved ? `นำ ${product.name} ออกจากรายการที่บันทึก` : `บันทึก ${product.name}`}
          >
            <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>
        </div>

        <h3 className="mt-2.5 font-display text-xl font-semibold text-white tracking-tight">
          <button
            type="button"
            onClick={() => navigate('product', product.slug)}
            className="text-left hover:text-[#BBCCD7] transition-colors cursor-pointer"
          >
            {product.name}
          </button>
        </h3>

        <p className="mt-2 text-sm leading-relaxed text-[#9299A3] line-clamp-2">
          {product.shortDescription}
        </p>

        {/* Key capabilities list */}
        <ul className="mt-4 space-y-1 text-xs text-[#D7E2EA]/85">
          {product.capabilities.slice(0, 2).map((cap) => (
            <li key={cap} className="truncate">
              <span className="text-[#7621B0] mr-2" aria-hidden="true">–</span>
              {cap}
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-white/[0.06] pt-4 text-xs text-[#9299A3]">
            <span>{product.difficulty}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{product.compatibleTools.slice(0, 2).join(', ')}</span>
            {product.trial?.enabled ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-300 font-medium">ทดลองฟรี</span>
              </>
            ) : null}
          </div>

          <div className="mt-4 flex items-center justify-between gap-4">
            <span className="font-mono text-xs tabular-nums text-[#646973]">
              {product.requiredTierLevel === 0
                ? 'ฟรี / ทดลองใช้ได้'
                : product.requiredPlanSlug === 'pro_studio'
                  ? 'แพ็กเกจ Pro Studio'
                  : 'แพ็กเกจ Creator'}
            </span>
            <button
              type="button"
              onClick={() => navigate('product', product.slug)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:text-[#BBCCD7] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>ดูรายละเอียด</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
