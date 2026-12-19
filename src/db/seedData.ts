import type { SkillDocs } from '../db/schema.ts';

export const DRAFT_NOTICE =
  'เอกสารฉบับร่าง (Draft): ระบบนี้ยังไม่ได้แนบไฟล์ ZIP ต้นฉบับของทักษะแต่ละชุด ข้อมูลความสามารถ ขั้นตอนการทำงาน และไฟล์ตัวอย่างที่ดาวน์โหลดได้ถูกจัดทำในรูปแบบร่างภาษาไทยอย่างชัดเจน และสามารถแก้ไขหรืออัปโหลดไฟล์จริงได้ผ่านหน้าผู้ดูแลระบบ (Admin Console)';

export const SEED_CATEGORIES = [
  { slug: '3d-animation', name: '3D และแอนิเมชัน', description: 'ระบบการเคลื่อนไหว การจัดฉาก และงานแอนิเมชัน 3 มิติ', sortOrder: 1 },
  { slug: 'video-editing', name: 'การตัดต่อวิดีโอและแอนิเมชัน', description: 'เวิร์กโฟลว์ตัดต่อวิดีโออัตโนมัติ, Roblox 3D, 2D และ Claude Animation Skills', sortOrder: 2 },
  { slug: 'scientific-visualization', name: 'ภาพจำลองเชิงวิทยาศาสตร์', description: 'งานกายวิภาค ภาพตัดขวาง และสื่อการสอน 3 มิติ', sortOrder: 3 },
  { slug: 'cinematic-visuals', name: 'ภาพยนตร์และงานภาพซินีมาติก', description: 'การจัดแสงอวกาศ มุมกล้อง และโทนสีระดับภาพยนตร์', sortOrder: 4 },
  { slug: 'maps-geography', name: 'แผนที่และภูมิศาสตร์', description: 'แผนที่ภูมิประเทศ 3D และเส้นทางเล่าเรื่องเชิงสารคดี', sortOrder: 5 },
  { slug: 'mechanical-visualization', name: 'วิศวกรรมและกลไก', description: 'ภาพแยกชิ้นส่วนนาฬิกา กลไกความแม่นยำ และวัสดุโลหะ PBR', sortOrder: 6 },
  { slug: 'storytelling', name: 'การเล่าเรื่องและบทวิดีโอ', description: 'โครงสร้าง Hook การคุมจังหวะ และคู่มือสไตล์ภาพ', sortOrder: 7 },
  { slug: 'skills-map', name: 'แผนที่ทักษะ', description: 'สำรวจความเชื่อมโยงระหว่างทักษะทั้งหมดในระบบ (เปิดให้ทดลองฟรี)', sortOrder: 8 },
];

export const SEED_PLANS = [
  {
    slug: 'free_explorer',
    name: 'Free Explorer (ฟรี)',
    tagline: 'สำรวจแคตตาล็อกทั้งหมดและทดลองฟรีเฉพาะ Skills Map เท่านั้น',
    targetAudience: 'สำหรับผู้เริ่มต้นและผู้ที่ต้องการสำรวจระบบ',
    priceThb: 0,
    billingInterval: 'เดือน',
    tierLevel: 0,
    stripePriceId: '',
    gracePeriodDays: 0,
    downloadLimitPerMonth: 1,
    features: [
      'เข้าชมแคตตาล็อกทักษะทั้งหมด',
      'ทดลองฟรีเฉพาะทักษะ Skills Map (1 สกิลเท่านั้น)',
      'ดูตัวอย่างและคำอธิบายเวิร์กโฟลว์ทุกทักษะ',
      'เข้าถึงคู่มือระบบ Unified AI Video Skills Studio',
      'ดาวน์โหลดไฟล์เริ่มต้นของ Skills Map ได้ตามสิทธิ์ทดลอง',
    ],
    isHighlighted: false,
    isActive: true,
    sortOrder: 1,
  },
  {
    slug: 'creator',
    name: 'Creator',
    tagline: 'ปลดล็อกทักษะหลักและชุดงานตัดต่อ/แอนิเมชันสำหรับครีเอเตอร์เดี่ยว',
    targetAudience: 'สำหรับครีเอเตอร์ นักตัดต่อ และศิลปินอิสระ',
    priceThb: 299,
    billingInterval: 'เดือน',
    tierLevel: 1,
    stripePriceId: '',
    gracePeriodDays: 3,
    downloadLimitPerMonth: 15,
    features: [
      'เข้าถึงแพ็กเกจทักษะระดับ Creator ทั้งหมด',
      'รวมทักษะ Animation & Storytelling, Roblox 3D และ 2D Animation',
      'ดาวน์โหลดไฟล์ ZIP เวอร์ชันล่าสุดผ่านลิงก์ลงนามแบบจำกัดเวลา',
      'รับอัปเดตเอกสารและเวิร์กโฟลว์ตลอดอายุสมาชิก',
      'แดชบอร์ด My Studio พร้อมประวัติการดาวน์โหลด',
    ],
    isHighlighted: true,
    isActive: true,
    sortOrder: 2,
  },
  {
    slug: 'pro_studio',
    name: 'Pro Studio',
    tagline: 'เข้าถึงทุกทักษะในระบบ รวมถึง Claude Animation Skills และงานระดับสูง',
    targetAudience: 'สำหรับสตูดิโอ ทีมผลิตวิดีโอ และสายงานโปรดักชันเต็มรูปแบบ',
    priceThb: 599,
    billingInterval: 'เดือน',
    tierLevel: 2,
    stripePriceId: '',
    gracePeriodDays: 5,
    downloadLimitPerMonth: 60,
    features: [
      'เข้าถึงทักษะ Creator และ Pro Studio ทุกตัว 100%',
      'รวม Astra Anatomy, Mechanical Watch และ Claude Animation Skills',
      'แม่แบบเวิร์กโฟลว์หลายทักษะและการประสานงาน Video Director',
      'สิทธิ์ดาวน์โหลดรายเดือนสูงกว่าและรับอัปเดตก่อนใคร',
      'ช่องทางซัพพอร์ตสำหรับทีมโปรดักชัน',
    ],
    isHighlighted: false,
    isActive: true,
    sortOrder: 3,
  },
];

export interface SeedProductInput {
  slug: string;
  numberCode: string;
  name: string;
  categorySlug: string;
  categoryLabel: string;
  shortDescription: string;
  coverImage: string;
  capabilities: string[];
  compatibleTools: string[];
  difficulty: string;
  requiredPlanSlug: string;
  requiredTierLevel: number;
  tags: string[];
  relatedSlugs: string[];
  mapX: number;
  mapY: number;
  isFeatured: boolean;
  featuredOrder: number;
  popularityCount: number;
  version: string;
  changelog: string;
  packageFileName: string;
  trial: {
    enabled: boolean;
    durationDays: number;
    accessLevel: string;
    downloadAllowance: number;
    label: string;
    summary: string;
  };
  docs: SkillDocs;
}

