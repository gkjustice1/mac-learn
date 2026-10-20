# PR #59 follow-up evidence — October 19, 2026

Scope: preparation branch only. No production SQL, invitation, or migration was executed.

## Changes

- Added four real-server-action regressions for returned Auth deletion errors and thrown transport failures after identity/role-assignment failure. Cleanup failure now returns an administrator-recovery message and emits a server-side event with the affected Auth user ID; no raw provider error or credential is logged.
- Added `scripts/test-legacy-retirement-refusal.mjs`. It executes the actual retirement migration SQL against the pre-retirement local schema, requires the exact refusal exception for an unmatched profile, compares all public policies and the three affected helper definitions, and rolls back fixtures. It refuses to run against an already-retired schema and connects only to the disposable localhost database.
- Database CI now starts at the predecessor schema, runs the refusal test, then applies the actual retirement migration and runs the existing complete database suite. Historical migration files are unchanged.

## Verification and limits

Local application tests: 97/97 passed, including 15 invitation-orchestration tests. Lint and type-check results are recorded in the PR comment. Database refusal execution and complete replay require the new CI run: this workstation has no Docker, PostgreSQL client, or Supabase CLI. Do not represent syntax inspection as a database pass.

Read-only discovery identified the non-default Supabase `mac-learn-invitation-test` branch (`honfwsjgsvrmgvxoyfdw`), separate from production. It has zero Auth users. The connected Vercel API returned 404 for both the previously recorded invitation-test project name and its exact project ID in the recorded team. Thus the live application configuration, deployment identity, and database linkage could not be independently verified. No invitation was sent. No controlled mailbox or signed-in non-production administrator was established.

## Remaining gates

1. Require the new CI refusal test, migration application, full database suite, Application Quality and deployment checks to pass on the final commit; refresh Codex review.
2. Restore or identify an accessible test application linked exclusively to the isolated branch. Verify schema/migration alignment and callback configuration before writes. Use a controlled mailbox and non-production administrator to run the real invitation action, acceptance/password setup, activation and role routing, with cross-tenant denial and failure recovery evidence. Failed Auth deletion must be recovered by inspecting the recorded user ID and confirming it is the failed test invite before deletion; never retry against an existing active/disabled enterprise identity blindly.
3. Confirm external-consumer coverage or document owner acceptance of the stated inventory visibility limits.
4. Refresh aggregate inventory immediately before specifically authorized production application. Production alias/browser evidence follows authorized deployment. Tutor assignment/retention and full-platform certification remain separate.

Release decision: HOLD for live integration and final CI evidence. No production deployment authorization is implied.

## October 20 follow-up — dependency scope and deployment access

Current implementation head inspected: `3d78b2221a7c56cf2ff445fd4509d541ff88c64d` (existing dependency remediation; not recreated). Next.js and eslint-config-next are pinned to 16.4.2. The lockfile also updates sharp/libvips, source-map-js and brace-expansion.

Quality #370 (`39421989548`) passed both Application and Database jobs. Its dependency gate is explicitly `npm audit --omit=dev --audit-level=high`, not the former full audit. Local production audit independently reports zero vulnerabilities. All 97 application tests passed locally on this head.

A separate full audit still reports five high-severity findings through this single development dependency chain:

`eslint-config-next -> @next/eslint-plugin-next -> fast-glob -> micromatch -> braces@3.0.3`

Advisory GHSA-vfj7-8cjw-p6xm affects braces <=3.0.3 and lists no patched version as checked October 20. npm registry reports braces 3.0.3 as latest. Do not claim all dependencies are clean or treat production-only audit success as acceptance of the development-tool findings. The proposed npm downgrade to eslint-config-next 14.2.35 is incompatible with the chosen Next.js 16 toolchain and was not applied. This repo does not configure next.rootDir glob settings; the inspected plugin only calls fast-glob when that setting is supplied. This is bounded exposure analysis, not a vulnerability fix or accepted exception. Track a compatible upstream fix or separately reviewed lint-toolchain change; no blanket risk acceptance is recorded.

### Verified access blocker

The authenticated Vercel connection lists the expected team (`gkjuste-4316`) but no projects. GitHub's Vercel bot reports the invitation-test preview Ready on October 20. An HTTP request reaches the preview and redirects to Vercel SSO, so the deployment is not established as missing. The connector's protected-deployment fetch fails at `read_protection_bypass` with HTTP 403 for the exact deployment `dpl_GqBzKBQB8c6PGn1kZamGyNfGREMv`. Vercel explicitly requests project/team authorization for the connection. No local Vercel CLI is installed/authenticated for a mapped fallback.

User action required: update/reconnect the Vercel connection using the account with access to team `gkjuste-4316`, and authorize project `mac-learn-invitation-test` (`prj_WZMOdodtj8fqnDfTXphfKxeuSRIv`). If already authorized, verify that account's project permission. Do not disable deployment protection or broaden production access.

After access is restored: verify preview commit and non-production database linkage, schema alignment and callback URLs; establish the controlled mailbox and isolated administrator; execute the existing real invitation/acceptance/password/activation/routing and failure-recovery flow, and attach sanitized evidence. No secrets or invitation tokens belong in PR comments.

Live flow remains unexecuted. PR remains open/unmerged; production migration remains unauthorized and unapplied by this work. Release decision: HOLD for live evidence and unresolved development dependency disposition.
