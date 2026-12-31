// One-off: copies existing content into the fields the website now uses.
//   1. The Ikùn text, from the old home page field to About.
//   2. Performance dates saved in the old `date` field, to `startDate`.
// Only fills fields that are empty, and never deletes or overwrites anything.
//
// Preview: npx sanity exec sanity/scripts/moveToWebsiteStructure.ts --with-user-token
// Apply:   npx sanity exec sanity/scripts/moveToWebsiteStructure.ts --with-user-token -- --apply
import { getCliClient } from 'sanity/cli'
import { apiVersion } from '../env'

type Performance = { _key: string; date?: string; startDate?: string }
type Doc = { _id: string; _rev: string; title?: string; companyText?: unknown[]; performanceDates?: Performance[] }

const client = getCliClient({ apiVersion }).withConfig({ perspective: 'raw', useCdn: false })
const apply = process.argv.includes('--apply')

async function run() {
  const [introText, aboutDocs, projects] = await Promise.all([
    client.fetch<unknown[] | null>(`*[_id == "homePage"][0].introText`),
    client.fetch<Doc[]>(`*[_type == "aboutPage"]{ _id, _rev, companyText }`),
    client.fetch<Doc[]>(`*[_type == "project" && count(performanceDates[defined(date) && !defined(startDate)]) > 0]{ _id, _rev, title, performanceDates }`),
  ])

  const transaction = client.transaction()
  let changes = 0

  for (const doc of aboutDocs) {
    if (!introText?.length || doc.companyText?.length) continue
    transaction.patch(doc._id, (patch) => patch.ifRevisionId(doc._rev).set({ companyText: introText }))
    console.log(`${doc._id}: copy the Ikùn text (${introText.length} paragraphs)`)
    changes++
  }

  for (const doc of projects) {
    const missing = (doc.performanceDates ?? []).filter(({ date, startDate }) => date && !startDate)
    const values = Object.fromEntries(missing.map(({ _key, date }) => [`performanceDates[_key=="${_key}"].startDate`, date]))
    transaction.patch(doc._id, (patch) => patch.ifRevisionId(doc._rev).set(values))
    console.log(`${doc._id} (${doc.title}): start dates ${missing.map(({ date }) => date).join(', ')}`)
    changes++
  }

  if (changes === 0) return console.log('Nothing to copy.')
  if (!apply) return console.log(`Preview only: ${changes} document(s) would change. Add -- --apply to save.`)
  await transaction.commit()
  console.log(`Saved ${changes} document(s).`)
}

run().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
