import { createHash, randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

export type DocPresetCategory =
  | 'id_card'
  | 'insurance_policy'
  | 'warranty'
  | 'vehicle_inspection'
  | 'lease_contract';

export type AlertTier = 'expired' | 'urgent_7d' | 'soon_30d' | 'upcoming_90d' | 'safe';

export interface HomeDocRecord {
  id: string;
  category: DocPresetCategory;
  member: string;
  title: string;
  issuer: string;
  docNumberMasked: string;
  issueDate?: string;
  expiryDate?: string;
  renewalCycleMonths?: number;
  amountCny?: number;
  tags: string[];
  notes: string;
  filePath?: string;
  fileSha256?: string;
  createdAt: string;
  updatedAt: string;
}

export interface VaultState {
  schemaVersion: 1;
  records: HomeDocRecord[];
}

export interface PresetDefinition {
  category: DocPresetCategory;
  label: string;
  defaultAlertDays: [number, number, number];
  recommendedFields: string[];
}

export const HOME_DOC_PRESETS: Record<DocPresetCategory, PresetDefinition> = {
  id_card: {
    category: 'id_card',
    label: '证件照与身份证明',
    defaultAlertDays: [90, 30, 7],
    recommendedFields: ['issuer', 'docNumberMasked', 'issueDate', 'expiryDate'],
  },
  insurance_policy: {
    category: 'insurance_policy',
    label: '家庭保单',
    defaultAlertDays: [90, 30, 7],
    recommendedFields: ['issuer', 'docNumberMasked', 'expiryDate', 'amountCny'],
  },
  warranty: {
    category: 'warranty',
    label: '家电与数码质保',
    defaultAlertDays: [90, 30, 7],
    recommendedFields: ['issuer', 'issueDate', 'expiryDate', 'amountCny'],
  },
  vehicle_inspection: {
    category: 'vehicle_inspection',
    label: '车检与交强险',
    defaultAlertDays: [90, 30, 7],
    recommendedFields: ['docNumberMasked', 'expiryDate', 'renewalCycleMonths'],
  },
  lease_contract: {
    category: 'lease_contract',
    label: '租房与物业合同',
    defaultAlertDays: [90, 30, 7],
    recommendedFields: ['issuer', 'issueDate', 'expiryDate', 'amountCny'],
  },
};

export interface ExpiringAlert {
  recordId: string;
  title: string;
  member: string;
  category: DocPresetCategory;
  expiryDate: string;
  daysRemaining: number;
  tier: AlertTier;
}

export interface ParsedPolicySummary {
  insurer: string | null;
  policyNumberMasked: string | null;
  insuredPerson: string | null;
  effectiveDate: string | null;
  expiryDate: string | null;
  annualPremiumCny: number | null;
  waitingPeriodDays: number | null;
  deductibleCny: number | null;
  keyExclusions: string[];
}

export interface ReminderItem {
  uid: string;
  recordId: string;
  member: string;
  title: string;
  triggerDate: string;
  leadDays: number;
  expiryDate: string;
  summary: string;
}

function atomicWriteJson(filePath: string, data: unknown): void {
  const abs = resolve(filePath);
  mkdirSync(dirname(abs), { recursive: true, mode: 0o700 });
  const tmpPath = `${abs}.${process.pid}.${Date.now()}.tmp`;
  writeFileSync(tmpPath, JSON.stringify(data, null, 2) + '\n', { encoding: 'utf8', mode: 0o600 });
  renameSync(tmpPath, abs);
}

export function maskSensitiveNumber(raw: string): string {
  const cleaned = raw.trim();
  if (!cleaned) return '';
  if (cleaned.length <= 6) {
    return `${cleaned.slice(0, 2)}****`;
  }
  return `${cleaned.slice(0, 3)}${'*'.repeat(Math.max(4, cleaned.length - 7))}${cleaned.slice(-4)}`;
}

export function sha256File(filePath: string): string {
  const abs = resolve(filePath);
  const st = statSync(abs);
  if (!st.isFile()) {
    throw new Error(`Not a file: ${abs}`);
  }
  const buf = readFileSync(abs);
  return createHash('sha256').update(buf).digest('hex');
}

export function loadVault(vaultPath: string): VaultState {
  const abs = resolve(vaultPath);
  if (!existsSync(abs)) {
    return { schemaVersion: 1, records: [] };
  }
  const raw = readFileSync(abs, 'utf8');
  const parsed = JSON.parse(raw) as Partial<VaultState>;
  return {
    schemaVersion: 1,
    records: Array.isArray(parsed.records) ? parsed.records : [],
  };
}

export function saveVault(vaultPath: string, state: VaultState): void {
  atomicWriteJson(vaultPath, state);
}

export interface AddRecordInput {
  vaultPath: string;
  category: DocPresetCategory;
  member: string;
  title: string;
  issuer?: string;
  docNumber?: string;
  issueDate?: string;
  expiryDate?: string;
  renewalCycleMonths?: number;
  amountCny?: number;
  tags?: string[];
  notes?: string;
  filePath?: string;
}

export function addHomeDocRecord(input: AddRecordInput): {
  record: HomeDocRecord;
  dedupHit: boolean;
  totalRecords: number;
} {
  const state = loadVault(input.vaultPath);
  let fileSha256: string | undefined;
  let normalizedFilePath: string | undefined;
  if (input.filePath) {
    normalizedFilePath = resolve(input.filePath);
    fileSha256 = sha256File(normalizedFilePath);
    const dup = state.records.find((r) => r.fileSha256 && r.fileSha256 === fileSha256);
    if (dup) {
      return { record: dup, dedupHit: true, totalRecords: state.records.length };
    }
  }
  const now = new Date().toISOString();
  const record: HomeDocRecord = {
    id: `hdoc_${randomUUID().slice(0, 8)}`,
    category: input.category,
    member: input.member.trim() || '家庭共享',
    title: input.title.trim(),
    issuer: (input.issuer ?? '').trim(),
    docNumberMasked: input.docNumber ? maskSensitiveNumber(input.docNumber) : '',
    issueDate: input.issueDate,
    expiryDate: input.expiryDate,
    renewalCycleMonths: input.renewalCycleMonths,
    amountCny: input.amountCny,
    tags: Array.from(new Set((input.tags ?? []).map((t) => t.trim()).filter(Boolean))),
    notes: (input.notes ?? '').trim(),
    filePath: normalizedFilePath,
    fileSha256,
    createdAt: now,
    updatedAt: now,
  };
  state.records.push(record);
  saveVault(input.vaultPath, state);
  return { record, dedupHit: false, totalRecords: state.records.length };
}

function parseIsoDay(iso: string): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso.trim());
  if (!m) return Number.NaN;
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

