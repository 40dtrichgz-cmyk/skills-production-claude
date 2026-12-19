import { useMemo, useState } from 'react';
import { ArrowRight, ChevronDown, Compass, Film, Layers, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { HeroScene3D } from '../components/HeroScene3D';
import { SkillCard } from '../components/SkillCard';
import { SafeImage } from '../components/SafeImage';

const NEW_EDITING_SLUGS = [
  'animation-storytelling',
  'roblox-3d',
  '2d-animation',
  'claude-animation-skills',
];

export function HomePage() {
  const { products, showcase, plans, faqs, navigate, loadingBootstrap, bootstrapError, refreshBootstrap, startCheckout } = useApp();
  const [showcaseFilter, setShowcaseFilter] = useState('ทั้งหมด');
  const [openFaqId, setOpenFaqId] = useState<number | null>(null);

  const featuredProducts = useMemo(
    () => products.filter((p) => p.isFeatured && !NEW_EDITING_SLUGS.includes(p.slug)).slice(0, 6),
    [products],
  );

  const editingSkills = useMemo(
    () => products.filter((p) => NEW_EDITING_SLUGS.includes(p.slug)),
    [products],
  );

  const skillsMapProduct = useMemo(
    () => products.find((p) => p.slug === 'skills-map') ?? null,
    [products],
  );

  const showcaseCategories = useMemo(
    () => [
      'ทั้งหมด',
      'การตัดต่อวิดีโอและแอนิเมชัน',
      'แผนที่ทักษะ',
      '3D และแอนิเมชัน',
      'ภาพยนตร์และงานภาพซินีมาติก',
      'แผนที่และภูมิศาสตร์',
      'วิศวกรรมและกลไก',
      'การเล่าเรื่องและบทวิดีโอ',
      'ภาพจำลองเชิงวิทยาศาสตร์',
    ],
    [],
  );

  const filteredShowcase = useMemo(() => {
    if (showcaseFilter === 'ทั้งหมด') return showcase;
    return showcase.filter((s) => s.category === showcaseFilter);
  }, [showcase, showcaseFilter]);

  return (
    <div className="bg-transparent">
      {/* SECTION A — HERO */}
      <section className="relative overflow-hidden border-b border-white/[0.06]">
        <div className="mx-auto grid max-w-[1360px] grid-cols-1 items-stretch gap-8 px-6 py-12 lg:grid-cols-12 lg:px-10 lg:py-16">
          <div className="flex flex-col justify-center lg:col-span-6 lg:pr-8">
            <p className="text-xs font-medium tracking-[0.12em] text-[#9299A3]">
              develop sitez - ai dea for u
            </p>
            <h1 className="mt-4 font-display text-[clamp(2.6rem,5vw,4.6rem)] font-bold leading-[1.06] tracking-[-0.02em] silver-headline">
              สร้างสรรค์เหนือจินตนาการ.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#9299A3] sm:text-lg">
              ศูนย์รวมทักษะ AI สายครีเอทีฟ เวิร์กโฟลว์การตัดต่อวิดีโอ แอนิเมชัน 2D/3D และคู่มือสายงานผลิตสำหรับครีเอเตอร์ นักตัดต่อ และศิลปินยุคใหม่
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => navigate('explore')}
                className="inline-flex items-center gap-2 rounded-lg bg-[#7621B0] px-6 py-3 text-sm font-semibold text-white hover:bg-[#8B29CC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>สำรวจทักษะทั้งหมด</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('videostudio')}
                className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-transparent px-5 py-3 text-sm font-medium text-[#D7E2EA] hover:border-white/30 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Film className="h-4 w-4 text-[#B600A8]" />
                <span>เปิด Video Studio</span>
              </button>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/[0.08] pt-6 text-xs text-[#9299A3]">
              <span>ทดลองฟรีเฉพาะ Skills Map</span>
              <span aria-hidden="true">·</span>
              <span>ทักษะตัดต่อใหม่ 4 ชุด</span>
              <span aria-hidden="true">·</span>
              <span>พิมพ์เขียว 11 Repositories</span>
              <span aria-hidden="true">·</span>
              <span>ดาวน์โหลด ZIP แบบลงนาม</span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <HeroScene3D />
          </div>
        </div>
      </section>

      {/* Horizontal editorial visual marquee */}
      {products.length > 0 ? (
        <section className="overflow-hidden border-b border-white/[0.06] bg-[#0C0C0C]/55 py-5" aria-label="แถบตัวอย่างทักษะ">
          <div className="flex w-max animate-marquee gap-6 px-4">
            {[...products, ...products].map((item, idx) => (
              <button
                key={`${item.id}-${idx}`}
                type="button"
                onClick={() => navigate('product', item.slug)}
                className="flex items-center gap-3 pr-6 text-left opacity-80 hover:opacity-100 transition-opacity cursor-pointer"
              >
                <SafeImage
                  src={item.coverImage}
                  alt={item.name}
                  className="h-10 w-14 rounded-md object-cover border border-white/10"
                />
                <div className="whitespace-nowrap">
                  <span className="font-mono text-[11px] text-[#646973] mr-2">{item.numberCode}</span>
                  <span className="font-display text-sm font-medium text-[#D7E2EA]">{item.name}</span>
                </div>
              </button>
            ))}
          </div>
        </section>
      ) : null}

      {/* SECTION B — NEW EDITING & ANIMATION SKILLS */}
      {editingSkills.length > 0 ? (
        <section className="border-b border-white/[0.06] bg-[#101014]/52">
          <div className="mx-auto max-w-[1360px] px-6 py-20 lg:px-10">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-medium tracking-[0.12em] text-[#B600A8]">
                  ชุดทักษะตัดต่อและแอนิเมชันเพิ่มเติม
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  ทักษะการตัดต่อวิดีโอและแอนิเมชัน
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-[#9299A3] sm:text-base">
                  เพิ่มใหม่ 4 ชุดโดยไม่กระทบโปรเจกต์เดิม ได้แก่ Animation & Storytelling Skills, Roblox 3D, 2D Animation และ Claude Animation Skills พร้อมเชื่อมโยงสู่ระบบ Unified AI Video Skills Studio
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('videostudio')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#D7E2EA] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>ดูโครงสร้าง Video Studio ทั้งหมด</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
              {editingSkills.map((product) => (
                <SkillCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* SECTION C — UNIFIED AI VIDEO SKILLS STUDIO BLUEPRINT CTA */}
      <section className="border-b border-white/[0.06] bg-[#0C0C0C]/35">
        <div className="mx-auto max-w-[1360px] px-6 py-20 lg:px-10">
          <div className="rounded-2xl border border-white/[0.1] bg-[#121215]/80 p-8 lg:p-12">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7 space-y-5">
                <p className="text-xs font-medium tracking-[0.12em] text-[#BBCCD7]">
                  คู่มือสถาปัตยกรรมภาษาไทย (ส่วนเสริม)
                </p>
                <h2 className="font-display text-3xl font-bold leading-tight tracking-tight silver-headline sm:text-4xl">
                  Unified AI Video Skills Studio
                </h2>
                <p className="max-w-2xl text-sm leading-relaxed text-[#9299A3] sm:text-base">
                  หน้าคู่มือและระบบจำลองสำหรับรวมทักษะวิดีโอและแอนิเมชันทั้ง 11 Repositories เข้าด้วยกันผ่านตัวกำกับกลาง <span className="font-mono text-[#D7E2EA]">/video-director</span> พร้อม 6 สายงานผลิตวิดีโอ คู่มือติดตั้งบน Windows PowerShell และรายการตรวจสอบคุณภาพ 10 ข้อ
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => navigate('videostudio')}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#7621B0] px-6 py-3 text-sm font-semibold text-white hover:bg-[#8B29CC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Film className="h-4 w-4" />
                    <span>เข้าสู่หน้า Unified Video Studio</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('map')}
                    className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-5 py-3 text-sm font-medium text-[#D7E2EA] hover:border-white/30 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Compass className="h-4 w-4" />
                    <span>ทดลองใช้ Skills Map ฟรี</span>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 grid grid-cols-2 gap-4">
                {[
                  { label: 'สายงานวิดีโอแยกอิสระ', value: '6', note: '/roblox-video ถึง /motion-graphics' },
                  { label: 'Repositories ที่รวบรวม', value: '11', note: '7 สายเล่าเรื่อง · 4 เอนจิน' },
                  { label: 'สกิลที่ทดลองฟรีได้', value: '1', note: 'เฉพาะ Skills Map เท่านั้น' },
                  { label: 'รายการตรวจสอบ QA', value: '10', note: 'ตรวจก่อนส่งออกไฟล์ MP4' },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-xl border border-white/[0.08] bg-[#0C0C0C] p-5">
                    <p className="font-mono text-3xl font-semibold tabular-nums text-white">{stat.value}</p>
                    <p className="mt-1.5 text-xs font-medium text-[#D7E2EA]">{stat.label}</p>
                    <p className="mt-1 text-[11px] text-[#646973]">{stat.note}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION D — FEATURED CORE SKILLS */}
      <section className="mx-auto max-w-[1360px] px-6 py-20 lg:px-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              ทักษะแนะนำประจำแพลตฟอร์ม
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[#9299A3] sm:text-base">
              เวิร์กโฟลว์สาย 3D วิทยาศาสตร์ อวกาศ แผนที่ และกลไกความแม่นยำ เอกสารปัจจุบันแสดงเป็นฉบับร่าง (Draft) จนกว่าจะอัปโหลดไฟล์ต้นฉบับจริงผ่านระบบผู้ดูแล
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('explore')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#D7E2EA] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>ดูทักษะทั้งหมด ({products.length})</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {bootstrapError ? (
          <div className="mt-10 rounded-xl border border-rose-500/30 bg-[#121215] p-6 text-sm text-rose-200 flex items-center justify-between gap-4">
            <span>{bootstrapError}</span>
            <button
              type="button"
              onClick={() => void refreshBootstrap()}
              className="rounded-lg border border-white/20 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10"
            >
              ลองอีกครั้ง
            </button>
          </div>
        ) : loadingBootstrap ? (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-[430px] animate-pulse rounded-xl border border-white/[0.06] bg-[#121215]" />
            ))}
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredProducts.map((product) => (
              <SkillCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* SECTION E — SKILLS UNIVERSE (FREE TRIAL ONLY ON SKILLS MAP) */}
      <section className="border-y border-white/[0.06] bg-[#121215]/58">
        <div className="mx-auto grid max-w-[1360px] grid-cols-1 items-center gap-12 px-6 py-20 lg:grid-cols-12 lg:px-10">
          <div className="lg:col-span-6 space-y-5">
            <h2 className="font-display text-3xl font-bold leading-tight tracking-tight silver-headline sm:text-5xl">
              ระบบเดียว เชื่อมทุกทักษะอย่างไร้รอยต่อ
            </h2>
            <p className="max-w-xl text-sm leading-relaxed text-[#9299A3] sm:text-base">
              ทักษะทั้งหมดถูกออกแบบให้ส่งต่องานข้ามสายผลิตได้อย่างเป็นระบบ และเพื่อให้เริ่มต้นวางแผนได้ง่าย <span className="text-white font-medium">ระบบเปิดให้ทดลองฟรีเฉพาะ Skills Map เพียงสกิลเดียว</span> ส่วนทักษะสายผลิตอื่นสามารถปลดล็อกผ่านแพ็กเกจ Creator หรือ Pro Studio
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('map')}
                className="inline-flex items-center gap-2 rounded-lg bg-[#7621B0] px-6 py-3 text-sm font-semibold text-white hover:bg-[#8B29CC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Compass className="h-4 w-4" />
                <span>เปิดแผนที่ทักษะ (ทดลองฟรี)</span>
              </button>
              {skillsMapProduct ? (
                <button
                  type="button"
                  onClick={() => navigate('product', skillsMapProduct.slug)}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-5 py-3 text-sm font-medium text-[#D7E2EA] hover:border-white/30 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>รายละเอียด Skills Map</span>
                </button>
              ) : null}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-white/[0.08] bg-[#0C0C0C] p-6">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {products.slice(0, 6).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => navigate('map')}
                    className="group rounded-xl border border-white/[0.08] bg-[#121215] p-4 text-left hover:border-[#B600A8]/60 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-xs text-[#646973]">
                      <span className="font-mono">{p.numberCode}</span>
                      {p.trial?.enabled ? <span className="text-emerald-300 text-[10px]">ทดลองฟรี</span> : null}
                    </div>
                    <p className="mt-1 font-display text-sm font-semibold text-white group-hover:text-[#BBCCD7] truncate">
                      {p.name}
                    </p>
                    <p className="mt-1 text-[11px] text-[#9299A3] truncate">{p.categoryLabel}</p>
                  </button>
                ))}
              </div>
              <p className="mt-4 text-xs text-[#646973]">
                คลิกโหนดใดก็ได้บนแผนที่ทักษะเพื่อซูม แพน กรองหมวดหมู่ และดูเส้นทางเชื่อมโยงระหว่างทักษะทั้งหมด
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION F — SHOWCASE */}
      <section className="mx-auto max-w-[1360px] px-6 py-20 lg:px-10">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              ผลงานตัวอย่าง
            </h2>
            <p className="mt-2 max-w-xl text-sm text-[#9299A3]">
              ภาพสาธิตของสตูดิโอที่แสดงแนวทางภาพของแต่ละทักษะ ไม่ใช่งานรับจ้างจากลูกค้าจริง
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {showcaseCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setShowcaseFilter(cat)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  showcaseFilter === cat
                    ? 'bg-[#7621B0] text-white'
                    : 'bg-[#121215] text-[#9299A3] hover:text-white border border-white/[0.08]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredShowcase.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate('product', item.skillSlug)}
              className="group overflow-hidden rounded-xl border border-white/[0.08] bg-[#121215]/78 text-left transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-[#0C0C0C]">
                <SafeImage
                  src={item.imageUrl}
                  alt={item.title}
                  label={item.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0C0C0C]/85 via-transparent to-transparent" />
              </div>
              <div className="p-5">
                <p className="text-xs text-[#9299A3]">{item.category}</p>
                <h3 className="mt-1 font-display text-lg font-semibold text-white">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#9299A3]">{item.caption}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* SECTION G — HOW IT WORKS */}
      <section className="border-y border-white/[0.06] bg-[#121215]/58">
        <div className="mx-auto max-w-[1360px] px-6 py-20 lg:px-10">
          <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            วิธีเริ่มต้นใช้งาน
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
            {[
              {
                num: '01',
                title: 'สำรวจและวางแผน',
                desc: 'ค้นหาจากแคตตาล็อกหรือทดลองใช้ Skills Map ฟรีเพื่อดูเส้นทางการส่งต่องานระหว่างทักษะทั้งหมด',
                icon: Compass,
              },
              {
                num: '02',
                title: 'เลือกสิทธิ์การใช้งาน',
                desc: 'เริ่มทดลองฟรีได้เฉพาะ Skills Map หรือเลือกสมัครสมาชิก Creator / Pro Studio เพื่อปลดล็อกทักษะตัดต่อและงาน 3D',
                icon: Sparkles,
              },
              {
                num: '03',
                title: 'ดาวน์โหลดและสร้างงาน',
                desc: 'ดาวน์โหลดไฟล์ ZIP เวอร์ชันล่าสุดจาก My Studio และทำตามขั้นตอนบน Windows PowerShell ในหน้า Video Studio',
                icon: Layers,
              },
            ].map((step) => {
              const Icon = step.icon;
              return (
                <div key={step.num} className="border-t border-white/[0.12] pt-6">
                  <div className="flex items-center justify-between text-[#9299A3]">
                    <span className="font-mono text-sm tabular-nums text-[#BBCCD7]">{step.num}</span>
                    <Icon className="h-5 w-5 text-[#7621B0]" strokeWidth={1.6} />
                  </div>
                  <h3 className="mt-4 font-display text-2xl font-semibold text-white">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#9299A3]">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION H — MEMBERSHIP PREVIEW */}
      <section className="mx-auto max-w-[1360px] px-6 py-20 lg:px-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              แพ็กเกจสมาชิก
            </h2>
            <p className="mt-2 max-w-xl text-sm text-[#9299A3]">
              ราคาและสิทธิ์การเข้าถึงจัดการผ่านหน้าแอดมินและตรวจสอบบนเซิร์ฟเวอร์ทุกครั้ง ทดลองฟรีได้เฉพาะ Skills Map เท่านั้น
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('pricing')}
            className="text-sm font-medium text-[#D7E2EA] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            เปรียบเทียบแพ็กเกจทั้งหมด →
          </button>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`flex flex-col rounded-2xl border p-8 ${
                plan.isHighlighted
                  ? 'border-[#7621B0] bg-[#17171C]/84'
                  : 'border-white/[0.08] bg-[#121215]/78'
              }`}
            >
              <p className="text-xs text-[#9299A3]">{plan.targetAudience}</p>
              <h3 className="mt-2 font-display text-2xl font-bold text-white">{plan.name}</h3>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="font-mono text-4xl font-semibold tabular-nums text-white">
                  {plan.priceThb.toLocaleString()}
                </span>
                <span className="text-sm text-[#9299A3]">บาท / {plan.billingInterval}</span>
              </div>
              <p className="mt-3 text-sm text-[#9299A3]">{plan.tagline}</p>

              <ul className="mt-6 space-y-2.5 text-sm text-[#D7E2EA]">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <span className="text-[#B600A8] mt-0.5" aria-hidden="true">–</span>
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => {
                  if (plan.tierLevel === 0) navigate('map');
                  else void startCheckout(plan.slug);
                }}
                className={`mt-8 w-full rounded-lg px-5 py-3 text-sm font-semibold transition-colors cursor-pointer ${
                  plan.isHighlighted
                    ? 'bg-[#7621B0] text-white hover:bg-[#8B29CC]'
                    : 'border border-white/15 bg-transparent text-white hover:bg-white/[0.06]'
                }`}
              >
                {plan.tierLevel === 0 ? 'ทดลองฟรี Skills Map' : `เลือกแพ็กเกจ ${plan.name}`}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION I — FAQ */}
      <section className="border-t border-white/[0.06] bg-[#121215]/68">
        <div className="mx-auto max-w-[960px] px-6 py-20 lg:px-10">
          <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            คำถามที่พบบ่อย
          </h2>
          <div className="mt-10 divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {faqs.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 py-5 text-left text-base font-medium text-white hover:text-[#BBCCD7] transition-colors cursor-pointer"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#9299A3] transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {isOpen ? (
                    <p className="pb-5 text-sm leading-relaxed text-[#9299A3] max-w-2xl">
                      {item.answer}
                    </p>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
