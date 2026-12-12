import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { sql } from './db'

function splitStatements(text: string) {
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

export async function initializeDatabase() {
  let applied = 0
  for (const file of ['schema.sql', 'seed.sql']) {
    const text = await readFile(join(process.cwd(), 'db', file), 'utf8')
    for (const statement of splitStatements(text)) {
      await sql.unsafe(statement)
      applied++
    }
  }
  return applied
}
