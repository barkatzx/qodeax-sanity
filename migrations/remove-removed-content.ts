/**
 * Remove documents for features that no longer exist on the website:
 * product, service, and siteSettings.
 *
 * Safety:
 * - Dry-run by default. Nothing is deleted unless --confirm is passed.
 * - Queries the dataset first and prints every document ID and type.
 * - Only targets the three removed document types. Case studies, posts,
 *   careers, technologies, authors, categories, team, and applications are
 *   untouched.
 *
 * Usage:
 *   npx sanity exec migrations/remove-removed-content.ts --with-user-token
 *   npx sanity exec migrations/remove-removed-content.ts --with-user-token -- --confirm
 */
import {getCliClient} from 'sanity/cli'

const REMOVED_TYPES = ['product', 'service', 'siteSettings']
const client = getCliClient({apiVersion: '2026-01-01'})
const confirmed = process.argv.includes('--confirm')

type RemovedDocument = {_id: string; _type: string}

async function main() {
  const documents = await client.fetch<RemovedDocument[]>(
    `*[_type in $types]{_id, _type}`,
    {types: REMOVED_TYPES},
  )

  if (!documents.length) {
    console.log('No product, service, or siteSettings documents found.')
    return
  }

  console.log(`Found ${documents.length} document(s) for removed features:`)
  for (const document of documents) {
    console.log(`- ${document._type}: ${document._id}`)
  }

  if (!confirmed) {
    console.log('Dry run only. Re-run with -- --confirm to delete these documents.')
    return
  }

  const transaction = client.transaction()
  for (const document of documents) transaction.delete(document._id)
  await transaction.commit()

  console.log(`Deleted ${documents.length} document(s).`)
}

main().catch((error) => {
  console.error('Removal migration failed:', error)
  process.exit(1)
})
