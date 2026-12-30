import { defineTool } from '@deepseek-ai/dsh-tools'
import {
  addHomeDocRecord,
  checkExpiringDocs,
  HOME_DOC_PRESETS,
  parsePolicyText,
  searchHomeDocs,
  syncExpiryReminders,
} from '../core/engine.js'

const MAX_OUTPUT_BYTES = 7800

function boundedJson(payload: unknown): string {
  const text = JSON.stringify(payload, null, 2)
  if (Buffer.byteLength(text, 'utf8') <= MAX_OUTPUT_BYTES) return text
  return `${text.slice(0, MAX_OUTPUT_BYTES - 80)}\n... [truncated to <=8KB]`
}

function text(value: string): { type: 'text'; text: string }[] {
  return [{ type: 'text', text: value }]
}

const CATEGORY = {
  type: 'string',
  enum: ['id_card', 'insurance_policy', 'warranty', 'vehicle_inspection', 'lease_contract'],
} as const

export function createHomeDocsTools() {
  const addRecordTool = defineTool({
    name: 'homedoc_add_record',
    description:
      'Add a family document record (ID, insurance policy, warranty, vehicle inspection, or lease) to the local vault with automatic number masking and optional SHA-256 file deduplication.',
    parameters: {
      vaultPath: { type: 'string', required: true, description: 'Local family document vault path' },
      category: { ...CATEGORY, required: true },
      member: { type: 'string', default: '家庭共享' },
      title: { type: 'string', required: true },
      issuer: { type: 'string' },
      docNumber: { type: 'string' },
      issueDate: { type: 'string' },
      expiryDate: { type: 'string' },
      renewalCycleMonths: { type: 'integer' },
      amountCny: { type: 'number' },
      tags: { type: 'array', items: { type: 'string' } },
      notes: { type: 'string' },
      filePath: { type: 'string' },
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => text(value),
    },
    async execute(args) {
      const res = addHomeDocRecord({ ...args, member: args.member ?? '家庭共享' })
      return boundedJson({ ...res, presetLabel: HOME_DOC_PRESETS[args.category].label })
    },
  })

  const checkExpiringTool = defineTool({
    name: 'homedoc_check_expiring',
    description:
      'Check expiring family documents across 90-day, 30-day, 7-day, and expired tiers, optionally filtered by member or category.',
    parameters: {
      vaultPath: { type: 'string', required: true },
      referenceDate: { type: 'string' },
      withinDays: { type: 'integer', default: 90 },
      member: { type: 'string' },
      category: CATEGORY,
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => text(value),
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const { vaultPath, ...options } = args
      return boundedJson(checkExpiringDocs(vaultPath, { ...options, withinDays: options.withinDays ?? 90 }))
    },
  })

  const parsePolicyTool = defineTool({
    name: 'homedoc_parse_policy',
    description:
      'Extract structured fields (insurer, masked policy number, dates, premium, waiting period, deductible, and key exclusions) from raw insurance policy text.',
    parameters: {
      rawText: { type: 'string', required: true, description: 'Raw insurance policy text' },
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => text(value),
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      return boundedJson(parsePolicyText(args.rawText))
    },
  })

  const searchTool = defineTool({
    name: 'homedoc_search',
    description: 'Search local family document records by keyword, member, preset category, or tag.',
    parameters: {
      vaultPath: { type: 'string', required: true },
      query: { type: 'string' },
      member: { type: 'string' },
      category: CATEGORY,
      tag: { type: 'string' },
      limit: { type: 'integer', default: 30 },
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => text(value),
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const { vaultPath, ...options } = args
      return boundedJson(searchHomeDocs(vaultPath, { ...options, limit: options.limit ?? 30 }))
    },
  })

  const syncRemindersTool = defineTool({
    name: 'homedoc_sync_reminders',
    description:
      'Generate tiered 90/30/7-day renewal reminders and optionally export an offline RFC 5545 .ics calendar file.',
    parameters: {
      vaultPath: { type: 'string', required: true },
      outputIcsPath: { type: 'string' },
      leadDays: { type: 'array', items: { type: 'integer' } },
      referenceDate: { type: 'string' },
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => text(value),
    },
    isConcurrencySafe: (args) => !args.outputIcsPath,
    async execute(args) {
      const { vaultPath, ...options } = args
      return boundedJson(syncExpiryReminders(vaultPath, options))
    },
  })

  return [
    addRecordTool,
    checkExpiringTool,
    parsePolicyTool,
    searchTool,
    syncRemindersTool,
  ]
}
