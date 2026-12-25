import { build } from 'esbuild'
import { mkdir, copyFile } from 'node:fs/promises'
await mkdir('dist', { recursive: true })
await build({
  entryPoints: ['src/main.ts'],
  bundle: true,
  format: 'iife',
  outfile: 'dist/game.js',
  minify: true,
  legalComments: 'eof',
})
for (const f of ['index.html', 'style.css']) await copyFile(f, 'dist/' + f)
await copyFile('node_modules/three/LICENSE', 'dist/THREE-LICENSE.txt')
