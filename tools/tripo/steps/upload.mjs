// Put IMG (a front view) into the 3D-Workspace's image box: Modell → HD-Modell → image tab. If a picture is already there,
// delete it in the UI first (the bin over its top-right corner): the image input only exists while the box is empty.
//   IMG=path/to/front.png node tools/tripo/drive.mjs tools/tripo/steps/upload.mjs
export default async ({ page, shot }) => {
  const input = page.locator('input[type=file][accept*="image/png"]')
  if (!(await input.count())) throw new Error('no empty image box: remove the current picture first')
  await input.first().setInputFiles(process.env.IMG)
  await page.waitForTimeout(3500)
  await shot('upload')
}
