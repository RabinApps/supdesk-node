import { describe, expect, it } from 'vitest';
import { SupDesk } from '../src/client.js';
import { Page } from '../src/core/pagination.js';
import { constructEventFromRequest, constructEventV2FromRequest } from '../src/webhooks.js';
import recorded from './client-cases.json';
import { createMockFetch } from './helpers/mock-fetch.js';

/**
 * Replays `client-cases.json`, the calls every SupDesk client library must make the same way. The
 * file is recorded in the main SupDesk repository (`packages/mock-server`); do not edit it here.
 */

interface Reply {
  status: number;
  headers: Record<string, string>;
  body?: Record<string, unknown>;
}

interface CallCase {
  name: string;
  operation: string;
  ids: string[];
  params: Record<string, unknown>;
  options: { idempotency_key?: string; if_match?: string };
  request: {
    method: string;
    path: string;
    query: Record<string, string>;
    headers: Record<string, string>;
    body?: unknown;
  };
  responses: Reply[];
  error?: { status: number; code: string; message: string; details?: unknown[] };
}

interface WebhookCase {
  name: string;
  version: number;
  secret: string;
  payload: string;
  headers: Record<string, string>;
  tolerance: number;
  valid: boolean;
}

const cases = recorded as unknown as { calls: CallCase[]; webhooks: WebhookCase[] };

const camelCase = (name: string) => name.replace(/_(\w)/g, (_, letter: string) => letter.toUpperCase());

/** Calls `beta.testers.get` and the like by name, as a caller without types would. */
function invoke(client: SupDesk, { operation, ids, params, options }: CallCase): Promise<unknown> {
  const callOptions = { idempotencyKey: options.idempotency_key, ifMatch: options.if_match };
  if (operation === 'customers.unlink') {
    return client.customers.update(ids[0]!, { primary_customer_id: null });
  }
  const steps = camelCase(operation).split('.');
  const method = steps.pop()!;
  const resource = steps.reduce<any>((target, step) => target[step], client);
  // Reads by id and deletes take no parameters, except where a case has some.
  const takesParams = !/^(get|delete)$/.test(method) || Object.keys(params).length > 0;
  return resource[method](...ids, ...(takesParams ? [params] : []), callOptions);
}

describe('calls', () => {
  it.each(cases.calls)('$name', async (testCase) => {
    const { request, responses, error } = testCase;
    const { fetch, calls } = createMockFetch(
      responses.map(({ status, headers, body }) => ({ status, headers, json: body })),
    );
    const client = new SupDesk({ apiKey: 'sd_test_mock', fetch });
    const outcome = await invoke(client, testCase).then(
      (value) => ({ value, thrown: undefined }),
      (thrown: unknown) => ({ value: undefined, thrown }),
    );

    expect(calls).toHaveLength(responses.length);
    for (const call of calls) {
      expect(call.method).toBe(request.method);
      expect(call.url.pathname).toBe(request.path);
      expect(Object.fromEntries(call.url.searchParams)).toEqual(request.query);
      expect(call.body).toEqual(request.body);
      expect(call.headers.get('authorization')).toBe('Bearer sd_test_mock');
      for (const name of ['idempotency-key', 'if-match']) {
        expect(call.headers.get(name), name).toBe(request.headers[name] ?? null);
      }
    }

    if (error) {
      const { status, code, message, details = [] } = error;
      expect(outcome.thrown).toMatchObject({ status, code, message, details });
      return;
    }
    expect(outcome.thrown).toBeUndefined();
    const body = responses.at(-1)!.body;
    const { value } = outcome;
    if (value instanceof Page) {
      expect({ data: value.data, pagination: value.pagination }).toEqual(body);
    } else {
      // Two lists have their own kind of paging and come back whole.
      const isWhole = ['messages.list_notes', 'events.list'].includes(testCase.operation);
      expect(value).toEqual(isWhole ? body : body?.data);
    }
  });
});

describe('webhooks', () => {
  it.each(cases.webhooks)('$name', async ({ version, secret, payload, headers, tolerance, valid }) => {
    const request = new Request('https://example.com', { method: 'POST', body: payload, headers });
    const event =
      version === 2
        ? constructEventV2FromRequest(request, secret, { toleranceSeconds: tolerance })
        : constructEventFromRequest(request, secret);
    if (valid) await expect(event).resolves.toEqual(JSON.parse(payload));
    else await expect(event).rejects.toThrow();
  });
});
