/**
 * Backfill the legacy single `projectType` string into the new `projectTypes`
 * array on every agency project, so one project can carry multiple services.
 *
 * Safety properties:
 * - Uses setIfMissing, so a second run never overwrites values edited in
 *   Studio or the dashboard.
 * - Leaves the legacy `projectType` value untouched; reads coalesce both.
 *
 * Usage:
 *   npx sanity exec migrations/backfill-project-types.ts --with-user-token -- --dry-run
 *   npx sanity exec migrations/backfill-project-types.ts --with-user-token
 */
import {getCliClient} from 'sanity/cli'

const client = getCliClient({apiVersion: '2026-01-01'})
const dryRun = process.argv.includes('--dry-run')

const PROJECT_TYPES = [
  'website',
  'mobile-app',
  'saas',
  'custom-software',
  'maintenance',
  'wordpress',
  'ecommerce',
  'ui-ux',
  'api-development',
  'ai-ml',
  'devops-cloud',
  'other',
] as const

type AgencyProject = {
  _id: string
  title: string
  projectType?: string
  projectTypes?: string[]
}

async function main() {
  console.log(
    dryRun
      ? 'Running project services backfill in dry-run mode.'
      : 'Running project services backfill.',
  )

  const projects = await client.fetch<AgencyProject[]>(
    `*[_type == "agencyProject"] | order(_createdAt asc) {
      _id, title, projectType, projectTypes
    }`,
  )

  console.log(`Found ${projects.length} agency projects.`)

  let migrated = 0
  for (const project of projects) {
    if (project.projectTypes?.length) {
      console.log(`- ${project.title}: services already set; skipping.`)
      continue
    }

    const legacy = project.projectType
    if (!legacy || !PROJECT_TYPES.includes(legacy as (typeof PROJECT_TYPES)[number])) {
      console.warn(
        `- ${project.title}: no valid legacy projectType (${legacy ?? 'none'}); skipping.`,
      )
      continue
    }

    console.log(
      dryRun
        ? `- ${project.title}: would set services to [${legacy}].`
        : `- ${project.title}: setting services to [${legacy}].`,
    )

    if (!dryRun) {
      await client
        .patch(project._id)
        .setIfMissing({projectTypes: [legacy]})
        .commit()
    }
    migrated += 1
  }

  console.log(
    dryRun
      ? `Dry run complete. ${migrated} project(s) would be migrated. No documents changed.`
      : `Backfill complete. ${migrated} project(s) migrated.`,
  )
}

main().catch((error) => {
  console.error('Project services backfill failed:', error)
  process.exit(1)
})
