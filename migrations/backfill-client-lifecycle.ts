/**
 * Backfill the two-stage CRM lifecycle on existing agency clients.
 *
 * Safety properties:
 * - Never deletes or replaces documents.
 * - Uses setIfMissing, so a second run never overwrites values edited in
 *   Studio or the dashboard.
 * - Existing clients are treated as CONFIRMED because they predate the
 *   onboarding pipeline and already represent business relationships.
 * - Existing field data is left untouched.
 *
 * Usage:
 *   npx sanity exec migrations/backfill-client-lifecycle.ts --with-user-token -- --dry-run
 *   npx sanity exec migrations/backfill-client-lifecycle.ts --with-user-token
 */
import {getCliClient} from 'sanity/cli'

const projectId = process.env.SANITY_STUDIO_DASHBOARD_PROJECTID
const dataset = process.env.SANITY_STUDIO_DASHBOARD_DATASET || 'production'

if (!projectId) {
  throw new Error(
    'SANITY_STUDIO_DASHBOARD_PROJECTID is required. This migration must target the private dashboard dataset.',
  )
}

const client = getCliClient({
  projectId,
  dataset,
  apiVersion: '2026-01-01',
})
const dryRun = process.argv.includes('--dry-run')

type AgencyClient = {
  _id: string
  name?: string
  email?: string
  lifecycleStatus?: string
  onboardingStatus?: string
}

async function main() {
  console.log(
    dryRun
      ? 'Running client lifecycle backfill in dry-run mode.'
      : 'Running client lifecycle backfill.',
  )
  console.log(`Target dashboard dataset: ${projectId}/${dataset}`)

  const clients = await client.fetch<AgencyClient[]>(
    `*[_type == "agencyClient"] | order(_createdAt asc) {
      _id, name, email, lifecycleStatus, onboardingStatus
    }`,
  )

  console.log(`Found ${clients.length} agency client(s).`)

  let migrated = 0
  for (const record of clients) {
    const setIfMissing: Record<string, unknown> = {}
    if (!record.lifecycleStatus) {
      // Existing clients predate the CRM workflow and represent real business.
      setIfMissing.lifecycleStatus = 'CONFIRMED'
    }
    if (record.lifecycleStatus === 'ONBOARDING' && !record.onboardingStatus) {
      setIfMissing.onboardingStatus = 'NEW'
    }

    if (Object.keys(setIfMissing).length === 0) {
      console.log(`- ${record.name || record.email || record._id}: already migrated; skipping.`)
      continue
    }

    console.log(
      dryRun
        ? `- ${record.name || record.email || record._id}: would set ${JSON.stringify(setIfMissing)}.`
        : `- ${record.name || record.email || record._id}: setting ${JSON.stringify(setIfMissing)}.`,
    )

    if (!dryRun) {
      await client.patch(record._id).setIfMissing(setIfMissing).commit()
    }
    migrated += 1
  }

  console.log(
    dryRun
      ? `Dry run complete. ${migrated} client(s) would be migrated. No documents changed.`
      : `Backfill complete. ${migrated} client(s) migrated.`,
  )
}

main().catch((error) => {
  console.error('Client lifecycle backfill failed:', error)
  process.exit(1)
})
