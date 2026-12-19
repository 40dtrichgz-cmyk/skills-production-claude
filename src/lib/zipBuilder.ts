import JSZip from 'jszip';
import type { SkillDocs } from '../db/schema.ts';

export interface SkillZipInput {
  slug: string;
  name: string;
  categoryLabel: string;
  version: string;
  shortDescription: string;
  capabilities: string[];
  compatibleTools: string[];
  difficulty: string;
  docs: SkillDocs;
  accessSource: string;
  downloadedByEmail: string;
}

export async function buildSkillPackageZip(input: SkillZipInput): Promise<Buffer> {
  const zip = new JSZip();

  const readme = [
    `# ${input.name} (${input.version})`,
    `แพลตฟอร์ม: develop sitez - ai dea for u`,
    '',
    `หมวดหมู่: ${input.categoryLabel}`,
    `ระดับความยาก: ${input.difficulty}`,
    `เครื่องมือที่รองรับ: ${input.compatibleTools.join(', ')}`,
    `สิทธิ์การเข้าถึง: ${input.accessSource}`,
    '',
    '> หมายเหตุ: ' + input.docs.draftNotice,
    '',
    '## ภาพรวม',
    input.docs.overview,
    '',
    '## สิ่งที่สามารถสร้างได้',
    ...input.docs.whatYouCanCreate.map((item) => `- ${item}`),
    '',
    '## ความสามารถหลัก',
    ...input.capabilities.map((item) => `- ${item}`),
    '',
    '## ข้อจำกัด',
    ...input.docs.limitations.map((item) => `- ${item}`),
    '',
    '## สัญญาอนุญาต',
    input.docs.license,
  ].join('\n');

  const workflow = [
    `# ${input.name} — ขั้นตอนการทำงาน`,
    '',
    ...input.docs.workflowSteps.flatMap((s) => [
      `## ขั้นตอนที่ ${s.step}: ${s.title}`,
      s.detail,
      '',
    ]),
  ].join('\n');

  const install = [
    `# การติดตั้งและข้อกำหนด — ${input.name}`,
    '',
    '## ขั้นตอนติดตั้ง',
    ...input.docs.installationRequirements.map((item, idx) => `${idx + 1}. ${item}`),
    '',
    '## ความต้องการของระบบ',
    ...input.docs.systemRequirements.map((item) => `- ${item}`),
  ].join('\n');

  const manifest = {
    platform: 'develop sitez - ai dea for u',
    skill: input.slug,
    name: input.name,
    version: input.version,
    draft: true,
    category: input.categoryLabel,
    compatibleTools: input.compatibleTools,
    issuedFor: input.downloadedByEmail,
    issuedAt: new Date().toISOString(),
  };

  zip.file('README.md', readme);
  zip.file('docs/workflow.md', workflow);
  zip.file('docs/installation.md', install);
  zip.file('manifest.json', JSON.stringify(manifest, null, 2));

  return zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
}
