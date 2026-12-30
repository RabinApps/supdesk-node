import { describe, expect, it } from 'vitest';
import { SupDesk } from '../../src/client.js';
import { Page } from '../../src/core/pagination.js';
import { createMockFetch, pageOf, type MockResponseSpec } from '../helpers/mock-fetch.js';

/**
 * Resource classes are thin and highly repetitive, so they are covered by one
 * table rather than forty near-identical suites. Each row pins the wire
 * contract: method, path, query and body.
 */
interface EndpointCase {
  name: string;
  invoke: (client: SupDesk) => Promise<unknown>;
  response: MockResponseSpec;
  method: string;
  pathname: string;
  /** Expected query string, without the leading `?`. */
  search?: string;
  body?: unknown;
}

const listResponse = { json: pageOf([{ id: 'x_1' }]) };
const objectResponse = { json: { data: { id: 'x_1' } } };
const noContent = { status: 204 };

const CASES: EndpointCase[] = [
  // ── submissions ────────────────────────────────────────────────────────────
  {
    name: 'submissions.list',
    invoke: (c) => c.submissions.list(),
    response: listResponse,
    method: 'GET',
    pathname: '/v1/submissions',
  },
  {
    name: 'submissions.list with filters',
    invoke: (c) => c.submissions.list({ status: 'open', type: 'bug', limit: 50, offset: 10 }),
    response: listResponse,
    method: 'GET',
    pathname: '/v1/submissions',
    search: 'status=open&type=bug&limit=50&offset=10',
  },
  {
    name: 'submissions.list by backlog',
    invoke: (c) => c.submissions.list({ status: 'backlog' }),
    response: listResponse,
    method: 'GET',
    pathname: '/v1/submissions',
    search: 'status=backlog',
  },
  {
    name: 'submissions.get',
    invoke: (c) => c.submissions.get('sub_1'),
    response: objectResponse,
    method: 'GET',
    pathname: '/v1/submissions/sub_1',
  },
  {
    name: 'submissions.create',
    invoke: (c) =>
      c.submissions.create({ type: 'bug', title: 'Broken', email: 'a@example.com' }),
    response: objectResponse,
    method: 'POST',
    pathname: '/v1/submissions',
    body: { type: 'bug', title: 'Broken', email: 'a@example.com' },
  },
  {
    name: 'submissions.create in a new locale',
    invoke: (c) =>
      c.submissions.create({
        type: 'feature',
        title: 'دعم اللغة العربية',
        email: 'a@example.com',
        locale: 'ar',
      }),
    response: objectResponse,
    method: 'POST',
    pathname: '/v1/submissions',
    body: {
      type: 'feature',
      title: 'دعم اللغة العربية',
      email: 'a@example.com',
      locale: 'ar',
    },
  },

  // ── feedback ───────────────────────────────────────────────────────────────
  {
    name: 'feedback.list',
    invoke: (c) => c.feedback.list({ status: 'planned' }),
    response: listResponse,
    method: 'GET',
    pathname: '/v1/feedback',
    search: 'status=planned',
  },
  {
    name: 'feedback.get',
    invoke: (c) => c.feedback.get('fb_1'),
    response: objectResponse,
    method: 'GET',
    pathname: '/v1/feedback/fb_1',
  },
  {
    name: 'feedback.create',
    invoke: (c) => c.feedback.create({ title: 'Nice', email: 'a@example.com', locale: 'de' }),
    response: objectResponse,
    method: 'POST',
    pathname: '/v1/feedback',
    body: { title: 'Nice', email: 'a@example.com', locale: 'de' },
  },

  // ── changelog ──────────────────────────────────────────────────────────────
  {
    name: 'changelog.list',
    invoke: (c) => c.changelog.list({ locale: 'fr' }),
    response: listResponse,
    method: 'GET',
    pathname: '/v1/changelog',
    search: 'locale=fr',
  },
  {
    name: 'changelog.get with locale',
    invoke: (c) => c.changelog.get('cl_1', { locale: 'ja' }),
    response: objectResponse,
    method: 'GET',
    pathname: '/v1/changelog/cl_1',
    search: 'locale=ja',
  },
  {
    name: 'changelog.create',
    invoke: (c) => c.changelog.create({ title: 'v2', labels: ['New', 'Fixed'], version: '2.0.0' }),
    response: objectResponse,
    method: 'POST',
    pathname: '/v1/changelog',
    body: { title: 'v2', labels: ['New', 'Fixed'], version: '2.0.0' },
  },
  {
    name: 'changelog.update',
    invoke: (c) => c.changelog.update('cl_1', { status: 'published' }),
    response: objectResponse,
    method: 'PATCH',
    pathname: '/v1/changelog/cl_1',
    body: { status: 'published' },
  },
  {
    name: 'changelog.delete',
    invoke: (c) => c.changelog.delete('cl_1'),
    response: noContent,
    method: 'DELETE',
    pathname: '/v1/changelog/cl_1',
  },

  // ── messages ───────────────────────────────────────────────────────────────
  {
    name: 'messages.list',
    invoke: (c) => c.messages.list({ status: 'closed' }),
    response: listResponse,
    method: 'GET',
    pathname: '/v1/messages',
    search: 'status=closed',
  },
  {
    name: 'messages.get',
    invoke: (c) => c.messages.get('thr_1'),
    response: { json: { data: { id: 'thr_1', messages: [] } } },
    method: 'GET',
    pathname: '/v1/messages/thr_1',
  },
  {
    name: 'messages.create',
    invoke: (c) => c.messages.create({ email: 'a@example.com', subject: 'Help' }),
    response: objectResponse,
    method: 'POST',
    pathname: '/v1/messages',
    body: { email: 'a@example.com', subject: 'Help' },
  },
  {
    name: 'messages.update',
    invoke: (c) => c.messages.update('thr_1', { status: 'closed' }),
    response: objectResponse,
    method: 'PATCH',
    pathname: '/v1/messages/thr_1',
    body: { status: 'closed' },
  },
  {
    name: 'messages.delete',
    invoke: (c) => c.messages.delete('thr_1'),
    response: noContent,
    method: 'DELETE',
    pathname: '/v1/messages/thr_1',
  },
  {
    name: 'messages.addMessage',
    invoke: (c) => c.messages.addMessage('thr_1', { body: 'On it', sender: 'member' }),
    response: objectResponse,
    method: 'POST',
    pathname: '/v1/messages/thr_1/messages',
    body: { body: 'On it', sender: 'member' },
  },

  // ── waitlist ───────────────────────────────────────────────────────────────
  {
    name: 'waitlist.list',
    invoke: (c) => c.waitlist.list({ search: 'acme', status: 'waiting' }),
    response: listResponse,
    method: 'GET',
    pathname: '/v1/waitlist/signups',
    search: 'search=acme&status=waiting',
  },
  {
    name: 'waitlist.get',
    invoke: (c) => c.waitlist.get('wl_1'),
    response: objectResponse,
    method: 'GET',
    pathname: '/v1/waitlist/signups/wl_1',
  },
  {
    name: 'waitlist.create',
    invoke: (c) => c.waitlist.create({ email: 'a@example.com', referral_code: 'ref_9' }),
    response: objectResponse,
    method: 'POST',
    pathname: '/v1/waitlist/signups',
    body: { email: 'a@example.com', referral_code: 'ref_9' },
  },
  {
    name: 'waitlist.update',
    invoke: (c) => c.waitlist.update('wl_1', { status: 'invited' }),
    response: objectResponse,
    method: 'PATCH',
    pathname: '/v1/waitlist/signups/wl_1',
    body: { status: 'invited' },
  },
  {
    name: 'waitlist.delete',
    invoke: (c) => c.waitlist.delete('wl_1'),
    response: noContent,
    method: 'DELETE',
    pathname: '/v1/waitlist/signups/wl_1',
  },

  // ── beta programs ──────────────────────────────────────────────────────────
  {
    name: 'beta.programs.list',
    invoke: (c) => c.beta.programs.list({ status: 'active' }),
    response: listResponse,
    method: 'GET',
    pathname: '/v1/beta/programs',
    search: 'status=active',
  },
  {
    name: 'beta.programs.get',
    invoke: (c) => c.beta.programs.get('bp_1'),
    response: objectResponse,
    method: 'GET',
    pathname: '/v1/beta/programs/bp_1',
  },
  {
    name: 'beta.programs.create',
    invoke: (c) => c.beta.programs.create({ name: 'Beta 1', allow_public_signup: true }),
    response: objectResponse,
    method: 'POST',
    pathname: '/v1/beta/programs',
    body: { name: 'Beta 1', allow_public_signup: true },
  },
  {
    name: 'beta.programs.update',
    invoke: (c) => c.beta.programs.update('bp_1', { summary: 'Updated' }),
    response: objectResponse,
    method: 'PATCH',
    pathname: '/v1/beta/programs/bp_1',
    body: { summary: 'Updated' },
  },
  {
    name: 'beta.programs.delete',
    invoke: (c) => c.beta.programs.delete('bp_1'),
    response: noContent,
    method: 'DELETE',
    pathname: '/v1/beta/programs/bp_1',
  },

  // ── beta testers ───────────────────────────────────────────────────────────
  {
    name: 'beta.testers.list',
    invoke: (c) => c.beta.testers.list('bp_1', { limit: 5 }),
    response: listResponse,
    method: 'GET',
    pathname: '/v1/beta/programs/bp_1/testers',
    search: 'limit=5',
  },
  {
    name: 'beta.testers.get',
    invoke: (c) => c.beta.testers.get('bp_1', 'bt_1'),
    response: objectResponse,
    method: 'GET',
    pathname: '/v1/beta/programs/bp_1/testers/bt_1',
  },
  {
    name: 'beta.testers.create',
    invoke: (c) => c.beta.testers.create('bp_1', { email: 'a@example.com' }),
    response: objectResponse,
    method: 'POST',
    pathname: '/v1/beta/programs/bp_1/testers',
    body: { email: 'a@example.com' },
  },
  {
    name: 'beta.testers.delete',
    invoke: (c) => c.beta.testers.delete('bp_1', 'bt_1'),
    response: noContent,
    method: 'DELETE',
    pathname: '/v1/beta/programs/bp_1/testers/bt_1',
  },

  // ── help center ────────────────────────────────────────────────────────────
  {
    name: 'articles.list',
    invoke: (c) => c.articles.list({ status: 'published', category_id: 'cat_1' }),
    response: listResponse,
    method: 'GET',
    pathname: '/v1/articles',
    search: 'status=published&category_id=cat_1',
  },
  {
    name: 'articles.search',
    invoke: (c) => c.articles.search({ q: 'reset password', limit: 5 }),
    response: { json: { data: [{ id: 'a_1', rank: 0.9 }] } },
    method: 'GET',
    pathname: '/v1/articles/search',
    search: 'q=reset+password&limit=5',
  },
  {
    name: 'articles.get',
    invoke: (c) => c.articles.get('a_1'),
    response: objectResponse,
    method: 'GET',
    pathname: '/v1/articles/a_1',
  },
  {
    name: 'articles.create',
    invoke: (c) => c.articles.create({ title: 'How to', body: '# Steps' }),
    response: objectResponse,
    method: 'POST',
    pathname: '/v1/articles',
    body: { title: 'How to', body: '# Steps' },
  },
  {
    name: 'articles.update',
    invoke: (c) => c.articles.update('a_1', { status: 'published' }),
    response: objectResponse,
    method: 'PATCH',
    pathname: '/v1/articles/a_1',
    body: { status: 'published' },
  },
  {
    name: 'articles.delete',
    invoke: (c) => c.articles.delete('a_1'),
    response: noContent,
    method: 'DELETE',
    pathname: '/v1/articles/a_1',
  },
  {
    name: 'articleCategories.list',
    invoke: (c) => c.articleCategories.list({ limit: 100 }),
    response: listResponse,
    method: 'GET',
    pathname: '/v1/article-categories',
    search: 'limit=100',
  },
  {
    name: 'articleCategories.get',
    invoke: (c) => c.articleCategories.get('cat_1'),
    response: objectResponse,
    method: 'GET',
    pathname: '/v1/article-categories/cat_1',
  },
  {
    name: 'articleCategories.create',
    invoke: (c) => c.articleCategories.create({ name: 'Billing', sort_order: 2 }),
    response: objectResponse,
    method: 'POST',
    pathname: '/v1/article-categories',
    body: { name: 'Billing', sort_order: 2 },
  },
  {
    name: 'articleCategories.update',
    invoke: (c) => c.articleCategories.update('cat_1', { name: 'Payments' }),
    response: objectResponse,
    method: 'PATCH',
    pathname: '/v1/article-categories/cat_1',
    body: { name: 'Payments' },
  },
  {
    name: 'articleCategories.delete',
    invoke: (c) => c.articleCategories.delete('cat_1'),
    response: noContent,
    method: 'DELETE',
    pathname: '/v1/article-categories/cat_1',
  },

  // ── added in 0.3.0 ─────────────────────────────────────────────────────────
  {
    name: 'submissions.update',
    invoke: (c) => c.submissions.update('sub_1', { status: 'done', is_private: true, body: null }),
    response: objectResponse,
    method: 'PATCH',
    pathname: '/v1/submissions/sub_1',
    body: { status: 'done', is_private: true, body: null },
  },
  {
    name: 'submissions.delete',
    invoke: (c) => c.submissions.delete('sub_1'),
    response: noContent,
    method: 'DELETE',
    pathname: '/v1/submissions/sub_1',
  },
  {
    name: 'feedback.update',
    invoke: (c) => c.feedback.update('fb_1', { status: 'done', is_private: true, body: null }),
    response: objectResponse,
    method: 'PATCH',
    pathname: '/v1/feedback/fb_1',
    body: { status: 'done', is_private: true, body: null },
  },
  {
    name: 'feedback.delete',
    invoke: (c) => c.feedback.delete('fb_1'),
    response: noContent,
    method: 'DELETE',
    pathname: '/v1/feedback/fb_1',
  },
  {
    name: 'submissions.create with a device',
    invoke: (c) => c.submissions.create({ type: 'bug', title: 'T', email: 'a@example.com', device: { os: 'iOS', osVersion: '18.2' } }),
    response: objectResponse,
    method: 'POST',
    pathname: '/v1/submissions',
    body: { type: 'bug', title: 'T', email: 'a@example.com', device: { os: 'iOS', osVersion: '18.2' } },
  },
  {
    name: 'changelog.create in a changelog-only locale',
    invoke: (c) => c.changelog.create({ title: 'v2', locale: 'pt' }),
    response: objectResponse,
    method: 'POST',
    pathname: '/v1/changelog',
    body: { title: 'v2', locale: 'pt' },
  },
  {
    name: 'messages.list with queue filters',
    invoke: (c) => c.messages.list({ priority: 'high', claimed: false, external_id: 'crm-42', updated_after: '2026-07-01T00:00:00Z', sort: 'updated_at', order: 'asc' }),
    response: listResponse,
    method: 'GET',
    pathname: '/v1/messages',
    search: 'priority=high&claimed=false&external_id=crm-42&updated_after=2026-07-01T00%3A00%3A00Z&sort=updated_at&order=asc',
  },
  {
    name: 'messages.create for a customer',
    invoke: (c) => c.messages.create({ email: 'a@example.com', body: 'Help', sender: 'end_user', priority: 'urgent', external_id: 'crm-42', notify: false }),
    response: objectResponse,
    method: 'POST',
    pathname: '/v1/messages',
    body: { email: 'a@example.com', body: 'Help', sender: 'end_user', priority: 'urgent', external_id: 'crm-42', notify: false },
  },
  {
    name: 'messages.update to wont fix',
    invoke: (c) => c.messages.update('thr_1', { status: 'wont_fix', priority: 'low' }),
    response: objectResponse,
    method: 'PATCH',
    pathname: '/v1/messages/thr_1',
    body: { status: 'wont_fix', priority: 'low' },
  },
  {
    name: 'messages.claim',
    invoke: (c) => c.messages.claim('thr_1'),
    response: objectResponse,
    method: 'POST',
    pathname: '/v1/messages/thr_1/claim',
    body: {},
  },
  {
    name: 'messages.claim by force',
    invoke: (c) => c.messages.claim('thr_1', { force: true }),
    response: objectResponse,
    method: 'POST',
    pathname: '/v1/messages/thr_1/claim',
    body: { force: true },
  },
  {
    name: 'messages.release',
    invoke: (c) => c.messages.release('thr_1'),
    response: objectResponse,
    method: 'POST',
    pathname: '/v1/messages/thr_1/release',
    body: {},
  },
  {
    name: 'messages.handoff',
    invoke: (c) => c.messages.handoff('thr_1', { note: 'Charged twice', to: 'billing' }),
    response: objectResponse,
    method: 'POST',
    pathname: '/v1/messages/thr_1/handoff',
    body: { note: 'Charged twice', to: 'billing' },
  },
  {
    name: 'messages.listNotes',
    invoke: (c) => c.messages.listNotes('thr_1', { limit: 200, cursor: 'abc' }),
    response: { json: { data: [], next_cursor: null } },
    method: 'GET',
    pathname: '/v1/messages/thr_1/notes',
    search: 'limit=200&cursor=abc',
  },
  {
    name: 'messages.addNote',
    invoke: (c) => c.messages.addNote('thr_1', { body: 'Checked logs' }),
    response: objectResponse,
    method: 'POST',
    pathname: '/v1/messages/thr_1/notes',
    body: { body: 'Checked logs' },
  },
  {
    name: 'customers.list',
    invoke: (c) => c.customers.list({ q: 'jamie', limit: 5 }),
    response: listResponse,
    method: 'GET',
    pathname: '/v1/customers',
    search: 'q=jamie&limit=5',
  },
  {
    name: 'customers.get',
    invoke: (c) => c.customers.get('cus_1'),
    response: objectResponse,
    method: 'GET',
    pathname: '/v1/customers/cus_1',
  },
  {
    name: 'customers.create',
    invoke: (c) => c.customers.create({ email: 'a@example.com', name: 'Jamie' }),
    response: objectResponse,
    method: 'POST',
    pathname: '/v1/customers',
    body: { email: 'a@example.com', name: 'Jamie' },
  },
  {
    name: 'customers.update to unlink',
    invoke: (c) => c.customers.update('cus_1', { primary_customer_id: null }),
    response: objectResponse,
    method: 'PATCH',
    pathname: '/v1/customers/cus_1',
    body: { primary_customer_id: null },
  },
  {
    name: 'customers.delete',
    invoke: (c) => c.customers.delete('cus_1'),
    response: noContent,
    method: 'DELETE',
    pathname: '/v1/customers/cus_1',
  },
  {
    name: 'events.list',
    invoke: (c) => c.events.list({ after: 1280, type: 'thread.reopened', limit: 100 }),
    response: { json: { data: [], pagination: { limit: 100, has_more: false, next_cursor: 1280 } } },
    method: 'GET',
    pathname: '/v1/events',
    search: 'after=1280&type=thread.reopened&limit=100',
  },
];

