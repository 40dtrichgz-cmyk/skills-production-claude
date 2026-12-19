import { useMemo, useState } from 'react';
import { ArrowRight, Check, QrCode } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SafeImage } from '../components/SafeImage';

export function ShowcasePage() {
  const { showcase, navigate } = useApp();
  const [filter, setFilter] = useState('ทั้งหมด');

  const categories = useMemo(
    () => ['ทั้งหมด', ...Array.from(new Set(showcase.map((s) => s.category)))],
    [showcase],
  );

  const items = useMemo(
    () => (filter === 'ทั้งหมด' ? showcase : showcase.filter((s) => s.category === filter)),
    [showcase, filter],
  );

  return (
    <div className="mx-auto max-w-[1360px] px-6 py-14 lg:px-10">
      <h1 className="font-display text-4xl font-bold tracking-tight silver-headline sm:text-5xl">
        ผลงานตัวอย่าง
      </h1>
      <p className="mt-3 max-w-2xl text-sm text-[#9299A3] sm:text-base">
        ภาพสาธิตของสตูดิโอที่จัดทำขึ้นเพื่อแสดงแนวทางภาพของแต่ละทักษะ ไม่ใช่งานรับจ้างจากลูกค้าจริง
      </p>

      <div className="mt-8 flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilter(cat)}
            className={`rounded-md px-3.5 py-2 text-xs font-medium cursor-pointer ${
              filter === cat ? 'bg-[#7621B0] text-white' : 'border border-white/[0.08] bg-[#121215] text-[#9299A3] hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2">
        {items.map((item) => (
          <article key={item.id} className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#121215]/78">
            <SafeImage
              src={item.imageUrl}
              alt={item.title}
              label={item.title}
              className="aspect-[16/10] w-full object-cover"
            />
            <div className="p-6">
              <p className="text-xs text-[#9299A3]">{item.category}</p>
              <h2 className="mt-1 font-display text-2xl font-semibold text-white">{item.title}</h2>
              <p className="mt-2 text-sm text-[#9299A3]">{item.caption}</p>
              <p className="mt-3 text-xs text-[#646973]">{item.note}</p>
              <button
                type="button"
                onClick={() => navigate('product', item.skillSlug)}
                className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:text-[#BBCCD7] cursor-pointer"
              >
                <span>เปิดดูทักษะที่เกี่ยวข้อง</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function HowItWorksPage() {
  const { navigate } = useApp();

  return (
    <div className="mx-auto max-w-[1160px] px-6 py-14 lg:px-10">
      <h1 className="font-display text-4xl font-bold tracking-tight silver-headline sm:text-5xl">
        วิธีใช้งานแพลตฟอร์ม
      </h1>
      <p className="mt-3 max-w-2xl text-base text-[#9299A3]">
        ทุกทักษะบน develop sitez - ai dea for u ถูกจัดทำเป็นเวิร์กโฟลว์ที่เป็นระบบ ตั้งแต่การวางแผนบท การสร้างแอนิเมชัน ไปจนถึงการประกอบวิดีโอและส่งออก MP4
      </p>

      <div className="mt-14 space-y-12 border-t border-white/[0.08] pt-10">
        {[
          {
            num: '01',
            title: 'สำรวจทักษะและวางแผนเส้นทาง',
            body: 'กรองแคตตาล็อกตามหมวดหมู่หรือเครื่องมือที่รองรับ จากนั้นเปิดแผนที่ทักษะ (Skills Map) เพื่อดูว่า Animation & Storytelling, Roblox 3D, 2D Animation และ Claude Animation Skills เชื่อมต่อกันอย่างไร',
            cta: 'เปิดแผนที่ทักษะ (ทดลองฟรี)',
            target: 'map' as const,
          },
          {
            num: '02',
            title: 'ทดลองฟรี Skills Map หรือเลือกแพ็กเกจสมาชิก',
            body: 'เข้าสู่ระบบด้วย Google เพื่อเริ่มทดลองฟรีเฉพาะ Skills Map ได้ทันที 14 วัน เมื่อต้องการใช้งานทักษะตัดต่อและงาน 3D ทั้งหมดสามารถเลือกแพ็กเกจ Creator หรือ Pro Studio ได้',
            cta: 'ดูแพ็กเกจและราคา',
            target: 'pricing' as const,
          },
          {
            num: '03',
            title: 'ดาวน์โหลดแพ็กเกจและเชื่อมต่อ Video Studio',
            body: 'ดาวน์โหลดไฟล์ ZIP เวอร์ชันล่าสุดผ่านลิงก์ลงนามจำกัดเวลาในหน้า My Studio พร้อมดูคู่มือรวม 11 Repositories และคำสั่งติดตั้งบน Windows PowerShell ในหน้า Video Studio',
            cta: 'เปิดหน้า Unified Video Studio',
            target: 'videostudio' as const,
          },
        ].map((step) => (
          <div key={step.num} className="grid grid-cols-1 gap-6 border-b border-white/[0.08] pb-12 md:grid-cols-12">
            <div className="md:col-span-2 font-mono text-3xl text-[#646973] tabular-nums">{step.num}</div>
            <div className="md:col-span-10 space-y-3">
              <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">{step.title}</h2>
              <p className="max-w-2xl text-sm leading-relaxed text-[#9299A3] sm:text-base">{step.body}</p>
              <button
                type="button"
                onClick={() => navigate(step.target)}
                className="inline-flex items-center gap-1.5 pt-2 text-sm font-semibold text-white hover:text-[#BBCCD7] cursor-pointer"
              >
                <span>{step.cta}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PricingPage() {
  const { plans, products, bankSettings, startCheckout, navigate, me } = useApp();

  return (
    <div className="mx-auto max-w-[1360px] px-6 py-14 lg:px-10">
      <div className="max-w-2xl">
        <h1 className="font-display text-4xl font-bold tracking-tight silver-headline sm:text-5xl">
          แพ็กเกจและราคาสมาชิก
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#9299A3] sm:text-base">
          เลือกแพ็กเกจที่เหมาะกับงานของคุณ ชำระง่ายด้วย QR Code ธนาคารพร้อมแนบสลิปโอนเงิน โดยเปิดให้ทดลองฟรีเฉพาะ Skills Map เพียงสกิลเดียวเท่านั้น
        </p>
      </div>

      <div className="mt-8 flex items-start gap-3 rounded-xl border border-white/[0.12] bg-[#121215]/82 px-5 py-4 text-xs leading-relaxed text-[#D7E2EA]">
        <QrCode className="h-5 w-5 shrink-0 text-[#B600A8] mt-0.5" />
        <div>
          <p className="font-semibold text-white">
            ชำระเงินผ่าน QR Code ธนาคาร · อนุมัติสิทธิ์เมื่อตรวจสอบสลิปแล้ว
          </p>
          <p className="mt-1 text-[#9299A3]">
            {bankSettings?.isConfigured
              ? 'กดเลือกแพ็กเกจด้านล่างเพื่อสแกน QR Code โอนเงินและอัปโหลดรูปสลิป เมื่อผู้ดูแลระบบตรวจสอบและอนุมัติแล้ว ระบบจะเปิดสิทธิ์สมาชิก 30 วัน พร้อมปลดล็อกคลัง GitHub Repositories ให้ทันที'
              : 'ระบบชำระเงินเปลี่ยนเป็น QR Code ธนาคารแล้ว ขณะนี้รอผู้ดูแลระบบอัปโหลดรูป QR Code และข้อมูลบัญชีจริงที่เมนู แอดมิน → อนุมัติสลิป & ธนาคาร QR'}
          </p>
        </div>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {plans.map((plan) => {
          const isCurrent = me?.effectivePlanSlug === plan.slug;
          return (
            <div
              key={plan.id}
              className={`flex flex-col rounded-2xl border p-8 ${
                plan.isHighlighted
                  ? 'border-[#7621B0] bg-[#17171C]/85'
                  : 'border-white/[0.08] bg-[#121215]/80'
              }`}
            >
              <p className="text-xs text-[#9299A3]">{plan.targetAudience}</p>
              <h2 className="mt-2 font-display text-2xl font-bold text-white">{plan.name}</h2>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="font-mono text-4xl font-semibold tabular-nums text-white">
                  {plan.priceThb.toLocaleString()}
                </span>
                <span className="text-sm text-[#9299A3]">บาท / {plan.billingInterval}</span>
              </div>
              <p className="mt-3 text-sm text-[#9299A3]">{plan.tagline}</p>
              <p className="mt-4 text-xs font-mono tabular-nums text-[#BBCCD7]">
                โควต้าดาวน์โหลด: {plan.downloadLimitPerMonth} ครั้ง/เดือน · ระยะผ่อนผัน: {plan.gracePeriodDays} วัน
              </p>

              <ul className="mt-6 space-y-2.5 text-sm text-[#D7E2EA]">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5">
                    <Check className="h-4 w-4 text-[#B600A8] shrink-0 mt-0.5" />
                    <span>{f}</span>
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
                  isCurrent
                    ? 'border border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                    : plan.isHighlighted
                      ? 'bg-[#7621B0] text-white hover:bg-[#8B29CC]'
                      : 'border border-white/15 text-white hover:bg-white/[0.06]'
                }`}
              >
                {isCurrent
                  ? 'แพ็กเกจที่ใช้งานอยู่'
                  : plan.tierLevel === 0
                    ? 'ทดลองฟรี Skills Map'
                    : `สมัครแพ็กเกจ ${plan.name}`}
              </button>
            </div>
          );
        })}
      </div>

      {/* Skill Access Matrix */}
      <div className="mt-16 overflow-x-auto rounded-2xl border border-white/[0.08] bg-[#121215]/80">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-white/[0.08] text-xs text-[#9299A3]">
              <th className="px-6 py-4 font-medium">ทักษะ (Skill Playbook)</th>
              <th className="px-4 py-4 font-medium">Free Explorer</th>
              <th className="px-4 py-4 font-medium">Creator</th>
              <th className="px-4 py-4 font-medium">Pro Studio</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {products.map((p) => (
              <tr key={p.id} className="hover:bg-white/[0.02]">
                <td className="px-6 py-3.5 font-medium text-white">
                  <button
                    type="button"
                    onClick={() => navigate('product', p.slug)}
                    className="hover:text-[#BBCCD7] cursor-pointer"
                  >
                    {p.name}
                  </button>
                </td>
                <td className="px-4 py-3.5 text-xs">
                  {p.trial?.enabled ? (
                    <span className="text-emerald-300 font-medium">ทดลองฟรี {p.trial.durationDays} วัน</span>
                  ) : (
                    <span className="text-[#646973]">ดูตัวอย่างเท่านั้น</span>
                  )}
                </td>
                <td className="px-4 py-3.5 text-xs text-[#D7E2EA]">
                  {p.requiredTierLevel <= 1 ? 'รวมในแพ็กเกจ' : 'อัปเกรดเป็น Pro'}
                </td>
                <td className="px-4 py-3.5 text-xs text-white font-medium">รวมในแพ็กเกจ</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
