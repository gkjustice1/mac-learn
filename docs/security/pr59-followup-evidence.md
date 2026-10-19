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
