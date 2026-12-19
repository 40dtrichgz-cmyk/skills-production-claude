import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  ChevronDown,
  Download,
  Info,
  Lock,
  Play,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SafeImage } from '../components/SafeImage';
import { SkillCard } from '../components/SkillCard';

export function ProductDetailPage() {
  const {
    products,
    selectedSlug,
    navigate,
    me,
    toggleSaveProduct,
    startTrial,
    requestDownload,
    startCheckout,
  } = useApp();
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(null);
  const [trialBusy, setTrialBusy] = useState(false);
  const [downloadBusy, setDownloadBusy] = useState(false);

  const product = useMemo(
    () => products.find((p) => p.slug === selectedSlug) ?? products[0] ?? null,
    [products, selectedSlug],
  );

  const related = useMemo(() => {
    if (!product) return [];
    return products.filter((p) => product.relatedSlugs.includes(p.slug));
  }, [products, product]);

  if (!product) {
    return (
      <div className="mx-auto max-w-[1100px] px-6 py-24 text-center">
        <p className="font-display text-2xl font-semibold text-white">ไม่พบทักษะที่ค้นหา</p>
        <button
          type="button"
          onClick={() => navigate('explore')}
          className="mt-6 rounded-lg bg-[#7621B0] px-5 py-2.5 text-sm font-semibold text-white"
        >
          กลับไปหน้าสำรวจทักษะ
        </button>
      </div>
    );
  }

  const isSaved = me?.savedProductIds.includes(product.id) ?? false;
  const userTrial = me?.trials.find((t) => t.productId === product.id) ?? null;
  const hasActiveTrial = userTrial && userTrial.status === 'active' && new Date(userTrial.expiresAt) > new Date();
  const hasPlanAccess = (me?.effectiveTierLevel ?? 0) >= product.requiredTierLevel;
  const canDownload = Boolean(me?.isAdmin) || hasPlanAccess || Boolean(hasActiveTrial && userTrial.downloadsUsed < userTrial.downloadLimit);

  const onTrialClick = async () => {
    setTrialBusy(true);
    try {
      await startTrial(product.id);
    } finally {
      setTrialBusy(false);
    }
  };

  const onDownloadClick = async () => {
    setDownloadBusy(true);
    try {
      await requestDownload(product.id);
    } finally {
      setDownloadBusy(false);
    }
  };

  const requiredPlanLabel =
    product.requiredTierLevel === 0
      ? 'Free Explorer (ทดลองฟรี)'
      : product.requiredPlanSlug === 'pro_studio'
        ? 'Pro Studio'
        : 'Creator';

  return (
    <div className="mx-auto max-w-[1360px] px-6 py-10 lg:px-10 lg:py-14">
      <button
        type="button"
        onClick={() => navigate('explore')}
        className="inline-flex items-center gap-2 text-xs font-medium text-[#9299A3] hover:text-white transition-colors cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>กลับไปหน้าสำรวจทักษะ</span>
      </button>

      {/* Draft documentation disclosure */}
      {product.isDraftDocumentation ? (
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-500/25 bg-[#171512] px-4 py-3 text-xs leading-relaxed text-amber-100/90">
          <Info className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
          <span>{product.docs.draftNotice}</span>
        </div>
      ) : null}

      {/* Top split: Gallery left / Sticky Purchase & Access module right */}
      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-10">
          <div className="overflow-hidden rounded-2xl border border-white/[0.1] bg-[#121215]">
            <SafeImage
              src={product.coverImage}
              alt={`ภาพตัวอย่าง ${product.name}`}
              label={product.name}
              className="aspect-[4/3] w-full object-cover"
            />
          </div>

          <div>
            <h2 className="font-display text-2xl font-bold text-white">ภาพรวมทักษะ</h2>
            <p className="mt-3 text-base leading-relaxed text-[#D7E2EA]/90 max-w-2xl">
              {product.docs.overview}
            </p>
          </div>

          <div>
            <h2 className="font-display text-2xl font-bold text-white">สิ่งที่สามารถสร้างได้</h2>
            <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {product.docs.whatYouCanCreate.map((item) => (
                <li key={item} className="rounded-xl border border-white/[0.08] bg-[#121215] p-4 text-sm text-[#D7E2EA]">
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-display text-2xl font-bold text-white">ความสามารถหลัก</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#D7E2EA]">
              {product.capabilities.map((cap) => (
                <li key={cap} className="flex items-start gap-2.5 border-b border-white/[0.06] pb-2.5">
                  <span className="text-[#B600A8]" aria-hidden="true">–</span>
                  <span>{cap}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-display text-2xl font-bold text-white">ขั้นตอนการทำงาน (Workflow)</h2>
            <div className="mt-4 space-y-4">
              {product.docs.workflowSteps.map((s) => (
                <div key={s.step} className="rounded-xl border border-white/[0.08] bg-[#121215] p-5">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-xs text-[#BBCCD7]">{s.step}</span>
                    <h3 className="font-display text-lg font-semibold text-white">{s.title}</h3>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#9299A3]">{s.detail}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Demo Video placeholder / real video player */}
          <div>
            <h2 className="font-display text-2xl font-bold text-white">วิดีโอสาธิต</h2>
            {product.demoVideoUrl ? (
              <video controls className="mt-4 w-full rounded-xl border border-white/10 bg-black">
                <source src={product.demoVideoUrl} />
              </video>
            ) : (
              <div className="mt-4 flex items-center gap-4 rounded-xl border border-white/[0.08] bg-[#121215] p-6">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#17171C] text-[#9299A3]">
                  <Play className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">ยังไม่ได้อัปโหลดวิดีโอสาธิต</p>
                  <p className="text-xs text-[#9299A3] mt-0.5">
                    ผู้ดูแลระบบสามารถแนบลิงก์วิดีโอตัวอย่างเพิ่มเติมได้ผ่านหน้าผู้ดูแลเมื่อไฟล์จริงพร้อมใช้งาน
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
            <div>
              <h2 className="font-display text-xl font-bold text-white">ข้อกำหนดการติดตั้ง</h2>
              <ol className="mt-3 space-y-2 text-sm text-[#9299A3] list-decimal list-inside">
                {product.docs.installationRequirements.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ol>
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-white">ความต้องการระบบ</h2>
              <ul className="mt-3 space-y-2 text-sm text-[#9299A3]">
                {product.docs.systemRequirements.map((r) => (
                  <li key={r}>– {r}</li>
                ))}
              </ul>
            </div>
          </div>

          <div>
            <h2 className="font-display text-xl font-bold text-white">ข้อจำกัดและสิทธิ์การใช้งาน</h2>
            <ul className="mt-3 space-y-2 text-sm text-[#9299A3]">
              {product.docs.limitations.map((l) => (
                <li key={l}>– {l}</li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-[#646973]">{product.docs.license}</p>
          </div>

          {product.docs.faq.length > 0 ? (
            <div>
              <h2 className="font-display text-2xl font-bold text-white">คำถามที่พบบ่อยสำหรับทักษะนี้</h2>
              <div className="mt-4 divide-y divide-white/[0.08] border-y border-white/[0.08]">
                {product.docs.faq.map((f, idx) => {
                  const open = openFaqIdx === idx;
                  return (
                    <div key={f.question}>
                      <button
                        type="button"
                        onClick={() => setOpenFaqIdx(open ? null : idx)}
                        className="flex w-full items-center justify-between gap-4 py-4 text-left text-sm font-medium text-white cursor-pointer"
                      >
                        <span>{f.question}</span>
                        <ChevronDown className={`h-4 w-4 shrink-0 text-[#9299A3] transition-transform ${open ? 'rotate-180' : ''}`} />
                      </button>
                      {open ? <p className="pb-4 text-sm text-[#9299A3]">{f.answer}</p> : null}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>

        {/* Sticky contiguous purchase & trial card */}
        <aside className="lg:col-span-5">
          <div className="lg:sticky lg:top-24 rounded-2xl border border-white/[0.12] bg-[#121215] p-7 space-y-6">
            <div>
              <div className="flex items-center justify-between gap-3 text-xs text-[#9299A3]">
                <span>
                  <span className="font-mono text-[#646973] mr-2">{product.numberCode}</span>
                  {product.categoryLabel}
                </span>
                <button
                  type="button"
                  onClick={() => void toggleSaveProduct(product.id)}
                  className={`inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer ${
                    isSaved ? 'text-[#B600A8]' : 'text-[#9299A3] hover:text-white'
                  }`}
                >
                  <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
                  <span>{isSaved ? 'บันทึกแล้ว' : 'บันทึก'}</span>
                </button>
              </div>
              <h1 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">
                {product.name}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[#9299A3]">
                {product.shortDescription}
              </p>
            </div>

            <dl className="grid grid-cols-2 gap-4 border-y border-white/[0.08] py-5 text-xs">
              <div>
                <dt className="text-[#646973]">ระดับความยาก</dt>
                <dd className="mt-1 font-medium text-white">{product.difficulty}</dd>
              </div>
              <div>
                <dt className="text-[#646973]">ระดับสมาชิกที่ต้องใช้</dt>
                <dd className="mt-1 font-medium text-white">{requiredPlanLabel}</dd>
              </div>
              <div>
                <dt className="text-[#646973]">เวอร์ชันล่าสุด</dt>
                <dd className="mt-1 font-mono tabular-nums text-white">
                  {product.latestVersion?.version || '1.0.0-draft'}
                </dd>
              </div>
              <div>
                <dt className="text-[#646973]">เครื่องมือที่รองรับ</dt>
                <dd className="mt-1 font-medium text-white">{product.compatibleTools.join(', ')}</dd>
              </div>
            </dl>

            {/* Free trial configuration details */}
            {product.trial?.enabled ? (
              <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-4 text-xs space-y-1.5">
                <p className="font-semibold text-emerald-200">{product.trial.label}</p>
                <p className="text-[#D7E2EA]/85">{product.trial.summary}</p>
                <p className="font-mono tabular-nums text-[#BBCCD7] pt-1">
                  ใช้งานได้ {product.trial.durationDays} วัน · ดาวน์โหลดได้ {product.trial.downloadAllowance} ครั้ง
                </p>
                {userTrial ? (
                  <p className="pt-1 text-emerald-300 font-medium">
                    สถานะการทดลอง: {userTrial.status} · ใช้ไปแล้ว {userTrial.downloadsUsed}/{userTrial.downloadLimit} ครั้ง
                  </p>
                ) : null}
              </div>
            ) : (
              <div className="rounded-xl border border-white/[0.08] bg-[#17171C] p-4 text-xs space-y-1">
                <p className="font-semibold text-white">ไม่เปิดทดลองฟรีสำหรับทักษะนี้</p>
                <p className="text-[#9299A3]">
                  เปิดให้ทดลองฟรีเฉพาะ <span className="text-white font-medium">Skills Map</span> เพียงสกิลเดียว หากต้องการดาวน์โหลดทักษะนี้กรุณาสมัครสมาชิก {requiredPlanLabel}
                </p>
              </div>
            )}

            {/* Primary action buttons */}
            <div className="space-y-3">
              {canDownload ? (
                <button
                  type="button"
                  disabled={downloadBusy}
                  onClick={() => void onDownloadClick()}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#7621B0] px-5 py-3 text-sm font-semibold text-white hover:bg-[#8B29CC] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  <span>{downloadBusy ? 'กำลังเตรียมลิงก์ลงนาม...' : 'ดาวน์โหลดแพ็กเกจทักษะ (ZIP)'}</span>
                </button>
              ) : null}

              {!hasPlanAccess && product.trial?.enabled && !userTrial ? (
                <button
                  type="button"
                  disabled={trialBusy}
                  onClick={() => void onTrialClick()}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#7621B0] px-5 py-3 text-sm font-semibold text-white hover:bg-[#8B29CC] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>{trialBusy ? 'กำลังเปิดใช้สิทธิ์...' : 'เริ่มทดลองฟรี Skills Map'}</span>
                </button>
              ) : null}

              {product.requiredTierLevel > 0 && !hasPlanAccess ? (
                <button
                  type="button"
                  onClick={() => void startCheckout(product.requiredPlanSlug)}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-transparent px-5 py-3 text-sm font-semibold text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
                >
                  <Lock className="h-4 w-4" />
                  <span>สมัครสมาชิก {requiredPlanLabel}</span>
                </button>
              ) : null}

              {product.requiredTierLevel > 0 && !hasPlanAccess && !product.trial?.enabled ? (
                <button
                  type="button"
                  onClick={() => navigate('map')}
                  className="w-full rounded-lg border border-white/[0.08] py-2.5 text-xs font-medium text-emerald-300 hover:text-emerald-200 transition-colors cursor-pointer"
                >
                  ไปทดลองใช้ Skills Map ฟรี →
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => navigate('map')}
                  className="w-full rounded-lg border border-white/[0.08] py-2.5 text-xs font-medium text-[#9299A3] hover:text-white transition-colors cursor-pointer"
                >
                  ดูความเชื่อมโยงในแผนที่ทักษะ →
                </button>
              )}

              <button
                type="button"
                onClick={() => navigate('videostudio')}
                className="w-full rounded-lg border border-white/[0.08] py-2.5 text-xs font-medium text-[#BBCCD7] hover:text-white transition-colors cursor-pointer"
              >
                เปิดคู่มือ Unified AI Video Skills Studio →
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* Related Skills */}
      {related.length > 0 ? (
        <section className="mt-20 border-t border-white/[0.08] pt-14">
          <h2 className="font-display text-2xl font-bold text-white">ทักษะที่เชื่อมโยงกัน</h2>
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <SkillCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