describe('endpoint wire contract', () => {
  it.each(CASES)('$name', async (testCase) => {
    const mock = createMockFetch(testCase.response);
    const client = new SupDesk({ apiKey: 'sd_live_test', fetch: mock.fetch });

    await testCase.invoke(client);

    expect(mock.calls).toHaveLength(1);
    const call = mock.calls[0]!;

    expect(call.method).toBe(testCase.method);
    expect(call.url.pathname).toBe(testCase.pathname);
    expect(call.url.search).toBe(testCase.search ? `?${testCase.search}` : '');
    expect(call.body).toEqual(testCase.body);
  });

  it('exercises every public method on every resource', () => {
    // Derived from the resources themselves rather than a hand-kept number, so
    // adding an endpoint without a row here fails instead of silently passing.
    const client = new SupDesk({ apiKey: 'k' });
    const groups: Record<string, object> = {
      submissions: client.submissions,
      feedback: client.feedback,
      changelog: client.changelog,
      messages: client.messages,
      waitlist: client.waitlist,
      'beta.programs': client.beta.programs,
      'beta.testers': client.beta.testers,
      articles: client.articles,
      articleCategories: client.articleCategories,
      customers: client.customers,
      events: client.events,
    };

    const expected = new Set<string>();
    for (const [prefix, resource] of Object.entries(groups)) {
      for (const method of Object.getOwnPropertyNames(Object.getPrototypeOf(resource))) {
        if (method !== 'constructor') expected.add(`${prefix}.${method}`);
      }
    }

    const covered = new Set(CASES.map((testCase) => testCase.name.split(' ')[0]));

    expect([...expected].filter((method) => !covered.has(method))).toEqual([]);
  });
});