export const SEED_PRODUCTS: SeedProductInput[] = [
  {
    slug: 'skills-map',
    numberCode: '00',
    name: 'Skills Map',
    categorySlug: 'skills-map',
    categoryLabel: 'แผนที่ทักษะ',
    shortDescription:
      'แผนที่สำรวจโครงสร้างความเชื่อมโยงระหว่างทักษะ AI และสายการผลิตทั้งหมด — เป็นเพียงสกิลเดียวที่เปิดให้ทดลองใช้ฟรี',
    coverImage: '/src/assets/images/skill_finn_maps_1797664079181.jpg',
    capabilities: [
      'แผนที่โหนดโต้ตอบได้ ซูม แพน และกรองตามหมวดหมู่',
      'แสดงเส้นทางส่งต่อเวิร์กโฟลว์ระหว่างทักษะอย่างชัดเจน',
      'ค้นหาเครื่องมือและจับคู่ทักษะให้ตรงกับโปรเจกต์วิดีโอ',
      'สลับมุมมองรายการสำหรับหน้าจอมือถือได้ทันที',
    ],
    compatibleTools: ['เบราว์เซอร์ทุกแพลตฟอร์ม', 'Claude Code', 'คู่มือวางแผนโปรดักชัน'],
    difficulty: 'เริ่มต้น',
    requiredPlanSlug: 'free_explorer',
    requiredTierLevel: 0,
    tags: ['ทดลองฟรี', 'แผนที่ทักษะ', 'การตัดต่อวิดีโอและแอนิเมชัน'],
    relatedSlugs: ['animation-storytelling', 'finn-maps', 'zelva-style', 'claude-animation-skills'],
    mapX: 50,
    mapY: 50,
    isFeatured: true,
    featuredOrder: 0,
    popularityCount: 185,
    version: '1.0.0-draft',
    changelog: 'เปิดให้ทดลองฟรีเฉพาะ Skills Map พร้อมแผนผังเชื่อมโยงทักษะเดิมและทักษะตัดต่อใหม่ทั้งหมด',
    packageFileName: 'skills-map-starter-draft.zip',
    trial: {
      enabled: true,
      durationDays: 14,
      accessLevel: 'full_draft',
      downloadAllowance: 1,
      label: 'ทดลองฟรี (สกิลเดียวที่เปิดทดลองฟรี)',
      summary: 'ทดลองใช้งานแผนที่ทักษะและดาวน์โหลดคู่มือเชื่อมโยงเวิร์กโฟลว์เริ่มต้นได้ฟรี 14 วัน',
    },
    docs: {
      overview:
        'Skills Map คือศูนย์กลางการวางแผนระบบนิเวศทักษะของ develop sitez - ai dea for u ช่วยให้ผู้ใช้งานเห็นภาพรวมว่าควรจับคู่สกิลใดเข้าด้วยกันก่อนเริ่มลงมือผลิตจริง',
      whatYouCanCreate: [
        'แผนผังจับคู่ทักษะสำหรับโปรเจกต์วิดีโอสั้น สารคดี และงาน 3D',
        'ลำดับขั้นตอนการส่งต่อบท → แอนิเมชัน → เสียง → ตัดต่อ → ส่งออก',
        'ตารางเลือกเครื่องมือและระดับสมาชิกที่เหมาะกับทีมของคุณ',
        'ชุดไฟล์เริ่มต้นสำหรับวางแผนใน Claude Code Video Studio',
      ],
      workflowSteps: [
        { step: '01', title: 'ค้นหาและกรองหมวดหมู่', detail: 'เลือกหมวด 3D แอนิเมชัน การตัดต่อ สารคดี หรือเครื่องมือที่ใช้งานอยู่' },
        { step: '02', title: 'ตรวจสอบเส้นเชื่อมโยง', detail: 'คลิกโหนดทักษะเพื่อดูว่าควรทำงานร่วมกับสกิลไหนต่อเพื่อได้ผลลัพธ์ครบวงจร' },
        { step: '03', title: 'บันทึกแผนและอัปเกรด', detail: 'ทดลองวางแผนใน Skills Map ฟรี แล้วเลือกสมัครสมาชิกเมื่อต้องการดาวน์โหลดสกิลสายผลิตเต็มรูปแบบ' },
      ],
      installationRequirements: [
        'กดปุ่มเริ่มทดลองฟรีในหน้านี้หรือจากหน้าแผนที่ทักษะ',
        'ดาวน์โหลดไฟล์คู่มือเริ่มต้นแบบ ZIP ผ่านลิงก์ลงนามใน My Studio',
      ],
      systemRequirements: ['ใช้งานได้บนเดสก์ท็อปและมือถือทุกเบราว์เซอร์'],
      limitations: ['สิทธิ์ทดลองฟรีเปิดเฉพาะ Skills Map เท่านั้น ทักษะสายผลิตอื่นต้องใช้สมาชิก Creator หรือ Pro Studio'],
      faq: [
        { question: 'ทำไมมีแค่ Skills Map ที่ทดลองฟรีได้?', answer: 'แพลตฟอร์มเปิดให้ทดลองฟรีเฉพาะ Skills Map เพื่อใช้สำรวจและวางแผนเวิร์กโฟลว์ทั้งหมดก่อนตัดสินใจสมัครสมาชิกเพื่อเข้าถึงแพ็กเกจสายผลิตตัวเต็ม' },
      ],
      license: 'ใช้งานส่วนตัวและวางแผนงานภายในทีมได้ ห้ามนำไฟล์ชุดคู่มือไปจำหน่ายต่อ',
      draftNotice: DRAFT_NOTICE,
    },
  },
  {
    slug: 'astra-anatomy',
    numberCode: '01',
    name: 'Astra Anatomy',
    categorySlug: 'scientific-visualization',
    categoryLabel: 'ภาพจำลองเชิงวิทยาศาสตร์',
    shortDescription:
      'เวิร์กโฟลว์ภาพกายวิภาคแบบโปร่งใสหลายชั้น สำหรับสื่อการสอนทางการแพทย์ พิพิธภัณฑ์ และภาพตัดขวางเชิงเทคนิค',
    coverImage: '/src/assets/images/skill_astra_anatomy_1797664076869.jpg',
    capabilities: [
      'จัดเลเยอร์โครงกระดูกและเปลือกแก้วโปร่งแสง',
      'วางแผนภาพตัดขวางและคำอธิบายประกอบ',
      'แนวทางจัดแสงสตูดิโอวิทยาศาสตร์ที่สม่ำเสมอ',
      'วางลำดับช็อตเพื่อนำไปทำการ์ตูนอธิบายต่อ',
    ],
    compatibleTools: ['Blender', 'Three.js', 'AI Image Workflows', 'After Effects'],
    difficulty: 'ปานกลาง',
    requiredPlanSlug: 'pro_studio',
    requiredTierLevel: 2,
    tags: ['3D และแอนิเมชัน', 'ภาพจำลองเชิงวิทยาศาสตร์', 'Pro Studio'],
    relatedSlugs: ['astra-animation', 'mechanical-watch', 'skills-map'],
    mapX: 18,
    mapY: 28,
    isFeatured: true,
    featuredOrder: 1,
    popularityCount: 94,
    version: '1.0.0-draft',
    changelog: 'ฉบับร่างแรกพร้อมแนวทางการจัดภาพตัดขวางและพรอมต์การจัดแสง',
    packageFileName: 'astra-anatomy-playbook-draft.zip',
    trial: {
      enabled: false,
      durationDays: 0,
      accessLevel: 'member_only',
      downloadAllowance: 0,
      label: 'สำหรับสมาชิก Pro Studio',
      summary: 'ปิดการทดลองฟรี (ทดลองฟรีเปิดเฉพาะ Skills Map เท่านั้น)',
    },
    docs: {
      overview:
        'Astra Anatomy เป็นคู่มือออกแบบภาพวิทยาศาสตร์ที่เน้นความคมชัด ความโปร่งใสของชั้นเนื้อเยื่อ และการแยกน้ำหนักแสงอย่างมีวินัยบนพื้นหลังสีดำด้าน',
      whatYouCanCreate: [
        'ภาพเรนเดอร์โครงสร้างทรวงอกและอวัยวะแบบโปร่งแสงระดับพรีเมียม',
        'สื่อการสอนและภาพประกอบบทความวิทยาศาสตร์',
        'ชุดมุมมองต่อเนื่องสำหรับทำแอนิเมชันเปิดชั้นโครงสร้าง',
        'ไดอะแกรมวิทยาศาสตร์โทนเข้มที่อ่านง่ายสบายตา',
      ],
      workflowSteps: [
        { step: '01', title: 'แยกชั้นโครงสร้างหลัก', detail: 'กำหนดลำดับโครงกระดูก เปลือกโปร่งแสง และเส้นใยสำคัญก่อนเริ่มจัดแสงหรือเรนเดอร์' },
        { step: '02', title: 'กำหนดคอนทราสต์แสง', detail: 'ใช้แสงหลักโทนอุ่นนุ่มคู่กับแสงขอบสีเงินอมม่วงเพื่อแยกขอบเขตวัตถุ' },
        { step: '03', title: 'ส่งต่อไปยังงานแอนิเมชัน', detail: 'ล็อกมุมกล้องแบบออร์โธกราฟิกและ 3/4 เพื่อให้ต่อกับ Astra Animation ได้ทันที' },
      ],
      installationRequirements: [
        'อัปเกรดเป็นสมาชิก Pro Studio แล้วดาวน์โหลด ZIP ผ่าน My Studio',
        'แตกไฟล์คู่มือ Markdown และตารางวางแผนช็อตเข้าสู่โฟลเดอร์โปรเจกต์',
      ],
      systemRequirements: ['เบราว์เซอร์สมัยใหม่ และซอฟต์แวร์ 3D เช่น Blender 4.x หรือ Three.js (แนะนำ)'],
      limitations: ['ฉบับร่างนี้ใช้เพื่อการนำเสนอเชิงภาพเท่านั้น ไม่ใช่โมเดลวินิจฉัยทางการแพทย์'],
      faq: [
        { question: 'ใช้ร่วมกับ Astra Animation ได้ไหม?', answer: 'ได้ ตารางช็อตถูกออกแบบให้ส่งต่อสู่ไทม์ไลน์แอนิเมชันได้โดยตรง' },
      ],
      license: 'ใช้งานในโปรเจกต์ส่วนตัวและเชิงพาณิชย์ของสมาชิกได้ ห้ามจำหน่ายไฟล์คู่มือต่อ',
      draftNotice: DRAFT_NOTICE,
    },
  },
  {
    slug: 'astra-animation',
    numberCode: '02',
    name: 'Astra Animation',
    categorySlug: '3d-animation',
    categoryLabel: '3D และแอนิเมชัน',
    shortDescription:
      'คู่มือกำกับการเคลื่อนไหว เส้นโค้งความเร็ว และท่าทางโครงกระดูกสำหรับวิดีโอสั้นและงานทดสอบโมชัน',
    coverImage: '/src/assets/images/skill_astra_animation_1797664078870.jpg',
    capabilities: [
      'โครงสร้างจังหวะและเส้นโค้งการเคลื่อนไหว',
      'แยกโพสหลักสำหรับตัวละครและวัตถุ 3D',
      'แม่แบบการเคลื่อนกล้องและ Damping Curve',
      'วางแผนลูปแอนิเมชันพร้อมส่งต่อการตัดต่อ',
    ],
    compatibleTools: ['Blender', 'Three.js', 'After Effects', 'AI Video Workflows'],
    difficulty: 'ปานกลาง',
    requiredPlanSlug: 'creator',
    requiredTierLevel: 1,
    tags: ['3D และแอนิเมชัน', 'Creator'],
    relatedSlugs: ['astra-anatomy', 'cinematic-space', 'mechanical-watch', 'animation-storytelling'],
    mapX: 44,
    mapY: 20,
    isFeatured: true,
    featuredOrder: 2,
    popularityCount: 112,
    version: '1.0.0-draft',
    changelog: 'ฉบับร่างแรกครอบคลุมการตั้งค่าเส้นโค้งความเร็วและโครงสร้างโมชันเทสต์',
    packageFileName: 'astra-animation-playbook-draft.zip',
    trial: {
      enabled: false,
      durationDays: 0,
      accessLevel: 'member_only',
      downloadAllowance: 0,
      label: 'สำหรับสมาชิก Creator',
      summary: 'ปิดการทดลองฟรี (ทดลองฟรีเปิดเฉพาะ Skills Map เท่านั้น)',
    },
    docs: {
      overview:
        'Astra Animation จัดระบบคีย์เฟรม เส้นโค้งผ่อนแรง (damping) และจังหวะกล้องให้เป็นคู่มือที่ทำซ้ำได้ ทั้งงาน 3D เรียลไทม์และวิดีโอ AI',
      whatYouCanCreate: [
        'วิดีโอทดสอบการเคลื่อนไหวความยาว 6–12 วินาทีบนฉากสตูดิโอเข้ม',
        'ฉากแยกชิ้นส่วนสินค้าและอนาโตมีแบบต่อเนื่อง',
        'การแพนและดอลลี่กล้องที่นุ่มนวลสม่ำเสมอ',
        'คลิปโซเชียลแนวตั้งที่จังหวะภาพตรงกับเสียง',
      ],
      workflowSteps: [
        { step: '01', title: 'วางโพสหลักของซิลูเอต', detail: 'กำหนดเฟรมเริ่มต้น จุดพีค และจุดหยุดพักก่อนใส่เอฟเฟกต์เสริม' },
        { step: '02', title: 'ปรับค่า Easing Profile', detail: 'เลือกเส้นโค้งให้การเคลื่อนไหวนุ่มนวลและมีน้ำหนักจริง' },
        { step: '03', title: 'ตรวจลูปและส่งออก', detail: 'ตรวจสอบรอยต่อเฟรม ความชัดของข้อความ และขนาดสำหรับมือถือ' },
      ],
      installationRequirements: ['สมัครสมาชิก Creator แล้วดาวน์โหลด ZIP จาก My Studio'],
      systemRequirements: ['ใช้งานได้กับ Blender, After Effects หรือสคริปต์ Three.js'],
      limitations: ['ไม่มีไฟล์วิดีโอ 4K สำเร็จรูปแนบในแพ็กเกจร่าง'],
      faq: [
        { question: 'ใช้ร่วมกับ Three.js บนเว็บไซต์ได้ไหม?', answer: 'ได้ ค่าการผ่อนแรงสามารถนำไปเขียนในลูป WebGL ได้ทันที' },
      ],
      license: 'ใช้งานสร้างผลงานเชิงพาณิชย์ของสมาชิกได้ ห้ามแจกจ่ายไฟล์ต้นฉบับซ้ำ',
      draftNotice: DRAFT_NOTICE,
    },
  },
  {
    slug: 'cinematic-space',
    numberCode: '03',
    name: 'Cinematic Space',
    categorySlug: 'cinematic-visuals',
    categoryLabel: 'ภาพยนตร์และงานภาพซินีมาติก',
    shortDescription:
      'คู่มือจัดแสงอวกาศ สัดส่วนดาวเคราะห์ และองค์ประกอบภาพสไตล์ภาพยนตร์สำหรับเทรลเลอร์และฉากเปิดเรื่อง',
    coverImage: '/src/assets/images/skill_cinematic_space_1797664078726.jpg',
    capabilities: [
      'การจัดสเกลวงโคจรและเส้นขอบฟ้าดาวเคราะห์',
      'แนวทางจัดแสงริมขอบจากดวงอาทิตย์',
      'ตารางคุมจังหวะฉากเปิดสำหรับเทรลเลอร์',
      'โทนสีคอนทราสต์สูงระดับโรงภาพยนตร์',
    ],
    compatibleTools: ['Blender', 'DaVinci Resolve', 'AI Video Workflows', 'AI Image Workflows'],
    difficulty: 'ปานกลาง',
    requiredPlanSlug: 'creator',
    requiredTierLevel: 1,
    tags: ['ภาพยนตร์และงานภาพซินีมาติก', 'Creator'],
    relatedSlugs: ['astra-animation', 'zelva-style', 'finn-maps'],
    mapX: 76,
    mapY: 22,
    isFeatured: true,
    featuredOrder: 3,
    popularityCount: 108,
    version: '1.0.0-draft',
    changelog: 'ฉบับร่างแรกพร้อมกฎองค์ประกอบภาพอวกาศและการคุมแสงริมขอบ',
    packageFileName: 'cinematic-space-playbook-draft.zip',
    trial: {
      enabled: false,
      durationDays: 0,
      accessLevel: 'member_only',
      downloadAllowance: 0,
      label: 'สำหรับสมาชิก Creator',
      summary: 'ปิดการทดลองฟรี (ทดลองฟรีเปิดเฉพาะ Skills Map เท่านั้น)',
    },
    docs: {
      overview:
        'Cinematic Space นำหลักการจัดภาพอวกาศแบบภาพยนตร์มาใช้โดยเน้นพื้นที่ว่างที่ทรงพลัง แสงอาทิตย์ตัดเส้นขอบฟ้า และซิลูเอตวัตถุที่ชัดเจน',
      whatYouCanCreate: [
        'ช็อตเปิดเรื่องแนวไซไฟและอวกาศระดับทีเซอร์',
        'ฉากหลังสำหรับชื่อเรื่องที่มีพื้นที่วางข้อความชัดเจน',
        'ชุดช็อตอวกาศที่มีโทนแสงและสีสม่ำเสมอทั้งคลิป',
        'ภาพโปสเตอร์โทนออบซิเดียนตัดแสงงาช้างอุ่น',
      ],
      workflowSteps: [
        { step: '01', title: 'วางจุดอ้างอิงสเกล', detail: 'วางวัตถุระยะหน้าตัดกับขอบฟ้าดาวเคราะห์เพื่อให้รับรู้ขนาดอันมหาศาล' },
        { step: '02', title: 'คุมทิศทางแสงหลัก', detail: 'ใช้แหล่งกำเนิดแสงเดียวตามเส้นขอบฟ้าเพื่อให้เงายังมีมิติ' },
        { step: '03', title: 'เกรดสีและตัดจังหวะ', detail: 'ส่งต่อให้ Zelva Style หรือสายงานตัดต่อเพื่อปรับจังหวะการเล่าเรื่อง' },
      ],
      installationRequirements: ['ดาวน์โหลดไฟล์ ZIP หลังสมัครสมาชิก Creator'],
      systemRequirements: ['จอภาพสีแม่นยำแนะนำสำหรับการตรวจเงาโทนมืด'],
      limitations: ['ไม่รวมไฟล์แคชจำลองขนาดใหญ่ (VDB/EXR)'],
      faq: [
        { question: 'ใช้กับโปรแกรมตัดต่อทั่วไปได้ไหม?', answer: 'ได้ แนวทางสีและองค์ประกอบใช้ได้กับทุก NLE และเครื่องมือ AI' },
      ],
      license: 'ใช้งานเชิงพาณิชย์สำหรับผลงานเรนเดอร์ของสมาชิกได้',
      draftNotice: DRAFT_NOTICE,
    },
  },
  {
    slug: 'finn-maps',
    numberCode: '04',
    name: 'Finn Maps',
    categorySlug: 'maps-geography',
    categoryLabel: 'แผนที่และภูมิศาสตร์',
    shortDescription:
      'แผนที่ภูมิประเทศ 3 มิติโทนเข้มและเส้นทางเล่าเรื่องสไตล์สารคดี สำหรับวิดีโออธิบายความรู้และเคสภูมิศาสตร์',
    coverImage: '/src/assets/images/skill_finn_maps_1797664079181.jpg',
    capabilities: [
      'การจัดลำดับชั้นความสูงภูมิประเทศสีเข้ม',
      'เส้นโค้งเดินทางและจังหวะเล่าเรื่อง',
      'มาตรฐานเส้นคอนทัวร์สีเงินคมชัด',
      'กฎการจัดวางป้ายชื่อให้สะอาดอ่านง่าย',
    ],
    compatibleTools: ['Blender', 'QGIS', 'After Effects', 'AI Image Workflows'],
    difficulty: 'เริ่มต้น',
    requiredPlanSlug: 'creator',
    requiredTierLevel: 1,
    tags: ['แผนที่และภูมิศาสตร์', 'Creator'],
    relatedSlugs: ['zelva-style', 'cinematic-space', 'skills-map'],
    mapX: 82,
    mapY: 54,
    isFeatured: true,
    featuredOrder: 4,
    popularityCount: 126,
    version: '1.0.0-draft',
    changelog: 'ฉบับร่างแรกครอบคลุมการออกแบบเส้นทางบนแผนที่โทนเข้ม',
    packageFileName: 'finn-maps-draft.zip',
    trial: {
      enabled: false,
      durationDays: 0,
      accessLevel: 'member_only',
      downloadAllowance: 0,
      label: 'สำหรับสมาชิก Creator',
      summary: 'ปิดการทดลองฟรี (ทดลองฟรีเปิดเฉพาะ Skills Map เท่านั้น)',
    },
    docs: {
      overview:
        'Finn Maps เปลี่ยนข้อมูลภูมิศาสตร์และเรื่องราวการเดินทางให้กลายเป็นแผนที่ 3 มิติโทนเข้มที่สวยสงบ โดยใช้เส้นโค้งสีเด่นเพียงเส้นเดียวเป็นตัวนำสายตา',
      whatYouCanCreate: [
        'แผนที่เส้นทางการบินและเส้นทางประวัติศาสตร์แนวสารคดี',
        'ภาพเปิดบทความภูมิศาสตร์และการวิเคราะห์เมือง',
        'ช็อตแพนกล้องตามเสียงบรรยายแบบเป็นลำดับ',
        'ภาพนำเสนอในงานวิจัยและเด็คพรีเซนเทชัน',
      ],
      workflowSteps: [
        { step: '01', title: 'ตัดขอบเขตพื้นที่สำคัญ', detail: 'เลือกเฉพาะพื้นที่ที่เกี่ยวกับเรื่องเล่าเพื่อไม่ให้แผนที่รกเกินไป' },
        { step: '02', title: 'ปรับสีเส้นคอนทัวร์', detail: 'คงพื้นภูมิประเทศเป็นสีเทาด้านและเน้นสีม่วง-มาเจนตาเฉพาะเส้นทางหลัก' },
        { step: '03', title: 'จับเวลาการเคลื่อนกล้อง', detail: 'ค้างมุมกว้างก่อนซูมตามเส้นทางโดยเชื่อมกับจังหวะบทจาก Zelva Style' },
      ],
      installationRequirements: ['ดาวน์โหลดไฟล์ ZIP หลังสมัครสมาชิก Creator'],
      systemRequirements: ['เบราว์เซอร์ทั่วไป และแนะนำ QGIS/Blender หากนำเข้าข้อมูลความสูงจริง'],
      limitations: ['ฉบับร่างไม่รวมไฟล์แผนที่ดาวเทียมหรือข้อมูล DEM ลิขสิทธิ์'],
      faq: [
        { question: 'มีข้อมูลแผนที่แถมในไฟล์ไหม?', answer: 'ไม่มี คู่มือนี้สอนโครงสร้างการเล่าเรื่องและสไตล์ภาพ โดยให้คุณนำเข้าข้อมูลที่มีสิทธิ์ใช้งานเอง' },
      ],
      license: 'ใช้งานเชิงพาณิชย์สำหรับวิดีโอและภาพที่สมาชิกผลิตได้',
      draftNotice: DRAFT_NOTICE,
    },
  },
  {
    slug: 'mechanical-watch',
    numberCode: '05',
    name: 'Mechanical Watch',
    categorySlug: 'mechanical-visualization',
    categoryLabel: 'วิศวกรรมและกลไก',
    shortDescription:
      'การจัดฉากมาโครนาฬิกาจักรกล การแยกชิ้นส่วนประกอบ และสูตรแสงสะท้อนโลหะขัดลายสำหรับงานสินค้าหรู',
    coverImage: '/src/assets/images/skill_mechanical_watch_1797664078570.jpg',
    capabilities: [
      'ตารางระยะห่างการแยกชิ้นส่วนประกอบ',
      'สูตรวัสดุ PBR ไทเทเนียม บรอนซ์ และกระจกแซฟไฟร์',
      'แผนผังซอฟต์บ็อกซ์ทรงยาวไล่เงาขอบโลหะ',
      'เช็กลิสต์กล้องมาโครระดับโฆษณา',
    ],
    compatibleTools: ['Blender', 'Three.js', 'KeyShot', 'AI Image Workflows'],
    difficulty: 'ขั้นสูง',
    requiredPlanSlug: 'pro_studio',
    requiredTierLevel: 2,
    tags: ['วิศวกรรมและกลไก', '3D และแอนิเมชัน', 'Pro Studio'],
    relatedSlugs: ['astra-anatomy', 'astra-animation'],
    mapX: 18,
    mapY: 66,
    isFeatured: true,
    featuredOrder: 5,
    popularityCount: 89,
    version: '1.0.0-draft',
    changelog: 'ฉบับร่างแรกพร้อมสูตรวัสดุ PBR และแผนผังแยกชิ้นส่วน',
    packageFileName: 'mechanical-watch-playbook-draft.zip',
    trial: {
      enabled: false,
      durationDays: 0,
      accessLevel: 'member_only',
      downloadAllowance: 0,
      label: 'สำหรับสมาชิก Pro Studio',
      summary: 'ปิดการทดลองฟรี (ทดลองฟรีเปิดเฉพาะ Skills Map เท่านั้น)',
    },
    docs: {
      overview:
        'Mechanical Watch สรุปเทคนิคถ่ายภาพและเรนเดอร์สินค้าความแม่นยำสูงให้เป็นคู่มือที่ทำซ้ำได้ ทั้งผิวโลหะขัดลาย กระจกใส และการจัดชั้นแยกส่วน',
      whatYouCanCreate: [
        'ภาพแคมเปญแยกชิ้นส่วนนาฬิกาและอุปกรณ์ฮาร์ดแวร์',
        'มุมหมุนสินค้า 360 องศาสำหรับหน้าเว็บไซต์',
        'บอร์ดเปรียบเทียบผิววัสดุไทเทเนียม บรอนซ์ และเหล็ก',
        'ลำดับภาพอธิบายการทำงานของกลไกทางวิศวกรรม',
      ],
      workflowSteps: [
        { step: '01', title: 'จัดเรียงแกนแยกชิ้นส่วน', detail: 'เรียงกระจก สะพานเฟือง และชุดกลไกให้อยู่บนแกนเดียวกันอย่างสมดุล' },
        { step: '02', title: 'ตั้งค่าความต่างของพื้นผิว', detail: 'สลับความหยาบและค่าความเป็นโลหะระหว่างฐานหินและเฟืองขัดเงา' },
        { step: '03', title: 'ปั้นเงาสะท้อนขอบเอียง', detail: 'วางการ์ดแสงยาวเพื่อลากเส้นไฮไลต์ตามสันโลหะโดยไม่จ้าเกินไป' },
      ],
      installationRequirements: ['อัปเกรดเป็น Pro Studio แล้วดาวน์โหลด ZIP ผ่าน My Studio'],
      systemRequirements: ['รองรับตัวเรนเดอร์ PBR เช่น Blender, KeyShot หรือ Three.js r160+'],
      limitations: ['ไม่มีไฟล์ CAD ลิขสิทธิ์ของแบรนด์นาฬิกาแนบมา'],
      faq: [
        { question: 'ใช้กับสินค้าอื่นที่ไม่ใช่นาฬิกาได้ไหม?', answer: 'ได้ นำไปใช้กับหูฟัง กล้อง และเครื่องมือวิศวกรรมได้ทั้งหมด' },
      ],
      license: 'ใช้งานเชิงพาณิชย์สำหรับผลงานเรนเดอร์ของสมาชิกได้',
      draftNotice: DRAFT_NOTICE,
    },
  },
  {
    slug: 'zelva-style',
    numberCode: '06',
    name: 'Zelva Style',
    categorySlug: 'storytelling',
    categoryLabel: 'การเล่าเรื่องและบทวิดีโอ',
    shortDescription:
      'โครงสร้างเปิดคลิป 3 วินาทีแรก บทพากย์คุมจังหวะ และคู่มือคุมโทนภาพเพื่อให้วิดีโอ AI มีสไตล์สตูดิโอเดียวกัน',
    coverImage: '/src/assets/images/skill_zelva_style_1797664079209.jpg',
    capabilities: [
      'สถาปัตยกรรม Hook เปิดคลิป 3 วินาทีแรก',
      'ชีตจับคู่ช็อตภาพกับจังหวะเสียงบรรยาย',
      'กรอบคุมโทนสีและคอนทราสต์ภาพ',
      'บรีฟเชื่อมโยงข้ามสกิลการผลิตทั้งหมด',
    ],
    compatibleTools: ['Script Editors', 'Notion', 'AI Video Workflows', 'DaVinci Resolve'],
    difficulty: 'เริ่มต้น',
    requiredPlanSlug: 'creator',
    requiredTierLevel: 1,
    tags: ['การเล่าเรื่องและบทวิดีโอ', 'การตัดต่อวิดีโอและแอนิเมชัน', 'Creator'],
    relatedSlugs: ['finn-maps', 'cinematic-space', 'animation-storytelling', 'skills-map'],
    mapX: 52,
    mapY: 82,
    isFeatured: true,
    featuredOrder: 6,
    popularityCount: 118,
    version: '1.0.0-draft',
    changelog: 'ฉบับร่างแรกพร้อมเทมเพลต Hook และคู่มือจังหวะภาพ',
    packageFileName: 'zelva-style-kit-draft.zip',
    trial: {
      enabled: false,
      durationDays: 0,
      accessLevel: 'member_only',
      downloadAllowance: 0,
      label: 'สำหรับสมาชิก Creator',
      summary: 'ปิดการทดลองฟรี (ทดลองฟรีเปิดเฉพาะ Skills Map เท่านั้น)',
    },
    docs: {
      overview:
        'Zelva Style ทำหน้าที่เป็นแกนกลางด้านการเล่าเรื่อง เชื่อม Hook บทบรรยาย และจังหวะภาพเข้าด้วยกันเพื่อให้วิดีโอจากทุกทักษะดูเป็นงานจากสตูดิโอเดียวกัน',
      whatYouCanCreate: [
        'สคริปต์วิดีโอสั้นและสารคดีที่ดึงความสนใจตั้งแต่ต้น',
        'บรีฟศิลปกรรมคุมสี ฟอนต์ และอารมณ์ภาพ',
        'ช็อตเปิดเรื่องที่คมชัดโดยไม่พึ่งคำพูดเกินจริง',
        'เทมเพลตการผลิตรายตอนสำหรับช่องคอนเทนต์',
      ],
      workflowSteps: [
        { step: '01', title: 'เขียน Hook คู่กับภาพ', detail: 'จับคู่คำถามสำคัญกับภาพตัดคอนทราสต์ใน 3 วินาทีแรก' },
        { step: '02', title: 'จัดจังหวะความหนาแน่น', detail: 'สลับช็อตข้อมูลกับช็อตพักสายตาจาก Finn Maps หรือ Cinematic Space' },
        { step: '03', title: 'ล็อกสไตล์ก่อนเรนเดอร์', detail: 'กำหนดข้อจำกัดสีและตัวอักษรให้คงที่ตลอดทั้งโปรเจกต์' },
      ],
      installationRequirements: ['ดาวน์โหลดไฟล์ ZIP หลังสมัครสมาชิก Creator'],
      systemRequirements: ['ใช้งานได้กับโปรแกรมเขียนบทและตัดต่อทุกชนิด'],
      limitations: ['ไม่รวมเพลงหรือฟอนต์ที่มีลิขสิทธิ์บุคคลที่สาม'],
      faq: [
        { question: 'ทำงานร่วมกับสกิลตัดต่อใหม่อย่างไร?', answer: 'ใช้เป็นต้นน้ำวางบทและจังหวะก่อนส่งต่อให้ Animation & Storytelling, Roblox 3D หรือ 2D Animation' },
      ],
      license: 'ใช้งานเชิงพาณิชย์สำหรับบทและวิดีโอของสมาชิกได้',
      draftNotice: DRAFT_NOTICE,
    },
  },
  // ---- NEW VIDEO EDITING & ANIMATION SKILLS ----
  {
    slug: 'animation-storytelling',
    numberCode: '07',
    name: 'Animation & Storytelling Skills',
    categorySlug: 'video-editing',
    categoryLabel: 'การตัดต่อวิดีโอและแอนิเมชัน',
    shortDescription:
      'ชุดทักษะรวมการเล่าเรื่อง แอนิเมชัน และการตัดต่อวิดีโออัตโนมัติ เชื่อมต่อบท สตอรีบอร์ด เสียงพากย์ ซับไตเติล และ FFmpeg สู่ไฟล์ MP4',
    coverImage: '/src/assets/images/skill_zelva_style_1797664079209.jpg',
    capabilities: [
      'บูรณาการสกิลเล่าเรื่อง สตอรีบอร์ด และตัดต่ออัตโนมัติ',
      'ซิงค์เสียงพากย์ ดนตรีประกอบ และซับไตเติล',
      'รองรับวิดีโอโฆษณา สารคดี และคลิปสั้น TikTok/Reels',
      'เชื่อมต่อ Video Director และ FFmpeg Post-Production',
    ],
    compatibleTools: ['Claude Code', 'HyperFrames', 'OpenMontage', 'FFmpeg'],
    difficulty: 'ปานกลาง',
    requiredPlanSlug: 'creator',
    requiredTierLevel: 1,
    tags: ['การตัดต่อวิดีโอและแอนิเมชัน', 'การเล่าเรื่องและบทวิดีโอ', 'Creator'],
    relatedSlugs: ['zelva-style', 'roblox-3d', '2d-animation', 'claude-animation-skills', 'skills-map'],
    mapX: 35,
    mapY: 44,
    isFeatured: false,
    featuredOrder: 7,
    popularityCount: 142,
    version: '1.0.0-draft',
    changelog: 'เพิ่มทักษะสายตัดต่อและเล่าเรื่อง เชื่อมต่อระบบ Unified AI Video Skills Studio',
    packageFileName: 'animation-storytelling-skills-draft.zip',
    trial: {
      enabled: false,
      durationDays: 0,
      accessLevel: 'member_only',
      downloadAllowance: 0,
      label: 'สำหรับสมาชิก Creator',
      summary: 'ปิดการทดลองฟรี (ทดลองฟรีเปิดเฉพาะ Skills Map เท่านั้น)',
    },
    docs: {
      overview:
        'Animation & Storytelling Skills รวบรวมแนวทางจาก AI Video Skill, Story Animator, OpenMontage และ Claude Video Studio เพื่อวางโครงสร้างการตัดต่อวิดีโอแบบครบวงจรตั้งแต่คิดบทจนส่งออก MP4',
      whatYouCanCreate: [
        'วิดีโอสารคดี ชีวประวัติ และสื่อการสอนมีเสียงบรรยาย',
        'คลิปโฆษณาสินค้าและคอนเทนต์สั้นแนวตั้ง 9:16',
        'งานมอนทาจที่ตัดจังหวะภาพ ซาวด์เอฟเฟกต์ และซับไตเติลอัตโนมัติ',
        'เวิร์กโฟลว์กลางสำหรับเชื่อมกับ Video Director ใน Claude Code',
      ],
      workflowSteps: [
        { step: '01', title: 'รับไอเดียและสร้างสคริปต์', detail: 'Video Director วิเคราะห์รูปแบบวิดีโอแล้วเลือกสายงาน documentary หรือ commercial' },
        { step: '02', title: 'จัดสตอรีบอร์ดและเสียง', detail: 'เตรียมฉาก ภาพประกอบ เสียงพากย์ ดนตรี และซับไตเติลให้สอดคล้องกัน' },
        { step: '03', title: 'ตัดต่อและส่งออกด้วย FFmpeg', detail: 'ปรับความดังเสียง ตัดช่วงเงียบ ปรับสัดส่วน และตรวจสอบคุณภาพก่อนส่งออก MP4' },
      ],
      installationRequirements: [
        'สมัครสมาชิก Creator เพื่อดาวน์โหลดคู่มือและไฟล์ SKILL.md ฉบับร่าง',
        'อ่านคู่มือติดตั้ง Windows (PowerShell) และรายการ repo ในหน้า Video Studio',
      ],
      systemRequirements: ['Windows PowerShell / VS Code, Node.js, Git และ FFmpeg (สำหรับรันเอนจินในเครื่อง)'],
      limitations: ['ฉบับร่างในเว็บเป็นพิมพ์เขียวการเชื่อมต่อ ต้องโคลนและทดสอบ repo ต้นทางในเครื่องผู้ใช้จริง'],
      faq: [
        { question: 'มีรวมการตัดต่อด้วย FFmpeg หรือไม่?', answer: 'มี ออกแบบให้ใช้ FFmpeg Skill เป็นเลเยอร์หลังการผลิตสำหรับตัด เชื่อม ปรับเสียง และใส่ซับไตเติล' },
      ],
      license: 'อ้างอิงสิทธิ์ตามสัญญาอนุญาตต้นทางของแต่ละ repository (ดูตาราง License Audit ในหน้า Video Studio)',
      draftNotice: DRAFT_NOTICE,
    },
  },
  {
    slug: 'roblox-3d',
    numberCode: '08',
    name: 'Roblox 3D',
    categorySlug: 'video-editing',
    categoryLabel: 'การตัดต่อวิดีโอและแอนิเมชัน',
    shortDescription:
      'สายการผลิตวิดีโอเล่าเรื่องสไตล์ Roblox 3D ตัวละครการ์ตูน 3 มิติ ฉากเมือง ตัดต่อคลิปสั้น TikTok/Reels พร้อมเสียงและซับไตเติล',
    coverImage: '/src/assets/images/skill_astra_animation_1797664078870.jpg',
    capabilities: [
      'เล่าเรื่องสไตล์ Roblox และการ์ตูน 3 มิติ',
      'คุมความสม่ำเสมอของตัวละครและฉาก',
      'ซิงค์เสียงพากย์ ซาวด์เอฟเฟกต์ และซับไตเติล',
      'ส่งออกแนวตั้ง 9:16 พร้อมคำสั่ง /roblox-video',
    ],
    compatibleTools: ['Claude Code', 'Roblox Reels Skill', 'HyperFrames', 'FFmpeg'],
    difficulty: 'ปานกลาง',
    requiredPlanSlug: 'creator',
    requiredTierLevel: 1,
    tags: ['การตัดต่อวิดีโอและแอนิเมชัน', '3D และแอนิเมชัน', 'Creator'],
    relatedSlugs: ['animation-storytelling', '2d-animation', 'claude-animation-skills'],
    mapX: 66,
    mapY: 38,
    isFeatured: false,
    featuredOrder: 8,
    popularityCount: 158,
    version: '1.0.0-draft',
    changelog: 'เพิ่มแพ็กเกจ Roblox 3D สำหรับสายงาน Roblox Video Factory (/roblox-video)',
    packageFileName: 'roblox-3d-workflow-draft.zip',
    trial: {
      enabled: false,
      durationDays: 0,
      accessLevel: 'member_only',
      downloadAllowance: 0,
      label: 'สำหรับสมาชิก Creator',
      summary: 'ปิดการทดลองฟรี (ทดลองฟรีเปิดเฉพาะ Skills Map เท่านั้น)',
    },
    docs: {
      overview:
        'Roblox 3D ออกแบบเป็นแพ็กเกจสายการผลิตอิสระ (Roblox Video Factory) โดยอ้างอิงความสามารถจาก roblox-reels-skill และเชื่อมกับระบบเสียงและการเรนเดอร์กลางของ Studio',
      whatYouCanCreate: [
        'วิดีโอสั้นคอมเมดี้และดราม่าสไตล์ตัวละคร Roblox',
        'คลิปเล่าเรื่องแนวตั้ง 9:16 สำหรับ TikTok, Reels และ Shorts',
        'ฉากการ์ตูน 3D และคัตเอาต์ 2D สไตล์เกมบล็อก',
        'ซีรีส์ตัวละครต่อเนื่องที่มีการคุมดีไซน์คงที่',
      ],
      workflowSteps: [
        { step: '01', title: 'วางพล็อตและแยกฉาก', detail: 'เรียกคำสั่ง /roblox-video เพื่อสร้างบทและลำดับช็อตพร้อมบทพูด' },
        { step: '02', title: 'สร้างตัวละครและแอนิเมชัน', detail: 'กำหนดความสม่ำเสมอของตัวละคร มุมกล้อง และเอฟเฟกต์เสียงประกอบ' },
        { step: '03', title: 'เรนเดอร์และใส่ซับไตเติล', detail: 'ส่งต่อผ่านเอนจินภาพและ FFmpeg เพื่อส่งออกเป็นไฟล์ MP4 แนวตั้ง 1080×1920' },
      ],
      installationRequirements: ['ดาวน์โหลดไฟล์ ZIP หลังสมัครสมาชิก Creator และดูขั้นตอนติดตั้ง repo ในหน้า Video Studio'],
      systemRequirements: ['Node.js, Git, FFmpeg และเอนจินเรนเดอร์ตามรายละเอียดของ upstream repository'],
      limitations: ['ต้องตรวจสอบสิทธิ์การใช้โมเดล เสียง และทรัพย์สินที่คล้ายแบรนด์เกมก่อนนำไปใช้เชิงพาณิชย์'],
      faq: [
        { question: 'คำสั่งเรียกใช้งานคืออะไร?', answer: 'ใช้คำสั่ง /roblox-video ในโครงสร้าง Unified AI Video Skills Studio' },
      ],
      license: 'โปรดตรวจสอบสัญญาอนุญาตของ roblox-reels-skill และสิทธิ์การใช้งานทรัพย์สินเชิงพาณิชย์ก่อนเผยแพร่',
      draftNotice: DRAFT_NOTICE,
    },
  },
  {
    slug: '2d-animation',
    numberCode: '09',
    name: '2D Animation',
    categorySlug: 'video-editing',
    categoryLabel: 'การตัดต่อวิดีโอและแอนิเมชัน',
    shortDescription:
      'แอนิเมชัน 2 มิติแบบ Procedural, ตัวละคร 2D ในฉาก 3D, งาน Stickman และหนังสั้นแนว Storybook พร้อมดนตรีและเสียงพากย์',
    coverImage: '/src/assets/images/skill_cinematic_space_1797664078726.jpg',
    capabilities: [
      'แอนิเมชัน 2D แบบ Procedural และ SVG',
      'จุดอนุมัติบท สไตล์ภาพ และสตอรีบอร์ดเป็นขั้นตอน',
      'รองรับลูกผสมตัวละคร 2D บนฉาก 3D (Three.js)',
      'ซิงค์เสียงบรรยาย ดนตรี และจังหวะเปลี่ยนฉาก',
    ],
    compatibleTools: ['Claude Code', 'Animation Agent Skill', 'Story Animator', 'FFmpeg'],
    difficulty: 'เริ่มต้น',
    requiredPlanSlug: 'creator',
    requiredTierLevel: 1,
    tags: ['การตัดต่อวิดีโอและแอนิเมชัน', 'การเล่าเรื่องและบทวิดีโอ', 'Creator'],
    relatedSlugs: ['animation-storytelling', 'claude-animation-skills', 'roblox-3d'],
    mapX: 36,
    mapY: 70,
    isFeatured: false,
    featuredOrder: 9,
    popularityCount: 131,
    version: '1.0.0-draft',
    changelog: 'เพิ่มแพ็กเกจ 2D Animation สำหรับสายงาน hybrid-animation และ stickman-video',
    packageFileName: '2d-animation-workflow-draft.zip',
    trial: {
      enabled: false,
      durationDays: 0,
      accessLevel: 'member_only',
      downloadAllowance: 0,
      label: 'สำหรับสมาชิก Creator',
      summary: 'ปิดการทดลองฟรี (ทดลองฟรีเปิดเฉพาะ Skills Map เท่านั้น)',
    },
    docs: {
      overview:
        '2D Animation รวมแนวทางจาก animation-agent-skill, story-animator และ claude-animated-shorts เพื่อสร้างหนังสั้น 2D, งาน Stickman และสื่ออธิบายที่ซิงค์เสียงอย่างแม่นยำ',
      whatYouCanCreate: [
        'หนังสั้นแอนิเมชัน 2 มิติพร้อมดนตรีประกอบ',
        'คลิปเล่าเรื่องสไตล์นิทาน (Storybook SVG Animation)',
        'งานลูกผสม 2D + 3D (/hybrid-animation)',
        'วิดีโออธิบายสไตล์ Stickman (/stickman-video)',
      ],
      workflowSteps: [
        { step: '01', title: 'อนุมัติบทและสไตล์ภาพ', detail: 'ใช้ระบบ Story Approval และ Visual Style Approval ก่อนเริ่มทำช็อตจริง' },
        { step: '02', title: 'สร้างฉาก SVG หรือ 2D+3D', detail: 'ประกอบเลเยอร์ตัวละครและฉากหลังพร้อมมุมกล้องที่เคลื่อนไหวลื่นไหล' },
        { step: '03', title: 'รวมเสียงและเรนเดอร์', detail: 'ซิงค์เสียงพากย์ เพลง และซับไตเติลผ่าน HyperFrames และ FFmpeg' },
      ],
      installationRequirements: ['ดาวน์โหลดไฟล์คู่มือ ZIP หลังสมัครสมาชิก Creator'],
      systemRequirements: ['Node.js, FFmpeg และเอนจิน HTML/CSS/JS หรือ Three.js ตามสไตล์ที่เลือก'],
      limitations: ['หากใช้ Remotion ในบาง repo กรุณาตรวจสอบเงื่อนไขใบอนุญาตเชิงพาณิชย์ของ Remotion'],
      faq: [
        { question: 'เหมาะกับมือใหม่ไหม?', answer: 'เหมาะมาก เพราะมีขั้นตอนตรวจอนุมัติทีละเฟสและรองรับสไตล์ 2D/Stickman ที่ปรับแก้ได้ง่าย' },
      ],
      license: 'โปรดตรวจสอบเงื่อนไขสิทธิ์ใช้งานของ upstream repos และไลบรารีเรนเดอร์ก่อนใช้เชิงพาณิชย์',
      draftNotice: DRAFT_NOTICE,
    },
  },
  {
    slug: 'claude-animation-skills',
    numberCode: '10',
    name: 'Claude Animation Skills',
    categorySlug: 'video-editing',
    categoryLabel: 'การตัดต่อวิดีโอและแอนิเมชัน',
    shortDescription:
      'ชุดสกิลแอนิเมชันเฉพาะทางครบสไตล์สำหรับ Claude Code — ทั้งการ์ตูน 3D, Low-poly, Voxel, อวกาศ, แผนที่เส้นทาง, Exploded View และกราฟข้อมูล',
    coverImage: '/src/assets/images/skill_mechanical_watch_1797664078570.jpg',
    capabilities: [
      'การ์ตูนอธิบาย 3D, Low-poly และ Minecraft Voxel',
      'แอนิเมชันกราฟข้อมูล อินโฟกราฟิก และตัวอักษรเคลื่อนไหว',
      'แผนที่เส้นทาง อวกาศ และภาพแยกชิ้นส่วน (Exploded View)',
      'ทำงานร่วมกับ /motion-graphics และ /hybrid-animation',
    ],
    compatibleTools: ['Claude Code', 'HyperFrames', 'GiveMotion', 'FFmpeg'],
    difficulty: 'ขั้นสูง',
    requiredPlanSlug: 'pro_studio',
    requiredTierLevel: 2,
    tags: ['การตัดต่อวิดีโอและแอนิเมชัน', '3D และแอนิเมชัน', 'Pro Studio'],
    relatedSlugs: ['animation-storytelling', '2d-animation', 'roblox-3d', 'skills-map'],
    mapX: 68,
    mapY: 72,
    isFeatured: false,
    featuredOrder: 10,
    popularityCount: 164,
    version: '1.0.0-draft',
    changelog: 'เพิ่มแพ็กเกจ Claude Animation Skills เชื่อมต่อคลังสกิลแอนิเมชันเฉพาะทางทั้งหมด',
    packageFileName: 'claude-animation-skills-draft.zip',
    trial: {
      enabled: false,
      durationDays: 0,
      accessLevel: 'member_only',
      downloadAllowance: 0,
      label: 'สำหรับสมาชิก Pro Studio',
      summary: 'ปิดการทดลองฟรี (ทดลองฟรีเปิดเฉพาะ Skills Map เท่านั้น)',
    },
    docs: {
      overview:
        'Claude Animation Skills รวบรวมคลังทักษะแอนิเมชันเฉพาะทางจาก artemnovitckii/claude-animation-skills เพื่อใช้เรียกผ่านตัวกำกับกลาง (Video Director) ในระบบ Unified AI Video Skills Studio',
      whatYouCanCreate: [
        'วิดีโออธิบายการ์ตูน 3D และ Low-poly',
        'แอนิเมชันสไตล์ Minecraft Voxel และ Stick Figure',
        'กราฟข้อมูลเคลื่อนไหว โมชันกราฟิก และโลโก้',
        'ฉากอวกาศ แผนที่เส้นทาง และภาพแยกชิ้นส่วนเครื่องจักร',
      ],
      workflowSteps: [
        { step: '01', title: 'เลือกรูปแบบแอนิเมชันผ่าน Registry', detail: 'ให้ Video Director ดึงเฉพาะสกิลที่ตรงกับคำสั่งโดยไม่รันทุกตัวพร้อมกัน' },
        { step: '02', title: 'ส่งต่อไปยัง HyperFrames หรือ GiveMotion', detail: 'เรนเดอร์องค์ประกอบ HTML/CSS/JS, GSAP หรือ Three.js เป็นลำดับเฟรม' },
        { step: '03', title: 'ตรวจสอบคุณภาพและส่งออก MP4', detail: 'ตรวจความละเอียด เฟรมเรต เสียง และซับไตเติลผ่าน FFmpeg Skill' },
      ],
      installationRequirements: ['อัปเกรดเป็น Pro Studio เพื่อดาวน์โหลดชุดพิมพ์เขียวและตัวเชื่อม Registry'],
      systemRequirements: ['Claude Code, Node.js, Git, FFmpeg และ Browser Automation ที่เข้ากันได้กับ HyperFrames/GiveMotion'],
      limitations: ['ฉบับร่างนี้ไม่ได้รันการโคลนหรือเรนเดอร์ไฟล์ MP4 จริงบนเซิร์ฟเวอร์เว็บนี้'],
      faq: [
        { question: 'เชื่อมต่อกับ Motion Graphics Factory ได้หรือไม่?', answer: 'ได้ เป็นองค์ประกอบหลักของคำสั่ง /motion-graphics และ /hybrid-animation' },
      ],
      license: 'โปรดตรวจสอบสัญญาอนุญาต ฟอนต์ และทรัพยากรเสริมใน repository ต้นทางก่อนนำไปทำเป็น SaaS เชิงพาณิชย์',
      draftNotice: DRAFT_NOTICE,
    },
  },
];

