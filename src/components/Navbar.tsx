import { useState } from 'react';
import { Menu, Search, X } from 'lucide-react';
import { useApp, type AppView } from '../context/AppContext';

export function Navbar() {
  const {
    view,
    navigate,
    setSearchOpen,
    firebaseUser,
    me,
    setAuthModalOpen,
    handleSignOut,
    announcement,
  } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dismissedAnnouncement, setDismissedAnnouncement] = useState(false);

  const primaryLinks: { label: string; target: AppView }[] = [
    { label: 'สำรวจทักษะ', target: 'explore' },
    { label: 'แผนที่ทักษะ', target: 'map' },
    { label: 'Video Studio', target: 'videostudio' },
    { label: 'ผลงาน', target: 'showcase' },
    { label: 'ราคา', target: 'pricing' },
    { label: 'My Studio', target: 'studio' },
  ];

  const handleNav = (target: AppView) => {
    setMobileMenuOpen(false);
    navigate(target);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0C0C0C]/78 border-b border-white/[0.08]">
      {announcement && announcement.isActive && !dismissedAnnouncement ? (
        <div className="flex items-center justify-between gap-4 px-6 py-1.5 text-xs bg-[#17171C] border-b border-white/[0.06] text-[#D7E2EA]">
          <p className="truncate">
            <span className="font-semibold text-white mr-2">{announcement.title}</span>
            <span className="text-[#9299A3]">{announcement.message}</span>
          </p>
          <button
            type="button"
            onClick={() => setDismissedAnnouncement(true)}
            className="text-[#9299A3] hover:text-white shrink-0"
            aria-label="ปิดประกาศ"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : null}

      <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-6 px-6 lg:px-10">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-display text-base sm:text-lg font-bold tracking-[0.02em] text-white hover:text-[#BBCCD7] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          develop sitez - ai dea for u
        </button>

        {/* Zone 2: Clean single-line typography navigation links */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium" aria-label="เมนูหลัก">
          {primaryLinks.map((link) => {
            const active = view === link.target || (link.target === 'explore' && view === 'product');
            return (
              <button
                key={link.target}
                type="button"
                onClick={() => handleNav(link.target)}
                className={`relative py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'text-white after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[1.5px] after:bg-[#B600A8]'
                    : 'text-[#9299A3] hover:text-[#D7E2EA]'
                }`}
              >
                {link.label}
              </button>
            );
          })}
          {me?.isAdmin ? (
            <button
              type="button"
              onClick={() => handleNav('admin')}
              className={`relative py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                view === 'admin'
                  ? 'text-white after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[1.5px] after:bg-[#B600A8]'
                  : 'text-[#9299A3] hover:text-[#D7E2EA]'
              }`}
            >
              แอดมิน
            </button>
          ) : null}
        </nav>

        {/* Zone 3: Search icon + 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#9299A3] hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
            aria-label="ค้นหาทักษะ"
          >
            <Search className="h-4 w-4" />
          </button>

          {firebaseUser ? (
            <button
              type="button"
              onClick={() => handleNav('studio')}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-[#17171C] hover:bg-[#23232B] border border-white/15 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {me?.profile.displayName || firebaseUser.email?.split('@')[0] || 'My Studio'}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-[#7621B0] hover:bg-[#8B29CC] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              สมัครสมาชิก
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="flex lg:hidden h-10 w-10 items-center justify-center rounded-lg text-[#D7E2EA] hover:bg-white/[0.06] transition-colors"
            aria-label={mobileMenuOpen ? 'ปิดเมนูนำทาง' : 'เปิดเมนูนำทาง'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Responsive mobile drawer */}
      {mobileMenuOpen ? (
        <div className="lg:hidden border-t border-white/[0.08] bg-[#0C0C0C] px-6 py-5 space-y-2">
          <button
            type="button"
            onClick={() => handleNav('home')}
            className={`block w-full text-left py-2.5 text-base font-medium ${view === 'home' ? 'text-white' : 'text-[#9299A3]'}`}
          >
            หน้าแรก
          </button>
          {primaryLinks.map((link) => (
            <button
              key={link.target}
              type="button"
              onClick={() => handleNav(link.target)}
              className={`block w-full text-left py-2.5 text-base font-medium ${view === link.target ? 'text-white' : 'text-[#9299A3]'}`}
            >
              {link.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => handleNav('how')}
            className={`block w-full text-left py-2.5 text-base font-medium ${view === 'how' ? 'text-white' : 'text-[#9299A3]'}`}
          >
            วิธีใช้งาน
          </button>
          {me?.isAdmin ? (
            <button
              type="button"
              onClick={() => handleNav('admin')}
              className={`block w-full text-left py-2.5 text-base font-medium ${view === 'admin' ? 'text-white' : 'text-[#9299A3]'}`}
            >
              ผู้ดูแลระบบ (Admin)
            </button>
          ) : null}
          <div className="pt-4 border-t border-white/[0.08] flex gap-3">
            {firebaseUser ? (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  void handleSignOut();
                }}
                className="w-full py-2.5 text-sm font-medium text-[#D7E2EA] border border-white/15 rounded-lg"
              >
                ออกจากระบบ
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setAuthModalOpen(true);
                }}
                className="w-full py-2.5 text-sm font-semibold text-white bg-[#7621B0] rounded-lg"
              >
                เข้าสู่ระบบ / สมัครสมาชิก
              </button>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}
