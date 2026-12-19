export interface RepoItem {
  id: number;
  group: 'animation_storytelling' | 'production_engine';
  groupLabel: string;
  name: string;
  url: string;
  purpose: string;
  capabilities: string[];
  roleInStudio: string;
  status: string;
  licenseNote: string;
}

export interface WorkflowPackage {
  id: string;
  code: string;
  command: string;
  name: string;
  thaiSubtitle: string;
  summary: string;
  combines: string[];
  capabilities: string[];
  engine: string;
  examplePrompt: string;
  aspectRatio: string;
  resolution: string;
  durationSec: number;
  visualStyle: string;
  mvpPriority: boolean;
}

export const STUDIO_REPOS: RepoItem[] = [
  {
    id: 1,
    group: 'animation_storytelling',
    groupLabel: 'Animation & Storytelling Skills',
    name: 'Roblox Reels',
    url: 'https://github.com/playlikemen/roblox-reels-skill',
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

export const STUDIO_WORKFLOWS: WorkflowPackage[] = [
  {
    id: 'roblox',
    code: '01',
    command: '/roblox-video',
    name: 'Roblox Video Factory',
    thaiSubtitle: 'โรงงานผลิตวิดีโอเล่าเรื่องสไตล์ Roblox 3D',
    summary: 'เหมาะสำหรับคลิปตลก ดราม่า หรือเล่าเรื่องตัวละคร 3D สไตล์เกมสำหรับ TikTok, Reels และ Shorts',
    combines: ['Roblox Reels', 'Storytelling Skills', 'Claude Animated Shorts', 'Video Director', 'HyperFrames', 'FFmpeg Skill'],
    capabilities: ['ตัวละครสไตล์ Roblox คุมดีไซน์สม่ำเสมอ', 'ฉากการ์ตูน 3 มิติและการเคลื่อนกล้อง', 'เสียงพากย์ ซับไตเติล และเอฟเฟกต์เสียง', 'ส่งออกแนวตั้ง 9:16 พร้อมลงโซเชียล'],
    engine: 'HyperFrames + FFmpeg',
    examplePrompt: 'สร้างวิดีโอตลกสไตล์ Roblox เกี่ยวกับตัวละครที่อยู่ดีๆ ก็รวยขึ้นมาภายในวันเดียว',
    aspectRatio: '9:16',
    resolution: '1080x1920',
    durationSec: 60,
    visualStyle: '3D cartoon',
    mvpPriority: true,
  },
  {
    id: 'hybrid',
    code: '02',
    command: '/hybrid-animation',
    name: '2D + 3D Animation Factory',
    thaiSubtitle: 'โรงงานแอนิเมชันลูกผสม 2 มิติ + 3 มิติ',
    summary: 'ผสานตัวละคร 2 มิติเข้ากับฉาก 3D ด้วย Three.js พร้อมการอนุมัติบทและสตอรีบอร์ดเป็นขั้นตอน',
    combines: ['Claude Animated Shorts', 'Claude Animation Skills', 'Animation Agent Skill', 'Story Animator', 'HyperFrames', 'FFmpeg Skill'],
    capabilities: ['ตัวละคร 2D ในฉากแวดล้อม 3D', 'ทรานซิชันและแอนิเมชันมุมกล้อง', 'คุมความต่อเนื่องของตัวละคร', 'เสียงพากย์ ซาวด์ดีไซน์ และซับไตเติล'],
    engine: 'HyperFrames (Three.js) + FFmpeg',
    examplePrompt: 'สร้างหนังสั้นแอนิเมชันตัวละคร 2D เดินทางในเมือง 3 มิติยามค่ำคืน',
    aspectRatio: '16:9',
    resolution: '1920x1080',
    durationSec: 60,
    visualStyle: '2D character in 3D environment',
    mvpPriority: true,
  },
  {
    id: 'documentary',
    code: '03',
    command: '/documentary-video',
    name: 'Storytelling & Documentary Factory',
    thaiSubtitle: 'โรงงานผลิตสารคดีและการเล่าเรื่องเชิงข้อมูล',
    summary: 'ค้นคว้าข้อเท็จจริง เขียนบทสารคดี จับคู่ฟุตเทจหรือภาพประกอบ และซิงค์เสียงบรรยายอย่างมืออาชีพ',
    combines: ['OpenMontage', 'Story Animator', 'AI Video Skill', 'Animation Agent Skill', 'HyperFrames', 'FFmpeg Skill'],
    capabilities: ['สารคดีประวัติศาสตร์ ชีวประวัติ และการศึกษา', 'สคริปต์ที่อ้างอิงการค้นคว้า', 'รวมฟุตเทจ ภาพประกอบ และซาวด์ดีไซน์', 'ซับไตเติลคมชัดอ่านง่าย'],
    engine: 'OpenMontage + HyperFrames + FFmpeg',
    examplePrompt: 'สร้างสารคดีประวัติศาสตร์เกี่ยวกับ Leonardo da Vinci ความยาว 90 วินาที',
    aspectRatio: '16:9',
    resolution: '1920x1080',
    durationSec: 90,
    visualStyle: 'Editorial documentary',
    mvpPriority: true,
  },
  {
    id: 'stickman',
    code: '04',
    command: '/stickman-video',
    name: 'Stickman & Explainer Factory',
    thaiSubtitle: 'โรงงานวิดีโอ Stickman และคอนเทนต์อธิบายความรู้',
    summary: 'เน้นอธิบายเรื่องซับซ้อนให้เข้าใจง่าย สนุก รวดเร็ว ด้วยตัวละครเรียบง่ายและอินโฟกราฟิก',
    combines: ['Claude Animation Skills', 'Animation Agent Skill', 'Story Animator', 'HyperFrames', 'FFmpeg Skill'],
    capabilities: ['แอนิเมชัน Stickman และตัวละครสไตล์มินิมอล', 'อธิบายบทเรียนและเรื่องตลก', 'อินโฟกราฟิกเคลื่อนไหวตามบท', 'เสียงบรรยายและซับไตเติล'],
    engine: 'HyperFrames + FFmpeg',
    examplePrompt: 'อธิบายหลักการเงินทบต้นด้วยแอนิเมชัน Stickman แบบเข้าใจง่ายใน 45 วินาที',
    aspectRatio: '9:16',
    resolution: '1080x1920',
    durationSec: 45,
    visualStyle: 'Minimal stickman explainer',
    mvpPriority: false,
  },
  {
    id: 'commercial',
    code: '05',
    command: '/commercial-video',
    name: 'Commercial & Product Video Factory',
    thaiSubtitle: 'โรงงานผลิตโฆษณาและวิดีโอเปิดตัวสินค้า',
    summary: 'สร้างวิดีโอโปรโมตสินค้าและแบรนด์โทนพรีเมียม ผสานภาพสินค้า โมชันกราฟิก และดนตรีประกอบ',
    combines: ['AI Video Skill', 'Claude Video Studio', 'HyperFrames', 'GiveMotion', 'FFmpeg Skill'],
    capabilities: ['โฆษณาสินค้าและคอนเทนต์โปรโมตโซเชียล', 'ฉากโชว์สินค้าและข้อความเคลื่อนไหว', 'เสียงพากย์โฆษณา ดนตรี และ SFX', 'คุมสัดส่วนและคุณภาพสำหรับยิงแอด'],
    engine: 'HyperFrames / GiveMotion + FFmpeg',
    examplePrompt: 'สร้างโฆษณาร้านอาหารหรูความยาว 30 วินาทีสไตล์ดาร์กพรีเมียม',
    aspectRatio: '9:16',
    resolution: '1080x1920',
    durationSec: 30,
    visualStyle: 'Luxury commercial',
    mvpPriority: false,
  },
  {
    id: 'motion',
    code: '06',
    command: '/motion-graphics',
    name: 'Motion Graphics Factory',
    thaiSubtitle: 'โรงงานผลิตโมชันกราฟิกและอินโฟกราฟิกเคลื่อนไหว',
    summary: 'ออกแบบตัวอักษรเคลื่อนไหว กราฟข้อมูล โลโก้ และพรีเซนเทชันแบบคมชัดด้วยเอนจิน HTML/CSS/JS',
    combines: ['GiveMotion', 'HyperFrames', 'Claude Animation Skills', 'AI Video Skill', 'FFmpeg Skill'],
    capabilities: ['ตัวอักษรเคลื่อนไหว (Kinetic Typography)', 'กราฟข้อมูลและอินโฟกราฟิก', 'แอนิเมชันโลโก้และโซเชียลกราฟิก', 'งานพรีเซนเทชันแบบเคลื่อนไหว'],
    engine: 'GiveMotion / HyperFrames + FFmpeg',
    examplePrompt: 'สร้างโมชันกราฟิกสรุปสถิติรายปีพร้อมตัวอักษรเคลื่อนไหวสะอาดตา',
    aspectRatio: '16:9',
    resolution: '1920x1080',
    durationSec: 30,
    visualStyle: 'Clean editorial motion graphics',
    mvpPriority: false,
  },
];

export const PIPELINE_STAGES = [
  { step: '01', name: 'รับโจทย์ผู้ใช้', detail: 'ระบุหัวข้อ ภาษา ความยาว สัดส่วนภาพ และแพลตฟอร์มปลายทาง' },
  { step: '02', name: 'Video Director (/video-director)', detail: 'วิเคราะห์ประเภทงานและเลือกเวิร์กโฟลว์ที่เหมาะสมเพียงสายเดียว' },
  { step: '03', name: 'สร้างบทและสตอรีบอร์ด', detail: 'วางสคริปต์ คำบรรยาย และลำดับช็อตพร้อมจุดตรวจอนุมัติ' },
  { step: '04', name: 'เตรียมภาพและแอสเซท', detail: 'ดึงเฉพาะสกิลภาพ 3D / 2D / ฟุตเทจที่เวิร์กโฟลว์นั้นต้องใช้' },
  { step: '05', name: 'ทำแอนิเมชันและเสียง', detail: 'สร้างการเคลื่อนไหว ซิงค์เสียงพากย์ ดนตรี และซับไตเติล' },
  { step: '06', name: 'เรนเดอร์ ตรวจ QA และส่งออก MP4', detail: 'ใช้ HyperFrames / GiveMotion + FFmpeg ตรวจความละเอียด เฟรมเรต และเสียง' },
];

export const QA_CHECKLIST = [
  'Claude Code ค้นพบไฟล์ SKILL.md ของแต่ละเวิร์กโฟลว์ได้',
  'Video Director เลือก /roblox-video ให้คำขอสไตล์ Roblox ถูกต้อง',
  'Video Director เลือก /hybrid-animation ให้คำขอ 2D + 3D ถูกต้อง',
  'Video Director เลือก /documentary-video ให้คำขอสารคดีถูกต้อง',
  'Video Director เลือก /commercial-video ให้คำขอโฆษณาถูกต้อง',
  'เวิร์กโฟลว์เรียกใช้เฉพาะ Specialist Skills ที่กำหนดใน Registry',
  'เอนจินเรนเดอร์สร้างไฟล์วิดีโอที่สมบูรณ์และเปิดเล่นได้จริง',
  'FFmpeg ตรวจสอบระยะเวลา ความละเอียด เฟรมเรต และแทร็กเสียงได้',
  'ซิงค์เสียงบรรยายและซับไตเติลไม่เหลื่อมเวลา',
  'ระบบรายงาน Dependency หรือ API Key ที่ขาดได้อย่างชัดเจน',
];

export const MVP_PHASES = [
  { phase: 'เฟส 1', title: 'Audit & ตรวจสอบสิทธิ์', detail: 'โคลนและตรวจสอบทั้ง 11 repo ตรวจ dependency ความซ้ำซ้อน และจัดทำ docs/LICENSE_AUDIT.md' },
  { phase: 'เฟส 2', title: 'ติดตั้งและตั้งค่า', detail: 'ติดตั้งสกิลที่เข้ากันได้ ตั้งค่า Claude Code Registry เอนจินเรนเดอร์ และ FFmpeg บน Windows' },
  { phase: 'เฟส 3', title: 'Orchestration', detail: 'สร้าง /video-director ระบบ Routing และแพ็กเกจเวิร์กโฟลว์แยกอิสระเชื่อมกับ Pipeline กลาง' },
  { phase: 'เฟส 4', title: 'ทดสอบ MVP 3 สายแรก', detail: 'ทดสอบและเรนเดอร์ MP4 จริงสำหรับ Roblox Video, 2D+3D Animation และ Documentary' },
  { phase: 'เฟส 5', title: 'ขยายสายงานที่เหลือ', detail: 'เพิ่ม Stickman, Commercial และ Motion Graphics พร้อมปรับปรุงหน้าควบคุม Studio' },
  { phase: 'เฟส 6', title: 'เตรียมสู่ Web SaaS', detail: 'แยก Worker สำหรับเรนเดอร์วิดีโอออกจากเว็บหลัก ทำคิวงาน เครดิต ระบบสมัครสมาชิก และหน้าแอดมิน' },
];