export const SEED_SHOWCASE = [
  {
    title: 'การศึกษาโครงสร้างทรวงอกแก้วโปร่งแสง',
    category: 'ภาพจำลองเชิงวิทยาศาสตร์',
    skillSlug: 'astra-anatomy',
    imageUrl: '/src/assets/images/skill_astra_anatomy_1797664076869.jpg',
    caption: 'ตัวอย่างการศึกษาคอนทราสต์กระจกโปร่งแสงและเส้นใยภายในบนฉากสตูดิโอเข้ม',
    note: 'ภาพสาธิตของสตูดิโอ — ไม่ใช่งานลูกค้าจริง',
    sortOrder: 1,
  },
  {
    title: 'การทดสอบส่วนโค้งการเคลื่อนไหว 3D',
    category: '3D และแอนิเมชัน',
    skillSlug: 'astra-animation',
    imageUrl: '/src/assets/images/skill_astra_animation_1797664078870.jpg',
    caption: 'สาธิตการวางท่าหุ่นอะลูมิเนียมขัดเงาคู่กับเส้นโค้งแสงฟรอสต์',
    note: 'ภาพสาธิตของสตูดิโอ — ไม่ใช่งานลูกค้าจริง',
    sortOrder: 2,
  },
  {
    title: 'ช็อตขอบฟ้าสถานีวงโคจรอวกาศ',
    category: 'ภาพยนตร์และงานภาพซินีมาติก',
    skillSlug: 'cinematic-space',
    imageUrl: '/src/assets/images/skill_cinematic_space_1797664078726.jpg',
    caption: 'สาธิตการจัดแสงริมขอบดวงอาทิตย์ตัดกับพื้นที่ว่างสีดำเข้ม',
    note: 'ภาพสาธิตของสตูดิโอ — ไม่ใช่งานลูกค้าจริง',
    sortOrder: 3,
  },
  {
    title: 'แผนที่ภูมิประเทศโทนเข้มและเส้นทาง',
    category: 'แผนที่และภูมิศาสตร์',
    skillSlug: 'finn-maps',
    imageUrl: '/src/assets/images/skill_finn_maps_1797664079181.jpg',
    caption: 'สาธิตการเน้นเส้นทางสีเด่นเพียงเส้นเดียวบนพื้นภูมิประเทศสีเทาด้าน',
    note: 'ภาพสาธิตของสตูดิโอ — ไม่ใช่งานลูกค้าจริง',
    sortOrder: 4,
  },
  {
    title: 'การจัดฉากแยกชิ้นส่วนนาฬิกาจักรกล',
    category: 'วิศวกรรมและกลไก',
    skillSlug: 'mechanical-watch',
    imageUrl: '/src/assets/images/skill_mechanical_watch_1797664078570.jpg',
    caption: 'สาธิตแสงสะท้อนซอฟต์บ็อกซ์บนสะพานไทเทเนียม แซฟไฟร์ และเฟืองบรอนซ์',
    note: 'ภาพสาธิตของสตูดิโอ — ไม่ใช่งานลูกค้าจริง',
    sortOrder: 5,
  },
  {
    title: 'เฟรมจัดทิศทางภาพและสไตล์การเล่าเรื่อง',
    category: 'การเล่าเรื่องและบทวิดีโอ',
    skillSlug: 'zelva-style',
    imageUrl: '/src/assets/images/skill_zelva_style_1797664079209.jpg',
    caption: 'สาธิตองค์ประกอบแผ่นอะคริลิกโปร่งใสและแสงหักเหโทนม่วงมาเจนตา',
    note: 'ภาพสาธิตของสตูดิโอ — ไม่ใช่งานลูกค้าจริง',
    sortOrder: 6,
  },
];

