const puppeteer = require('/tmp/node_modules/puppeteer-core');
const path = require('path');
const fs = require('fs');

const BASE = 'http://localhost:3000';
const OUT = '/Users/qqvv/Documents/claude/lms/screenshots';
const BROWSER_PATH = '/Applications/Yandex.app/Contents/MacOS/Yandex';

if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true });

async function login(page, role = 'admin') {
  const creds = {
    admin:   ['admin@mtuci.ru',    'admin123'],
    student: ['student1@mtuci.ru', 'student123'],
    teacher: ['petrov@mtuci.ru',   'teacher123'],
  };
  const [email, pw] = creds[role];
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle2' });
  await page.type('input[type="email"]', email, { delay: 30 });
  await page.type('input[type="password"]', pw, { delay: 30 });
  await page.click('button[type="submit"]');
  await page.waitForNavigation({ waitUntil: 'networkidle2' });
}

async function shot(page, name, url, wait = 1000) {
  await page.goto(`${BASE}${url}`, { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, wait));
  await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage: false });
  console.log(`✓ ${name}.png`);
}

async function main() {
  const browser = await puppeteer.launch({
    executablePath: BROWSER_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  });

  // ── ADMIN screens ────────────────────────────────
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  // Login page (unauthenticated)
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: path.join(OUT, 'login.png') });
  console.log('✓ login.png');

  await login(page, 'admin');

  await shot(page, 'dashboard',     '/');
  await shot(page, 'schedule_week', '/schedule');

  // Month view
  await page.goto(`${BASE}/schedule`, { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 500));
  try { await page.click('button::-p-text(Месяц)'); } catch(e) {}
  try { await page.evaluate(() => { document.querySelectorAll('button').forEach(b => { if(b.textContent.trim()==='Месяц') b.click(); }); }); } catch(e){}
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: path.join(OUT, 'schedule_month.png') });
  console.log('✓ schedule_month.png');

  // List view
  await page.goto(`${BASE}/schedule`, { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 500));
  try { await page.evaluate(() => { document.querySelectorAll('button').forEach(b => { if(b.textContent.trim()==='Список') b.click(); }); }); } catch(e){}
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: path.join(OUT, 'schedule_list.png') });
  console.log('✓ schedule_list.png');

  // Filters open
  await page.goto(`${BASE}/schedule`, { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 500));
  try { await page.evaluate(() => { document.querySelectorAll('button').forEach(b => { if(b.textContent.includes('Фильтр')) b.click(); }); }); } catch(e){}
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: path.join(OUT, 'schedule_filters.png') });
  console.log('✓ schedule_filters.png');

  await shot(page, 'courses',   '/courses');
  await shot(page, 'gradebook', '/gradebook');
  await shot(page, 'groups',    '/groups');

  // Groups expanded
  await page.goto(`${BASE}/groups`, { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 500));
  try {
    await page.evaluate(() => {
      const btns = document.querySelectorAll('button');
      for (const b of btns) {
        if (b.querySelector('svg')) { b.click(); break; }
      }
    });
  } catch(e){}
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: path.join(OUT, 'groups_expanded.png') });
  console.log('✓ groups_expanded.png');

  await shot(page, 'users',   '/users');
  await shot(page, 'profile', '/profile');

  // ── MOBILE admin screens ────────────────────────
  await page.setViewport({ width: 390, height: 844 });
  await shot(page, 'mobile_dashboard',     '/');
  await shot(page, 'mobile_schedule',      '/schedule');
  await shot(page, 'mobile_courses',       '/courses');

  // ── STUDENT screens ─────────────────────────────
  const page2 = await browser.newPage();
  await page2.setViewport({ width: 1440, height: 900 });
  await login(page2, 'student');

  await shot(page2, 'student_dashboard', '/');
  await shot(page2, 'student_schedule',  '/schedule');
  await shot(page2, 'student_gradebook', '/gradebook');
  await shot(page2, 'student_courses',   '/courses');

  // Student mobile
  await page2.setViewport({ width: 390, height: 844 });
  await shot(page2, 'student_mobile_dashboard', '/');
  await shot(page2, 'student_mobile_schedule',  '/schedule');

  await browser.close();
  console.log('\nAll screenshots done! Files in:', OUT);
}

main().catch(e => { console.error(e); process.exit(1); });