export function checkExpiringDocs(
  vaultPath: string,
  options: { referenceDate?: string; withinDays?: number; member?: string; category?: DocPresetCategory } = {},
): {
  referenceDate: string;
  alerts: ExpiringAlert[];
  countsByTier: Record<AlertTier, number>;
} {
  const state = loadVault(vaultPath);
  const refIso = options.referenceDate ?? new Date().toISOString().slice(0, 10);
  const refMs = parseIsoDay(refIso);
  if (Number.isNaN(refMs)) {
    throw new Error(`Invalid referenceDate: ${refIso}`);
  }
  const withinDays = options.withinDays ?? 90;
  const countsByTier: Record<AlertTier, number> = {
    expired: 0,
    urgent_7d: 0,
    soon_30d: 0,
    upcoming_90d: 0,
    safe: 0,
  };
  const alerts: ExpiringAlert[] = [];

  for (const r of state.records) {
    if (options.member && r.member !== options.member) continue;
    if (options.category && r.category !== options.category) continue;
    if (!r.expiryDate) continue;
    const expMs = parseIsoDay(r.expiryDate);
    if (Number.isNaN(expMs)) continue;
    const daysRemaining = Math.floor((expMs - refMs) / 86_400_000);
    let tier: AlertTier = 'safe';
    if (daysRemaining < 0) tier = 'expired';
    else if (daysRemaining <= 7) tier = 'urgent_7d';
    else if (daysRemaining <= 30) tier = 'soon_30d';
    else if (daysRemaining <= 90) tier = 'upcoming_90d';
    countsByTier[tier] += 1;
    if (daysRemaining <= withinDays) {
      alerts.push({
        recordId: r.id,
        title: r.title,
        member: r.member,
        category: r.category,
        expiryDate: r.expiryDate,
        daysRemaining,
        tier,
      });
    }
  }

  alerts.sort((a, b) => a.daysRemaining - b.daysRemaining);
  return { referenceDate: refIso, alerts, countsByTier };
}

export function parsePolicyText(rawText: string): ParsedPolicySummary {
  const text = rawText.replace(/\r\n/g, '\n');
  const insurerMatch = /(?:保险公司|承保机构|承保公司)[：:\s]+([^\n，,；;]+)/.exec(text);
  const policyNoMatch = /(?:保单号|保单编号|合同号)[：:\s]+([A-Za-z0-9-]{6,32})/.exec(text);
  const insuredMatch = /(?:被保险人|被保人)[：:\s]+([^\n，,；;]+)/.exec(text);
  const effMatch = /(?:生效日期|保险期间自|起保日期)[：:\s]*(\d{4}[-/.年]\d{1,2}[-/.月]\d{1,2})/.exec(text);
  const expMatch = /(?:到期日期|终止日期|保险期间至|满期日)[：:\s]*(\d{4}[-/.年]\d{1,2}[-/.月]\d{1,2})/.exec(text);
  const premiumMatch = /(?:年缴保费|保险费|总保费|保费合计)[：:\s￥¥]*([\d,]+(?:\.\d{1,2})?)/.exec(text);
  const waitMatch = /(?:等待期)[：:\s]*(\d+)\s*(?:天|日)/.exec(text);
  const deductibleMatch = /(?:免赔额)[：:\s￥¥]*([\d,]+(?:\.\d{1,2})?)/.exec(text);

  const normalizeDate = (s: string | undefined): string | null => {
    if (!s) return null;
    const nums = s.match(/\d+/g);
    if (!nums || nums.length < 3) return null;
    return `${nums[0]}-${nums[1].padStart(2, '0')}-${nums[2].padStart(2, '0')}`;
  };

  const exclusions: string[] = [];
  for (const line of text.split('\n')) {
    const trimmed = line.trim();
    if (/免责|除外责任|不承担|不予赔付/.test(trimmed) && trimmed.length >= 6) {
      exclusions.push(trimmed.slice(0, 120));
      if (exclusions.length >= 6) break;
    }
  }

  return {
    insurer: insurerMatch ? insurerMatch[1].trim() : null,
    policyNumberMasked: policyNoMatch ? maskSensitiveNumber(policyNoMatch[1]) : null,
    insuredPerson: insuredMatch ? insuredMatch[1].trim() : null,
    effectiveDate: normalizeDate(effMatch?.[1]),
    expiryDate: normalizeDate(expMatch?.[1]),
    annualPremiumCny: premiumMatch ? Number(premiumMatch[1].replace(/,/g, '')) : null,
    waitingPeriodDays: waitMatch ? Number(waitMatch[1]) : null,
    deductibleCny: deductibleMatch ? Number(deductibleMatch[1].replace(/,/g, '')) : null,
    keyExclusions: exclusions,
  };
}

