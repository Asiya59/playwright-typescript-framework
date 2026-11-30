import type { APIResponse } from '@playwright/test';

/**
 * Read the body once and parse it.
 * Playwright responses can only be read one time, so callers should not
 * also call response.json() or response.text().
 */
export async function readJson(response: APIResponse): Promise<unknown> {
  const text = await response.text();
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new Error(
      `Expected a JSON body but the API returned ${response.status()} with: ${text.slice(0, 300)}`,
    );
  }
}
