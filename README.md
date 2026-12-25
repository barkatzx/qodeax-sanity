# Qodeax Studio (Sanity CMS)

Content workspace for the Qodeax website.

## Content models

| Model | Purpose |
| --- | --- |
| `project` | Editorial case studies with confidentiality controls, outcomes, supporting images, and reusable technology references |
| `technology` | Reusable technology documents grouped by category |
| `post` | Journal articles with authors, categories, images, code blocks, and SEO |
| `careers` | Job postings with publication status, closing dates, application method, and structured role details |
| `jobApplication` | Applications submitted through the website (stored by the server API) |
| `author`, `category`, `team` | Supporting references |
| `seo` | Shared metadata object |

The Studio also includes a separate **Qodeax Dashboard** workspace backed by the
private dashboard project (`SANITY_STUDIO_DASHBOARD_PROJECTID`). Because Sanity
requires every workspace base path to have the same number of segments, the
workspaces are available at:

- `/site` — public website content
- `/dashboard` — private agency records

It contains the private business schemas:

| Model | Purpose |
| --- | --- |
| `agencyProject` | Client projects, contracts, status, priority, contract notes/documents, and delivery dates (kept separate from public case studies) |
| `agencyClient` | Reusable clients with permanent Client IDs, contact details, country, address, two-stage CRM lifecycle (onboarding/confirmed), pipeline details, and confirmation data |
| `agencyFollowUp` | Chronological follow-up records linked to clients, with dates, type, notes, outcome, completion status, and optional next follow-up date |
| `income` | Confirmed or pending income, optionally linked to a project |
| `expense` | Agency expenses by category |
| `agencyUser` | Dashboard login accounts with salted scrypt password hashes |
| `agencySession` | Server-managed session hashes and expiry |
| `agencySettings` | Singleton default currency and agency settings |

Financial records must never be stored in the public website dataset. Project
received and outstanding amounts are calculated from confirmed linked income;
they are not manually editable fields.

## Studio navigation

1. Case studies
2. Journal, authors, and categories
3. Careers and job applications
4. Technology references and team

## Removing legacy product/service settings

The removed feature documents are cleaned with a guarded migration. It is a dry
run unless `--confirm` is supplied.

```bash
npx sanity exec migrations/remove-removed-content.ts --with-user-token
npx sanity exec migrations/remove-removed-content.ts --with-user-token -- --confirm
```

## Client CRM lifecycle backfill

Existing private dashboard clients predate the onboarding pipeline. The guarded
migration fills only missing fields (`setIfMissing`) and never deletes records:

```bash
npx sanity exec migrations/backfill-client-lifecycle.ts --with-user-token -- --dry-run
npx sanity exec migrations/backfill-client-lifecycle.ts --with-user-token
```

Existing clients are marked `CONFIRMED`. The equivalent dashboard script is
`npm run dashboard:backfill-crm` in `qodeax-client`.

## Development

```bash
npm install
npm run dev
```

```bash
npm run build
```
