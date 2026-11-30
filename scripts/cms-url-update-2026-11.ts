// Points links saved in the CMS at the Nov 2026 URLs (the old ones still work through 301 redirects):
//   /categories/<slug>[/<product>] → /<slug>[/<product>]
//   /about, /aboutus               → /about-us
//   /contact, /contactus           → /contact-us
// Covers page sections (draft + published) and site settings (header/footer menus). Safe to run more than once.
//
//   Preview (changes nothing):  node --env-file=.env --import tsx scripts/cms-url-update-2026-11.ts
//   Apply:                      node --env-file=.env --import tsx scripts/cms-url-update-2026-11.ts --apply
//
// --apply first writes every row it will change to data/backups/cms-url-update-<timestamp>.json.
import fs from 'node:fs';
import path from 'node:path';
import { getDbPool } from '../lib/db';

/** Rewrites link values inside stored JSON/text; only quoted strings that start with the old path match. */
export function updateUrls(text: string): string {
  return text
    .replace(/(["'])\/categories\/(?=[a-z0-9-])/g, '$1/')
    .replace(/(["'])\/(?:about|aboutus)(?=["'#?])/g, '$1/about-us')
    .replace(/(["'])\/(?:contact|contactus)(?=["'#?])/g, '$1/contact-us');
}

async function main() {
  const apply = process.argv.includes('--apply');
  const db = getDbPool();

  const [sectionRows]: any = await db.query('SELECT id, page_slug, section_key, draft_content, published_content FROM sections');
  const sectionChanges = [];
  for (const row of sectionRows) {
    const draft = updateUrls(row.draft_content ?? '');
    const published = updateUrls(row.published_content ?? '');
    if (draft !== (row.draft_content ?? '') || published !== (row.published_content ?? '')) {
      sectionChanges.push({ row, draft, published });
    }
  }

  const [settingRows]: any = await db.query('SELECT setting_key, setting_value FROM site_settings');
  const settingChanges = [];
  for (const row of settingRows) {
    const value = updateUrls(row.setting_value ?? '');
    if (value !== row.setting_value) settingChanges.push({ row, value });
  }

  sectionChanges.forEach(({ row }) => console.log(`section  ${row.page_slug}/${row.section_key}`));
  settingChanges.forEach(({ row }) => console.log(`setting  ${row.setting_key}`));
  const total = sectionChanges.length + settingChanges.length;
  console.log(`${sectionChanges.length} section(s) and ${settingChanges.length} setting(s) need changes.`);

  if (!apply || total === 0) {
    if (!apply && total > 0) console.log('Preview only. Run again with --apply to write these changes.');
    process.exit(0);
  }

  const backupDir = path.join(process.cwd(), 'data/backups');
  fs.mkdirSync(backupDir, { recursive: true });
  const backupFile = path.join(backupDir, `cms-url-update-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
  fs.writeFileSync(backupFile, JSON.stringify({ sections: sectionChanges.map((c) => c.row), settings: settingChanges.map((c) => c.row) }, null, 2));
  console.log(`Backup written: ${path.relative(process.cwd(), backupFile)}`);

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    for (const { row, draft, published } of sectionChanges) {
      await conn.query('UPDATE sections SET draft_content = ?, published_content = ?, updated_at = NOW() WHERE id = ?', [draft, published, row.id]);
    }
    for (const { row, value } of settingChanges) {
      await conn.query('UPDATE site_settings SET setting_value = ? WHERE setting_key = ?', [value, row.setting_key]);
    }
    await conn.commit();
    console.log('Done. Restart the website (pm2 restart acepack-website) so cached pages pick up the new links.');
  } catch (err) {
    await conn.rollback();
    console.error('Nothing was changed (rolled back):', err);
    process.exitCode = 1;
  } finally {
    conn.release();
  }
  process.exit();
}

if (process.argv[1]?.endsWith('cms-url-update-2026-11.ts')) main();