export function searchHomeDocs(
  vaultPath: string,
  options: { query?: string; member?: string; category?: DocPresetCategory; tag?: string; limit?: number } = {},
): { matches: HomeDocRecord[]; members: string[]; totalInVault: number } {
  const state = loadVault(vaultPath);
  const q = (options.query ?? '').trim().toLowerCase();
  const limit = Math.min(Math.max(options.limit ?? 30, 1), 100);
  const members = Array.from(new Set(state.records.map((r) => r.member))).sort();

  const matches = state.records.filter((r) => {
    if (options.member && r.member !== options.member) return false;
    if (options.category && r.category !== options.category) return false;
    if (options.tag && !r.tags.includes(options.tag)) return false;
    if (!q) return true;
    const hay = [r.title, r.issuer, r.member, r.notes, r.docNumberMasked, ...r.tags].join(' ').toLowerCase();
    return hay.includes(q);
  });

  return {
    matches: matches.slice(0, limit),
    members,
    totalInVault: state.records.length,
  };
}

function addDaysIso(isoDate: string, deltaDays: number): string {
  const ms = parseIsoDay(isoDate);
  const next = new Date(ms + deltaDays * 86_400_000);
  return next.toISOString().slice(0, 10);
}

export function syncExpiryReminders(
  vaultPath: string,
  options: { outputIcsPath?: string; leadDays?: number[]; referenceDate?: string } = {},
): { reminders: ReminderItem[]; icsPath: string | null } {
  const state = loadVault(vaultPath);
  const leads = options.leadDays && options.leadDays.length > 0 ? options.leadDays : [90, 30, 7];
  const refIso = options.referenceDate ?? new Date().toISOString().slice(0, 10);
  const refMs = parseIsoDay(refIso);
  const reminders: ReminderItem[] = [];

  for (const r of state.records) {
    if (!r.expiryDate) continue;
    const expMs = parseIsoDay(r.expiryDate);
    if (Number.isNaN(expMs)) continue;
    for (const d of leads) {
      const triggerDate = addDaysIso(r.expiryDate, -d);
      const trigMs = parseIsoDay(triggerDate);
      if (trigMs < refMs) continue;
      reminders.push({
        uid: `${r.id}-d${d}@dsh-home-docs.local`,
        recordId: r.id,
        member: r.member,
        title: r.title,
        triggerDate,
        leadDays: d,
        expiryDate: r.expiryDate,
        summary: `[${r.member}] ${r.title} 将于 ${r.expiryDate} 到期（提前${d}天提醒）`,
      });
    }
  }

  reminders.sort((a, b) => a.triggerDate.localeCompare(b.triggerDate));

  let icsPath: string | null = null;
  if (options.outputIcsPath) {
    const abs = resolve(options.outputIcsPath);
    mkdirSync(dirname(abs), { recursive: true });
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//PerryLink//dsh-home-docs//CN',
      'CALSCALE:GREGORIAN',
    ];
    for (const item of reminders) {
      const dt = item.triggerDate.replace(/-/g, '');
      lines.push(
        'BEGIN:VEVENT',
        `UID:${item.uid}`,
        `DTSTART;VALUE=DATE:${dt}`,
        `SUMMARY:${item.summary.replace(/[,;]/g, ' ')}`,
        `DESCRIPTION:Record=${item.recordId} Expiry=${item.expiryDate}`,
        'END:VEVENT',
      );
    }
    lines.push('END:VCALENDAR', '');
    const tmp = `${abs}.${process.pid}.${Date.now()}.tmp`;
    writeFileSync(tmp, lines.join('\r\n'), { encoding: 'utf8', mode: 0o600 });
    renameSync(tmp, abs);
    icsPath = abs;
  } else {
    icsPath = join(dirname(resolve(vaultPath)), 'reminders-preview.none');
    icsPath = null;
  }

  return { reminders, icsPath };
}
