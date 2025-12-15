import { StarburstAnimation } from './StarburstAnimation.js'
import { ArrowAnimation } from './ArrowAnimation.js'
import { ExplosionAnimation } from './ExplosionAnimation.js'
import { RainfallAnimation } from './RainfallAnimation.js'
import { TentaclesAnimation } from './TentaclesAnimation.js'
import { EyesAnimation } from './EyesAnimation.js'
import { GlitchAnimation } from './GlitchAnimation.js'

export class AnimationFactory {
  static create(pattern) {
    switch (pattern.type) {
      case 'starburst':
        return new StarburstAnimation(pattern)
      case 'arrow':
        return new ArrowAnimation(pattern)
      case 'top-left': // Keep for backwards compatibility
        return new ArrowAnimation(pattern)
      case 'exploding':
        return new ExplosionAnimation(pattern)
      case 'rainfall':
        return new RainfallAnimation(pattern)
      case 'tentacles':
        return new TentaclesAnimation(pattern)
      case 'eyes':
        return new EyesAnimation(pattern)
      case 'glitch':
        return new GlitchAnimation(pattern)
      default:
        return new StarburstAnimation(pattern)
    }
  }

  static createExplosionParticles(centerX, centerY, angle) {
    const tempPattern = {
      type: 'exploding',
      particles: []
    }
    const animation = new ExplosionAnimation(tempPattern)
    return animation.createParticles(centerX, centerY, angle)
  }
}

