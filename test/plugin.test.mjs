import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  addHomeDocRecord,
  checkExpiringDocs,
  parsePolicyText,
  searchHomeDocs,
  syncExpiryReminders,
} from '../dist/core/engine.js';
import { apply, inject, name } from '../dist/plugin/index.js';

test('home-docs vault lifecycle, SHA-256 dedup, tiered alerts, policy parse & ICS export', () => {
  const dir = mkdtempSync(join(tmpdir(), 'dsh-home-docs-'));
  try {
    const vaultPath = join(dir, 'vault.json');
    const samplePdf = join(dir, 'policy.txt');
    writeFileSync(samplePdf, 'sample-policy-binary-bytes', 'utf8');

    const r1 = addHomeDocRecord({
      vaultPath,
      category: 'insurance_policy',
      member: '爸爸',
      title: '百万医疗险',
      issuer: '示例人寿',
      docNumber: 'POL202699887766',
      expiryDate: '2027-01-10',
      amountCny: 680,
      tags: ['医疗', '续保'],
      filePath: samplePdf,
    });
    assert.equal(r1.dedupHit, false);
    assert.ok(r1.record.docNumberMasked.includes('****'));
    assert.equal(r1.record.fileSha256?.length, 64);

    const dup = addHomeDocRecord({
      vaultPath,
      category: 'insurance_policy',
      member: '爸爸',
      title: '重复保单',
      filePath: samplePdf,
    });
    assert.equal(dup.dedupHit, true);
    assert.equal(dup.totalRecords, 1);

    addHomeDocRecord({
      vaultPath,
      category: 'vehicle_inspection',
      member: '家庭共享',
      title: '苏A家用车年检',
      expiryDate: '2027-02-20',
      tags: ['车辆'],
    });

    const alerts = checkExpiringDocs(vaultPath, { referenceDate: '2027-01-05', withinDays: 90 });
    assert.equal(alerts.alerts.length, 2);
    assert.equal(alerts.alerts[0].tier, 'urgent_7d');
    assert.equal(alerts.alerts[1].tier, 'upcoming_90d');

    const searched = searchHomeDocs(vaultPath, { query: '百万医疗' });
    assert.equal(searched.matches.length, 1);

    const parsed = parsePolicyText(
      '保险公司：示例人寿\n保单号：POL202699887766\n被保险人：张明\n生效日期：2026-01-10\n到期日期：2027-01-10\n年缴保费：680.50\n等待期：30天\n免赔额：10000\n免责条款：既往症不予赔付',
    );
    assert.equal(parsed.insurer, '示例人寿');
    assert.equal(parsed.annualPremiumCny, 680.5);
    assert.equal(parsed.waitingPeriodDays, 30);
    assert.equal(parsed.keyExclusions.length, 1);

    const icsPath = join(dir, 'home-reminders.ics');
    const synced = syncExpiryReminders(vaultPath, {
      outputIcsPath: icsPath,
      referenceDate: '2026-10-01',
    });
    assert.ok(synced.reminders.length >= 4);
    const icsContent = readFileSync(icsPath, 'utf8');
    assert.ok(icsContent.includes('BEGIN:VCALENDAR'));
    assert.ok(icsContent.includes('百万医疗险'));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('plugin entry registers 5 tools and disposes cleanly', () => {
  assert.equal(name, 'dsh-home-docs');
  assert.deepEqual(inject, ['tools']);
  const registered = [];
  const disposed = [];
  let cleanup;
  const fakeCtx = {
    fiber: { uid: 1, signal: { aborted: false } },
    tools: {
      register(tool) {
        registered.push(tool.name);
        return () => disposed.push(tool.name);
      },
    },
    effect(fn) {
      cleanup = fn();
    },
  };
  apply(fakeCtx);
  assert.equal(registered.length, 5);
  cleanup();
  assert.equal(disposed.length, 5);
  assert.equal(disposed[0], registered[4]);
});