describe('return values', () => {
  it('unwraps the data envelope on a single resource', async () => {
    const mock = createMockFetch({ json: { data: { id: 'sub_1', title: 'Broken' } } });
    const client = new SupDesk({ apiKey: 'k', fetch: mock.fetch });

    await expect(client.submissions.get('sub_1')).resolves.toEqual({
      id: 'sub_1',
      title: 'Broken',
    });
  });

  it('surfaces is_private and moderation_status on a post', async () => {
    const mock = createMockFetch({
      json: {
        data: {
          id: 'sub_1',
          type: 'bug',
          title: 'Held for review',
          body: '',
          status: 'backlog',
          is_private: true,
          moderation_status: 'pending',
          created_at: '2026-08-19T09:00:00Z',
        },
      },
    });
    const client = new SupDesk({ apiKey: 'k', fetch: mock.fetch });

    const submission = await client.submissions.get('sub_1');

    expect(submission.is_private).toBe(true);
    expect(submission.moderation_status).toBe('pending');
    expect(submission.status).toBe('backlog');
  });

  it('returns an auto-paging Page from list endpoints', async () => {
    const mock = createMockFetch({ json: pageOf([{ id: 'sub_1' }], { has_more: false }) });
    const client = new SupDesk({ apiKey: 'k', fetch: mock.fetch });

    const page = await client.submissions.list();

    expect(page).toBeInstanceOf(Page);
    expect(page.data).toEqual([{ id: 'sub_1' }]);
  });

  it('walks pages transparently while preserving the filters', async () => {
    const mock = createMockFetch([
      { json: pageOf([{ id: 'sub_1' }], { limit: 1, offset: 0, has_more: true }) },
      { json: pageOf([{ id: 'sub_2' }], { limit: 1, offset: 1, has_more: false }) },
    ]);
    const client = new SupDesk({ apiKey: 'k', fetch: mock.fetch });

    const ids: string[] = [];
    for await (const item of await client.submissions.list({ status: 'open', limit: 1 })) {
      ids.push((item as { id: string }).id);
    }

    expect(ids).toEqual(['sub_1', 'sub_2']);
    expect(mock.calls[1]!.url.search).toBe('?status=open&limit=1&offset=1');
  });

  it('returns undefined from delete endpoints', async () => {
    const mock = createMockFetch({ status: 204 });
    const client = new SupDesk({ apiKey: 'k', fetch: mock.fetch });

    await expect(client.articles.delete('a_1')).resolves.toBeUndefined();
  });

  it('returns a plain array from search, which is not paginated', async () => {
    const mock = createMockFetch({ json: { data: [{ id: 'a_1', rank: 1 }] } });
    const client = new SupDesk({ apiKey: 'k', fetch: mock.fetch });

    await expect(client.articles.search({ q: 'billing' })).resolves.toEqual([
      { id: 'a_1', rank: 1 },
    ]);
  });

  it('escapes ids so they cannot rewrite the route', async () => {
    const mock = createMockFetch({ json: { data: {} } });
    const client = new SupDesk({ apiKey: 'k', fetch: mock.fetch });

    await client.submissions.get('../../admin');

    expect(mock.calls[0]!.url.pathname).toBe('/v1/submissions/..%2F..%2Fadmin');
  });

  it('threads per-call options through to the request', async () => {
    const mock = createMockFetch({ json: { data: {} } });
    const client = new SupDesk({ apiKey: 'k', fetch: mock.fetch });

    await client.submissions.get('sub_1', { headers: { 'x-trace': 'abc' } });

    expect(mock.calls[0]!.headers.get('x-trace')).toBe('abc');
  });

  it('keeps both cursors, which sit outside the data envelope', async () => {
    const mock = createMockFetch([
      { json: { data: [{ id: 'n_1' }], next_cursor: 'older' } },
      { json: { data: [{ id: 7 }], pagination: { limit: 25, has_more: true, next_cursor: 7 } } },
    ]);
    const client = new SupDesk({ apiKey: 'k', fetch: mock.fetch });

    expect((await client.messages.listNotes('thr_1')).next_cursor).toBe('older');
    expect((await client.events.list()).pagination.next_cursor).toBe(7);
  });

  it('sends ifMatch as If-Match without losing other headers', async () => {
    const mock = createMockFetch({ json: { data: {} } });
    const client = new SupDesk({ apiKey: 'k', fetch: mock.fetch });

    await client.messages.update(
      'thr_1',
      { status: 'closed' },
      { ifMatch: '2026-03-01T10:00:00.123456+00:00', headers: { 'x-trace': 'abc' } },
    );

    expect(mock.calls[0]!.headers.get('if-match')).toBe('2026-03-01T10:00:00.123456+00:00');
    expect(mock.calls[0]!.headers.get('x-trace')).toBe('abc');
  });

  it('sends an idempotency key and retries that POST', async () => {
    const mock = createMockFetch([
      new TypeError('socket hang up'),
      { json: { data: { id: 'thr_1' } } },
    ]);
    const client = new SupDesk({ apiKey: 'k', fetch: mock.fetch });

    await client.messages.create({ email: 'a@example.com' }, { idempotencyKey: 'job-1' });

    expect(mock.calls.map((call) => call.headers.get('idempotency-key'))).toEqual([
      'job-1',
      'job-1',
    ]);
  });
});
