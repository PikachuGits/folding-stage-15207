import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { build } from 'esbuild'
const root = fileURLToPath(new URL(".", import.meta.url))
export async function serve(port = 0) {
  const server = createServer(async (req, res) => {
    const p = req.url.split('?')[0]
    const mime = new Map([
      ['/', 'text/html'],
      ['/index.html', 'text/html'],
      ['/style.css', 'text/css'],
      ['/game.js', 'text/javascript'],
    ])
    if (!mime.has(p)) return res.writeHead(404).end()
    try {
      const data =
        p === '/game.js'
          ? (await build({ absWorkingDir: root, entryPoints: ['src/main.ts'], bundle: true, format: 'iife', write: false }))
              .outputFiles[0].contents
          : await readFile(resolve(root, p === '/' ? 'index.html' : p.slice(1)))
      res
        .writeHead(200, { 'Content-Type': mime.get(p) + '; charset=utf-8', 'Cache-Control': 'no-store' })
        .end(data)
    } catch (e) {
      console.error(e)
      res.writeHead(500).end()
    }
  })
  await new Promise((ok, fail) => server.once('error', fail).listen(port, '127.0.0.1', ok))
  return server
}
if (resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const server = await serve(Number(process.env.PORT ?? 35208))
  console.log('http://127.0.0.1:' + server.address().port)
}
