import { Layer } from '../Renderer.js'
import { PixelRenderer } from '../graphics/PixelRenderer.js'
import { YELLOW_RGB, BACKGROUND_RGB } from '../graphics/Colors.js'
import { getGridDimensions } from '../graphics/Constants.js'

export class GridLayer extends Layer {
  constructor() {
    super()
    this.gridState = null
    this.cols = 0
    this.rows = 0
    this.pixelRenderer = null
  }

  initializeGrid(cols, rows) {
    const grid = []
    for (let y = 0; y < rows; y++) {
      grid[y] = []
      for (let x = 0; x < cols; x++) {
        grid[y][x] = true // Start with all yellow squares
      }
    }
    return grid
  }

  onResize(width, height) {
    const dimensions = getGridDimensions(width, height)
    this.cols = dimensions.cols
    this.rows = dimensions.rows
    this.gridState = this.initializeGrid(this.cols, this.rows)
    if (this.pixelRenderer) {
      this.pixelRenderer.resize(width, height)
    }
  }

  getCell(x, y) {
    if (!this.gridState || x < 0 || x >= this.cols || y < 0 || y >= this.rows) {
      return null
    }
    return this.gridState[y][x]
  }

  setCell(x, y, value) {
    if (!this.gridState || x < 0 || x >= this.cols || y < 0 || y >= this.rows) {
      return false
    }
    this.gridState[y][x] = value
    return true
  }

  render(ctx, width, height, time) {
    if (!this.gridState) {
      this.onResize(width, height)
    }

    // Initialize pixel renderer if needed
    if (!this.pixelRenderer) {
      this.pixelRenderer = new PixelRenderer(ctx, width, height)
    }

    // Use graphics renderer to draw grid
    this.pixelRenderer.drawPixelGrid(
      this.gridState,
      this.cols,
      this.rows,
      YELLOW_RGB,
      BACKGROUND_RGB
    )
  }
}

