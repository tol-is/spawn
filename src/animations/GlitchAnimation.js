import { PIXEL_SIZE } from "../graphics/Constants.js";

export class GlitchAnimation {
  constructor(pattern) {
    this.pattern = pattern;
    this.glitchSegments = [];
    this.segmentWidth = PIXEL_SIZE * 2;
    this.maxOffset = PIXEL_SIZE * 3;
    this.glitchSpeed = 0.1;
    this.lastGlitchTime = performance.now() / 1000;
    this.glitchInterval = 0.3;
    this.initSegments();
  }

  initSegments() {
    const { radius } = this.pattern;
    const numSegments = Math.floor((radius * PIXEL_SIZE * 2) / this.segmentWidth);
    
    for (let i = 0; i < numSegments; i++) {
      this.glitchSegments.push({
        offset: (Math.random() - 0.5) * this.maxOffset,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  isOnPattern(x, y, centerX, centerY, time) {
    const { angle, radius } = this.pattern;
    const lineWidth = 0.3;
    
    const dx = x - centerX;
    const dy = y - centerY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance < 1 || distance > radius * PIXEL_SIZE) return false;
    
    const pointAngle = Math.atan2(dy, dx);
    const normalizedPointAngle = (pointAngle + Math.PI * 2) % (Math.PI * 2);
    const normalizedPatternAngle = (angle + Math.PI * 2) % (Math.PI * 2);
    
    // Create glitchy radial lines with horizontal offsets
    const numLines = 8;
    const angleStep = (Math.PI * 2) / numLines;
    
    for (let i = 0; i < numLines; i++) {
      const lineAngle = (normalizedPatternAngle + i * angleStep) % (Math.PI * 2);
      let angleDiff = Math.abs(normalizedPointAngle - lineAngle);
      if (angleDiff > Math.PI) angleDiff = Math.PI * 2 - angleDiff;
      
      const threshold = lineWidth * 0.4;
      if (angleDiff < threshold) {
        // Apply glitch offset based on distance segment
        const segmentIndex = Math.floor(distance / this.segmentWidth);
        if (segmentIndex < this.glitchSegments.length) {
          const segment = this.glitchSegments[segmentIndex];
          const glitchOffset = segment.offset + Math.sin(time * this.glitchSpeed + segment.phase) * PIXEL_SIZE * 0.5;
          
          // Check if point matches glitched line position
          const expectedX = centerX + Math.cos(lineAngle) * distance + Math.cos(lineAngle + Math.PI / 2) * glitchOffset;
          const expectedY = centerY + Math.sin(lineAngle) * distance + Math.sin(lineAngle + Math.PI / 2) * glitchOffset;
          
          const distFromLine = Math.sqrt((x - expectedX) ** 2 + (y - expectedY) ** 2);
          if (distFromLine < threshold * PIXEL_SIZE) {
            return true;
          }
        } else {
          return true; // Original line position
        }
      }
    }
    
    return false;
  }

  update(deltaTime, mouseX, mouseY, mouseMoveDistance) {
    // Update glitch segments periodically
    const time = performance.now() / 1000;
    if (time - this.lastGlitchTime > this.glitchInterval) {
      // Randomly shift some segments
      for (let i = 0; i < this.glitchSegments.length; i++) {
        if (Math.random() < 0.3) {
          this.glitchSegments[i].offset = (Math.random() - 0.5) * this.maxOffset;
          this.glitchSegments[i].phase = Math.random() * Math.PI * 2;
        }
      }
      this.lastGlitchTime = time;
    }
  }
}

