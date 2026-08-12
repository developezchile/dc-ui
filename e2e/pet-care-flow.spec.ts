import { test, expect } from '@playwright/test';
import { assertApiReachable, registerOwner, registerSitter } from './helpers';

/**
 * Exercises the pet-care marketplace loop against the real backend (dc-api / dc-api-v2):
 *
 *   owner registers -> adds a pet -> lists it as looking for a sitter
 *   sitter registers -> finds the listing -> applies to sit (WAITING_APPROVAL — the sitting
 *     doesn't start yet, see TakeCareStatus)
 *   owner sees it awaiting approval and clicks Approve & Pay
 *   the app talks to the real Fintoc Checkout Sessions API and redirects to Fintoc's hosted page
 *
 * Stops there: paying is a real Fintoc-hosted flow (bank login, 2FA, ...), and following it
 * through isn't something to drive via same-origin browser automation, nor something this suite
 * should depend on (it's real infra outside this repo). What matters here is everything on this
 * side of that boundary: the sitter's application gates the sitting behind WAITING_APPROVAL
 * rather than starting it immediately, and clicking "Approve & Pay" genuinely reaches Fintoc
 * (a redirect to a fintoc.com host) rather than erroring or hanging.
 *
 * The rest of the loop — sitter marks the job completed (only reachable from ON_SITTER, which
 * now requires a *real completed payment* to reach) and the resulting payout — isn't reachable
 * headlessly under this flow and isn't covered here. JWS-signed Transfers and webhook signature
 * verification are payout/webhook-only paths with no browser UI either way — covered instead by
 * dc-api-v2's JwsSignerTest, FintocWebhookVerifierTest, and FintocWebhookControllerIT.
 */

const PET_NAME = `Rex${Date.now()}`;

function isoDate(daysFromNow: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().split('T')[0];
}

test.beforeAll(async () => {
  await assertApiReachable();
});

test('owner and sitter reach a real Fintoc checkout for a pet-care assignment', async ({ browser }) => {
  const owner = await registerOwner(browser);
  const sitter = await registerSitter(browser);

  await test.step('owner adds a pet', async () => {
    await owner.page.getByRole('button', { name: 'Add Pet' }).click();
    await expect(owner.page.getByRole('heading', { name: 'Add New Pet' })).toBeVisible();

    const textInputs = owner.page.locator('form input[type="text"]');
    await textInputs.nth(0).fill(PET_NAME);
    await textInputs.nth(1).fill('DOG');
    await textInputs.nth(2).fill('Labrador');

    const numberInputs = owner.page.locator('form input[type="number"]');
    await numberInputs.nth(0).fill('3');
    await numberInputs.nth(1).fill('20');

    await owner.page.locator('form select').selectOption('ACTIVE');
    await owner.page.getByRole('button', { name: 'Create' }).click();

    await expect(owner.page.getByRole('row', { name: new RegExp(PET_NAME) })).toBeVisible();
  });

  await test.step('owner lists the pet as looking for a sitter', async () => {
    await owner.page
      .getByRole('row', { name: new RegExp(PET_NAME) })
      .getByTitle('Looking for Sitter')
      .click();
    await expect(owner.page.getByText(`Looking for a sitter for ${PET_NAME}`)).toBeVisible();

    const dateInputs = owner.page.locator('input[type="date"]');
    await dateInputs.nth(0).fill(isoDate(0));
    await dateInputs.nth(1).fill(isoDate(2));
    await owner.page.locator('input[type="number"]').fill('25');

    await owner.page.getByRole('button', { name: 'Find Sitter' }).click();
    await expect(owner.page.getByText(`Looking for a sitter for ${PET_NAME}`)).not.toBeVisible();
  });

  await test.step('sitter finds the pet and applies to sit — sitting stays WAITING_APPROVAL, not active yet', async () => {
    await sitter.page.getByRole('button', { name: 'Find Pets to Care For' }).click();
    await expect(sitter.page.getByRole('heading', { name: 'Find a Pet to Sit' })).toBeVisible();

    const petCard = sitter.page.locator('article', { hasText: PET_NAME });
    await expect(petCard).toBeVisible();
    await expect(petCard.getByText(owner.username)).toBeVisible();

    await petCard.getByRole('button', { name: 'Apply to Sit' }).click();
    await expect(sitter.page.getByText('Application submitted successfully!')).toBeVisible();

    await sitter.page.reload();
    const assignmentCard = sitter.page.locator('article', { hasText: PET_NAME });
    await expect(assignmentCard).toBeVisible();
    await expect(assignmentCard.getByText('WAITING APPROVAL')).toBeVisible();
    // No "Mark as completed" button yet — the job hasn't started until the owner pays.
    await expect(assignmentCard.getByRole('button', { name: 'Mark as completed' })).not.toBeVisible();
  });

  await test.step('owner sees the application awaiting approval and pays to approve it', async () => {
    await owner.page.reload();
    await expect(owner.page.getByText('Sitter Applications — Approve & Pay')).toBeVisible();

    const applicationCard = owner.page.locator('div', { hasText: PET_NAME }).filter({ hasText: 'Approve & Pay' });
    await expect(applicationCard.first()).toBeVisible();

    await applicationCard.first().getByRole('button', { name: 'Approve & Pay' }).click();
    await expect(owner.page.getByRole('heading', { name: 'Payment Summary' })).toBeVisible();
    await expect(owner.page.getByText('Platform fee (10%)')).toBeVisible();

    await owner.page.getByRole('button', { name: 'Pay with Fintoc' }).click();

    // A real Checkout Session against the real Fintoc API — approving is what flips
    // WAITING_APPROVAL -> ON_SITTER (via the checkout_session.finished webhook / sync poll, once
    // the owner actually finishes paying on Fintoc's side, which this suite doesn't follow).
    await owner.page.waitForURL(/fintoc\.com/, { timeout: 15_000 });
  });
});
