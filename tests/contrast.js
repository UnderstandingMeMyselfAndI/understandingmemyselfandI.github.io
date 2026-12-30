/**
 * Finds text that is too faint to read, by WCAG AA: 4.5:1, or 3:1 for large text.
 *
 * Text sits on see-through layers and gradients, so its background can't be read from the styles.
 * This hides the text, takes a picture, and compares each text colour with the pixels behind it.
 */
export async function faintText(page) {
  const texts = await page.evaluate(() => {
    const found = []
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    while (walker.nextNode()) {
      const text = walker.currentNode.textContent.trim()
      const element = walker.currentNode.parentElement
      if (!text || element.closest('script, style, svg, :disabled, [aria-hidden="true"], [aria-disabled="true"]')) continue

      const range = document.createRange()
      range.selectNodeContents(walker.currentNode)
      const box = range.getClientRects()[0]
      if (!box || box.width < 2 || box.height < 2) continue
      const [x, y] = [box.x + box.width / 2, box.y + box.height / 2]
      if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) continue
      const top = document.elementFromPoint(x, y)
      // Covered by something else, unless that only lets taps through.
      if (!top || !(element.contains(top) || top.contains(element))) continue

      let opacity = 1
      for (let e = element; e; e = e.parentElement) opacity *= Number(getComputedStyle(e).opacity)
      if (opacity < 0.1) continue

      const style = getComputedStyle(element)
      const size = parseFloat(style.fontSize)
      found.push({
        text: text.slice(0, 40),
        where: `${element.tagName.toLowerCase()}.${element.className}`.slice(0, 80),
        color: style.webkitTextFillColor || style.color,
        opacity,
        needs: size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700) ? 3 : 4.5,
        box: { x: box.x, y: box.y, width: box.width, height: box.height },
      })
    }
    return found
  })

  const hidden = await page.addStyleTag({
    content: `*, *::before, *::after, *::placeholder { color: transparent !important;
      -webkit-text-fill-color: transparent !important; text-shadow: none !important; transition: none !important; }`,
  })
  const picture = await page.screenshot({ scale: 'css', animations: 'allow' })
  await hidden.evaluate((style) => style.remove())

  return page.evaluate(
    async ([texts, picture]) => {
      const image = new Image()
      image.src = `data:image/png;base64,${picture}`
      await image.decode()
      const canvas = new OffscreenCanvas(image.width, image.height)
      const pen = canvas.getContext('2d', { willReadFrequently: true })
      pen.drawImage(image, 0, 0)

      // Lets the browser turn any kind of CSS colour into red, green, blue and alpha.
      const dot = new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true })
      const rgba = (color) => {
        dot.clearRect(0, 0, 1, 1)
        dot.fillStyle = color
        dot.fillRect(0, 0, 1, 1)
        return [...dot.getImageData(0, 0, 1, 1).data]
      }
      const light = (rgb) => {
        const [r, g, b] = rgb.map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4))
        return 0.2126 * r + 0.7152 * g + 0.0722 * b
      }

      return texts.flatMap(({ text, where, color, opacity, needs, box }) => {
        const x = Math.max(0, Math.round(box.x))
        const y = Math.max(0, Math.round(box.y))
        const width = Math.max(1, Math.min(Math.round(box.width), image.width - x))
        const height = Math.max(1, Math.min(Math.round(box.height), image.height - y))
        const { data } = pen.getImageData(x, y, width, height)
        const [r, g, b, a] = rgba(color)
        const alpha = (a / 255) * opacity

        const ratios = []
        for (let i = 0; i < data.length; i += 4 * 7) {
          const behind = [data[i], data[i + 1], data[i + 2]]
          const [one, two] = [light([r, g, b].map((v, c) => v * alpha + behind[c] * (1 - alpha))), light(behind)]
          ratios.push((Math.max(one, two) + 0.05) / (Math.min(one, two) + 0.05))
        }
        // Not the single worst pixel, which may be an edge or a line passing behind.
        const ratio = ratios.sort((p, q) => p - q)[Math.floor(ratios.length * 0.2)]
        return ratio < needs ? [`${ratio.toFixed(1)} (needs ${needs}) "${text}" in ${where}`] : []
      })
    },
    [texts, picture.toString('base64')],
  )
}
