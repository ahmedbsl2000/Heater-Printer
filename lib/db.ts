import postgres from 'postgres'

const url = process.env.DATABASE_URL

if (!url) {
  console.error(
    'DATABASE_URL is not set. Add it in Netlify: Project configuration > Environment variables, then redeploy. Without it the store shows no products, promotions, templates or videos.',
  )
}

// Use the Supabase pooler address (port 6543) in DATABASE_URL.
// prepare: false -- the transaction pooler does not allow prepared statements.
// max_pipeline: 1 -- the pooler hangs when several queries go out at once.
export const sql = postgres(url ?? 'postgresql://missing:missing@localhost/missing', {
  prepare: false,
  max_pipeline: 1,
  ssl: 'require',
  max: 1,
  idle_timeout: 20,
  connect_timeout: 10,
})
