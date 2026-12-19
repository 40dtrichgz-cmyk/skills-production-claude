import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Info, Search, X, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SafeImage } from './SafeImage';

export function SearchModal() {
  const { searchOpen, setSearchOpen, products, navigate, setCatalogQuery } = useApp();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (searchOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      setQuery('');
    }
  }, [searchOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && searchOpen) setSearchOpen(false);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [searchOpen, setSearchOpen]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.slice(0, 6);
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.compatibleTools.some((t) => t.toLowerCase().includes(q)) ||
        p.capabilities.some((c) => c.toLowerCase().includes(q)),
    );
  }, [products, query]);

  if (!searchOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 px-4 pt-20 sm:pt-28"
      role="dialog"
      aria-modal="true"
      aria-label="ค้นหาทักษะ"
      onClick={() => setSearchOpen(false)}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-white/15 bg-[#121215] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-white/[0.08] px-5 py-4">
          <Search className="h-5 w-5 text-[#9299A3] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ค้นหาทักษะ หมวดหมู่ หรือเครื่องมือ (เช่น Roblox, 2D, แผนที่, Claude)..."
            className="w-full bg-transparent text-sm text-white placeholder-[#646973] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            className="rounded-md p-1 text-[#9299A3] hover:text-white"
            aria-label="ปิดหน้าต่างค้นหา"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[420px] overflow-y-auto divide-y divide-white/[0.06]">
          {matches.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-[#9299A3]">
              ไม่พบทักษะที่ตรงกับ "{query}" ลองค้นหาคำว่า ตัดต่อ, Roblox, 2D, แผนที่ หรือ กายวิภาค
            </div>
          ) : (
            matches.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  navigate('product', p.slug);
                }}
                className="flex w-full items-center gap-4 px-5 py-3.5 text-left hover:bg-white/[0.04] transition-colors cursor-pointer"
              >
                <SafeImage
                  src={p.coverImage}
                  alt={p.name}
                  className="h-12 w-16 shrink-0 rounded-lg object-cover border border-white/10"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-[#646973]">{p.numberCode}</span>
                    <span className="font-display text-sm font-semibold text-white truncate">{p.name}</span>
                  </div>
                  <p className="text-xs text-[#9299A3] truncate mt-0.5">
                    {p.categoryLabel} · {p.difficulty} ·{' '}
                    {p.trial?.enabled
                      ? 'ทดลองฟรี'
                      : p.requiredPlanSlug === 'pro_studio'
                        ? 'Pro Studio'
                        : 'Creator'}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-[#646973] shrink-0" />
              </button>
            ))
          )}
        </div>

        <div className="flex items-center justify-between border-t border-white/[0.08] px-5 py-3 text-xs text-[#646973]">
          <span>กด Esc เพื่อปิด</span>
          <button
            type="button"
            onClick={() => {
              setCatalogQuery(query);
              setSearchOpen(false);
              navigate('explore');
            }}
            className="text-[#D7E2EA] hover:text-white transition-colors cursor-pointer"
          >
            เปิดแคตตาล็อกทั้งหมด →
          </button>
        </div>
      </div>
    </div>
  );
}

export function AuthModal() {
  const { authModalOpen, setAuthModalOpen, handleSignIn } = useApp();
  const [busy, setBusy] = useState(false);

  if (!authModalOpen) return null;

  const onGoogle = async () => {
    setBusy(true);
    try {
      await handleSignIn();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4"
      role="dialog"
      aria-modal="true"
      aria-label="เข้าสู่ระบบ develop sitez - ai dea for u"
      onClick={() => setAuthModalOpen(false)}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-white/15 bg-[#121215] p-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-white">
              ยินดีต้อนรับสู่ develop sitez - ai dea for u
            </h2>
            <p className="mt-2 text-sm text-[#9299A3]">
              เข้าสู่ระบบเพื่อบันทึกทักษะ เปิดใช้สิทธิ์ทดลองฟรีสำหรับ Skills Map ดาวน์โหลดแพ็กเกจแบบลงนาม และจัดการสมาชิกใน My Studio
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAuthModalOpen(false)}
            className="rounded-lg p-1 text-[#9299A3] hover:text-white"
            aria-label="ปิดหน้าต่างเข้าสู่ระบบ"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={() => void onGoogle()}
          className="mt-6 flex w-full items-center justify-center gap-3 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#0C0C0C] hover:bg-[#D7E2EA] transition-colors disabled:opacity-60 cursor-pointer"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
            />
            <path
              fill="#34A853"
              d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z"
            />
            <path
              fill="#EA4335"
              d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
            />
          </svg>
          <span>{busy ? 'กำลังเปิดหน้าเข้าสู่ระบบ Google...' : 'ดำเนินการต่อด้วย Google'}</span>
        </button>

        <p className="mt-5 text-xs leading-relaxed text-[#646973]">
          ระบบยืนยันตัวตนขับเคลื่อนด้วย Firebase Auth และสามารถเปิดการเข้าสู่ระบบด้วยอีเมล/รหัสผ่านเพิ่มเติมได้ใน Firebase Console
        </p>
      </div>
    </div>
  );
}

export function ToastStack() {
  const { toasts, dismissToast } = useApp();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((t) => {
        const Icon = t.tone === 'success' ? CheckCircle2 : t.tone === 'error' ? AlertCircle : Info;
        const border =
          t.tone === 'success'
            ? 'border-emerald-500/30 text-emerald-100'
            : t.tone === 'error'
              ? 'border-rose-500/35 text-rose-100'
              : 'border-white/15 text-[#D7E2EA]';
        return (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border bg-[#121215]/95 px-4 py-3 text-sm shadow-xl ${border}`}
          >
            <Icon className="h-4 w-4 shrink-0 mt-0.5" />
            <p className="flex-1 leading-snug">{t.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              className="text-[#9299A3] hover:text-white shrink-0"
              aria-label="ปิดการแจ้งเตือน"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