export const SEED_FAQS = [
  {
    question: 'AI Skill บน develop sitez - ai dea for u คืออะไร?',
    answer:
      'คือคู่มือและแพ็กเกจเวิร์กโฟลว์การผลิตงานสร้างสรรค์แบบเป็นระบบ ครอบคลุมตั้งแต่การคิดบท การจัดองค์ประกอบ การทำแอนิเมชัน ไปจนถึงการตัดต่อวิดีโอและส่งออกไฟล์ MP4',
    sortOrder: 1,
  },
  {
    question: 'ทักษะไหนที่สามารถทดลองใช้ฟรีได้?',
    answer:
      'เปิดให้ทดลองฟรีเฉพาะ Skills Map (แผนที่ทักษะ) เพียง 1 สกิลเท่านั้น เพื่อใช้สำรวจและวางแผนการเชื่อมโยงเวิร์กโฟลว์ทั้งหมด ส่วนทักษะสายผลิตอื่นและทักษะตัดต่อใหม่จะต้องใช้สมาชิก Creator หรือ Pro Studio',
    sortOrder: 2,
  },
  {
    question: 'เพิ่มทักษะการตัดต่อและแอนิเมชันใหม่อะไรบ้าง?',
    answer:
      'เพิ่มครบทั้ง 4 ชุด ได้แก่ Animation & Storytelling Skills, Roblox 3D, 2D Animation และ Claude Animation Skills พร้อมหน้าคู่มือระบบ Unified AI Video Skills Studio แบบโต้ตอบเป็นภาษาไทยทั้งหมด',
    sortOrder: 3,
  },
  {
    question: 'ติดตั้งและใช้งานแพ็กเกจทักษะอย่างไร?',
    answer:
      'สมัครสมาชิกหรือทดลองใช้ Skills Map ฟรี แล้วไปที่หน้า My Studio → ดาวน์โหลด เพื่อรับลิงก์ไฟล์ ZIP แบบลงนามจำกัดเวลา พร้อมอ่านขั้นตอนติดตั้งสำหรับ Windows PowerShell ได้ในหน้า Video Studio',
    sortOrder: 4,
  },
  {
    question: 'ความต่างระหว่างแพ็กเกจ Creator และ Pro Studio คืออะไร?',
    answer:
      'Creator (299 บาท/เดือน) ปลดล็อกทักษะหลักรวมถึง Animation & Storytelling, Roblox 3D และ 2D Animation ส่วน Pro Studio (599 บาท/เดือน) เพิ่ม Astra Anatomy, Mechanical Watch และ Claude Animation Skills พร้อมโควต้าดาวน์โหลดสูงกว่า',
    sortOrder: 5,
  },
  {
    question: 'สามารถยกเลิกสมาชิกได้ตลอดเวลาหรือไม่?',
    answer:
      'ได้ เมื่อเชื่อมต่อคีย์ Stripe Billing แล้ว คุณสามารถกดยกเลิกได้จากหน้า My Studio → การชำระเงิน โดยสิทธิ์การใช้งานจะคงอยู่จนถึงสิ้นสุดรอบบิลปัจจุบัน',
    sortOrder: 6,
  },
];
