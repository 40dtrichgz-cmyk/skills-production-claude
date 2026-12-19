import { useEffect, useState } from 'react';
import {
  Bookmark,
  CreditCard,
  Download,
  LayoutDashboard,
  Layers,
  LogOut,
  Settings,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { authFetch } from '../lib/firebase';
import { SafeImage } from '../components/SafeImage';

type StudioTab = 'overview' | 'skills' | 'downloads' | 'billing' | 'settings';

const FILTER_LABELS: Record<'all' | 'active' | 'trial' | 'saved' | 'locked', string> = {
  all: 'ทั้งหมด',
  active: 'ปลดล็อกแล้ว',
  trial: 'กำลังทดลอง',
  saved: 'บันทึกไว้',
  locked: 'ยังไม่ปลดล็อก',
};

export function StudioPage() {
  const {
    firebaseUser,
    authReady,
    me,
    loadingMe,
    products,
    plans,
    navigate,
    setAuthModalOpen,
    handleSignOut,
    refreshMe,
    requestDownload,
    startTrial,
    startCheckout,
    pushToast,
  } = useApp();

  const [tab, setTab] = useState<StudioTab>('overview');
  const [skillFilter, setSkillFilter] = useState<'all' | 'active' | 'trial' | 'saved' | 'locked'>('all');
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [cancelingSub, setCancelingSub] = useState(false);

  useEffect(() => {
    if (me?.profile) {
      setDisplayName(me.profile.displayName || '');
      setBio(me.profile.bio || '');
    }
  }, [me?.profile]);

  if (!authReady || (firebaseUser && loadingMe && !me)) {
    return (
      <div className="mx-auto max-w-[1360px] px-6 py-16 lg:px-10">
        <div className="h-8 w-56 animate-pulse rounded bg-[#17171C]" />
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl bg-[#121215]" />
          ))}
        </div>
      </div>
    );
  }

  if (!firebaseUser || !me) {
    return (
      <div className="mx-auto max-w-xl px-6 py-28 text-center">
        <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">My Studio</h1>
        <p className="mt-3 text-sm leading-relaxed text-[#9299A3]">
          เข้าสู่ระบบเพื่อจัดการสถานะสมาชิก สิทธิ์ทดลองฟรี Skills Map ทักษะที่บันทึกไว้ ประวัติการดาวน์โหลด และไฟล์แพ็กเกจแบบลงนาม
        </p>
        <button
          type="button"
          onClick={() => setAuthModalOpen(true)}
          className="mt-8 rounded-lg bg-[#7621B0] px-6 py-3 text-sm font-semibold text-white hover:bg-[#8B29CC] cursor-pointer"
        >
          เข้าสู่ระบบด้วย Google
        </button>
      </div>
    );
  }

  const effectiveTier = me.effectiveTierLevel;

  const categorizedSkills = products.map((p) => {
    const trial = me.trials.find((t) => t.productId === p.id) ?? null;
    const isTrialActive = Boolean(trial && trial.status === 'active' && new Date(trial.expiresAt) > new Date());
    const isUnlocked = me.isAdmin || effectiveTier >= p.requiredTierLevel;
    const isSaved = me.savedProductIds.includes(p.id);
    return { product: p, trial, isTrialActive, isUnlocked, isSaved };
  });

  const visibleSkills = categorizedSkills.filter((item) => {
    if (skillFilter === 'active') return item.isUnlocked;
    if (skillFilter === 'trial') return item.isTrialActive;
    if (skillFilter === 'saved') return item.isSaved;
    if (skillFilter === 'locked') return !item.isUnlocked && !item.isTrialActive;
    return true;
  });

  const onSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await authFetch('/api/me/profile', {
        method: 'PATCH',
        body: JSON.stringify({ displayName: displayName.trim(), bio: bio.trim() }),
      });
      if (!res.ok) throw new Error('ไม่สามารถบันทึกโปรไฟล์ได้');
      await refreshMe();
      pushToast('อัปเดตข้อมูลโปรไฟล์เรียบร้อยแล้ว', 'success');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'อัปเดตไม่สำเร็จ', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const onCancelSubscription = async () => {
    setCancelingSub(true);
    try {
      const res = await authFetch('/api/billing/cancel', { method: 'POST' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'ไม่สามารถยกเลิกการสมัครสมาชิกได้');
      await refreshMe();
      pushToast('ระบบจะยกเลิกการต่ออายุเมื่อสิ้นสุดรอบบิลปัจจุบัน', 'info');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'ยกเลิกไม่สำเร็จ', 'error');
    } finally {
      setCancelingSub(false);
    }
  };

  const sidebarItems: { id: StudioTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'ภาพรวม', icon: LayoutDashboard },
    { id: 'skills', label: 'ทักษะของฉัน', icon: Layers },
    { id: 'downloads', label: 'ดาวน์โหลด', icon: Download },
    { id: 'billing', label: 'การชำระเงิน', icon: CreditCard },
    { id: 'settings', label: 'ตั้งค่าบัญชี', icon: Settings },
  ];

  const unlockedCount = categorizedSkills.filter((c) => c.isUnlocked).length;

  return (
    <div className="mx-auto max-w-[1360px] px-6 py-10 lg:px-10">
      <div className="flex flex-col gap-8 lg:grid lg:grid-cols-12">
        {/* Sidebar */}
        <aside className="lg:col-span-3 space-y-6">
          <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-5">
            <div className="flex items-center gap-3">
              {me.profile.avatarUrl ? (
                <img
                  src={me.profile.avatarUrl}
                  alt={me.profile.displayName}
                  referrerPolicy="no-referrer"
                  className="h-10 w-10 rounded-full object-cover border border-white/15"
                />
              ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#7621B0] text-sm font-bold text-white">
                  {(me.profile.displayName || me.profile.email || 'U').slice(0, 1).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <p className="font-display text-sm font-semibold text-white truncate">
                  {me.profile.displayName || 'ครีเอเตอร์'}
                </p>
                <p className="text-xs text-[#9299A3] truncate">{me.profile.email}</p>
              </div>
            </div>
            <p className="mt-4 border-t border-white/[0.06] pt-3 text-xs text-[#D7E2EA]">
              แพ็กเกจ: <span className="font-semibold text-white">{me.effectivePlanName}</span>
            </p>
          </div>

          <nav className="flex flex-wrap gap-1.5 lg:flex-col lg:gap-1" aria-label="เมนู My Studio">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`flex items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                    active ? 'bg-[#17171C] text-white border border-white/[0.12]' : 'text-[#9299A3] hover:text-white hover:bg-white/[0.03]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
            {me.isAdmin ? (
              <button
                type="button"
                onClick={() => navigate('admin')}
                className="flex items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm font-medium text-[#BBCCD7] hover:text-white hover:bg-white/[0.03] cursor-pointer"
              >
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#B600A8]" />
                <span>ผู้ดูแลระบบ (Admin)</span>
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="flex items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm font-medium text-[#9299A3] hover:text-rose-300 transition-colors cursor-pointer lg:mt-4"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              <span>ออกจากระบบ</span>
            </button>
          </nav>
        </aside>

        {/* Main workspace */}
        <div className="lg:col-span-9 space-y-8">
          {tab === 'overview' ? (
            <>
              <div>
                <h1 className="font-display text-3xl font-bold text-white">ภาพรวม My Studio</h1>
                <p className="mt-1 text-sm text-[#9299A3]">
                  จัดการสถานะสมาชิก กำหนดวันหมดอายุการทดลอง และดาวน์โหลดไฟล์ทักษะอย่างปลอดภัย
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-white/[0.08] bg-[#121215]/80 p-5">
                  <p className="text-xs text-[#9299A3]">แพ็กเกจสมาชิก</p>
                  <p className="mt-2 font-display text-xl font-bold text-white">{me.effectivePlanName}</p>
                </div>
                <div className="rounded-xl border border-white/[0.08] bg-[#121215]/80 p-5">
                  <p className="text-xs text-[#9299A3]">ทักษะที่เข้าถึงได้</p>
                  <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-white">
                    {unlockedCount} / {products.length}
                  </p>
                </div>
                <div className="rounded-xl border border-white/[0.08] bg-[#121215]/80 p-5">
                  <p className="text-xs text-[#9299A3]">คลัง GitHub 11 คลัง</p>
                  <button
                    type="button"
                    onClick={() => navigate('videostudio')}
                    className="mt-2 font-display text-base font-bold text-left cursor-pointer hover:text-[#BBCCD7]"
                  >
                    {me.hasRepoVaultAccess ? (
                      <span className="text-emerald-300">ปลดล็อกแล้ว →</span>
                    ) : (
                      <span className="text-amber-300">ล็อกเฉพาะสมาชิก →</span>
                    )}
                  </button>
                </div>
                <div className="rounded-xl border border-white/[0.08] bg-[#121215]/80 p-5">
                  <p className="text-xs text-[#9299A3]">จำนวนการดาวน์โหลด</p>
                  <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-white">{me.downloads.length}</p>
                </div>
              </div>

              {me.trials.length > 0 ? (
                <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-6">
                  <h2 className="font-display text-lg font-semibold text-white">ประวัติการทดลองฟรี</h2>
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-white/[0.08] text-xs text-[#9299A3]">
                          <th className="py-2.5 pr-4 font-medium">ทักษะ</th>
                          <th className="py-2.5 px-4 font-medium">สถานะ</th>
                          <th className="py-2.5 px-4 font-medium">วันหมดอายุ</th>
                          <th className="py-2.5 pl-4 font-medium text-right">ดาวน์โหลดที่ใช้ไป</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.06]">
                        {me.trials.map((t) => (
                          <tr key={t.id}>
                            <td className="py-3 pr-4 font-medium text-white">
                              <button type="button" onClick={() => navigate('product', t.productSlug)} className="hover:text-[#BBCCD7] cursor-pointer">
                                {t.productName}
                              </button>
                            </td>
                            <td className="py-3 px-4 text-xs text-[#D7E2EA]">{t.status}</td>
                            <td className="py-3 px-4 font-mono text-xs tabular-nums text-[#9299A3]">
                              {new Date(t.expiresAt).toLocaleDateString('th-TH')}
                            </td>
                            <td className="py-3 pl-4 font-mono text-xs tabular-nums text-right text-[#D7E2EA]">
                              {t.downloadsUsed} / {t.downloadLimit}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : null}

              <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-6">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-display text-lg font-semibold text-white">การดาวน์โหลดล่าสุด</h2>
                  <button
                    type="button"
                    onClick={() => setTab('downloads')}
                    className="text-xs font-medium text-[#BBCCD7] hover:text-white cursor-pointer"
                  >
                    ดูทั้งหมด →
                  </button>
                </div>
                {me.downloads.length === 0 ? (
                  <p className="mt-4 text-sm text-[#9299A3]">
                    ยังไม่มีประวัติการดาวน์โหลด เริ่มทดลองฟรีได้ที่หน้า Skills Map หรือสมัครสมาชิกเพื่อดาวน์โหลดไฟล์ ZIP ทั้งหมด
                  </p>
                ) : (
                  <ul className="mt-4 divide-y divide-white/[0.06] text-sm">
                    {me.downloads.slice(0, 5).map((d) => (
                      <li key={d.id} className="flex items-center justify-between py-3 gap-4">
                        <div>
                          <p className="font-medium text-white">{d.productName}</p>
                          <p className="text-xs text-[#9299A3]">
                            {d.versionLabel} · {d.accessSource}
                          </p>
                        </div>
                        <span className="font-mono text-xs tabular-nums text-[#646973]">
                          {new Date(d.downloadedAt).toLocaleDateString('th-TH')}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          ) : null}

          {tab === 'skills' ? (
            <div className="space-y-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <h1 className="font-display text-3xl font-bold text-white">ทักษะของฉัน</h1>
                <div className="flex flex-wrap gap-1.5">
                  {(['all', 'active', 'trial', 'saved', 'locked'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setSkillFilter(f)}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                        skillFilter === f ? 'bg-[#7621B0] text-white' : 'border border-white/[0.08] bg-[#121215] text-[#9299A3] hover:text-white'
                      }`}
                    >
                      {FILTER_LABELS[f]}
                    </button>
                  ))}
                </div>
              </div>

              {visibleSkills.length === 0 ? (
                <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-12 text-center">
                  <Bookmark className="mx-auto h-7 w-7 text-[#646973] mb-3" />
                  <p className="text-sm text-[#9299A3]">ยังไม่มีทักษะในตัวกรองนี้</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  {visibleSkills.map(({ product, trial, isTrialActive, isUnlocked }) => (
                    <div key={product.id} className="flex gap-4 rounded-xl border border-white/[0.08] bg-[#121215] p-4">
                      <SafeImage
                        src={product.coverImage}
                        alt={product.name}
                        className="h-20 w-24 shrink-0 rounded-lg object-cover border border-white/10"
                      />
                      <div className="flex flex-1 flex-col min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-display text-base font-semibold text-white truncate">
                            {product.name}
                          </h3>
                          <span className="text-[11px] text-[#9299A3] shrink-0">
                            {isUnlocked ? 'ปลดล็อกแล้ว' : isTrialActive ? 'ทดลองฟรี' : 'ต้องใช้สมาชิก'}
                          </span>
                        </div>
                        <p className="text-xs text-[#9299A3] truncate mt-0.5">
                          {product.latestVersion?.version || '1.0.0-draft'} · {product.categoryLabel}
                        </p>
                        <div className="mt-auto pt-3 flex flex-wrap gap-2">
                          {isUnlocked || (isTrialActive && trial && trial.downloadsUsed < trial.downloadLimit) ? (
                            <button
                              type="button"
                              onClick={() => void requestDownload(product.id)}
                              className="rounded-md bg-[#7621B0] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#8B29CC] cursor-pointer"
                            >
                              ดาวน์โหลด ZIP
                            </button>
                          ) : product.trial?.enabled && !trial ? (
                            <button
                              type="button"
                              onClick={() => void startTrial(product.id)}
                              className="rounded-md bg-[#7621B0] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#8B29CC] cursor-pointer"
                            >
                              เริ่มทดลองฟรี
                            </button>
                          ) : null}
                          <button
                            type="button"
                            onClick={() => navigate('product', product.slug)}
                            className="rounded-md border border-white/15 px-3 py-1.5 text-xs font-medium text-[#D7E2EA] hover:text-white cursor-pointer"
                          >
                            รายละเอียด
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : null}

          {tab === 'downloads' ? (
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-3xl font-bold text-white">ดาวน์โหลดและเวอร์ชัน</h1>
                <p className="mt-1 text-sm text-[#9299A3]">
                  ลิงก์ดาวน์โหลดทุกครั้งจะถูกสร้างขึ้นพร้อมลายเซ็นดิจิทัลแบบจำกัดเวลาที่ผูกกับสิทธิ์สมาชิกของคุณ
                </p>
              </div>

              <div className="rounded-2xl border border-white/[0.08] bg-[#121215] overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/[0.08] text-xs text-[#9299A3]">
                      <th className="px-5 py-3.5 font-medium">ทักษะ</th>
                      <th className="px-4 py-3.5 font-medium">เวอร์ชัน</th>
                      <th className="px-4 py-3.5 font-medium">สิทธิ์การใช้งาน</th>
                      <th className="px-5 py-3.5 font-medium text-right">ดำเนินการ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {categorizedSkills.map(({ product, isUnlocked, isTrialActive, trial }) => {
                      const canDl = isUnlocked || Boolean(isTrialActive && trial && trial.downloadsUsed < trial.downloadLimit);
                      return (
                        <tr key={product.id}>
                          <td className="px-5 py-4 font-medium text-white">{product.name}</td>
                          <td className="px-4 py-4 font-mono text-xs tabular-nums text-[#9299A3]">
                            {product.latestVersion?.version || '1.0.0-draft'}
                          </td>
                          <td className="px-4 py-4 text-xs text-[#D7E2EA]">
                            {isUnlocked
                              ? 'สิทธิ์เต็ม'
                              : isTrialActive
                                ? `ทดลองฟรี (${trial?.downloadsUsed}/${trial?.downloadLimit})`
                                : product.trial?.enabled
                                  ? 'เปิดทดลองฟรีได้'
                                  : 'ต้องสมัครสมาชิก'}
                          </td>
                          <td className="px-5 py-4 text-right">
                            {canDl ? (
                              <button
                                type="button"
                                onClick={() => void requestDownload(product.id)}
                                className="inline-flex items-center gap-1.5 rounded-md bg-[#7621B0] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#8B29CC] cursor-pointer"
                              >
                                <Download className="h-3.5 w-3.5" />
                                <span>ดาวน์โหลด</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => navigate('product', product.slug)}
                                className="text-xs font-medium text-[#9299A3] hover:text-white cursor-pointer"
                              >
                                ปลดล็อก →
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-6">
                <h2 className="font-display text-lg font-semibold text-white">ประวัติการดาวน์โหลด</h2>
                {me.downloads.length === 0 ? (
                  <p className="mt-3 text-sm text-[#9299A3]">ยังไม่มีประวัติการดาวน์โหลด</p>
                ) : (
                  <ul className="mt-4 divide-y divide-white/[0.06] text-sm">
                    {me.downloads.map((d) => (
                      <li key={d.id} className="flex items-center justify-between py-3 gap-4">
                        <span className="text-white">
                          {d.productName} <span className="font-mono text-xs text-[#646973] ml-2">{d.versionLabel}</span>
                        </span>
                        <span className="font-mono text-xs tabular-nums text-[#9299A3]">
                          {d.accessSource} · {new Date(d.downloadedAt).toLocaleString('th-TH')}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ) : null}

          {tab === 'billing' ? (
            <div className="space-y-6">
              <h1 className="font-display text-3xl font-bold text-white">การชำระเงินและสมาชิก</h1>

              <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-6 space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs text-[#9299A3]">แพ็กเกจที่ใช้งานอยู่</p>
                    <p className="mt-1 font-display text-2xl font-bold text-white">{me.effectivePlanName}</p>
                    {me.subscription?.currentPeriodEnd ? (
                      <p className="mt-1 text-xs text-[#9299A3] font-mono tabular-nums">
                        {me.subscription.cancelAtPeriodEnd ? 'สิ้นสุดวันที่ ' : 'ต่ออายุอัตโนมัติวันที่ '}
                        {new Date(me.subscription.currentPeriodEnd).toLocaleDateString('th-TH')}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {me.subscription && !me.subscription.cancelAtPeriodEnd ? (
                      <button
                        type="button"
                        disabled={cancelingSub}
                        onClick={() => void onCancelSubscription()}
                        className="rounded-lg border border-rose-500/40 px-4 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/10 cursor-pointer"
                      >
                        {cancelingSub ? 'กำลังอัปเดต...' : 'ยกเลิกเมื่อสิ้นสุดรอบบิล'}
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => navigate('pricing')}
                      className="rounded-lg border border-white/15 px-4 py-2 text-xs font-semibold text-white hover:bg-white/[0.06] cursor-pointer"
                    >
                      ดูแพ็กเกจทั้งหมด
                    </button>
                  </div>
                </div>

                <p className="text-xs text-[#9299A3] border-t border-white/[0.06] pt-4">
                  ชำระเงินผ่านการสแกน QR Code ธนาคารและแนบรูปสลิป สิทธิ์สมาชิกและคลัง GitHub Repositories จะถูกเปิดใช้งานเมื่อผู้ดูแลระบบตรวจสอบสลิปและอนุมัติแล้วเท่านั้น
                </p>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 pt-2">
                  {plans
                    .filter((pl) => pl.tierLevel > me.effectiveTierLevel)
                    .map((pl) => (
                      <button
                        key={pl.id}
                        type="button"
                        onClick={() => void startCheckout(pl.slug)}
                        className="flex items-center justify-between rounded-xl border border-white/[0.1] bg-[#17171C]/90 px-4 py-3 text-left hover:border-[#7621B0] transition-colors cursor-pointer"
                      >
                        <div>
                          <p className="text-sm font-semibold text-white">โอน QR สมัคร {pl.name}</p>
                          <p className="font-mono text-xs tabular-nums text-[#9299A3]">
                            {pl.priceThb.toLocaleString()} บาท / {pl.billingInterval}
                          </p>
                        </div>
                        <span className="text-xs font-semibold text-[#BBCCD7]">สแกน QR →</span>
                      </button>
                    ))}
                </div>
              </div>

              {/* Submitted Bank QR Slips */}
              <div className="rounded-2xl border border-white/[0.08] bg-[#121215]/80 p-6 overflow-x-auto">
                <h2 className="font-display text-lg font-semibold text-white">สถานะการตรวจสอบสลิปโอนเงิน</h2>
                {!me.slips || me.slips.length === 0 ? (
                  <p className="mt-3 text-sm text-[#9299A3]">ยังไม่มีสลิปที่ส่งตรวจสอบ</p>
                ) : (
                  <table className="mt-4 w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-white/[0.08] text-xs text-[#9299A3]">
                        <th className="py-2 pr-4 font-medium">แพ็กเกจ</th>
                        <th className="py-2 px-4 font-medium">ธนาคารต้นทาง</th>
                        <th className="py-2 px-4 font-medium">สถานะ</th>
                        <th className="py-2 px-4 font-medium">หมายเหตุจากแอดมิน</th>
                        <th className="py-2 pl-4 font-medium text-right">ยอดโอน</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06]">
                      {me.slips.map((s) => (
                        <tr key={s.id}>
                          <td className="py-3 pr-4 text-white font-medium">{s.planName}</td>
                          <td className="py-3 px-4 text-xs text-[#9299A3]">{s.senderBank || '-'}</td>
                          <td className="py-3 px-4 text-xs">
                            <span
                              className={
                                s.status === 'approved'
                                  ? 'text-emerald-300 font-medium'
                                  : s.status === 'rejected'
                                    ? 'text-rose-300 font-medium'
                                    : 'text-amber-300 font-medium'
                              }
                            >
                              {s.status === 'approved'
                                ? 'อนุมัติแล้ว'
                                : s.status === 'rejected'
                                  ? 'ปฏิเสธ'
                                  : 'รอตรวจสอบสลิป'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-xs text-[#9299A3]">{s.adminNote || '-'}</td>
                          <td className="py-3 pl-4 font-mono text-xs tabular-nums text-right text-white">
                            {s.amountThb.toLocaleString()} บาท
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              <div className="rounded-2xl border border-white/[0.08] bg-[#121215]/80 p-6 overflow-x-auto">
                <h2 className="font-display text-lg font-semibold text-white">ประวัติคำสั่งซื้อ</h2>
                {me.orders.length === 0 ? (
                  <p className="mt-3 text-sm text-[#9299A3]">ยังไม่มีประวัติคำสั่งซื้อ</p>
                ) : (
                  <table className="mt-4 w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-white/[0.08] text-xs text-[#9299A3]">
                        <th className="py-2 pr-4 font-medium">แพ็กเกจ</th>
                        <th className="py-2 px-4 font-medium">สถานะ</th>
                        <th className="py-2 px-4 font-medium text-right">จำนวนเงิน</th>
                        <th className="py-2 pl-4 font-medium text-right">วันที่</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06]">
                      {me.orders.map((o) => (
                        <tr key={o.id}>
                          <td className="py-3 pr-4 text-white">{o.planName || 'สมาชิก'}</td>
                          <td className="py-3 px-4 text-xs text-[#D7E2EA]">
                            {o.status === 'awaiting_verification'
                              ? 'รอตรวจสลิป'
                              : o.status === 'paid'
                                ? 'ชำระแล้ว'
                                : o.status === 'failed'
                                  ? 'ไม่ผ่าน'
                                  : o.status}
                          </td>
                          <td className="py-3 px-4 font-mono text-xs tabular-nums text-right text-white">
                            {o.amountThb.toLocaleString()} {o.currency}
                          </td>
                          <td className="py-3 pl-4 font-mono text-xs tabular-nums text-right text-[#9299A3]">
                            {new Date(o.createdAt).toLocaleDateString('th-TH')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          ) : null}

          {tab === 'settings' ? (
            <div className="space-y-6">
              <h1 className="font-display text-3xl font-bold text-white">ตั้งค่าบัญชี</h1>
              <form onSubmit={(e) => void onSaveProfile(e)} className="rounded-2xl border border-white/[0.08] bg-[#121215] p-6 space-y-5 max-w-xl">
                <div>
                  <label htmlFor="profile-email" className="block text-xs text-[#9299A3]">
                    อีเมล
                  </label>
                  <input
                    id="profile-email"
                    type="text"
                    disabled
                    value={me.profile.email}
                    className="mt-1.5 w-full rounded-lg border border-white/[0.08] bg-[#0C0C0C] px-3.5 py-2.5 text-sm text-[#646973]"
                  />
                </div>
                <div>
                  <label htmlFor="profile-name" className="block text-xs text-[#9299A3]">
                    ชื่อที่แสดง
                  </label>
                  <input
                    id="profile-name"
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-white/[0.12] bg-[#0C0C0C] px-3.5 py-2.5 text-sm text-white focus:border-[#7621B0] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="profile-bio" className="block text-xs text-[#9299A3]">
                    สายงานที่สนใจ
                  </label>
                  <textarea
                    id="profile-bio"
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="เช่น ตัดต่อวิดีโอ AI, Roblox 3D, แอนิเมชัน 2D, สารคดีแผนที่..."
                    className="mt-1.5 w-full rounded-lg border border-white/[0.12] bg-[#0C0C0C] px-3.5 py-2.5 text-sm text-white focus:border-[#7621B0] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="rounded-lg bg-[#7621B0] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#8B29CC] disabled:opacity-60 cursor-pointer"
                >
                  {savingProfile ? 'กำลังบันทึก...' : 'บันทึกการเปลี่ยนแปลง'}
                </button>
              </form>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
