const BASE = (process.env.PLAYWRIGHT_QA_URL || 'http://localhost:3000').replace(/\/+$/, '');

const privateRoutes = [
  '/funding',
  '/funding/success?session_id=qa-session-check',
  '/funding/cancel',
  '/dashboard',
  '/dashboard/profile',
  '/dashboard/create-donation-request',
  '/dashboard/my-donation-requests',
  '/dashboard/edit-donation-request/qa-route-check',
  '/dashboard/all-users',
  '/dashboard/all-blood-donation-request',
  '/dashboard/funding',
  '/donation-requests/qa-route-check',
];

const results = [];

function record(name, passed, detail = '') {
  results.push({ name, passed, detail });
  console.log(`${passed ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
}

async function check(name, fn) {
  try {
    const { passed, detail } = await fn();
    record(name, passed, detail);
  } catch (error) {
    record(name, false, error instanceof Error ? error.message : String(error));
  }
}

async function loadPlaywright() {
  try {
    return await import('playwright');
  } catch {
    throw new Error(
      'Playwright is not installed. Run: npm install --no-save playwright && npx playwright install chromium'
    );
  }
}

async function login(page, email, password) {
  await page.goto(`${BASE}/login`);
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: /log in/i }).click();
  await page.waitForURL((url) => !url.pathname.startsWith('/login'), { timeout: 20000 });
  await page.waitForLoadState('networkidle');
}

async function run() {
  const { chromium } = await loadPlaywright();
  const browser = await chromium.launch({ headless: true });

  try {
    const context = await browser.newContext({ baseURL: BASE });
    const page = await context.newPage();

    await check('unauth private reload preserves next', async () => {
      await page.goto(`${BASE}/dashboard/profile`);
      await page.waitForURL(/\/login\?next=/, { timeout: 20000 });
      const url = new URL(page.url());
      return {
        passed: url.pathname === '/login' && url.searchParams.get('next') === '/dashboard/profile',
        detail: page.url(),
      };
    });

    const donorEmail = process.env.QA_DONOR_EMAIL;
    const donorPassword = process.env.QA_DONOR_PASSWORD;
    if (!donorEmail || !donorPassword) {
      record('donor authed reload matrix', false, 'QA_DONOR_EMAIL/PASSWORD not set');
    } else {
      await login(page, donorEmail, donorPassword);
      await check('donor login succeeds', async () => ({ passed: true, detail: page.url() }));

      for (const route of privateRoutes) {
        await check(`authed reload ${route}`, async () => {
          const response = await page.goto(`${BASE}${route}`);
          await page.reload({ waitUntil: 'networkidle' });
          const url = new URL(page.url());
          const passed = Boolean(response && response.status() === 200) &&
            !url.pathname.startsWith('/login') &&
            url.pathname === route.split('?')[0];
          return { passed, detail: `${response?.status()} -> ${page.url()}` };
        });
      }
    }

    const volunteerEmail = process.env.QA_VOLUNTEER_EMAIL;
    const volunteerPassword = process.env.QA_VOLUNTEER_PASSWORD;
    if (!volunteerEmail || !volunteerPassword) {
      record('volunteer UI guard matrix', false, 'QA_VOLUNTEER_EMAIL/PASSWORD not set');
    } else {
      await login(page, volunteerEmail, volunteerPassword);

      await check('volunteer all-request page allows status control only', async () => {
        await page.goto(`${BASE}/dashboard/all-blood-donation-request`);
        await page.waitForLoadState('networkidle');
        const routeLabel = page.getByText(/update their donation status/i);
        const editButtons = page.getByRole('link', { name: /^edit$/i });
        const deleteButtons = page.getByRole('button', { name: /^delete$/i });
        const editCount = await editButtons.count();
        const deleteCount = await deleteButtons.count();
        return {
          passed: (await routeLabel.count()) > 0 && editCount === 0 && deleteCount === 0,
          detail: `edit ${editCount}, delete ${deleteCount}`,
        };
      });

      for (const route of ['/dashboard/all-users', '/dashboard/create-donation-request', '/dashboard/my-donation-requests']) {
        await check(`volunteer denied ${route}`, async () => {
          await page.goto(`${BASE}${route}`);
          await page.waitForLoadState('networkidle');
          const denied = await page.getByText(/insufficient permissions|access restricted/i).count();
          return { passed: denied > 0, detail: page.url() };
        });
      }

      await check('volunteer sidebar hides admin/create nav', async () => {
        await page.goto(`${BASE}/dashboard`);
        await page.waitForLoadState('networkidle');
        const allUsers = await page.getByRole('link', { name: 'All Users' }).count();
        const create = await page.getByRole('link', { name: 'Create Request' }).count();
        return { passed: allUsers === 0 && create === 0, detail: `allUsers ${allUsers}, create ${create}` };
      });
    }

    const blockedEmail = process.env.QA_BLOCKED_EMAIL;
    const blockedPassword = process.env.QA_BLOCKED_PASSWORD;
    if (!blockedEmail || !blockedPassword) {
      record('blocked UI guard matrix', false, 'QA_BLOCKED_EMAIL/PASSWORD not set');
    } else {
      await login(page, blockedEmail, blockedPassword);

      await check('blocked account sees banner and no create CTA', async () => {
        await page.goto(`${BASE}/donation-requests`);
        await page.waitForLoadState('networkidle');
        const banner = await page.getByText(/your account is blocked/i).count();
        const createCta = await page.getByRole('link', { name: 'Create Request' }).count();
        return { passed: banner > 0 && createCta === 0, detail: `banner ${banner}, create ${createCta}` };
      });

      await check('blocked account cannot access dashboard actions', async () => {
        await page.goto(`${BASE}/dashboard`);
        await page.waitForLoadState('networkidle');
        const banner = await page.getByText(/account blocked/i).count();
        const create = await page.getByRole('link', { name: 'Create Request' }).count();
        return { passed: banner > 0 && create === 0, detail: `banner ${banner}, create ${create}` };
      });
    }

    const adminEmail = process.env.QA_ADMIN_EMAIL;
    const adminPassword = process.env.QA_ADMIN_PASSWORD;
    if (!adminEmail || !adminPassword) {
      record('admin UI guard matrix', false, 'QA_ADMIN_EMAIL/PASSWORD not set');
    } else {
      await login(page, adminEmail, adminPassword);

      await check('admin can open user management', async () => {
        await page.goto(`${BASE}/dashboard/all-users`);
        await page.waitForLoadState('networkidle');
        const heading = await page.getByRole('heading', { name: /all users/i }).count();
        const denied = await page.getByText(/insufficient permissions/i).count();
        return { passed: heading > 0 && denied === 0, detail: page.url() };
      });
    }

    await context.close();
  } finally {
    await browser.close();
  }

  const failed = results.filter((item) => !item.passed);
  console.log(`\n${results.length - failed.length}/${results.length} browser checks passed.`);
  if (failed.length) process.exitCode = 1;
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
