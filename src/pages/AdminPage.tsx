import { useCallback, useEffect, useState } from 'react';
import { BarChart3, CheckCircle2, CreditCard, FileText, Layers, Plus, QrCode, Trash2, Upload, Users, XCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { authFetch } from '../lib/firebase';
import type { AnnouncementDTO, FaqDTO, PaymentSlipDTO, PlanDTO, ProductDTO } from '../shared/types';

type AdminTab = 'slips' | 'analytics' | 'products' | 'plans' | 'members' | 'cms';

const THAI_CATEGORIES = [
  { slug: 'video-editing', label: 'การตัดต่อวิดีโอและแอนิเมชัน' },
  { slug: '3d-animation', label: '3D และแอนิเมชัน' },
  { slug: 'scientific-visualization', label: 'ภาพจำลองเชิงวิทยาศาสตร์' },
  { slug: 'cinematic-visuals', label: 'ภาพยนตร์และงานภาพซินีมาติก' },
  { slug: 'maps-geography', label: 'แผนที่และภูมิศาสตร์' },
  { slug: 'mechanical-visualization', label: 'วิศวกรรมและกลไก' },
  { slug: 'storytelling', label: 'การเล่าเรื่องและบทวิดีโอ' },
  { slug: 'skills-map', label: 'แผนที่ทักษะ' },
];

interface AnalyticsData {
  metrics: {
    totalUsers: number;
    activeSubscriptions: number;
    monthlyRecurringRevenueThb: number;
    totalDownloads: number;
    totalTrials: number;
    trialConversionRate: number;
  };
  popularProducts: {
    id: number;
    name: string;
    slug: string;
    categoryLabel: string;
    downloadCount: number;
    trialCount: number;
  }[];
  recentOrders: {
    id: number;
    amountThb: number;
    currency: string;
    status: string;
    provider: string;
    createdAt: string;
    userEmail: string;
    planName: string | null;
  }[];
}

interface MemberRow {
  id: number;
  email: string;
  displayName: string;
  createdAt: string;
  subscription: {
    id: number;
    planName: string;
    status: string;
    currentPeriodEnd: string | null;
    cancelAtPeriodEnd: boolean;
  } | null;
}

interface TrialRow {
  id: number;
  userEmail: string;
  productName: string;
  startedAt: string;
  expiresAt: string;
  downloadsUsed: number;
  downloadLimit: number;
  status: string;
}

export function AdminPage() {
  const { me, firebaseUser, authReady, pushToast, refreshBootstrap, navigate } = useApp();
  const [tab, setTab] = useState<AdminTab>('slips');
  const [loading, setLoading] = useState(false);

  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [adminProducts, setAdminProducts] = useState<ProductDTO[]>([]);
  const [adminPlans, setAdminPlans] = useState<PlanDTO[]>([]);
  const [members, setMembers] = useState<MemberRow[]>([]);
  const [trialRows, setTrialRows] = useState<TrialRow[]>([]);
  const [cmsFaqs, setCmsFaqs] = useState<FaqDTO[]>([]);
  const [cmsAnnouncements, setCmsAnnouncements] = useState<AnnouncementDTO[]>([]);

  // Bank QR & Slip verification state
  const [slips, setSlips] = useState<PaymentSlipDTO[]>([]);
  const [bankName, setBankName] = useState('');
  const [accountName, setAccountName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [promptpayId, setPromptpayId] = useState('');
  const [qrImageData, setQrImageData] = useState('');
  const [bankInstructions, setBankInstructions] = useState('');
  const [savingBank, setSavingBank] = useState(false);
  const [reviewingId, setReviewingId] = useState<number | null>(null);
  const [reviewNotes, setReviewNotes] = useState<Record<number, string>>({});
  const [previewSlipUrl, setPreviewSlipUrl] = useState<string | null>(null);

  // Forms
  const [newFaqQ, setNewFaqQ] = useState('');
  const [newFaqA, setNewFaqA] = useState('');
  const [newAnnTitle, setNewAnnTitle] = useState('');
  const [newAnnMsg, setNewAnnMsg] = useState('');

  const [showNewProduct, setShowNewProduct] = useState(false);
  const [npName, setNpName] = useState('');
  const [npSlug, setNpSlug] = useState('');
  const [npCategorySlug, setNpCategorySlug] = useState('video-editing');
  const [npDesc, setNpDesc] = useState('');
  const [npTier, setNpTier] = useState(1);

  const loadAll = useCallback(async () => {
    if (!me?.isAdmin) return;
    setLoading(true);
    try {
      const [aRes, pRes, plRes, mRes, cRes, bRes, sRes] = await Promise.all([
        authFetch('/api/admin/analytics'),
        authFetch('/api/admin/products'),
        authFetch('/api/admin/plans'),
        authFetch('/api/admin/members'),
        authFetch('/api/admin/cms'),
        authFetch('/api/admin/bank-settings'),
        authFetch('/api/admin/slips'),
      ]);
      if (aRes.ok) setAnalytics(await aRes.json());
      if (pRes.ok) {
        const d = await pRes.json();
        setAdminProducts(d.products ?? []);
      }
      if (plRes.ok) {
        const d = await plRes.json();
        setAdminPlans(d.plans ?? []);
      }
      if (mRes.ok) {
        const d = await mRes.json();
        setMembers(d.members ?? []);
        setTrialRows(d.trials ?? []);
      }
      if (cRes.ok) {
        const d = await cRes.json();
        setCmsFaqs(d.faqs ?? []);
        setCmsAnnouncements(d.announcements ?? []);
      }
      if (bRes.ok) {
        const d = await bRes.json();
        const bs = d.bankSettings;
        if (bs) {
          setBankName(bs.bankName || '');
          setAccountName(bs.accountName || '');
          setAccountNumber(bs.accountNumber || '');
          setPromptpayId(bs.promptpayId || '');
          setQrImageData(bs.qrImageData || '');
          setBankInstructions(bs.instructions || '');
        }
      }
      if (sRes.ok) {
        const d = await sRes.json();
        setSlips(d.slips ?? []);
      }
    } catch {
      pushToast('ไม่สามารถโหลดข้อมูลหน้าผู้ดูแลระบบได้', 'error');
    } finally {
      setLoading(false);
    }
  }, [me?.isAdmin, pushToast]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  if (!authReady) {
    return <div className="mx-auto max-w-[1360px] px-6 py-20 text-[#9299A3]">กำลังโหลด...</div>;
  }

  if (!firebaseUser || !me?.isAdmin) {
    return (
      <div className="mx-auto max-w-xl px-6 py-28 text-center">
        <h1 className="font-display text-3xl font-bold text-white">เฉพาะผู้ดูแลระบบเท่านั้น</h1>
        <p className="mt-3 text-sm text-[#9299A3]">
          หน้านี้ป้องกันด้วยการตรวจสอบสิทธิ์ฝั่งเซิร์ฟเวอร์ กรุณาเข้าสู่ระบบด้วยบัญชีผู้ดูแลเพื่อจัดการทักษะ แพ็กเกจ สิทธิ์ทดลอง และข้อมูลวิเคราะห์
        </p>
        <button
          type="button"
          onClick={() => navigate('home')}
          className="mt-8 rounded-lg border border-white/15 px-5 py-2.5 text-sm font-medium text-white hover:bg-white/[0.06] cursor-pointer"
        >
          กลับหน้าแรก
        </button>
      </div>
    );
  }

  const updatePlan = async (plan: PlanDTO, patch: Partial<PlanDTO>) => {
    const res = await authFetch(`/api/admin/plans/${plan.id}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
    if (!res.ok) {
      pushToast('ไม่สามารถอัปเดตแพ็กเกจได้', 'error');
      return;
    }
    pushToast(`อัปเดตแพ็กเกจ ${plan.name} แล้ว`, 'success');
    await Promise.all([loadAll(), refreshBootstrap()]);
  };

  const toggleTrialEnabled = async (prod: ProductDTO) => {
    if (!prod.trial) return;
    const res = await authFetch(`/api/admin/products/${prod.id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        trial: {
          enabled: !prod.trial.enabled,
          durationDays: prod.trial.durationDays,
          accessLevel: prod.trial.accessLevel,
          downloadAllowance: prod.trial.downloadAllowance,
          label: !prod.trial.enabled ? 'ทดลองฟรี' : 'ต้องใช้สมาชิก (ทดลองฟรีเฉพาะ Skills Map)',
          summary: prod.trial.summary,
        },
      }),
    });
    if (!res.ok) {
      pushToast('ไม่สามารถอัปเดตการตั้งค่าทดลองฟรีได้', 'error');
      return;
    }
    pushToast(`${!prod.trial.enabled ? 'เปิด' : 'ปิด'}ทดลองฟรีสำหรับ ${prod.name} แล้ว`, 'success');
    await Promise.all([loadAll(), refreshBootstrap()]);
  };

  const updateProductVisibility = async (prod: ProductDTO, visibility: 'published' | 'draft' | 'archived') => {
    const res = await authFetch(`/api/admin/products/${prod.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ visibility }),
    });
    if (!res.ok) {
      pushToast('ไม่สามารถอัปเดตสถานะการเผยแพร่ได้', 'error');
      return;
    }
    pushToast(`เปลี่ยนสถานะ ${prod.name} เป็น ${visibility} แล้ว`, 'success');
    await Promise.all([loadAll(), refreshBootstrap()]);
  };

  const createProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const cat = THAI_CATEGORIES.find((c) => c.slug === npCategorySlug) ?? THAI_CATEGORIES[0];
    const res = await authFetch('/api/admin/products', {
      method: 'POST',
      body: JSON.stringify({
        slug: npSlug.trim().toLowerCase(),
        numberCode: String(adminProducts.length).padStart(2, '0'),
        name: npName.trim(),
        categorySlug: cat.slug,
        categoryLabel: cat.label,
        shortDescription: npDesc.trim(),
        coverImage: '/src/assets/images/skill_zelva_style_1797664079209.jpg',
        difficulty: 'ปานกลาง',
        requiredPlanSlug: npTier >= 2 ? 'pro_studio' : 'creator',
        requiredTierLevel: npTier,
        visibility: 'draft',
        isDraftDocumentation: true,
      }),
    });
    if (!res.ok) {
      const b = await res.json().catch(() => ({}));
      pushToast(b.error || 'ไม่สามารถสร้างทักษะใหม่ได้', 'error');
      return;
    }
    setShowNewProduct(false);
    setNpName('');
    setNpSlug('');
    setNpDesc('');
    pushToast('สร้างฉบับร่างทักษะใหม่เรียบร้อยแล้ว', 'success');
    await Promise.all([loadAll(), refreshBootstrap()]);
  };

  const addFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/admin/faqs', {
      method: 'POST',
      body: JSON.stringify({ question: newFaqQ.trim(), answer: newFaqA.trim(), sortOrder: cmsFaqs.length + 1, isPublished: true }),
    });
    if (!res.ok) {
      pushToast('ไม่สามารถเพิ่มคำถามที่พบบ่อยได้', 'error');
      return;
    }
    setNewFaqQ('');
    setNewFaqA('');
    pushToast('เผยแพร่คำถามที่พบบ่อยแล้ว', 'success');
    await Promise.all([loadAll(), refreshBootstrap()]);
  };

  const deleteFaq = async (id: number) => {
    await authFetch(`/api/admin/faqs/${id}`, { method: 'DELETE' });
    await Promise.all([loadAll(), refreshBootstrap()]);
  };

  const addAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/admin/announcements', {
      method: 'POST',
      body: JSON.stringify({ title: newAnnTitle.trim(), message: newAnnMsg.trim(), isActive: true }),
    });
    if (!res.ok) {
      pushToast('ไม่สามารถเผยแพร่ประกาศได้', 'error');
      return;
    }
    setNewAnnTitle('');
    setNewAnnMsg('');
    pushToast('เปิดแสดงประกาศบนแถบด้านบนแล้ว', 'success');
    await Promise.all([loadAll(), refreshBootstrap()]);
  };

  const handleQrFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      pushToast('รองรับเฉพาะไฟล์รูป JPG, PNG หรือ WebP เท่านั้น', 'error');
      return;
    }
    if (file.size > 1.5 * 1024 * 1024) {
      pushToast('ขนาดรูป QR Code ต้องไม่เกิน 1.5 MB', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setQrImageData(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const saveBankSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingBank(true);
    try {
      const res = await authFetch('/api/admin/bank-settings', {
        method: 'PATCH',
        body: JSON.stringify({
          bankName: bankName.trim(),
          accountName: accountName.trim(),
          accountNumber: accountNumber.trim(),
          promptpayId: promptpayId.trim(),
          qrImageData,
          instructions: bankInstructions.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        pushToast(data.error || 'ไม่สามารถบันทึกข้อมูลธนาคาร QR ได้', 'error');
        return;
      }
      pushToast('บันทึกข้อมูลธนาคารและรูป QR Code เรียบร้อยแล้ว', 'success');
      await Promise.all([loadAll(), refreshBootstrap()]);
    } finally {
      setSavingBank(false);
    }
  };

  const reviewSlip = async (slipId: number, action: 'approve' | 'reject') => {
    setReviewingId(slipId);
    try {
      const res = await authFetch(`/api/admin/slips/${slipId}/review`, {
        method: 'POST',
        body: JSON.stringify({ action, adminNote: reviewNotes[slipId] || '' }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        pushToast(data.error || 'ไม่สามารถบันทึกผลการตรวจสลิปได้', 'error');
        return;
      }
      pushToast(
        action === 'approve'
          ? 'อนุมัติสลิปและเปิดสิทธิ์สมาชิก 30 วัน + คลัง GitHub เรียบร้อยแล้ว'
          : 'ปฏิเสธสลิปเรียบร้อยแล้ว',
        action === 'approve' ? 'success' : 'info',
      );
      await loadAll();
    } finally {
      setReviewingId(null);
    }
  };

  const pendingCount = slips.filter((s) => s.status === 'pending').length;

  const tabs: { id: AdminTab; label: string; icon: typeof BarChart3 }[] = [
    { id: 'slips', label: `อนุมัติสลิป & QR (${pendingCount})`, icon: QrCode },
    { id: 'analytics', label: 'ข้อมูลวิเคราะห์', icon: BarChart3 },
    { id: 'products', label: 'ทักษะและสิทธิ์ทดลอง', icon: Layers },
    { id: 'plans', label: 'แพ็กเกจและราคา', icon: CreditCard },
    { id: 'members', label: 'สมาชิก', icon: Users },
    { id: 'cms', label: 'ประกาศและ FAQ', icon: FileText },
  ];

  return (
    <div className="mx-auto max-w-[1360px] px-6 py-10 lg:px-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-white/[0.08] pb-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">ผู้ดูแลระบบ (Admin Console)</h1>
          <p className="mt-1 text-sm text-[#9299A3]">
            จัดการทักษะ กฎการทดลองฟรี (ค่าเริ่มต้นเปิดเฉพาะ Skills Map) แพ็กเกจ เนื้อหา และสถิติจริงจากฐานข้อมูล
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {tabs.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium cursor-pointer ${
                  tab === t.id ? 'bg-[#7621B0] text-white' : 'border border-white/[0.08] bg-[#121215] text-[#9299A3] hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {loading ? <p className="mt-6 text-xs text-[#9299A3]">กำลังซิงก์ข้อมูลจากฐานข้อมูล...</p> : null}

      {tab === 'slips' ? (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Bank QR Settings Form */}
          <form
            onSubmit={(e) => void saveBankSettings(e)}
            className="lg:col-span-5 rounded-2xl border border-white/[0.08] bg-[#121215]/82 p-6 space-y-4 h-fit"
          >
            <div>
              <h2 className="font-display text-xl font-bold text-white">ตั้งค่าบัญชี &amp; QR Code ธนาคาร</h2>
              <p className="text-xs text-[#9299A3] mt-1">
                อัปโหลดรูป QR Code และเลขที่บัญชีจริงของร้าน เพื่อแสดงให้ลูกค้าสแกนโอนในหน้าแพ็กเกจ
              </p>
            </div>

            <div>
              <label htmlFor="admin-qr-upload" className="block text-xs text-[#D7E2EA] mb-1.5">
                รูป QR Code ธนาคาร / PromptPay (JPG, PNG, WebP)
              </label>
              <label
                htmlFor="admin-qr-upload"
                className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 bg-[#0C0C0C]/80 p-4 cursor-pointer hover:border-[#B600A8]"
              >
                {qrImageData ? (
                  <div className="space-y-2 text-center">
                    <div className="mx-auto w-36 rounded-lg bg-white p-1.5">
                      <img src={qrImageData} alt="Bank QR Preview" className="w-full h-auto object-contain" />
                    </div>
                    <p className="text-[11px] text-[#BBCCD7]">คลิกเพื่อเปลี่ยนรูป QR</p>
                  </div>
                ) : (
                  <>
                    <Upload className="h-5 w-5 text-[#BBCCD7]" />
                    <span className="text-xs text-[#D7E2EA]">คลิกเพื่ออัปโหลดรูป QR Code</span>
                  </>
                )}
                <input
                  id="admin-qr-upload"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleQrFileUpload}
                  className="sr-only"
                />
              </label>
            </div>

            <div>
              <label className="block text-xs text-[#9299A3] mb-1">ชื่อธนาคาร *</label>
              <input
                required
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                placeholder="เช่น ธนาคารกสิกรไทย (KBank)"
                className="w-full rounded-lg border border-white/15 bg-[#0C0C0C] px-3 py-2 text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs text-[#9299A3] mb-1">ชื่อบัญชี *</label>
              <input
                required
                value={accountName}
                onChange={(e) => setAccountName(e.target.value)}
                placeholder="ชื่อ-นามสกุล หรือชื่อบริษัท"
                className="w-full rounded-lg border border-white/15 bg-[#0C0C0C] px-3 py-2 text-sm text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#9299A3] mb-1">เลขที่บัญชี</label>
                <input
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  placeholder="xxx-x-xxxxx-x"
                  className="w-full rounded-lg border border-white/15 bg-[#0C0C0C] px-3 py-2 text-xs font-mono text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-[#9299A3] mb-1">เบอร์/เลขพร้อมเพย์</label>
                <input
                  value={promptpayId}
                  onChange={(e) => setPromptpayId(e.target.value)}
                  placeholder="08x-xxx-xxxx"
                  className="w-full rounded-lg border border-white/15 bg-[#0C0C0C] px-3 py-2 text-xs font-mono text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#9299A3] mb-1">คำแนะนำการโอนเงิน</label>
              <textarea
                rows={2}
                value={bankInstructions}
                onChange={(e) => setBankInstructions(e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-[#0C0C0C] px-3 py-2 text-xs text-white"
              />
            </div>

            <button
              type="submit"
              disabled={savingBank}
              className="w-full rounded-lg bg-[#7621B0] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#8B29CC] disabled:opacity-60 cursor-pointer"
            >
              {savingBank ? 'กำลังบันทึก...' : 'บันทึกการตั้งค่า QR ธนาคาร'}
            </button>
          </form>

          {/* Slip Review Queue */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-white">
                รายการสลิปโอนเงิน ({slips.length})
              </h2>
              <span className="text-xs text-amber-300">รอตรวจสอบ: {pendingCount} รายการ</span>
            </div>

            {slips.length === 0 ? (
              <div className="rounded-2xl border border-white/[0.08] bg-[#121215]/82 p-10 text-center text-sm text-[#9299A3]">
                ยังไม่มีสลิปโอนเงินที่ส่งเข้ามาในระบบ
              </div>
            ) : (
              <div className="space-y-4">
                {slips.map((slip) => (
                  <div
                    key={slip.id}
                    className="rounded-2xl border border-white/[0.08] bg-[#121215]/82 p-5 flex flex-col sm:flex-row gap-4"
                  >
                    {slip.slipImageData ? (
                      <button
                        type="button"
                        onClick={() => setPreviewSlipUrl(slip.slipImageData || null)}
                        className="shrink-0 w-full sm:w-28 h-36 overflow-hidden rounded-xl border border-white/15 bg-[#0C0C0C] cursor-pointer hover:border-[#B600A8]"
                      >
                        <img
                          src={slip.slipImageData}
                          alt={`สลิป #${slip.id}`}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    ) : null}

                    <div className="flex-1 space-y-2 min-w-0">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="font-display text-base font-bold text-white">
                            {slip.planName}{' '}
                            <span className="font-mono text-sm text-[#BBCCD7]">
                              ({slip.amountThb.toLocaleString()} บาท)
                            </span>
                          </p>
                          <p className="text-xs text-[#9299A3]">
                            {slip.userDisplayName || 'สมาชิก'} · {slip.userEmail}
                          </p>
                        </div>
                        <span
                          className={`text-xs font-semibold ${
                            slip.status === 'approved'
                              ? 'text-emerald-300'
                              : slip.status === 'rejected'
                                ? 'text-rose-300'
                                : 'text-amber-300'
                          }`}
                        >
                          {slip.status === 'approved'
                            ? 'อนุมัติแล้ว'
                            : slip.status === 'rejected'
                              ? 'ปฏิเสธ'
                              : 'รอตรวจสอบ'}
                        </span>
                      </div>

                      <p className="text-xs text-[#D7E2EA]/85">
                        ธนาคาร: {slip.senderBank} · โอนเมื่อ {slip.transferDate || '-'} {slip.transferTime || ''}
                      </p>
                      {slip.referenceNote ? (
                        <p className="text-xs text-[#9299A3]">หมายเหตุผู้ใช้: {slip.referenceNote}</p>
                      ) : null}

                      {slip.status === 'pending' ? (
                        <div className="pt-2 space-y-2">
                          <input
                            type="text"
                            placeholder="หมายเหตุการตรวจสอบ (ไม่บังคับ)"
                            value={reviewNotes[slip.id] || ''}
                            onChange={(e) =>
                              setReviewNotes((prev) => ({ ...prev, [slip.id]: e.target.value }))
                            }
                            className="w-full rounded-lg border border-white/15 bg-[#0C0C0C] px-3 py-1.5 text-xs text-white"
                          />
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              disabled={reviewingId === slip.id}
                              onClick={() => void reviewSlip(slip.id, 'approve')}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50 cursor-pointer"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>อนุมัติสิทธิ์ 30 วัน</span>
                            </button>
                            <button
                              type="button"
                              disabled={reviewingId === slip.id}
                              onClick={() => void reviewSlip(slip.id, 'reject')}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 px-3.5 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/10 disabled:opacity-50 cursor-pointer"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              <span>ปฏิเสธสลิป</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs text-[#646973] pt-1">
                          ตรวจสอบโดย {slip.reviewedBy || 'admin'} · {slip.adminNote}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Full-size Slip Image Lightbox */}
          {previewSlipUrl ? (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
              onClick={() => setPreviewSlipUrl(null)}
            >
              <div className="relative max-w-lg w-full rounded-2xl border border-white/15 bg-[#121215] p-3">
                <img src={previewSlipUrl} alt="สลิปขนาดเต็ม" className="w-full h-auto max-h-[82vh] object-contain rounded-xl" />
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {tab === 'analytics' && analytics ? (
        <div className="mt-8 space-y-8">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
            <div className="rounded-xl border border-white/[0.08] bg-[#121215] p-5">
              <p className="text-xs text-[#9299A3]">สมาชิกที่ลงทะเบียน</p>
              <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-white">{analytics.metrics.totalUsers}</p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#121215] p-5">
              <p className="text-xs text-[#9299A3]">สมาชิกที่ใช้งานอยู่</p>
              <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-white">{analytics.metrics.activeSubscriptions}</p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#121215] p-5">
              <p className="text-xs text-[#9299A3]">รายได้รายเดือน MRR (บาท)</p>
              <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-white">
                {analytics.metrics.monthlyRecurringRevenueThb.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#121215] p-5">
              <p className="text-xs text-[#9299A3]">ยอดดาวน์โหลดทั้งหมด</p>
              <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-white">{analytics.metrics.totalDownloads}</p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#121215] p-5">
              <p className="text-xs text-[#9299A3]">จำนวนการทดลองใช้</p>
              <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-white">{analytics.metrics.totalTrials}</p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#121215] p-5">
              <p className="text-xs text-[#9299A3]">อัตราแปลงเป็นสมาชิก</p>
              <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-white">{analytics.metrics.trialConversionRate}%</p>
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-6 overflow-x-auto">
            <h2 className="font-display text-lg font-semibold text-white">ทักษะยอดนิยม (ข้อมูลจริงจาก DB)</h2>
            <table className="mt-4 w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/[0.08] text-xs text-[#9299A3]">
                  <th className="py-2.5 pr-4 font-medium">ทักษะ</th>
                  <th className="py-2.5 px-4 font-medium">หมวดหมู่</th>
                  <th className="py-2.5 px-4 font-medium text-right">ดาวน์โหลด</th>
                  <th className="py-2.5 pl-4 font-medium text-right">ทดลองใช้</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {analytics.popularProducts.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 pr-4 font-medium text-white">{p.name}</td>
                    <td className="py-3 px-4 text-xs text-[#9299A3]">{p.categoryLabel}</td>
                    <td className="py-3 px-4 font-mono text-xs tabular-nums text-right text-white">{p.downloadCount}</td>
                    <td className="py-3 pl-4 font-mono text-xs tabular-nums text-right text-[#D7E2EA]">{p.trialCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {tab === 'products' ? (
        <div className="mt-8 space-y-6">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setShowNewProduct((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#7621B0] px-4 py-2 text-xs font-semibold text-white hover:bg-[#8B29CC] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>เพิ่มทักษะฉบับร่าง</span>
            </button>
          </div>

          {showNewProduct ? (
            <form onSubmit={(e) => void createProduct(e)} className="rounded-2xl border border-white/[0.12] bg-[#121215] p-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <input
                required
                placeholder="ชื่อทักษะ (เช่น AI Motion Pack)"
                value={npName}
                onChange={(e) => setNpName(e.target.value)}
                className="rounded-lg border border-white/15 bg-[#0C0C0C] px-3 py-2 text-sm text-white"
              />
              <input
                required
                placeholder="Slug (เช่น ai-motion-pack)"
                value={npSlug}
                onChange={(e) => setNpSlug(e.target.value)}
                className="rounded-lg border border-white/15 bg-[#0C0C0C] px-3 py-2 text-sm text-white"
              />
              <select
                value={npCategorySlug}
                onChange={(e) => setNpCategorySlug(e.target.value)}
                className="rounded-lg border border-white/15 bg-[#0C0C0C] px-3 py-2 text-sm text-white"
              >
                {THAI_CATEGORIES.map((c) => (
                  <option key={c.slug} value={c.slug}>{c.label}</option>
                ))}
              </select>
              <select
                value={npTier}
                onChange={(e) => setNpTier(Number(e.target.value))}
                className="rounded-lg border border-white/15 bg-[#0C0C0C] px-3 py-2 text-sm text-white"
              >
                <option value={1}>แพ็กเกจ Creator</option>
                <option value={2}>แพ็กเกจ Pro Studio</option>
              </select>
              <textarea
                required
                placeholder="คำอธิบายสั้น (อย่างน้อย 10 ตัวอักษร)"
                value={npDesc}
                onChange={(e) => setNpDesc(e.target.value)}
                className="sm:col-span-2 rounded-lg border border-white/15 bg-[#0C0C0C] px-3 py-2 text-sm text-white"
              />
              <div className="sm:col-span-2 flex gap-2">
                <button type="submit" className="rounded-lg bg-[#7621B0] px-4 py-2 text-xs font-semibold text-white cursor-pointer">
                  บันทึกฉบับร่าง
                </button>
                <button type="button" onClick={() => setShowNewProduct(false)} className="rounded-lg border border-white/15 px-4 py-2 text-xs text-[#9299A3] cursor-pointer">
                  ยกเลิก
                </button>
              </div>
            </form>
          ) : null}

          <div className="rounded-2xl border border-white/[0.08] bg-[#121215] overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/[0.08] text-xs text-[#9299A3]">
                  <th className="px-5 py-3.5 font-medium">ทักษะ</th>
                  <th className="px-4 py-3.5 font-medium">ระดับแพ็กเกจ</th>
                  <th className="px-4 py-3.5 font-medium">สิทธิ์ทดลองฟรี</th>
                  <th className="px-4 py-3.5 font-medium">การแสดงผล</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {adminProducts.map((p) => (
                  <tr key={p.id}>
                    <td className="px-5 py-4">
                      <p className="font-medium text-white">{p.name}</p>
                      <p className="text-xs text-[#646973] font-mono">{p.slug}</p>
                    </td>
                    <td className="px-4 py-4 text-xs text-[#D7E2EA]">
                      {p.requiredTierLevel === 0 ? 'Free Explorer' : p.requiredPlanSlug === 'pro_studio' ? 'Pro Studio' : 'Creator'}
                    </td>
                    <td className="px-4 py-4">
                      <button
                        type="button"
                        onClick={() => void toggleTrialEnabled(p)}
                        className={`rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
                          p.trial?.enabled ? 'bg-emerald-500/15 text-emerald-200 border border-emerald-500/30' : 'bg-white/5 text-[#9299A3] border border-white/10'
                        }`}
                      >
                        {p.trial?.enabled ? `เปิด (${p.trial.durationDays} วัน)` : 'ปิด'}
                      </button>
                    </td>
                    <td className="px-4 py-4">
                      <select
                        value={p.visibility}
                        onChange={(e) => void updateProductVisibility(p, e.target.value as 'published' | 'draft' | 'archived')}
                        className="rounded-md border border-white/15 bg-[#0C0C0C] px-2.5 py-1 text-xs text-white"
                      >
                        <option value="published">เผยแพร่</option>
                        <option value="draft">ฉบับร่าง</option>
                        <option value="archived">จัดเก็บ</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {tab === 'plans' ? (
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {adminPlans.map((pl) => (
            <div key={pl.id} className="rounded-2xl border border-white/[0.08] bg-[#121215] p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-white">{pl.name}</h2>
              <div>
                <label className="block text-xs text-[#9299A3]">ราคา (บาท / เดือน)</label>
                <input
                  type="number"
                  defaultValue={pl.priceThb}
                  onBlur={(e) => {
                    const val = Number(e.target.value);
                    if (Number.isInteger(val) && val !== pl.priceThb) {
                      void updatePlan(pl, { priceThb: val });
                    }
                  }}
                  className="mt-1 w-full rounded-lg border border-white/15 bg-[#0C0C0C] px-3 py-2 font-mono text-sm text-white tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs text-[#9299A3]">Stripe Price ID</label>
                <input
                  type="text"
                  defaultValue={pl.stripePriceId}
                  placeholder="price_..."
                  onBlur={(e) => {
                    if (e.target.value.trim() !== pl.stripePriceId) {
                      void updatePlan(pl, { stripePriceId: e.target.value.trim() });
                    }
                  }}
                  className="mt-1 w-full rounded-lg border border-white/15 bg-[#0C0C0C] px-3 py-2 font-mono text-xs text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[#9299A3]">ระยะผ่อนผัน (วัน)</label>
                  <input
                    type="number"
                    defaultValue={pl.gracePeriodDays}
                    onBlur={(e) => {
                      const val = Number(e.target.value);
                      if (Number.isInteger(val) && val !== pl.gracePeriodDays) {
                        void updatePlan(pl, { gracePeriodDays: val });
                      }
                    }}
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#0C0C0C] px-3 py-2 font-mono text-xs text-white tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#9299A3]">โควต้าโหลด/เดือน</label>
                  <input
                    type="number"
                    defaultValue={pl.downloadLimitPerMonth}
                    onBlur={(e) => {
                      const val = Number(e.target.value);
                      if (Number.isInteger(val) && val !== pl.downloadLimitPerMonth) {
                        void updatePlan(pl, { downloadLimitPerMonth: val });
                      }
                    }}
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#0C0C0C] px-3 py-2 font-mono text-xs text-white tabular-nums"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {tab === 'members' ? (
        <div className="mt-8 space-y-8">
          <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-6 overflow-x-auto">
            <h2 className="font-display text-lg font-semibold text-white">รายชื่อสมาชิก</h2>
            <table className="mt-4 w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/[0.08] text-xs text-[#9299A3]">
                  <th className="py-2 pr-4 font-medium">สมาชิก</th>
                  <th className="py-2 px-4 font-medium">แพ็กเกจ</th>
                  <th className="py-2 pl-4 font-medium text-right">วันที่สมัคร</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {members.map((m) => (
                  <tr key={m.id}>
                    <td className="py-3 pr-4">
                      <p className="text-white font-medium">{m.displayName || 'ครีเอเตอร์'}</p>
                      <p className="text-xs text-[#9299A3]">{m.email}</p>
                    </td>
                    <td className="py-3 px-4 text-xs text-[#D7E2EA]">
                      {m.subscription ? `${m.subscription.planName} (${m.subscription.status})` : 'Free Explorer'}
                    </td>
                    <td className="py-3 pl-4 font-mono text-xs tabular-nums text-right text-[#9299A3]">
                      {new Date(m.createdAt).toLocaleDateString('th-TH')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-6 overflow-x-auto">
            <h2 className="font-display text-lg font-semibold text-white">บันทึกการใช้สิทธิ์ทดลองฟรี</h2>
            {trialRows.length === 0 ? (
              <p className="mt-3 text-sm text-[#9299A3]">ยังไม่มีผู้เริ่มทดลองใช้งาน</p>
            ) : (
              <table className="mt-4 w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-white/[0.08] text-xs text-[#9299A3]">
                    <th className="py-2 pr-4 font-medium">ผู้ใช้</th>
                    <th className="py-2 px-4 font-medium">ทักษะ</th>
                    <th className="py-2 px-4 font-medium">สถานะ</th>
                    <th className="py-2 pl-4 font-medium text-right">ดาวน์โหลด</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {trialRows.map((t) => (
                    <tr key={t.id}>
                      <td className="py-3 pr-4 text-xs text-[#D7E2EA]">{t.userEmail}</td>
                      <td className="py-3 px-4 text-white">{t.productName}</td>
                      <td className="py-3 px-4 text-xs text-[#9299A3]">{t.status}</td>
                      <td className="py-3 pl-4 font-mono text-xs tabular-nums text-right text-white">
                        {t.downloadsUsed} / {t.downloadLimit}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      ) : null}

      {tab === 'cms' ? (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
          <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-6 space-y-5">
            <h2 className="font-display text-lg font-semibold text-white">แถบประกาศ (Announcements)</h2>
            <form onSubmit={(e) => void addAnnouncement(e)} className="space-y-3">
              <input
                required
                placeholder="หัวข้อประกาศ"
                value={newAnnTitle}
                onChange={(e) => setNewAnnTitle(e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-[#0C0C0C] px-3 py-2 text-sm text-white"
              />
              <input
                required
                placeholder="ข้อความประกาศสั้น ๆ"
                value={newAnnMsg}
                onChange={(e) => setNewAnnMsg(e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-[#0C0C0C] px-3 py-2 text-sm text-white"
              />
              <button type="submit" className="rounded-lg bg-[#7621B0] px-4 py-2 text-xs font-semibold text-white cursor-pointer">
                เผยแพร่ประกาศ
              </button>
            </form>
            <ul className="divide-y divide-white/[0.06] text-xs">
              {cmsAnnouncements.map((a) => (
                <li key={a.id} className="flex items-center justify-between py-2.5 gap-3">
                  <span className="text-[#D7E2EA]">
                    <strong className="text-white">{a.title}:</strong> {a.message}
                  </span>
                  <span className="text-[#9299A3] shrink-0">{a.isActive ? 'แสดงอยู่' : 'ปิดอยู่'}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-6 space-y-5">
            <h2 className="font-display text-lg font-semibold text-white">คำถามที่พบบ่อย (FAQs)</h2>
            <form onSubmit={(e) => void addFaq(e)} className="space-y-3">
              <input
                required
                placeholder="คำถาม"
                value={newFaqQ}
                onChange={(e) => setNewFaqQ(e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-[#0C0C0C] px-3 py-2 text-sm text-white"
              />
              <textarea
                required
                rows={2}
                placeholder="คำตอบ"
                value={newFaqA}
                onChange={(e) => setNewFaqA(e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-[#0C0C0C] px-3 py-2 text-sm text-white"
              />
              <button type="submit" className="rounded-lg bg-[#7621B0] px-4 py-2 text-xs font-semibold text-white cursor-pointer">
                เพิ่มคำถามที่พบบ่อย
              </button>
            </form>
            <ul className="divide-y divide-white/[0.06] text-xs">
              {cmsFaqs.map((f) => (
                <li key={f.id} className="flex items-start justify-between py-2.5 gap-3">
                  <span className="text-[#D7E2EA]">{f.question}</span>
                  <button
                    type="button"
                    onClick={() => void deleteFaq(f.id)}
                    className="text-[#646973] hover:text-rose-300 shrink-0 cursor-pointer"
                    aria-label="ลบคำถาม"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </div>
  );
}
