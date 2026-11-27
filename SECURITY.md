# Security policy

Home runs on a screen in people's homes and handles family calendars,
routines and photos, so we take security and privacy reports seriously.

## Reporting a vulnerability

**Please don't open a public issue.** Report privately through GitHub's
[private vulnerability reporting](https://docs.github.com/code-security/security-advisories/guidance-on-reporting-and-writing-information-about-vulnerabilities/privately-reporting-a-security-vulnerability)
(the **Security → Report a vulnerability** tab on the repository).

Please include what an attacker could do, the steps to reproduce, and the
affected version or commit. We aim to acknowledge reports within a week. This
is a volunteer project, so please be patient with fixes.

## Supported versions

Home is pre-1.0. Only the latest commit on `main` is supported.

## Areas we especially care about

- **Agent permissions.** An agent (built-in, browser via WebMCP, or remote)
  performing actions without the person's approval: bypassing the bridge's
  `allow` callback, `data-agent-confirm` or `data-agent-hidden`.
- **Prompt injection through household data.** Event titles, list items and
  page text are written by people and read by agents. Text that makes an
  agent act against the household is in scope.
- **Data sent to model providers.** Anything that sends more than
  `src/lib/agent/context.ts` declares, or sends photos.
- **Generated or improvised UI** escaping its sandbox.
- **Secrets.** API keys reaching the browser or the logs.

## Out of scope

Running Home on a public, unauthenticated URL. There is no authentication
yet, so expose it only on a trusted network.
