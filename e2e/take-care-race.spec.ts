import { test, expect } from '@playwright/test';
import { API_BASE_URL, assertApiReachable, registerViaApi } from './helpers';

/**
 * Regression test for a fixed race condition: TakeCareService.assignPetToSitter used to read the
 * take-care row, then write it back with no locking, so two sitters applying at nearly the same
 * moment could both succeed — the second write silently clobbering the first. The fix makes the
 * status check and the assignment a single conditional UPDATE, so only one concurrent caller can
 * still match the WHERE clause.
 *
 * Pure API test (no browser) — this is a backend concurrency property, not a UI flow.
 */

test.beforeAll(async () => {
  await assertApiReachable();
});

test('only one of several concurrent sitters can be assigned to the same open pet', async ({ request }) => {
  const owner = await registerViaApi(request, 'race_owner', ['OWNER']);

  const petRes = await request.post(`${API_BASE_URL}/pets`, {
    headers: { Authorization: `Bearer ${owner.token}` },
    data: {
      name: 'RaceDog', type: 'DOG', breed: 'Mix', age: 2, weight: 10,
      status: 'ACTIVE', notes: '', ownerId: owner.id, petStatus: 'ACTIVE', services: [],
    },
  });
  const pet = await petRes.json();

  await request.post(`${API_BASE_URL}/take-care`, {
    headers: { Authorization: `Bearer ${owner.token}` },
    data: {
      petId: pet.id, startDate: '2026-08-05', endDate: '2026-08-07',
      dailyRate: 25, notes: '', status: 'LOOKING_FOR_SITTER',
    },
  });

  const sitterCount = 5;
  const sitters = await Promise.all(
    Array.from({ length: sitterCount }, () => registerViaApi(request, 'race_sitter', ['SITTER']))
  );

  const responses = await Promise.all(
    sitters.map((sitter) =>
      request.post(`${API_BASE_URL}/take-care/pet/${pet.id}/assign`, {
        headers: { Authorization: `Bearer ${sitter.token}` },
        data: {
          sitterId: sitter.id, startDate: '2026-08-05', endDate: '2026-08-07',
          dailyRate: 25, totalAmount: 75, notes: '',
        },
      })
    )
  );

  const successes = responses.filter((r) => r.status() === 201);
  const rejections = responses.filter((r) => r.status() === 404 || r.status() === 409);

  expect(successes).toHaveLength(1);
  expect(rejections).toHaveLength(sitterCount - 1);

  const finalPet = await request.get(`${API_BASE_URL}/take-care/pet/${pet.id}`, {
    headers: { Authorization: `Bearer ${owner.token}` },
  });
  const takeCares = await finalPet.json();
  expect(takeCares).toHaveLength(1);
  // Applying no longer starts the sitting directly — it gates behind WAITING_APPROVAL until the
  // owner pays to approve it (see TakeCareStatus / PaymentService).
  expect(takeCares[0].status).toBe('WAITING_APPROVAL');
});
