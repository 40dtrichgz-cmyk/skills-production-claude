import { useState } from 'react';
import { Check, CheckCircle2, Copy, QrCode, ShieldCheck, Upload, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { authFetch } from '../lib/firebase';

const THAI_BANKS = [
  'ธนาคารกสิกรไทย (KBank)',
  'ธนาคารไทยพาณิชย์ (SCB)',
  'ธนาคารกรุงไทย (Krungthai)',
  'ธนาคารกรุงเทพ (BBL)',
  'ธนาคารกรุงศรีอยุธยา (BAY)',
  'ธนาคารทหารไทยธนชาต (ttb)',
  'ธนาคารออมสิน (GSB)',
  'พร้อมเพย์ / อื่น ๆ',
];

export function BankQrModal() {
  const {
    bankCheckoutPlanSlug,
    closeBankCheckout,
    plans,
    bankSettings,
    pushToast,
    refreshMe,
    navigate,
  } = useApp();

  const [senderBank, setSenderBank] = useState(THAI_BANKS[0]);
  const [transferDate, setTransferDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [transferTime, setTransferTime] = useState(() => {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  });
  const [referenceNote, setReferenceNote] = useState('');
  const [slipDataUrl, setSlipDataUrl] = useState('');
  const [slipFileName, setSlipFileName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedOk, setSubmittedOk] = useState(false);
  const [copiedAcc, setCopiedAcc] = useState(false);

  if (!bankCheckoutPlanSlug) return null;

  const plan = plans.find((p) => p.slug === bankCheckoutPlanSlug) ?? null;

  const handleClose = () => {
    setSubmittedOk(false);
    setSlipDataUrl('');
    setSlipFileName('');
    setReferenceNote('');
    closeBankCheckout();
  };

  const handleCopyAccount = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedAcc(true);
      pushToast('คัดลอกเลขที่บัญชี/พร้อมเพย์แล้ว', 'success');
      window.setTimeout(() => setCopiedAcc(false), 1800);
    } catch {
      pushToast('กรุณาคัดลอกเลขที่บัญชีด้วยตนเอง', 'error');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      pushToast('รองรับเฉพาะไฟล์รูปสลิป JPG, PNG หรือ WebP เท่านั้น', 'error');
      return;
    }
    if (file.size > 1.5 * 1024 * 1024) {
      pushToast('ขนาดไฟล์รูปสลิปต้องไม่เกิน 1.5 MB', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSlipDataUrl(reader.result);
        setSlipFileName(file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!plan) return;
    if (!slipDataUrl) {
      pushToast('กรุณาอัปโหลดรูปสลิปโอนเงินก่อนกดส่งตรวจสอบ', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await authFetch('/api/billing/bank-qr/submit', {
        method: 'POST',
        body: JSON.stringify({
          planSlug: plan.slug,
          senderBank,
          transferDate,
          transferTime,
          referenceNote,
          slipImageData: slipDataUrl,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        pushToast(data.error || 'ไม่สามารถส่งสลิปโอนเงินได้', 'error');
        return;
      }
      setSubmittedOk(true);
      pushToast('ส่งสลิปโอนเงินเรียบร้อย รอผู้ดูแลตรวจสอบเพื่ออนุมัติสิทธิ์', 'success');
      await refreshMe();
    } catch {
      pushToast('เกิดข้อผิดพลาดระหว่างส่งสลิป กรุณาลองอีกครั้ง', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bank-qr-title"
    >
      <div className="relative w-full max-w-2xl rounded-2xl border border-white/[0.14] bg-[#121215]/95 p-6 sm:p-8 shadow-2xl my-auto">
        <button
          type="button"
          onClick={handleClose}
          className="absolute right-5 top-5 rounded-lg p-1.5 text-[#9299A3] hover:text-white hover:bg-white/[0.08] cursor-pointer"
          aria-label="ปิดหน้าต่างชำระเงิน"
        >
          <X className="h-5 w-5" />
        </button>

        {!plan ? (
          <p className="text-sm text-[#9299A3]">ไม่พบข้อมูลแพ็กเกจ</p>
        ) : submittedOk ? (
          <div className="py-8 text-center space-y-4">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
            <h2 className="font-display text-2xl font-bold text-white">
              ส่งสลิปโอนเงินเรียบร้อยแล้ว
            </h2>
            <p className="mx-auto max-w-md text-sm leading-relaxed text-[#9299A3]">
              ระบบได้รับสลิปสำหรับแพ็กเกจ <strong className="text-white">{plan.name}</strong> (
              <span className="font-mono text-white">{plan.priceThb.toLocaleString()}</span> บาท) แล้ว
              เจ้าหน้าที่จะตรวจสอบสลิปและอนุมัติสิทธิ์สมาชิก 30 วัน พร้อมปลดล็อกคลัง GitHub Repositories ให้ทันทีเมื่อผ่านการตรวจสอบ
            </p>
            <div className="pt-4 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  navigate('studio');
                }}
                className="rounded-lg bg-[#7621B0] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#8B29CC] cursor-pointer"
              >
                ไปตรวจสอบสถานะที่ My Studio
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="rounded-lg border border-white/15 px-5 py-2.5 text-sm text-[#D7E2EA] hover:bg-white/[0.06] cursor-pointer"
              >
                ปิดหน้าต่าง
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div>
              <p className="text-xs font-medium tracking-[0.1em] text-[#B600A8]">
                ชำระเงินผ่าน QR Code ธนาคาร · ตรวจสอบสลิปก่อนเปิดสิทธิ์
              </p>
              <h2 id="bank-qr-title" className="mt-1 font-display text-2xl font-bold text-white">
                สมัครแพ็กเกจ {plan.name}
              </h2>
              <p className="mt-1 text-sm text-[#9299A3]">
                ยอดที่ต้องโอน:{' '}
                <span className="font-mono text-xl font-semibold text-white tabular-nums">
                  {plan.priceThb.toLocaleString()} บาท
                </span>{' '}
                / 30 วัน
              </p>
            </div>

            {!bankSettings?.isConfigured ? (
              <div className="rounded-xl border border-amber-500/30 bg-[#1B1610] p-6 text-center space-y-3">
                <QrCode className="mx-auto h-10 w-10 text-amber-400" />
                <p className="font-display text-lg font-semibold text-white">
                  ผู้ดูแลระบบยังไม่ได้ตั้งค่า QR Code ธนาคาร
                </p>
                <p className="text-xs leading-relaxed text-amber-100/80 max-w-md mx-auto">
                  กรุณาให้ผู้ดูแลระบบอัปโหลดรูป QR Code และกรอกเลขที่บัญชีจริงที่เมนู{' '}
                  <span className="font-semibold text-white">แอดมิน → อนุมัติสลิป &amp; ธนาคาร QR</span>{' '}
                  ก่อนเปิดรับการโอนเงินจากสมาชิก
                </p>
                <button
                  type="button"
                  onClick={handleClose}
                  className="mt-2 rounded-lg border border-white/15 px-5 py-2 text-xs font-semibold text-white hover:bg-white/[0.06] cursor-pointer"
                >
                  เข้าใจแล้ว
                </button>
              </div>
            ) : (
              <form onSubmit={(e) => void handleSubmit(e)} className="grid grid-cols-1 gap-6 md:grid-cols-12">
                {/* Left: Bank QR Info */}
                <div className="md:col-span-5 rounded-xl border border-white/[0.1] bg-[#0C0C0C]/85 p-4 space-y-3 text-center">
                  {bankSettings.qrImageData ? (
                    <div className="mx-auto w-full max-w-[210px] overflow-hidden rounded-xl bg-white p-2">
                      <img
                        src={bankSettings.qrImageData}
                        alt="QR Code ธนาคารสำหรับชำระเงิน"
                        className="w-full h-auto object-contain"
                      />
                    </div>
                  ) : (
                    <div className="mx-auto flex h-40 w-40 items-center justify-center rounded-xl border border-white/10 bg-[#17171C] text-[#646973]">
                      <QrCode className="h-12 w-12" />
                    </div>
                  )}

                  <div className="space-y-1 text-xs">
                    <p className="font-semibold text-white text-sm">{bankSettings.bankName}</p>
                    <p className="text-[#D7E2EA]">ชื่อบัญชี: {bankSettings.accountName}</p>
                    {bankSettings.accountNumber ? (
                      <div className="flex items-center justify-center gap-2 pt-1">
                        <span className="font-mono text-sm text-white tabular-nums">
                          {bankSettings.accountNumber}
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleCopyAccount(bankSettings.accountNumber)}
                          className="rounded p-1 text-[#9299A3] hover:text-white cursor-pointer"
                          aria-label="คัดลอกเลขที่บัญชี"
                        >
                          {copiedAcc ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                        </button>
                      </div>
                    ) : null}
                    {bankSettings.promptpayId ? (
                      <div className="flex items-center justify-center gap-2">
                        <span className="text-[#9299A3]">
                          พร้อมเพย์: <span className="font-mono text-white">{bankSettings.promptpayId}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleCopyAccount(bankSettings.promptpayId)}
                          className="rounded p-1 text-[#9299A3] hover:text-white cursor-pointer"
                          aria-label="คัดลอกพร้อมเพย์"
                        >
                          <Copy className="h-3 w-3" />
                        </button>
                      </div>
                    ) : null}
                  </div>

                  {bankSettings.instructions ? (
                    <p className="text-[11px] leading-relaxed text-[#9299A3] border-t border-white/[0.08] pt-2.5">
                      {bankSettings.instructions}
                    </p>
                  ) : null}
                </div>

                {/* Right: Upload Slip Form */}
                <div className="md:col-span-7 space-y-4">
                  <div>
                    <label htmlFor="slip-file" className="block text-xs font-medium text-[#D7E2EA] mb-1.5">
                      แนบรูปสลิปโอนเงิน (JPG / PNG / WebP ไม่เกิน 1.5MB) *
                    </label>
                    <label
                      htmlFor="slip-file"
                      className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 bg-[#0C0C0C]/70 p-4 text-center cursor-pointer hover:border-[#B600A8] transition-colors"
                    >
                      {slipDataUrl ? (
                        <div className="flex items-center gap-3 w-full">
                          <img
                            src={slipDataUrl}
                            alt="ตัวอย่างสลิปที่อัปโหลด"
                            className="h-16 w-16 rounded-lg object-cover border border-white/15 shrink-0"
                          />
                          <div className="text-left min-w-0">
                            <p className="text-xs font-semibold text-emerald-300 truncate">เลือกสลิปแล้ว</p>
                            <p className="text-[11px] text-[#9299A3] truncate">{slipFileName}</p>
                            <p className="text-[11px] text-[#BBCCD7] mt-0.5">คลิกเพื่อเปลี่ยนรูป</p>
                          </div>
                        </div>
                      ) : (
                        <>
                          <Upload className="h-5 w-5 text-[#BBCCD7]" />
                          <span className="text-xs text-[#D7E2EA]">คลิกเพื่ออัปโหลดสลิปโอนเงิน</span>
                        </>
                      )}
                      <input
                        id="slip-file"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleFileChange}
                        className="sr-only"
                      />
                    </label>
                  </div>

                  <div>
                    <label htmlFor="sender-bank" className="block text-xs text-[#9299A3] mb-1">
                      ธนาคารต้นทางที่โอน
                    </label>
                    <select
                      id="sender-bank"
                      value={senderBank}
                      onChange={(e) => setSenderBank(e.target.value)}
                      className="w-full rounded-lg border border-white/15 bg-[#0C0C0C] px-3 py-2 text-xs text-white focus:border-[#7621B0] focus:outline-none"
                    >
                      {THAI_BANKS.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="transfer-date" className="block text-xs text-[#9299A3] mb-1">
                        วันที่โอน
                      </label>
                      <input
                        id="transfer-date"
                        type="date"
                        value={transferDate}
                        onChange={(e) => setTransferDate(e.target.value)}
                        className="w-full rounded-lg border border-white/15 bg-[#0C0C0C] px-3 py-2 text-xs text-white focus:border-[#7621B0] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="transfer-time" className="block text-xs text-[#9299A3] mb-1">
                        เวลาที่โอน
                      </label>
                      <input
                        id="transfer-time"
                        type="time"
                        value={transferTime}
                        onChange={(e) => setTransferTime(e.target.value)}
                        className="w-full rounded-lg border border-white/15 bg-[#0C0C0C] px-3 py-2 text-xs text-white focus:border-[#7621B0] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="ref-note" className="block text-xs text-[#9299A3] mb-1">
                      หมายเหตุ / เลขอ้างอิงสลิป (ถ้ามี)
                    </label>
                    <input
                      id="ref-note"
                      type="text"
                      maxLength={300}
                      value={referenceNote}
                      onChange={(e) => setReferenceNote(e.target.value)}
                      placeholder="เช่น โอนจากชื่อบัญชี..."
                      className="w-full rounded-lg border border-white/15 bg-[#0C0C0C] px-3 py-2 text-xs text-white focus:border-[#7621B0] focus:outline-none"
                    />
                  </div>

                  <div className="flex items-start gap-2 rounded-lg border border-white/[0.08] bg-[#17171C]/90 px-3 py-2.5 text-[11px] text-[#9299A3]">
                    <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>
                      สิทธิ์สมาชิกและคลัง GitHub Repositories จะเปิดใช้งานหลังจากผู้ดูแลระบบตรวจสอบสลิปและกดอนุมัติแล้วเท่านั้น
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || !slipDataUrl}
                    className="w-full rounded-lg bg-[#7621B0] px-5 py-3 text-sm font-semibold text-white hover:bg-[#8B29CC] disabled:opacity-50 cursor-pointer transition-colors"
                  >
                    {submitting ? 'กำลังส่งสลิป...' : `ส่งสลิปยืนยันการชำระ ${plan.priceThb.toLocaleString()} บาท`}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
