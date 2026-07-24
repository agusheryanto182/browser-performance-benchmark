/**
 * Build the Phase 10 MV3 extension package into adapters/extension/dist.
 *
 * Run: node scripts/build-extension.mjs
 */

import * as esbuild from 'esbuild'
import { mkdir, readFile, writeFile, copyFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { deflateSync } from 'node:zlib'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const srcDir = path.join(root, 'adapters/extension/src')
const outDir = path.join(root, 'adapters/extension/dist')

/**
 * Write a solid-color RGB PNG (no deps) for extension icons.
 *
 * @param {number} size
 * @param {[number, number, number]} rgb
 * @returns {Buffer}
 */
function createSolidPng(size, rgb) {
  const [r, g, b] = rgb
  const row = Buffer.alloc(1 + size * 3)
  // filter byte 0, then RGB pixels
  for (let x = 0; x < size; x += 1) {
    const i = 1 + x * 3
    row[i] = r
    row[i + 1] = g
    row[i + 2] = b
  }
  const raw = Buffer.concat(Array.from({ length: size }, () => Buffer.from(row)))
  const compressed = deflateSync(raw)

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  const ihdrData = Buffer.alloc(13)
  ihdrData.writeUInt32BE(size, 0)
  ihdrData.writeUInt32BE(size, 4)
  ihdrData[8] = 8 // bit depth
  ihdrData[9] = 2 // color type RGB
  ihdrData[10] = 0
  ihdrData[11] = 0
  ihdrData[12] = 0

  return Buffer.concat([
    signature,
    pngChunk('IHDR', ihdrData),
    pngChunk('IDAT', compressed),
    pngChunk('IEND', Buffer.alloc(0)),
  ])
}

/**
 * @param {string} type
 * @param {Buffer} data
 * @returns {Buffer}
 */
function pngChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii')
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length, 0)
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])) >>> 0, 0)
  return Buffer.concat([len, typeBuf, data, crc])
}

/** @type {Uint32Array|null} */
let crcTable = null

/**
 * @param {Buffer} buf
 * @returns {number}
 */
function crc32(buf) {
  if (!crcTable) {
    crcTable = new Uint32Array(256)
    for (let n = 0; n < 256; n += 1) {
      let c = n
      for (let k = 0; k < 8; k += 1) {
        c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
      }
      crcTable[n] = c
    }
  }
  let crc = 0xffffffff
  for (let i = 0; i < buf.length; i += 1) {
    crc = crcTable[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8)
  }
  return (crc ^ 0xffffffff) >>> 0
}

await mkdir(path.join(outDir, 'page'), { recursive: true })
await mkdir(path.join(outDir, 'popup'), { recursive: true })
await mkdir(path.join(outDir, 'icons'), { recursive: true })

const pageEntry = path.join(srcDir, 'page/page-entry.js')
const pageOut = path.join(outDir, 'page/bpb-extension-page.iife.js')

const pageBuild = await esbuild.build({
  entryPoints: [pageEntry],
  bundle: true,
  format: 'iife',
  globalName: 'BrowserPerfBenchmarkExtension',
  outfile: pageOut,
  minify: true,
  target: ['es2020'],
  platform: 'browser',
  logLevel: 'info',
  legalComments: 'none',
  metafile: true,
})

// Popup bridge is ESM imported by popup.js — bundle popup into one file for simpler CSP.
await esbuild.build({
  entryPoints: [path.join(srcDir, 'popup/popup.js')],
  bundle: true,
  format: 'esm',
  outfile: path.join(outDir, 'popup/popup.js'),
  minify: false,
  target: ['es2020'],
  platform: 'browser',
  logLevel: 'info',
  legalComments: 'none',
})

await copyFile(path.join(srcDir, 'popup/popup.html'), path.join(outDir, 'popup/popup.html'))
await copyFile(path.join(srcDir, 'popup/popup.css'), path.join(outDir, 'popup/popup.css'))
await copyFile(path.join(srcDir, 'manifest.json'), path.join(outDir, 'manifest.json'))

// Earthy green icons (not purple/glow AI defaults).
const iconColor = /** @type {[number, number, number]} */ ([61, 90, 61])
for (const size of [16, 48, 128]) {
  await writeFile(path.join(outDir, 'icons', `icon-${size}.png`), createSolidPng(size, iconColor))
}

const pageBytes = Buffer.byteLength(await readFile(pageOut))
const inputs = Object.keys(pageBuild.metafile?.inputs || {}).length
console.log(
  `extension page IIFE → ${path.relative(root, pageOut)} (${pageBytes} bytes, ${inputs} inputs)`,
)
console.log(
  `extension package → ${path.relative(root, outDir)} (load unpacked in chrome://extensions)`,
)
