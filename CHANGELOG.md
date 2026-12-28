# Changelog

All notable changes to `supdesk` are documented here. This project follows
[Semantic Versioning](https://semver.org/). Below 1.0.0 the minor slot carries breaking
changes, so `^0.1.0` will not resolve to 0.2.0 — upgrade deliberately.

## 0.3.0

### Breaking

- `messages.update` returns `Thread`, not `ThreadWithMessages`. The API never sent
  `messages` in that response, so the field was always `undefined`.
- Response fields the API can send as `null` are now typed that way: `body` on posts and
  changelog entries, `Thread.subject`, `Article.excerpt`, `ArticleSearchResult.snippet`,
  `ArticleCategory.description`, and `version`, `summary`, `access_url` and
  `access_instructions` on `BetaProgram`. Runtime values have not changed.
- A 403 with the `forbidden` code is thrown as `ForbiddenError` again. 0.2.0 deprecated the
  class; the API now returns the code when a key lacks a scope, so it stays.
- `MAX_REQUEST_BYTES` is 1,000,000, the limit the API enforces, not 1,048,576.
- New response fields are required on their interfaces, so hand-written fixtures need them:
  `device_context` on posts, `agent_name` on `Message`, `id` on webhook events, and the
  `Thread` fields below.

### Added

- `customers`: `list`, `get`, `create`, `update` (including linking) and `delete`.
- `events.list`, the project's change feed.
- `submissions` and `feedback`: `update`, `delete`, and `device` on create.
- `messages`: `claim`, `release`, `handoff`, `listNotes` and `addNote`.
- `messages.list` filters `priority`, `claimed`, `external_id`, `updated_after`, `sort` and
  `order`; `sender`, `priority`, `external_id` and `notify` on `messages.create`; `priority`
  on `messages.update`; `notify` on `messages.addMessage`.
- The `wont_fix` thread status, and `priority`, `moderation_status`, `external_id`,
  `claimed_by_key_id`, `claimed_at` and `updated_at` on `Thread`.
- `idempotencyKey` on every call, which also makes a failed `POST` safe to retry, and
  `ifMatch` on `messages.update`.
- `ConflictError` (409), `PreconditionFailedError` (412) and `error.details`.
- Webhooks: the `post.merged` event, and `verifyWebhookSignatureV2`, `constructEventV2` and
  `constructEventV2FromRequest`, which reject replayed deliveries.
- `ChangelogLocale`, the 26 languages a changelog entry accepts, and types for the beta
  program and tester statuses.

### Fixed

- The docs for changelog labels. The API accepts only `new`, `improved` and `fixed`, in
  lowercase, and silently drops anything else.

## 0.2.0

### Deprecated

- `ForbiddenError` and the `'forbidden'` member of `SupDeskErrorCode`. SupDesk no longer
  returns the `forbidden` code — [write access is available on every plan](https://docs.supdesk.app/en/api/authentication)
  (Free, Pro, Team and Business), and the plan gate was the only thing that raised it.

  **The class is still exported, but the library never constructs it**, so an existing

  ```ts
  catch (error) {
    if (error instanceof ForbiddenError) { … }  // compiles, never matches
  }
  ```

  arm silently becomes dead code. The compiler will not tell you — change those arms to
  `SupDeskAPIError` now. The class is removed in 0.3.0.

  A 403 from anywhere else (a proxy, a WAF, a misrouted request) now arrives as the base
  `SupDeskAPIError` with its `status` and `body` intact, exactly as an undocumented 418
  already did.

### Added

- `PostStatus` gains `'backlog'`, usable both as a `status` filter and as a value on the
  post.
- `is_private` and `moderation_status` on `Submission` and `Feedback`, plus the new
  `ModerationStatus` union (`published` / `pending` / `spam`) — every post created through
  the API now runs the same spam assessment as a portal submission. A held post triggers
  no notifications and waits in Spam & moderation in the console.
- `Locale` gains `'ar'`, `'he'` and `'hi'`, for eleven in total. This is API-wide, not
  specific to one endpoint.

### Changed

- Writes no longer require a paid plan; the JSDoc and README throughout say so. Creating a
  submission or feedback item is still metered against the monthly quota (250 on Free),
  which raises `LimitReachedError`.
- Both new post fields are **required** on the response interfaces, because the API always
  sends them. If you hand-author a `Submission` or `Feedback` literal as a test fixture,
  add `is_private` and `moderation_status` to it.

## 0.1.0

Initial release. Typed resources for submissions, feedback, changelog, messages, waitlist,
beta programs and testers, and the help center; typed errors; automatic retry with
backoff; async-iterator pagination; and Web Crypto webhook verification. Runs in Node 18+,
Deno, Bun and Cloudflare Workers.
