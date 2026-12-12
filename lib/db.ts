import { neon } from '@neondatabase/serverless'

const url = process.env.DATABASE_URL

if (!url) {
  console.error(
    'DATABASE_URL is not set. Add it in Netlify: Project configuration > Environment variables, then redeploy. Without it the store shows no products, promotions, templates or videos.',
  )
}

export const sql = neon(url ?? 'postgresql://missing:missing@localhost/missing')
