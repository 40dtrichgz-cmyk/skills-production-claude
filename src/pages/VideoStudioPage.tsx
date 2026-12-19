import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckSquare,
  Copy,
  ExternalLink,
  Film,
  FolderTree,
  GitBranch,
  Info,
  ShieldAlert,
  Terminal,
  Workflow,
} from 'lucide-react';
import {
  MVP_PHASES,
  PIPELINE_STAGES,
  QA_CHECKLIST,
  STUDIO_REPOS,
  STUDIO_WORKFLOWS,
  type WorkflowPackage,
} from '../data/videoStudioThai';
import { useApp } from '../context/AppContext';

type StudioSectionTab = 'workflows' | 'repos' | 'director' | 'setup' | 'qa';

export function VideoStudioPage() {
  const { pushToast, navigate } = useApp();
  const [tab, setTab] = useState<StudioSectionTab>('workflows');
  const [repoGroup, setRepoGroup] = useState<'all' | 'animation_storytelling' | 'production_engine'>('all');
  const [selectedWorkflowId, setSelectedWorkflowId] = useState<string>('roblox');
  const [ideaInput, setIdeaInput] = useState<string>('สร้างวิดีโอตลกสไตล์ Roblox เกี่ยวกับตัวละครที่อยู่ดีๆ ก็รวยขึ้นมาภายในวันเดียว');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const selectedWorkflow: WorkflowPackage = useMemo(
    () => STUDIO_WORKFLOWS.find((w) => w.id === selectedWorkflowId) ?? STUDIO_WORKFLOWS[0],
    [selectedWorkflowId],
  );

  const filteredRepos = useMemo(() => {
    if (repoGroup === 'all') return STUDIO_REPOS;
    return STUDIO_REPOS.filter((r) => r.group === repoGroup);
  }, [repoGroup]);

  // Simple client-side routing preview matching /video-director rules
  const routedPreview = useMemo(() => {
    const text = ideaInput.toLowerCase();
    if (text.includes('roblox') || text.includes('โรบล็อก')) return STUDIO_WORKFLOWS[0];
    if (text.includes('2d') || text.includes('3d') || text.includes('ลูกผสม')) return STUDIO_WORKFLOWS[1];
    if (text.includes('สารคดี') || text.includes('ประวัติ') || text.includes('leonardo') || text.includes('documentary')) return STUDIO_WORKFLOWS[2];
    if (text.includes('stickman') || text.includes('สติกแมน') || text.includes('อธิบาย')) return STUDIO_WORKFLOWS[3];
    if (text.includes('โฆษณา') || text.includes('ร้านอาหาร') || text.includes('สินค้า') || text.includes('commercial')) return STUDIO_WORKFLOWS[4];
    if (text.includes('กราฟ') || text.includes('อินโฟ') || text.includes('โลโก้') || text.includes('motion')) return STUDIO_WORKFLOWS[5];
    return selectedWorkflow;
  }, [ideaInput, selectedWorkflow]);

  const sampleJson = useMemo(
    () =>
      JSON.stringify(
        {
          project_name: 'ตัวอย่างวิดีโอ AI Studio',
          workflow: routedPreview.command.replace('/', ''),
          topic: ideaInput.trim() || routedPreview.examplePrompt,
          language: 'th',
          duration_seconds: routedPreview.durationSec,
          aspect_ratio: routedPreview.aspectRatio,
          resolution: routedPreview.resolution,
          platform: ['TikTok', 'Instagram Reels', 'Facebook Reels'],
          visual_style: routedPreview.visualStyle,
          voiceover: true,
          subtitles: true,
          background_music: true,
          sound_effects: true,
          quality_mode: 'balanced',
        },
        null,
        2,
      ),
    [ideaInput, routedPreview],
  );

  const windowsCheckScript = `node -v
npm.cmd -v
git --version
python --version
ffmpeg -version`;

  const directoryTree = `unified-video-studio/
├── CLAUDE.md
├── README.md
├── package.json
├── .claude/
│   └── skills/
│       ├── video-director/SKILL.md
│       ├── roblox-video/SKILL.md
│       ├── hybrid-animation/SKILL.md
│       ├── documentary-video/SKILL.md
│       ├── stickman-video/SKILL.md
│       ├── commercial-video/SKILL.md
│       └── motion-graphics/SKILL.md
├── workflows/   (roblox, hybrid-animation, documentary, stickman, commercial, motion-graphics)
├── skills/      (registry, storytelling, animation, editing, audio, quality-assurance)
├── engines/     (hyperframes, givemotion, openmontage, ffmpeg)
├── integrations/(voice, image, video, audio)
├── projects/
├── renders/
├── tests/
└── docs/        (LICENSE_AUDIT.md, FINAL_IMPLEMENTATION_REPORT.md)`;

  const copyText = async (key: string, text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      pushToast(`คัดลอก${label}เรียบร้อยแล้ว`, 'success');
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      pushToast('ไม่สามารถคัดลอกได้อัตโนมัติ กรุณาเลือกข้อความแล้วกด Ctrl+C', 'error');
    }
  };

  const tabs: { id: StudioSectionTab; label: string; icon: typeof Workflow }[] = [
    { id: 'workflows', label: '6 สายงานผลิตวิดีโอ', icon: Workflow },
    { id: 'director', label: 'จำลอง Video Director', icon: Film },
    { id: 'repos', label: 'คลัง 11 Repositories', icon: GitBranch },
    { id: 'setup', label: 'โครงสร้าง & ติดตั้ง Windows', icon: Terminal },
    { id: 'qa', label: 'ตรวจสอบ QA & สิทธิ์ใช้งาน', icon: ShieldAlert },
  ];

  return (
    <div className="mx-auto max-w-[1360px] px-6 py-12 lg:px-10">
      {/* Header */}
      <div className="max-w-3xl">
        <p className="text-xs font-medium tracking-[0.12em] text-[#9299A3]">
          ส่วนช่วยเหลือและคู่มือสถาปัตยกรรม · Unified AI Video Skills Studio
        </p>
        <h1 className="mt-3 font-display text-4xl font-bold tracking-tight silver-headline sm:text-5xl">
          ศูนย์รวมระบบผลิตวิดีโอ AI ด้วย Claude Code
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#9299A3] sm:text-base">
          จัดวางรายละเอียดทั้งหมดเป็นภาษาไทยอย่างเข้าใจง่าย ครอบคลุม 11 คลังโค้ดต้นทาง 6 สายการผลิตวิดีโออิสระ ตัวกำกับกลาง <span className="font-mono text-[#D7E2EA]">/video-director</span> โครงสร้างโปรเจกต์ คำสั่งตรวจสอบบน Windows และแนวทางตรวจลิขสิทธิ์ก่อนต่อยอดเป็น SaaS
        </p>
      </div>

      {/* Honest Transparency Notice */}
      <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-500/25 bg-[#171512] px-5 py-3.5 text-xs leading-relaxed text-amber-100/90">
        <Info className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
        <span>
          <strong>หมายเหตุสำคัญ:</strong> หน้านี้เป็นคู่มือและเครื่องมือจำลองการออกแบบระบบภายในเว็บไซต์ เพื่อให้คุณดูโครงสร้างและคัดลอกคำสั่งไปติดตั้งในเครื่อง Windows / Claude Code ของคุณได้ง่ายขึ้น ยังไม่ได้โคลน repo ทั้ง 11 ตัวหรือเรนเดอร์ไฟล์ MP4 จริงบนเซิร์ฟเวอร์เว็บนี้
        </span>
      </div>

      {/* Section Navigation Tabs */}
      <div className="mt-8 flex flex-wrap gap-2 border-b border-white/[0.08] pb-5">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#7621B0] text-white'
                  : 'border border-white/[0.08] bg-[#121215] text-[#9299A3] hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: 6 WORKFLOW FACTORIES */}
      {tab === 'workflows' ? (
        <div className="mt-10 space-y-10">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {STUDIO_WORKFLOWS.map((wf) => (
              <article
                key={wf.id}
                className="flex flex-col rounded-2xl border border-white/[0.08] bg-[#121215] p-6 hover:border-white/[0.2] transition-colors"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono text-[#646973]">สายงาน {wf.code}</span>
                  <span className="text-[#BBCCD7]">
                    {wf.mvpPriority ? 'MVP เฟสแรก' : 'เฟสขยาย'}
                  </span>
                </div>

                <h2 className="mt-3 font-display text-xl font-bold text-white">{wf.name}</h2>
                <p className="text-xs text-[#9299A3] mt-0.5">{wf.thaiSubtitle}</p>

                <button
                  type="button"
                  onClick={() => void copyText(wf.id, wf.command, `คำสั่ง ${wf.command}`)}
                  className="mt-4 inline-flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#0C0C0C] px-3 py-2 font-mono text-xs text-[#D7E2EA] hover:border-[#B600A8] cursor-pointer"
                >
                  <span>{wf.command}</span>
                  {copiedKey === wf.id ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5 text-[#646973]" />}
                </button>

                <p className="mt-4 text-sm leading-relaxed text-[#9299A3]">{wf.summary}</p>

                <ul className="mt-4 space-y-1.5 text-xs text-[#D7E2EA]/90">
                  {wf.capabilities.map((c) => (
                    <li key={c}>
                      <span className="text-[#B600A8] mr-1.5" aria-hidden="true">–</span>
                      {c}
                    </li>
                  ))}
                </ul>

                <div className="mt-auto pt-5 border-t border-white/[0.06] mt-5 space-y-1.5 text-xs text-[#9299A3]">
                  <p>
                    <span className="text-[#646973]">เอนจิน:</span> {wf.engine}
                  </p>
                  <p>
                    <span className="text-[#646973]">สัดส่วนเริ่มต้น:</span>{' '}
                    <span className="font-mono tabular-nums text-[#D7E2EA]">{wf.aspectRatio} ({wf.resolution})</span>
                  </p>
                </div>
              </article>
            ))}
          </div>

          {/* Shared Production Pipeline */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-6 sm:p-8">
            <h2 className="font-display text-2xl font-bold text-white">ลำดับสายการผลิตร่วมกัน (Shared Production Pipeline)</h2>
            <p className="mt-1 text-sm text-[#9299A3]">
              ทุกสายงานใช้โครงสร้างกลางเดียวกัน แต่จะเรียกเฉพาะสกิลและเอนจินที่จำเป็นต่อคำขอนั้นเท่านั้น
            </p>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {PIPELINE_STAGES.map((st) => (
                <div key={st.step} className="rounded-xl border border-white/[0.08] bg-[#0C0C0C] p-4">
                  <span className="font-mono text-xs text-[#BBCCD7]">{st.step}</span>
                  <h3 className="mt-1 font-display text-base font-semibold text-white">{st.name}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#9299A3]">{st.detail}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Link to related marketplace skills */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#17171C] p-6">
            <div>
              <h3 className="font-display text-lg font-semibold text-white">
                ต้องการดูสกิลตัดต่อและแอนิเมชันที่เพิ่มในตลาด?
              </h3>
              <p className="text-sm text-[#9299A3] mt-0.5">
                ดู Animation & Storytelling Skills, Roblox 3D, 2D Animation และ Claude Animation Skills ได้ในหน้าสำรวจทักษะ
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('explore')}
              className="inline-flex items-center gap-2 rounded-lg bg-[#7621B0] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#8B29CC] cursor-pointer"
            >
              <span>ไปหน้าสำรวจทักษะ</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : null}

      {/* TAB 2: INTERACTIVE MASTER VIDEO DIRECTOR */}
      {tab === 'director' ? (
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-5 rounded-2xl border border-white/[0.08] bg-[#121215] p-6">
            <h2 className="font-display text-2xl font-bold text-white">ทดลองจำลองการเลือกสายงาน (/video-director)</h2>
            <p className="text-sm text-[#9299A3]">
              พิมพ์ไอเดียคลิปภาษาไทยหรืออังกฤษ ระบบจะแสดงตัวอย่างการจับคู่เวิร์กโฟลว์และสร้างโครงสร้าง JSON มาตรฐานให้คัดลอกไปใช้งานได้ทันที
            </p>

            <div>
              <label htmlFor="idea-input" className="block text-xs text-[#9299A3] mb-1.5">
                อธิบายไอเดียคลิปของคุณ
              </label>
              <textarea
                id="idea-input"
                rows={4}
                value={ideaInput}
                onChange={(e) => setIdeaInput(e.target.value)}
                className="w-full rounded-xl border border-white/[0.12] bg-[#0C0C0C] p-3.5 text-sm text-white focus:border-[#7621B0] focus:outline-none"
              />
            </div>

            <div>
              <p className="text-xs text-[#646973] mb-2">ตัวอย่างคำขอสำเร็จรูป (คลิกเพื่อลอง)</p>
              <div className="flex flex-wrap gap-2">
                {STUDIO_WORKFLOWS.map((wf) => (
                  <button
                    key={wf.id}
                    type="button"
                    onClick={() => {
                      setSelectedWorkflowId(wf.id);
                      setIdeaInput(wf.examplePrompt);
                    }}
                    className="rounded-md border border-white/10 bg-[#0C0C0C] px-3 py-1.5 text-xs text-[#D7E2EA] hover:border-[#B600A8] cursor-pointer"
                  >
                    {wf.command}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-[#7621B0]/40 bg-[#181320] p-4 space-y-2">
              <p className="text-xs text-[#BBCCD7]">เวิร์กโฟลว์ที่ Video Director แนะนำ</p>
              <p className="font-display text-xl font-bold text-white">
                {routedPreview.name} <span className="font-mono text-sm text-[#B600A8] ml-1">{routedPreview.command}</span>
              </p>
              <p className="text-xs text-[#D7E2EA]/85">สกิลที่เรียกใช้: {routedPreview.combines.join(' · ')}</p>
              <p className="text-xs text-[#9299A3]">เอนจิน: {routedPreview.engine}</p>
            </div>
          </div>

          <div className="lg:col-span-6 rounded-2xl border border-white/[0.08] bg-[#121215] p-6 flex flex-col">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h3 className="font-display text-lg font-semibold text-white">โครงสร้าง Input JSON มาตรฐาน</h3>
              <button
                type="button"
                onClick={() => void copyText('json', sampleJson, ' Input JSON')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/[0.06] cursor-pointer"
              >
                {copiedKey === 'json' ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                <span>คัดลอก JSON</span>
              </button>
            </div>
            <pre className="flex-1 overflow-x-auto rounded-xl border border-white/[0.06] bg-[#0C0C0C] p-4 font-mono text-xs leading-relaxed text-[#D7E2EA]">
              {sampleJson}
            </pre>
            <p className="mt-4 text-xs text-[#646973]">
              ผลลัพธ์ปลายทาง (Output) จะประกอบด้วยไฟล์ MP4, ไฟล์ซอร์สโปรเจกต์, สคริปต์, สตอรีบอร์ด, แอสเซท, ไฟล์เสียง, ซับไตเติล, ล็อกการเรนเดอร์ และรายงาน QA
            </p>
          </div>
        </div>
      ) : null}

      {/* TAB 3: 11 REPOSITORIES */}
      {tab === 'repos' ? (
        <div className="mt-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'all', label: 'ทั้งหมด (11 คลัง)' },
                { id: 'animation_storytelling', label: 'Animation & Storytelling (7)' },
                { id: 'production_engine', label: 'Video Production Engines (4)' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setRepoGroup(opt.id as typeof repoGroup)}
                  className={`rounded-md px-3.5 py-2 text-xs font-medium cursor-pointer ${
                    repoGroup === opt.id
                      ? 'bg-[#7621B0] text-white'
                      : 'border border-white/[0.08] bg-[#121215] text-[#9299A3] hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {filteredRepos.map((repo) => (
              <article key={repo.id} className="rounded-2xl border border-white/[0.08] bg-[#121215] p-6 flex flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#646973]">
                      {String(repo.id).padStart(2, '0')} · {repo.groupLabel}
                    </p>
                    <h3 className="mt-1 font-display text-xl font-bold text-white">{repo.name}</h3>
                  </div>
                  <a
                    href={repo.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-md border border-white/10 px-2.5 py-1 text-xs text-[#D7E2EA] hover:border-white/30 shrink-0"
                  >
                    <span>GitHub</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>

                <p className="mt-2.5 text-sm text-[#D7E2EA]/90">{repo.purpose}</p>
                <ul className="mt-3 space-y-1 text-xs text-[#9299A3]">
                  {repo.capabilities.map((cap) => (
                    <li key={cap}>– {cap}</li>
                  ))}
                </ul>

                <div className="mt-auto pt-4 mt-4 border-t border-white/[0.06] space-y-1 text-xs">
                  <p className="text-[#BBCCD7]">บทบาทใน Studio: {repo.roleInStudio}</p>
                  <p className="text-[#9299A3]">สถานะ: {repo.status}</p>
                  <p className="text-[#646973]">ลิขสิทธิ์: {repo.licenseNote}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      ) : null}

      {/* TAB 4: WINDOWS SETUP & PROJECT STRUCTURE */}
      {tab === 'setup' ? (
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6 rounded-2xl border border-white/[0.08] bg-[#121215] p-6 space-y-4">
            <div className="flex items-center gap-2 text-white">
              <FolderTree className="h-5 w-5 text-[#B600A8]" />
              <h2 className="font-display text-xl font-bold">โครงสร้างโฟลเดอร์แนะนำ (unified-video-studio)</h2>
            </div>
            <pre className="overflow-x-auto rounded-xl border border-white/[0.06] bg-[#0C0C0C] p-4 font-mono text-[11px] leading-relaxed text-[#D7E2EA]">
              {directoryTree}
            </pre>
            <p className="text-xs leading-relaxed text-[#9299A3]">
              หลักการสำคัญ: ใช้ตัวเชื่อม (adapter) และ Skill Registry อ้างอิงความสามารถของ repo ต้นทางแทนการคัดลอกโค้ดซ้ำ เพื่อรักษาสิทธิ์และอัปเดตเวอร์ชันได้ง่าย
            </p>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-6 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-xl font-bold text-white">คำสั่งตรวจสอบเครื่อง Windows (PowerShell)</h2>
                <button
                  type="button"
                  onClick={() => void copyText('ps', windowsCheckScript, 'คำสั่ง PowerShell')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-white hover:bg-white/[0.06] cursor-pointer"
                >
                  {copiedKey === 'ps' ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>คัดลอก</span>
                </button>
              </div>
              <pre className="overflow-x-auto rounded-xl border border-white/[0.06] bg-[#0C0C0C] p-4 font-mono text-xs leading-relaxed text-[#D7E2EA]">
                {windowsCheckScript}
              </pre>
              <p className="text-xs leading-relaxed text-[#9299A3]">
                แนะนำใช้ <span className="font-mono text-white">npm.cmd</span> แทน <span className="font-mono text-white">npm</span> หากนโยบาย PowerShell บล็อกสคริปต์ <span className="font-mono">npm.ps1</span> และควรตรวจสอบ Python, Browser Automation, การ์ดจอ (GPU) และ API Key ก่อนติดตั้งเอนจินจริง
              </p>
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-6 space-y-3">
              <h3 className="font-display text-lg font-semibold text-white">แผนดำเนินการ 6 เฟส (MVP Execution Strategy)</h3>
              <div className="space-y-3">
                {MVP_PHASES.map((p) => (
                  <div key={p.phase} className="border-b border-white/[0.06] pb-2.5 last:border-b-0">
                    <p className="text-xs font-semibold text-[#BBCCD7]">
                      {p.phase} — <span className="text-white">{p.title}</span>
                    </p>
                    <p className="text-xs text-[#9299A3] mt-0.5">{p.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* TAB 5: QA & LICENSE AUDIT */}
      {tab === 'qa' ? (
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6 rounded-2xl border border-white/[0.08] bg-[#121215] p-6">
            <div className="flex items-center gap-2 text-white mb-4">
              <CheckSquare className="h-5 w-5 text-[#B600A8]" />
              <h2 className="font-display text-xl font-bold">เช็กลิสต์ทดสอบคุณภาพ 10 ข้อ (QA Checklist)</h2>
            </div>
            <ul className="space-y-3 text-sm text-[#D7E2EA]">
              {QA_CHECKLIST.map((item, idx) => (
                <li key={item} className="flex items-start gap-3 border-b border-white/[0.06] pb-2.5 last:border-b-0">
                  <span className="font-mono text-xs text-[#646973] mt-0.5">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-[#646973]">
              ห้ามระบุว่าสายงานใดพร้อมใช้งานจริง (Production Ready) จนกว่าจะรันทดสอบและสร้างไฟล์ MP4 ที่เปิดเล่นได้จริงครบทุกข้อ
            </p>
          </div>

          <div className="lg:col-span-6 rounded-2xl border border-white/[0.08] bg-[#121215] p-6 space-y-4">
            <div className="flex items-center gap-2 text-white">
              <ShieldAlert className="h-5 w-5 text-amber-400" />
              <h2 className="font-display text-xl font-bold">แนวทางตรวจลิขสิทธิ์ก่อนทำ SaaS (License Audit)</h2>
            </div>
            <p className="text-sm leading-relaxed text-[#9299A3]">
              สัญญาอนุญาตแบบ MIT หรือ Apache ของโค้ดหลักไม่ได้ครอบคลุมไฟล์เสียง เพลง ฟอนต์ โมเดล หรือภาพตัวอย่างที่แถมมาโดยอัตโนมัติ ก่อนเปิดใช้งานเชิงพาณิชย์ควรตรวจสอบหัวข้อต่อไปนี้ใน <span className="font-mono text-white">docs/LICENSE_AUDIT.md</span>:
            </p>
            <ul className="space-y-2 text-sm text-[#D7E2EA]">
              <li>– สิทธิ์การใช้งานเชิงพาณิชย์และการแจกจ่ายต่อ (Redistribution)</li>
              <li>– เงื่อนไขลิขสิทธิ์ของ Remotion สำหรับองค์กรและบริการ SaaS</li>
              <li>– รุ่นของไบนารี FFmpeg (LGPL เทียบกับ GPL)</li>
              <li>– ข้อจำกัด API ภายนอกและต้นทุนการเรนเดอร์ต่อคลิป</li>
              <li>– ทรัพย์สินและสไตล์ที่อ้างอิงแบรนด์เกมบุคคลที่สาม (เช่น Roblox / Minecraft)</li>
            </ul>
            <p className="text-xs text-[#646973] border-t border-white/[0.06] pt-4">
              ข้อควรระวังด้านสถาปัตยกรรม SaaS: ห้ามรันการเรนเดอร์วิดีโอที่ใช้เวลานานภายในคำขอเว็บปกติของ Vercel ให้แยกเป็น Worker หรือระบบคิวงานเบื้องหลังโดยเฉพาะ
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
