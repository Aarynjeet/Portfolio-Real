import { readFileSync, writeFileSync } from 'node:fs'
const document = readFileSync('content.md', 'utf8')
const data = JSON.parse(document.split('~~~profile')[1].split('~~~')[0])
const fields = (value, keys) =>
  Object.fromEntries(keys.split(' ').map((key) => [key, value[key]]))
const publicData = {
  profile: fields(
    data.profile,
    'name surname discipline intro about outside opportunity',
  ),
  education: fields(
    data.education,
    'school degree program dates location graduation',
  ),
  contact: fields(data.contact, 'email github linkedin'),
  achievement: fields(data.achievement, 'issuer title description url'),
  leadership: fields(data.leadership, 'organization description'),
  skills: Object.entries(data.skills).map(([name, items]) => ({ name, items })),
  experience: data.experience.map((job) =>
    fields(job, 'id company role dates location contributions tools url'),
  ),
  beyond: data.beyond.map((job) =>
    fields(job, 'id company role dates location contributions'),
  ),
  certifications: data.certifications.map((cert) =>
    fields(cert, 'name issuer issued expires credential url image'),
  ),
}
const entries = JSON.parse(document.split('~~~projects')[1].split('~~~')[0])
const approved = entries.map(
  ({
    id,
    title,
    status,
    summary,
    contribution,
    filters,
    tools,
    details,
    repo,
    live,
    media,
    alt,
  }) => ({
    id,
    title,
    status,
    summary,
    contribution,
    filters,
    tools,
    details: details.map(([heading, text]) => [heading, text]),
    ...(id === 'circumplex' ? {} : { repo, live, media, alt }),
  }),
)
const ids = new Set()
for (const item of [
  ...approved,
  ...publicData.experience,
  ...publicData.beyond,
]) {
  if (!/^[a-z0-9-]+$/.test(item.id) || ids.has(item.id))
    throw Error('Duplicate or invalid ID')
  ids.add(item.id)
}
for (const group of publicData.skills)
  for (const skill of group.items) {
    if (
      ![...approved, ...publicData.experience].some((item) =>
        item.tools.includes(skill),
      )
    )
      throw Error('Skill has no source: ' + skill)
  }
function validate(value, key = '') {
  if (Array.isArray(value)) return value.forEach((v) => validate(v, key))
  if (typeof value === 'object' && value)
    return Object.entries(value).forEach(([k, v]) => validate(v, k))
  if (value === undefined) return
  if (
    typeof value !== 'string' ||
    /github\.com\/[^/]+\/circumplex|tel:|\bGPA\b|(?:\d[ .()-]*){10}|[<>]/i.test(
      value,
    )
  )
    throw Error('Review public field ' + key)
  if (
    ['github', 'linkedin', 'repo', 'live', 'url'].includes(key) &&
    new URL(value).protocol !== 'https:'
  )
    throw Error('Use HTTPS')
  if (key === 'media' && !/^[a-z0-9-]+$/.test(value))
    throw Error('Invalid media name')
  if (key === 'image' && !/^cert-[a-z0-9-]+\.webp$/.test(value))
    throw Error('Invalid certificate image')
}
validate([publicData, approved])
const research = approved.find((p) => p.id === 'circumplex')
if (research?.status !== 'In Progress' || research.repo || research.live)
  throw Error('Review research status')
writeFileSync(
  'src/data/site.ts',
  `// Generated from content.md
interface Certificate {name:string; issuer:string; issued:string; expires?:string; credential?:string; url?:string; image?:string}
interface Role {id:string;company:string;role:string;dates:string;location:string;contributions:string[];tools:string[];url?:string}
export const site = ${JSON.stringify(publicData, null, 2)}
export const roles:Role[]=site.experience
export const certifications:Certificate[]=site.certifications
export const contact={...site.contact, email:'mailto:'+site.contact.email}
`,
)
writeFileSync(
  'src/data/work.ts',
  `// Generated from content.md by scripts/content.mjs
export interface Work {
  id:string; title:string; status:string; summary:string; contribution:string
  filters:string[]; tools:string[]; details:[string,string][]
  repo?:string; live?:string; media?:string; alt?:string
}
export const work:Work[] = ${JSON.stringify(approved, null, 2)}\n`,
)
