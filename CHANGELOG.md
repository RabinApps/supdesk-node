# Changelog

All notable changes to `supdesk` are documented here. This project follows
[Semantic Versioning](https://semver.org/). Below 1.0.0 the minor slot carries breaking
changes, so `^0.1.0` will not resolve to 0.2.0 — upgrade deliberately.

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
