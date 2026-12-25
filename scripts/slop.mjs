// Looks for what linters miss: AI leftovers, generic design and copy, and this repo's own easy mistakes.
// Every rule carries an example it must catch, checked on each run, so a broken pattern cannot pass silently.
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

const APP = /^(src\/.*\.(tsx?|css)|index\.html)$/
const UI = /^src\/.*\.tsx$/
const TESTS = /^(tests\/.*|src\/.*\.test)\.ts$/
const TEXT = /\.(tsx?|mjs|css|html|md|sql|json|ya?ml|svg)$|^\.env\.example$/

const RULES = [
  {
    why: 'Chat text left in a file',
    files: TEXT,
    pattern: /as an ai\b|as a language model|certainly! |here(?:'|’)s the (?:updated|complete|full) (?:code|file|version)|(?:rest of|existing) (?:the |your )?code (?:here|remains|unchanged|\.\.\.)/i,
    example: '// ... rest of the code here',
  },
  { why: 'Placeholder content', files: TEXT, pattern: /lorem ipsum|\bjohn doe\b|coming soon|your (?:text|content) here/i, example: 'Lorem ipsum' },
  {
    why: 'Filler marketing words. Say what it does instead',
    files: /^(src\/.*\.tsx|index\.html|[A-Z]+\.md|docs\/.*\.md)$/,
    pattern: /\b(?:seamless(?:ly)?|effortless(?:ly)?|supercharge|unleash|game[- ]chang(?:er|ing)|cutting[- ]edge|blazing(?:ly)?|delve|next[- ]level)\b/i,
    example: 'A seamless way to log',
  },
  { why: 'Emoji. Use an icon from src/ui/icons.tsx or words', files: TEXT, pattern: /\p{Emoji_Presentation}|\u{FE0F}/u, example: 'New best 🎉' },
  {
    why: 'Colour outside the theme. Use a token from src/index.css, or dark mode breaks',
    files: UI,
    pattern: /#[0-9a-f]{6}\b|\b(?:rgba?|hsla?|oklch)\(|\b(?:bg|text|border|fill|stroke|from|to|via)-(?:white|black|(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d+)/i,
    example: 'className="bg-gray-100"',
  },
  { why: 'Gradient. The design is flat (DESIGN.md)', files: APP, pattern: /\b(?:linear|radial|conic)-gradient|\bbg-(?:linear|gradient|radial|conic)-|bg-clip-text/, example: 'bg-gradient-to-r' },
  { why: 'Focus ring removed. Keyboard users need it', files: UI, pattern: /\boutline-(?:none|hidden)\b/, example: 'focus:outline-none' },
  { why: 'Skipped or focused test', files: TESTS, pattern: /\b(?:test|it|describe)\.(?:skip|only|fixme|todo)\b/, example: 'test.only(' },
  {
    why: 'Secret in the repo. Remove it and revoke it',
    files: /./,
    pattern: /sb_secret_\w{8,}|eyJ[\w-]{15,}\.eyJ[\w-]{15,}\.|-----BEGIN [A-Z ]*PRIVATE KEY/,
    // Built in two parts so the example does not trip the rule in this file.
    example: 'sb_secret_' + 'abcdefgh1234',
  },
]

/** Tables created without row level security would be readable by anyone with the publishable key. */
function unprotectedTables(sql) {
  const tables = [...sql.matchAll(/create table (?:if not exists )?public\.(\w+)/gi)].map((match) => match[1])
  return tables.filter((table) => !new RegExp(`alter table public\\.${table} enable row level security`, 'i').test(sql))
}

const broken = RULES.filter((rule) => !rule.pattern.test(rule.example)).map((rule) => rule.why)
if (unprotectedTables('create table public.a (id int);')[0] !== 'a') broken.push('Row level security')
if (broken.length > 0) throw new Error(`Rules that no longer catch their example: ${broken.join('; ')}`)

const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' })
  .split('\n')
  .filter((file) => file && !/^(\.claude\/|package-lock\.json$|scripts\/slop\.mjs$)|\.png$/.test(file))

const problems = []
let migrations = ''
for (const file of files) {
  const text = readFileSync(file, 'utf8')
  if (file.startsWith('supabase/migrations/')) migrations += text
  const rules = RULES.filter((rule) => rule.files.test(file))
  text.split('\n').forEach((line, index) => {
    for (const rule of rules) {
      const found = rule.pattern.exec(line)
      if (found) problems.push(`${file}:${index + 1}  ${rule.why}: ${rule.why.startsWith('Secret') ? '(hidden)' : found[0]}`)
    }
  })
}
for (const table of unprotectedTables(migrations)) problems.push(`supabase/migrations  Table without row level security: ${table}`)

console.log(problems.length > 0 ? problems.join('\n') : `No slop in ${files.length} files.`)
process.exitCode = problems.length > 0 ? 1 : 0
