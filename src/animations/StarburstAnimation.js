import { PIXEL_SIZE } from '../graphics/Constants.js'

export class StarburstAnimation {
  constructor(pattern) {
    this.pattern = pattern
  }

  isOnPattern(x, y, centerX, centerY, time) {
    const { angle, radius } = this.pattern
    const lineWidth = 0.3
    
    const dx = x - centerX
    const dy = y - centerY
    const distance = Math.sqrt(dx * dx + dy * dy)
    
    if (distance < 1 || distance > radius * PIXEL_SIZE) return false
    
    const pointAngle = Math.atan2(dy, dx)
    const normalizedPointAngle = (pointAngle + Math.PI * 2) % (Math.PI * 2)
    const normalizedPatternAngle = (angle + Math.PI * 2) % (Math.PI * 2)
    
    const numLines = 8
    const angleStep = (Math.PI * 2) / numLines
    
    for (let i = 0; i < numLines; i++) {
      const lineAngle = (normalizedPatternAngle + i * angleStep) % (Math.PI * 2)
      let angleDiff = Math.abs(normalizedPointAngle - lineAngle)
      if (angleDiff > Math.PI) angleDiff = Math.PI * 2 - angleDiff
      
      const threshold = lineWidth * 0.4
      if (angleDiff < threshold) return true
    }
    return false
  }

  update(deltaTime, mouseX, mouseY, mouseMoveDistance) {
    // Starburst rotates based on mouse position (handled via pattern.angle)
    // No per-frame animation needed
  }
}

