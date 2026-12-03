import type { MeshBasicMaterial, WebGLRenderer } from 'three'
import { sleep } from '../../../lib/async'
import { whenShown } from '../../../lib/dom'
import { decodeWithin } from '../../../lib/images'
import { pixelRatio, readToken } from '../../../lib/tokens'
import { createCardPainter, type CardPainter } from './card/painter'
import { CURL } from './config'
import type { Geometry, Gl, Piece } from './types'

function makeTexture(three: Gl['three'], renderer: WebGLRenderer, canvas: HTMLCanvasElement) {
  const texture = new three.CanvasTexture(canvas)
  texture.colorSpace = three.SRGBColorSpace
  texture.premultiplyAlpha = true
  texture.generateMipmaps = false
  texture.minFilter = three.LinearFilter
  texture.magFilter = three.LinearFilter
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy()
  texture.needsUpdate = true
  return texture
}

export function buildPieces(three: Gl['three'], painters: CardPainter[], renderer: WebGLRenderer, { widths, starts }: Geometry): Piece[] {
  const { BufferAttribute, BufferGeometry, CustomBlending, DoubleSide, Mesh, MeshBasicMaterial, OneFactor, OneMinusSrcAlphaFactor } = three
  return painters.map((painter, card) => {
    const texture = makeTexture(three, renderer, painter.canvas)

    const width = widths[card]
    const columns = Math.ceil(width / CURL.segment) + 1
    const geo = new BufferGeometry()
    geo.setAttribute('position', new BufferAttribute(new Float32Array(columns * 2 * 3), 3))
    geo.setAttribute('color', new BufferAttribute(new Float32Array(columns * 2 * 3), 3))
    const uv = new Float32Array(columns * 2 * 2)
    const indices: number[] = []
    for (let i = 0; i < columns; i++) {
      const u = i / (columns - 1)
      uv.set([u, 1, u, 0], i * 4)
      if (i < columns - 1) {
        const a = i * 2
        indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
      }
    }
    geo.setAttribute('uv', new BufferAttribute(uv, 2))
    geo.setIndex(indices)
    const material = new MeshBasicMaterial({ map: texture, vertexColors: true, transparent: true, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, side: DoubleSide })
    const mesh = new Mesh(geo, material)
    mesh.frustumCulled = false
    return { mesh, geometry: geo, texture, painter, painted: { hover: 0, reveal: 0 }, columns, start: starts[card], width }
  })
}

export function disposePieces(context: Gl) {
  context.pieces.forEach((piece) => {
    piece.geometry.dispose()
    piece.texture.dispose()
    piece.painter.dispose()
    ;(piece.mesh.material as MeshBasicMaterial).dispose()
    context.scene.remove(piece.mesh)
  })
  context.pieces = []
}

export function releaseGl(context: Gl) {
  disposePieces(context)
  context.renderer.dispose()
}

export function fitGl(context: Gl, sceneEl: HTMLElement) {
  const width = sceneEl.clientWidth
  const sceneHeight = sceneEl.clientHeight + readToken('--size-canvas-bleed') * 2
  context.ratio = pixelRatio()
  context.renderer.setPixelRatio(context.ratio)
  context.renderer.setSize(width, sceneHeight, false)
  const perspective = readToken('--cylinder-perspective')
  context.camera.fov = (2 * Math.atan(sceneHeight / 2 / perspective) * 180) / Math.PI
  context.camera.aspect = width / sceneHeight
  context.camera.near = 10
  context.camera.far = perspective * 3
  context.camera.position.set(0, 0, perspective)
  context.camera.updateProjectionMatrix()
  context.width = width
  context.height = sceneHeight
}

export async function rasterizeAll(elements: HTMLElement[], ratio: number, isCancelled: () => boolean, pause: () => Promise<void> = () => sleep(0)) {
  const painters: CardPainter[] = []
  for (const element of elements) {
    await whenShown(element)
    if (isCancelled()) return painters
    painters.push(await createCardPainter(element, ratio))
    await pause()
  }
  return painters
}

export function paintPieces(context: Gl, hovers: number[], reveals: number[]) {
  context.pieces.forEach((piece, card) => {
    const hover = hovers[card] ?? 0
    const reveal = reveals[card] ?? 0
    if (piece.painted.hover === hover && piece.painted.reveal === reveal) return
    piece.painted = { hover, reveal }
    piece.painter.paint(piece.painted)
    piece.texture.needsUpdate = true
  })
}

export async function rebuildPieces(context: Gl, elements: HTMLElement[], ratio: number, geometry: Geometry, isCancelled: () => boolean) {
  await decodeWithin(elements)
  if (isCancelled()) return false
  const painters = await rasterizeAll(elements, ratio, isCancelled)
  if (isCancelled() || painters.length !== elements.length) {
    painters.forEach((painter) => painter.dispose())
    return false
  }
  disposePieces(context)
  context.pieces = buildPieces(context.three, painters, context.renderer, geometry)
  Object.assign(context, { geometry, textureRatio: ratio })
  context.pieces.forEach((piece) => context.scene.add(piece.mesh))
  return true
}
