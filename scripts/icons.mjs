// Renders the PNG icons from public/icon.svg. Run after changing it: node scripts/icons.mjs
import { readFile, writeFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'

const svg = await readFile('public/icon.svg', 'utf8')
const square = svg.replace(' rx="112"', '')
const browser = await chromium.launch()

async function render(file, size, source, scale = 1) {
  const page = await browser.newPage({ viewport: { width: size, height: size } })
  await page.setContent(
    `<body style="margin:0;background:${scale < 1 ? '#0a6b4d' : 'transparent'}"><div style="width:${size}px;height:${size}px;transform:scale(${scale})">${source}</div>`,
  )
  await writeFile(`public/${file}`, await page.screenshot({ omitBackground: true }))
  await page.close()
}

await render('icon-192.png', 192, svg)
await render('icon-512.png', 512, svg)
await render('icon-maskable-512.png', 512, square, 0.82)
await render('apple-touch-icon.png', 180, square)
await browser.close()
