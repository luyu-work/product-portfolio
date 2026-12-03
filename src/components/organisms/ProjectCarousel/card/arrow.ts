import arrowSvg from '../../../../assets/icons/arrow-up-right.svg?raw'

const svg = new DOMParser().parseFromString(arrowSvg, 'image/svg+xml').documentElement as unknown as SVGSVGElement

export const ARROW = { path: new Path2D(svg.querySelector('path')?.getAttribute('d') ?? ''), grid: svg.viewBox.baseVal.width }
