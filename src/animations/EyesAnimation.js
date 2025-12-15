import { PIXEL_SIZE } from "../graphics/Constants.js";

export class EyesAnimation {
  constructor(pattern) {
    this.pattern = pattern;
    this.numEyes = 3;
    this.eyeRadius = PIXEL_SIZE * 1.5;
    this.pupilRadius = PIXEL_SIZE * 0.6;
    this.lastBlinkTime = performance.now() / 1000;
    this.blinkInterval = 2 + Math.random() * 3; // Random blink interval
    this.isBlinking = false;
    this.blinkDuration = 0.15;
    this.mouseX = 0;
    this.mouseY = 0;
  }

  isOnPattern(x, y, centerX, centerY, time) {
    const { angle, radius } = this.pattern;
    
    // Calculate mouse direction for pupils to look at
    const dx = x - centerX;
    const dy = y - centerY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    // Create multiple eyes in a circle
    const angleStep = (Math.PI * 2) / this.numEyes;
    
    for (let i = 0; i < this.numEyes; i++) {
      const eyeAngle = (angle + i * angleStep) % (Math.PI * 2);
      const eyeX = centerX + Math.cos(eyeAngle) * radius * PIXEL_SIZE * 0.5;
      const eyeY = centerY + Math.sin(eyeAngle) * radius * PIXEL_SIZE * 0.5;
      
      const eyeDx = x - eyeX;
      const eyeDy = y - eyeY;
      const eyeDistance = Math.sqrt(eyeDx * eyeDx + eyeDy * eyeDy);
      
      // Check if point is on eye (white part)
      if (eyeDistance < this.eyeRadius) {
        // Check if blinking
        const patternTime = time - (this.pattern.createdAt || 0);
        const timeSinceLastBlink = patternTime % (this.blinkInterval + this.blinkDuration);
        const isBlinking = timeSinceLastBlink > this.blinkInterval;
        
        if (isBlinking) {
          // Draw closed eye (horizontal line)
          if (Math.abs(eyeDy) < PIXEL_SIZE * 0.2 && Math.abs(eyeDx) < this.eyeRadius) {
            return true;
          }
        } else {
          // Draw open eye
          // Eye outline
          if (Math.abs(eyeDistance - this.eyeRadius) < PIXEL_SIZE * 0.2) {
            return true;
          }
          
          // Pupil (looks at mouse)
          const mouseDx = this.mouseX - eyeX;
          const mouseDy = this.mouseY - eyeY;
          const mouseDist = Math.sqrt(mouseDx * mouseDx + mouseDy * mouseDy);
          const maxPupilOffset = this.eyeRadius - this.pupilRadius;
          const pupilOffsetX = mouseDist > 0 ? mouseDx / mouseDist * Math.min(maxPupilOffset, mouseDist * 0.3) : 0;
          const pupilOffsetY = mouseDist > 0 ? mouseDy / mouseDist * Math.min(maxPupilOffset, mouseDist * 0.3) : 0;
          
          const pupilX = eyeX + pupilOffsetX;
          const pupilY = eyeY + pupilOffsetY;
          const pupilDx = x - pupilX;
          const pupilDy = y - pupilY;
          const pupilDistance = Math.sqrt(pupilDx * pupilDx + pupilDy * pupilDy);
          
          if (pupilDistance < this.pupilRadius) {
            return true;
          }
        }
      }
    }
    
    return false;
  }

  update(deltaTime, mouseX, mouseY, mouseMoveDistance) {
    // Store mouse position for pupil tracking
    this.mouseX = mouseX;
    this.mouseY = mouseY;
  }
}

