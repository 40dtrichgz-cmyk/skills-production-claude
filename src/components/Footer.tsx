import { useApp } from '../context/AppContext';

export function Footer() {
  const { navigate } = useApp();

  return (
    <footer className="border-t border-white/[0.08] bg-[#0C0C0C]/78 text-[#9299A3]">
      <div className="mx-auto max-w-[1360px] px-6 py-14 lg:px-10">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="md:col-span-2 space-y-3">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="font-display text-lg font-bold tracking-[0.02em] text-white cursor-pointer"
            >
              develop sitez - ai dea for u
            </button>
            <p className="max-w-md text-sm leading-relaxed text-[#9299A3]">
              สร้างสรรค์เหนือจินตนาการ ศูนย์รวมทักษะ AI สายครีเอทีฟ เวิร์กโฟลว์การตัดต่อวิดีโอ
              และคู่มือแอนิเมชันสำหรับครีเอเตอร์ นักตัดต่อ และศิลปิน 3D
            </p>
            <p className="text-xs text-[#646973]">
              เอกสารทักษะและไฟล์ ZIP เริ่มต้นยังแสดงเป็นเอกสารฉบับร่าง (Draft) จนกว่าจะอัปโหลดไฟล์ต้นฉบับจริงผ่านหน้าผู้ดูแลระบบ
              และเปิดให้ทดลองฟรีเฉพาะ Skills Map เท่านั้น
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="font-display text-sm font-semibold text-white">เมนูหลัก</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <button type="button" onClick={() => navigate('explore')} className="hover:text-white transition-colors cursor-pointer">
                  สำรวจทักษะ
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('map')} className="hover:text-white transition-colors cursor-pointer">
                  แผนที่ทักษะ (ทดลองฟรี)
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('videostudio')} className="hover:text-white transition-colors cursor-pointer">
                  Unified AI Video Skills Studio
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('showcase')} className="hover:text-white transition-colors cursor-pointer">
                  ผลงานตัวอย่าง
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('how')} className="hover:text-white transition-colors cursor-pointer">
                  วิธีใช้งาน
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="font-display text-sm font-semibold text-white">บัญชีสมาชิก</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <button type="button" onClick={() => navigate('pricing')} className="hover:text-white transition-colors cursor-pointer">
                  แพ็กเกจและราคา
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('studio')} className="hover:text-white transition-colors cursor-pointer">
                  My Studio
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/[0.06] pt-6 text-xs text-[#646973] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} develop sitez - ai dea for u สงวนลิขสิทธิ์</p>
          <p>ภาพตัวอย่างเป็นงานสาธิตของสตูดิโอ ไม่ใช่งานรับจ้างจากลูกค้าจริง</p>
        </div>
      </div>
    </footer>
  );
}
