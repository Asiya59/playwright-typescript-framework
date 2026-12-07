import { expect, test } from '../../src/fixtures/test';

test.describe('booking health', { tag: ['@api', '@regression'] }, () => {
  test('answers the health check with 201 Created', async ({ apiClient }) => {
    const response = await apiClient.ping();

    // Delete also returns 201. Ping does too, and a check that only allows 200
    // would call a healthy service down.
    expect(response.status()).toBe(201);
    expect(response.headers()['content-type']).toContain('text/plain');
    expect(await response.text()).toBe('Created');
  });
});
