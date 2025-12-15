import { PIXEL_SIZE, gridToPixelCenter } from '../graphics/Constants.js'

export class ExplosionAnimation {
  constructor(pattern) {
    this.pattern = pattern
    this.particles = pattern.particles || []
  }

  createParticles(centerX, centerY, angle) {
    const particles = []
    const numLines = 12
    const angleStep = (Math.PI * 2) / numLines
    const particlesPerLine = 20

    for (let i = 0; i < numLines; i++) {
      const lineAngle = (angle + i * angleStep) % (Math.PI * 2)
      
      for (let j = 0; j < particlesPerLine; j++) {
        const startDistance = j * PIXEL_SIZE * 0.3
        particles.push({
          x: centerX + Math.cos(lineAngle) * startDistance,
          y: centerY + Math.sin(lineAngle) * startDistance,
          angle: lineAngle,
          currentDistance: startDistance
        })
      }
    }

    return particles
  }

  isOnPattern(x, y, centerX, centerY, time) {
    if (!this.particles || this.particles.length === 0) return false
    
    for (const particle of this.particles) {
      const distanceTraveled = particle.currentDistance || 0
      const particleX = centerX + Math.cos(particle.angle) * distanceTraveled
      const particleY = centerY + Math.sin(particle.angle) * distanceTraveled
      
      const dx = x - particleX
      const dy = y - particleY
      const distance = Math.sqrt(dx * dx + dy * dy)
      
      if (distance < PIXEL_SIZE * 0.5) {
        return true
      }
    }
    
    return false
  }

  update(deltaTime, mouseX, mouseY, mouseMoveDistance) {
    // Only move particles when mouse moves
    if (mouseMoveDistance !== undefined && mouseMoveDistance > 0) {
      // Scale explosion speed based on mouse movement speed
      // Faster mouse = faster explosion
      const baseSpeed = PIXEL_SIZE * 3
      const speedMultiplier = Math.min(mouseMoveDistance / (PIXEL_SIZE * 0.3), 5) // Cap at 5x speed
      const explosionSpeed = baseSpeed * speedMultiplier
      
      // Update particle positions based on mouse movement
      for (const particle of this.particles) {
        const distanceTraveled = explosionSpeed * deltaTime
        particle.currentDistance = (particle.currentDistance || 0) + distanceTraveled
      }
    }
    
    // Filter out particles that are out of viewport
    const patternCenterX = gridToPixelCenter(this.pattern.centerX)
    const patternCenterY = gridToPixelCenter(this.pattern.centerY)
    
    this.particles = this.particles.filter(particle => {
      const particleX = patternCenterX + Math.cos(particle.angle) * (particle.currentDistance || 0)
      const particleY = patternCenterY + Math.sin(particle.angle) * (particle.currentDistance || 0)
      
      return particleX > -100 && particleX < window.innerWidth + 100 &&
             particleY > -100 && particleY < window.innerHeight + 100
    })
  }

  isComplete() {
    // Check if all particles are out of viewport
    return this.particles.length === 0
  }
}

