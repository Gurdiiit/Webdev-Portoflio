// quantise + meshopt: node pack.mjs in.glb out.glb   (needs `gltfpack` from npm; BOY_NODE = folder with node_modules)
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path'
const req = createRequire(path.join(process.env.BOY_NODE || '/home/user/lab/boy/web', 'x.js')); const dir = path.dirname(req.resolve('gltfpack/package.json')); const pack = await import(path.join(dir, 'library.js')).then(m => m.default || m)
const [,, a, b, ...more] = process.argv
const io = { read: p => fs.readFileSync(p), write: (p, d) => fs.writeFileSync(p, d) }
const log = await pack.pack(['-i', a, '-o', b, '-cc', '-kn', '-km', '-ke', '-vp', '14', '-vt', '14', '-vn', '10', '-vc', '8', '-ce', 'ext', '-at', '14', '-ar', '13', '-as', '8', '-af', '0', '-ac', '-v', ...more], io); console.log(log); console.log(b, (fs.statSync(b).size / 1024).toFixed(1), 'KB')
