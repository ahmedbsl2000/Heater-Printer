import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import postgres from 'postgres'

const url = process.env.DATABASE_URL

if (!url) {
  console.error(
    'DATABASE_URL is not set. Example:\n' +
      '  DATABASE_URL="postgresql://postgres.<ref>:<password>@aws-0-<region>.pooler.supabase.com:6543/postgres" pnpm db:init',
  )
  process.exit(1)
}

const sql = postgres(url, { prepare: false, max_pipeline: 1, ssl: 'require', max: 1 })

function splitStatements(text) {
  return text
    .split(/;\s*$/m)
    .map((chunk) =>
      chunk
        .split('\n')
        .filter((line) => !line.trim().startsWith('--'))
        .join('\n')
        .trim(),
    )
    .filter(Boolean)
}

try {
  for (const file of ['schema.sql', 'seed.sql']) {
    const statements = splitStatements(readFileSync(join(process.cwd(), 'db', file), 'utf8'))
    for (const statement of statements) {
      await sql.unsafe(statement)
    }
    console.log(`${file}: ${statements.length} statements applied`)
  }
} finally {
  await sql.end()
}
