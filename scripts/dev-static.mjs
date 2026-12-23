// `pnpm dev-static`: the dev server without hot reload (no HMR socket: no hot swap, no full reload), to play in peace while
// other work edits the tree. An edit shows after a manual reload. Extra arguments go to the server (`pnpm dev-static --port 2195`).
import { createServer } from 'vite'

process.env.VITE_NO_HMR = '1'
const args = process.argv.slice(2)
const port = args.includes('--port') ? Number(args[args.indexOf('--port') + 1]) : undefined
const server = await createServer({ server: { ...(port ? { port } : {}) } })
await server.listen()
server.printUrls()
console.log('  hot reload is OFF: reload the page yourself to see an edit')
