import { Layer } from '../Renderer.js'
import { PixelRenderer } from '../graphics/PixelRenderer.js'
import { PIXEL_SIZE, pixelToGrid, gridToPixelCenter, getGridDimensions } from '../graphics/Constants.js'
import { AnimationFactory } from '../animations/AnimationFactory.js'

export class PatternLayer extends Layer {
  constructor() {
    super()
    this.patterns = []
    this.gridLayer = null
    this.patternType = 'starburst'
    this.activePatternIndex = -1
    this.mouseX = 0
    this.mouseY = 0
    this.prevMouseX = 0
    this.prevMouseY = 0
    this.mouseMoveDistance = 0
  }

  setGridLayer(gridLayer) {
    this.gridLayer = gridLayer
  }

  setPatternType(type) {
    this.patternType = type
  }

  addPattern(x, y, angle) {
    const gridX = pixelToGrid(x)
    const gridY = pixelToGrid(y)
    
    const pattern = {
      type: this.patternType,
      centerX: gridX,
      centerY: gridY,
      angle: angle,
      radius: 8,
      locked: false,
      createdAt: performance.now() / 1000
    }

    // Create particles for exploding pattern
    if (this.patternType === 'exploding') {
      const patternCenterX = gridToPixelCenter(gridX)
      const patternCenterY = gridToPixelCenter(gridY)
      pattern.particles = AnimationFactory.createExplosionParticles(patternCenterX, patternCenterY, angle)
    }

    // Create animation instance for this pattern
    pattern.animation = AnimationFactory.create(pattern)

    this.patterns.push(pattern)
    this.activePatternIndex = this.patterns.length - 1
    return pattern
  }

  update(deltaTime, time) {
    // Decay mouse movement distance over time (so it doesn't accumulate)
    this.mouseMoveDistance *= Math.max(0, 1 - deltaTime * 5)

    // Update all patterns to follow mouse (for rotation)
    // Skip arrows and eyes - they have their own behaviors
    for (const pattern of this.patterns) {
      if (!pattern.locked && pattern.type !== 'arrow' && pattern.type !== 'eyes') {
        const patternCenterX = gridToPixelCenter(pattern.centerX)
        const patternCenterY = gridToPixelCenter(pattern.centerY)
        
        const dx = this.mouseX - patternCenterX
        const dy = this.mouseY - patternCenterY
        pattern.angle = Math.atan2(dy, dx)
      }
    }

    // Update each pattern's animation with mouse movement distance
    for (const pattern of this.patterns) {
      if (pattern.animation && pattern.animation.update) {
        pattern.animation.update(deltaTime, this.mouseX, this.mouseY, this.mouseMoveDistance)
      }
    }

    // Remove dead exploding, rainfall, and arrow patterns
    this.patterns = this.patterns.filter(pattern => {
      if (pattern.animation && pattern.animation.isComplete) {
        if (pattern.type === 'exploding' || pattern.type === 'rainfall' || pattern.type === 'arrow') {
          return !pattern.animation.isComplete()
        }
      }
      return true
    })

    // Update active pattern index if needed
    if (this.activePatternIndex >= this.patterns.length) {
      this.activePatternIndex = this.patterns.length - 1
    }
  }

  updatePatternAngle(mouseX, mouseY) {
    // Initialize previous position on first call
    if (this.prevMouseX === 0 && this.prevMouseY === 0) {
      this.prevMouseX = mouseX
      this.prevMouseY = mouseY
    }
    
    // Calculate mouse movement distance
    const dx = mouseX - this.prevMouseX
    const dy = mouseY - this.prevMouseY
    this.mouseMoveDistance = Math.sqrt(dx * dx + dy * dy)
    
    // Update previous mouse position
    this.prevMouseX = mouseX
    this.prevMouseY = mouseY
    
    // Store mouse position for use in update()
    this.mouseX = mouseX
    this.mouseY = mouseY
  }

  render(ctx, width, height, time) {
    if (this.patterns.length === 0) return

    // Initialize pixel renderer if needed
    if (!this.pixelRenderer) {
      this.pixelRenderer = new PixelRenderer(ctx, width, height)
    }

    // Build pattern cells array
    const { cols, rows } = getGridDimensions(width, height)
    const patternCells = []

    for (let y = 0; y < rows; y++) {
      patternCells[y] = []
      for (let x = 0; x < cols; x++) {
        const cellCenterX = gridToPixelCenter(x)
        const cellCenterY = gridToPixelCenter(y)
        
        let isOnPattern = false
        for (const pattern of this.patterns) {
          // For arrow animation, use its current position
          let patternCenterX, patternCenterY
          if (pattern.type === 'arrow' && pattern.animation && pattern.animation.getPosition) {
            const pos = pattern.animation.getPosition()
            patternCenterX = pos.x
            patternCenterY = pos.y
          } else {
            patternCenterX = gridToPixelCenter(pattern.centerX)
            patternCenterY = gridToPixelCenter(pattern.centerY)
          }
          
          if (pattern.animation && pattern.animation.isOnPattern) {
            if (pattern.animation.isOnPattern(cellCenterX, cellCenterY, patternCenterX, patternCenterY, time)) {
              isOnPattern = true
              break
            }
          }
        }

        patternCells[y][x] = isOnPattern
      }
    }

    // Use graphics renderer to draw pattern overlay
    this.pixelRenderer.drawPatternOverlay(patternCells, cols, rows)
  }

}

