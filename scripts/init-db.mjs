import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { neon } from '@neondatabase/serverless'

const sql = neon(process.env.DATABASE_URL)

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

for (const file of ['schema.sql', 'seed.sql']) {
  const statements = splitStatements(readFileSync(join(process.cwd(), 'db', file), 'utf8'))
  for (const statement of statements) {
    await sql.query(statement)
  }
  console.log(`${file}: ${statements.length} statements applied`)
}
