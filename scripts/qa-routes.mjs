const CLIENT = (process.env.QA_CLIENT_URL || 'http://localhost:3000').replace(/\/+$/, '');

const routes = [
  '/',
  '/login',
  '/register',
  '/search',
  '/donation-requests',
  '/donation-requests/qa-route-check',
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
];

let failed = 0;

for (const route of routes) {
  try {
    const response = await fetch(`${CLIENT}${route}`, {
      headers: { Accept: 'text/html' },
    });
    const body = await response.text();
    const isHtml = (response.headers.get('content-type') || '').includes('text/html');
    const passed = response.status === 200 && isHtml && body.length > 0;
    if (!passed) failed += 1;
    console.log(
      `${passed ? 'PASS' : 'FAIL'}  ${route} — status ${response.status}, html ${isHtml}`
    );
  } catch (error) {
    failed += 1;
    console.log(
      `FAIL  ${route} — ${error instanceof Error ? error.message : String(error)}`
    );
  }
}

console.log(`\n${routes.length - failed}/${routes.length} deep links returned app HTML.`);
console.log(
  'Run npm run qa:browser with PLAYWRIGHT_QA_URL, QA_DONOR_EMAIL/PASSWORD, QA_VOLUNTEER_EMAIL/PASSWORD, QA_ADMIN_EMAIL/PASSWORD to verify redirects and UI role guards.'
);
if (failed) process.exitCode = 1;
