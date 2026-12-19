export interface ServerStudioRepo {
  id: number;
  group: 'animation_storytelling' | 'production_engine';
  groupLabel: string;
  name: string;
  url: string;
  cloneCommand: string;
  folderName: string;
  purpose: string;
  capabilities: string[];
  roleInStudio: string;
  status: string;
  licenseNote: string;
}

/**
 * Server-only vault containing the real GitHub repository URLs.
 * NEVER import this file from client-side React code.
 * Access is strictly gated by requireAuth + active subscription (tier >= 1) or admin role.
 */
export const STUDIO_REPOS_SECURE: ServerStudioRepo[] = [
  {
    id: 1,
    group: 'animation_storytelling',
    groupLabel: 'Animation & Storytelling Skills',
    name: 'Roblox Reels',
    url: 'https://github.com/playlikemen/roblox-reels-skill',
    cloneCommand: 'git clone https://github.com/playlikemen/roblox-reels-skill',
    folderName: 'roblox-reels-skill',
    purpose: 'เล่าเรื่องสไตล์ Roblox และวิดีโอสั้นเน้นตัวละคร',
    capabilities: [
      'เล่าเรื่องสไตล์ Roblox และการ์ตูน 3D',
      'แอนิเมชัน 2D คัตเอาต์และสไตล์ Minecraft',
      'ซิงค์เสียงพากย์และซับไตเติลอัตโนมัติ',
      'ใส่ซาวด์เอฟเฟกต์ เพลง และเรนเดอร์ไฟล์วิดีโอ',
    ],
    roleInStudio: 'Roblox Video Factory',
    status: 'รอตรวจสอบและติดตั้งในเครื่องผู้ใช้',
    licenseNote: 'ตรวจสิทธิ์โค้ดและไฟล์สื่อ/ทรัพย์สินสไตล์เกมก่อนใช้เชิงพาณิชย์',
  },
  {
    id: 2,
    group: 'animation_storytelling',
    groupLabel: 'Animation & Storytelling Skills',
    name: 'Claude Animation Skills',
    url: 'https://github.com/artemnovitckii/claude-animation-skills',
    cloneCommand: 'git clone https://github.com/artemnovitckii/claude-animation-skills',
    folderName: 'claude-animation-skills',
    purpose: 'คลังทักษะแอนิเมชันเฉพาะทางหลายสไตล์',
    capabilities: [
      'การ์ตูนอธิบาย 3D, Stick Figure และ Low-poly',
      'Minecraft Voxel และแอนิเมชันอวกาศ',
      'แผนที่เส้นทาง (Map Route) และภาพแยกชิ้นส่วน (Exploded-view)',
      'แอนิเมชันกราฟและข้อมูลเชิงภาพ',
    ],
    roleInStudio: '2D+3D, Stickman และ Motion Graphics',
    status: 'รอตรวจสอบและติดตั้งในเครื่องผู้ใช้',
    licenseNote: 'ตรวจสิทธิ์แยกตามแต่ละสกิลย่อยและฟอนต์ที่แถมมา',
  },
  {
    id: 3,
    group: 'animation_storytelling',
    groupLabel: 'Animation & Storytelling Skills',
    name: 'AI Video Skill',
    url: 'https://github.com/TimoteoAltobrando/ai-video-skill',
    cloneCommand: 'git clone https://github.com/TimoteoAltobrando/ai-video-skill',
    folderName: 'ai-video-skill',
    purpose: 'วิดีโอโฆษณา สินค้า คลิปอธิบาย และ Reels/TikTok',
    capabilities: [
      'โฆษณาสินค้าและวิดีโอเชิงพาณิชย์',
      'Talking-head และ Explainer videos',
      'ตัดต่อมอนทาจ Reels / TikTok / Shorts',
      'ออกแบบภาพ/วิดีโอ AI และระบบเสียง',
    ],
    roleInStudio: 'Commercial และ Documentary Factory',
    status: 'รอตรวจสอบและติดตั้งในเครื่องผู้ใช้',
    licenseNote: 'ตรวจข้อจำกัด API ภายนอกและต้นทุนต่อคลิป',
  },
  {
    id: 4,
    group: 'animation_storytelling',
    groupLabel: 'Animation & Storytelling Skills',
    name: 'Animation Agent Skill',
    url: 'https://github.com/nessalazne/animation-agent-skill',
    cloneCommand: 'git clone https://github.com/nessalazne/animation-agent-skill',
    folderName: 'animation-agent-skill',
    purpose: 'แอนิเมชัน 2D แบบ Procedural พร้อมระบบตรวจอนุมัติ',
    capabilities: [
      'หนังสั้นแอนิเมชัน 2D แบบ Procedural',
      'ขั้นตอนอนุมัติบท สไตล์ภาพ และสตอรีบอร์ด',
      'ซิงค์ดนตรีประกอบและเสียงพากย์',
    ],
    roleInStudio: '2D+3D และ Stickman Factory',
    status: 'รอตรวจสอบและติดตั้งในเครื่องผู้ใช้',
    licenseNote: 'ตรวจเงื่อนไข license และเครื่องมือเสียงเสริม',
  },
  {
    id: 5,
    group: 'animation_storytelling',
    groupLabel: 'Animation & Storytelling Skills',
    name: 'Claude Animated Shorts',
    url: 'https://github.com/mromidev/claude-animated-shorts',
    cloneCommand: 'git clone https://github.com/mromidev/claude-animated-shorts',
    folderName: 'claude-animated-shorts',
    purpose: 'ตัวละคร 2D ในฉาก 3D ด้วย Three.js และ Remotion',
    capabilities: [
      'ผสานตัวละคร 2D เข้ากับฉากแวดล้อม 3D',
      'การเคลื่อนกล้องและคุมความสม่ำเสมอของตัวละคร',
      'ออกแบบเสียงสำหรับวิดีโอสั้น',
    ],
    roleInStudio: 'Hybrid Animation และ Roblox',
    status: 'รอตรวจสอบและติดตั้งในเครื่องผู้ใช้',
    licenseNote: 'ต้องตรวจเงื่อนไขใบอนุญาตเชิงพาณิชย์ของ Remotion เป็นพิเศษ',
  },
  {
    id: 6,
    group: 'animation_storytelling',
    groupLabel: 'Animation & Storytelling Skills',
    name: 'Story Animator',
    url: 'https://github.com/deenukhan/story-animator',
    cloneCommand: 'git clone https://github.com/deenukhan/story-animator',
    folderName: 'story-animator',
    purpose: 'วิดีโอนิทานและเรื่องเล่าสไตล์ Storybook SVG',
    capabilities: [
      'แอนิเมชัน SVG ที่คุมเวลาตามเสียงเล่า',
      'เสียงพากย์ ดนตรีประกอบ และเอฟเฟกต์เสียง',
      'เหมาะกับงานนิทาน การศึกษา และประวัติศาสตร์',
    ],
    roleInStudio: 'Documentary และ 2D+3D Factory',
    status: 'รอตรวจสอบและติดตั้งในเครื่องผู้ใช้',
    licenseNote: 'ตรวจสิทธิ์ฟอนต์ เพลงประกอบ และไฟล์ SVG ต้นฉบับ',
  },
  {
    id: 7,
    group: 'animation_storytelling',
    groupLabel: 'Animation & Storytelling Skills',
    name: 'Claude Video Studio',
    url: 'https://github.com/github774/claude-video-studio',
    cloneCommand: 'git clone https://github.com/github774/claude-video-studio',
    folderName: 'claude-video-studio',
    purpose: 'ต้นแบบสถาปัตยกรรม Video Director และ FFmpeg MCP',
    capabilities: [
      'ตัวกำกับกลาง (Video Director) และการส่งงานให้สกิลย่อย',
      'เชื่อมต่อ FFmpeg MCP และเครื่องมือตัดต่อวิดีโอ',
      'ประมวลผลสื่อและตรวจสอบคุณภาพ (QA)',
    ],
    roleInStudio: 'แกนกลางสถาปัตยกรรม Studio',
    status: 'รอตรวจสอบและติดตั้งในเครื่องผู้ใช้',
    licenseNote: 'ใช้เป็นโครงสร้างอ้างอิงและรักษาเครดิตต้นฉบับ',
  },
  {
    id: 8,
    group: 'production_engine',
    groupLabel: 'Video Production Engines',
    name: 'HyperFrames',
    url: 'https://github.com/heygen-com/hyperframes',
    cloneCommand: 'git clone https://github.com/heygen-com/hyperframes',
    folderName: 'hyperframes',
    purpose: 'เอนจินเรนเดอร์หลักแปลง HTML/CSS/JS เป็น MP4',
    capabilities: [
      'เรนเดอร์แอนิเมชัน HTML/CSS/JS ออกเป็น MP4',
      'เชื่อมต่อ Three.js และ GSAP ได้โดยตรง',
      'พรีวิวและบล็อกแอนิเมชันที่ใช้ซ้ำได้',
    ],
    roleInStudio: 'เอนจินเรนเดอร์หลัก (Primary Engine)',
    status: 'รอประเมินความเข้ากันได้บน Windows',
    licenseNote: 'ตรวจข้อจำกัดการใช้งานเชิงพาณิชย์ของเอนจินและเบราว์เซอร์เสริม',
  },
  {
    id: 9,
    group: 'production_engine',
    groupLabel: 'Video Production Engines',
    name: 'GiveMotion',
    url: 'https://github.com/givemotion/givemotion',
    cloneCommand: 'git clone https://github.com/givemotion/givemotion',
    folderName: 'givemotion',
    purpose: 'เอนจินโมชันกราฟิกและงานเรนเดอร์เฉพาะทาง',
    capabilities: [
      'คอมโพซิชันวิดีโอ HTML/CSS/JS',
      'เรนเดอร์แบบทยอยส่วน (Incremental Rendering)',
      'มีระบบตรวจสอบคุณภาพภาพ (Visual QA)',
    ],
    roleInStudio: 'เอนจินเสริมสำหรับ Motion Graphics และโฆษณา',
    status: 'รอประเมินความเข้ากันได้บน Windows',
    licenseNote: 'ตรวจสิทธิ์การใช้ร่วมกับ SaaS เชิงพาณิชย์',
  },
  {
    id: 10,
    group: 'production_engine',
    groupLabel: 'Video Production Engines',
    name: 'OpenMontage',
    url: 'https://github.com/OpenMontageInc/OpenMontage',
    cloneCommand: 'git clone https://github.com/OpenMontageInc/OpenMontage',
    folderName: 'OpenMontage',
    purpose: 'สายการผลิตสารคดี ค้นข้อมูล และตัดต่ออัตโนมัติ',
    capabilities: [
      'ค้นคว้าข้อมูลและสร้างบทสารคดี',
      'ค้นหาและสร้างฟุตเทจ/ภาพประกอบ',
      'ตัดต่อและประกอบวิดีโออัตโนมัติ',
    ],
    roleInStudio: 'Documentary Factory',
    status: 'รอตรวจสอบและติดตั้งในเครื่องผู้ใช้',
    licenseNote: 'ตรวจสิทธิ์ฟุตเทจภายนอกและ API การค้นหา',
  },
  {
    id: 11,
    group: 'production_engine',
    groupLabel: 'Video Production Engines',
    name: 'FFmpeg Skill',
    url: 'https://github.com/kajisho5/ffmpeg-skill',
    cloneCommand: 'git clone https://github.com/kajisho5/ffmpeg-skill',
    folderName: 'ffmpeg-skill',
    purpose: 'เลเยอร์หลังการผลิต ตัด เชื่อม ปรับเสียง และส่งออก MP4',
    capabilities: [
      'ตัดคลิป รวมคลิป และแปลงสัดส่วนภาพ',
      'ปรับระดับเสียง (Audio Normalization) และตัดช่วงเงียบ',
      'ฝังซับไตเติล ตรวจคุณภาพ และส่งออก MP4 ขั้นสุดท้าย',
    ],
    roleInStudio: 'เลเยอร์ Post-Production กลางทุกเวิร์กโฟลว์',
    status: 'ต้องมี FFmpeg ติดตั้งในเครื่อง Windows',
    licenseNote: 'ตรวจรุ่นของไบนารี FFmpeg (LGPL vs GPL) สำหรับงาน SaaS',
  },
];

