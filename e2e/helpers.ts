import { APIRequestContext, Browser, BrowserContext, Page, expect } from '@playwright/test';

export const API_BASE_URL = 'http://localhost:8080/api';

export interface Actor {
  context: BrowserContext;
  page: Page;
  username: string;
  email: string;
}

/**
 * dc-ui's API_BASE_URL is hardcoded to localhost:8080/api (see src/lib/api.ts), and these tests
 * exercise that real backend end-to-end rather than mocking it. Run dc-api-v2 (or dc-api) on that
 * port against a reachable Postgres instance before running this suite.
 */
export async function assertApiReachable(): Promise<void> {
  try {
    await fetch(`${API_BASE_URL}/pets`);
  } catch {
    throw new Error(
      `Could not reach ${API_BASE_URL} — start the backend (dc-api-v2 or dc-api) on port 8080 before running e2e tests.`
    );
  }
}

function unique(label: string): { username: string; email: string } {
  const id = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
  return { username: `${label}${id}`, email: `${label}_${id}@e2e.test` };
}

const PASSWORD = 'Password123!';

async function register(
  browser: Browser,
  label: string,
  roles: ('OWNER' | 'SITTER')[]
): Promise<Actor> {
  const { username, email } = unique(label);
  const context = await browser.newContext();
  const page = await context.newPage();

  await page.goto('/register');
  await page.getByPlaceholder('Your username').fill(username);
  await page.getByPlaceholder('your@email.com').fill(email);
  await page.getByPlaceholder('Min 6 characters').fill(PASSWORD);
  await page.getByPlaceholder('Repeat password').fill(PASSWORD);
  for (const role of roles) {
    await page.getByLabel(role === 'OWNER' ? 'Pet Owner' : 'Pet Sitter').check();
  }
  await page.getByRole('button', { name: 'Sign up' }).click();

  const expectedPath = roles.includes('OWNER') && !roles.includes('SITTER') ? '/home' : '/dashboard';
  await expect(page).toHaveURL(new RegExp(`${expectedPath}$`));

  return { context, page, username, email };
}

export async function registerOwner(browser: Browser): Promise<Actor> {
  return register(browser, 'owner', ['OWNER']);
}

export async function registerSitter(browser: Browser): Promise<Actor> {
  return register(browser, 'sitter', ['SITTER']);
}

export interface ApiActor {
  id: number;
  token: string;
}

/** Registers a user by hitting the backend directly — no browser needed for pure API tests. */
export async function registerViaApi(
  request: APIRequestContext,
  label: string,
  roles: ('OWNER' | 'SITTER')[]
): Promise<ApiActor> {
  const { username, email } = unique(label);
  const res = await request.post(`${API_BASE_URL}/auth/register`, {
    data: { username, email, password: PASSWORD, roles },
  });
  const body = await res.json();
  return { id: body.id, token: body.token };
}