export function buildRepoBundleMarkdown(recipientEmail: string): string {
  const generatedAt = new Date().toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' });
  const lines: string[] = [
    '# develop sitez - ai dea for u',
    '## คลัง 11 GitHub Repositories — Unified AI Video Skills Studio',
    '',
    `ออกสิทธิ์ให้สมาชิก: ${recipientEmail}`,
    `วันที่สร้างไฟล์: ${generatedAt}`,
    '',
    '> คำเตือน: เอกสารนี้จัดทำสำหรับสมาชิกที่มีสิทธิ์ใช้งานเท่านั้น กรุณาตรวจสอบใบอนุญาตของแต่ละ repository ต้นทางก่อนนำไปใช้เชิงพาณิชย์',
    '',
    '---',
    '',
    '## คำสั่ง Clone ทั้งหมด (Windows PowerShell)',
    '```powershell',
    'mkdir ai-video-studio-repos; cd ai-video-studio-repos',
    ...STUDIO_REPOS_SECURE.map((r) => r.cloneCommand),
    '```',
    '',
    '---',
    '',
    '## รายละเอียดทั้ง 11 Repositories',
    '',
  ];

  for (const r of STUDIO_REPOS_SECURE) {
    lines.push(`### ${r.id}. ${r.name} (${r.groupLabel})`);
    lines.push(`- ลิงก์ GitHub: ${r.url}`);
    lines.push(`- คำสั่ง Clone: \`${r.cloneCommand}\``);
    lines.push(`- หน้าที่ใน Studio: ${r.roleInStudio}`);
    lines.push(`- วัตถุประสงค์: ${r.purpose}`);
    lines.push(`- ความสามารถหลัก: ${r.capabilities.join(' · ')}`);
    lines.push(`- ข้อควรระวังเรื่องสิทธิ์: ${r.licenseNote}`);
    lines.push('');
  }

  return lines.join('\n');
}
