import { PIXEL_SIZE } from "../graphics/Constants.js";

export class TentaclesAnimation {
  constructor(pattern) {
    this.pattern = pattern;
    this.numTentacles = 5;
    this.tentacleLength = PIXEL_SIZE * 6;
    this.waveSpeed = 2;
    this.waveAmplitude = PIXEL_SIZE * 0.8;
  }

  isOnPattern(x, y, centerX, centerY, time) {
    const { angle, radius } = this.pattern;
    const lineWidth = 0.3;
    
    const dx = x - centerX;
    const dy = y - centerY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance < 1 || distance > this.tentacleLength) return false;
    
    // Create multiple tentacles radiating outward
    const angleStep = (Math.PI * 2) / this.numTentacles;
    
    for (let i = 0; i < this.numTentacles; i++) {
      const tentacleAngle = (angle + i * angleStep) % (Math.PI * 2);
      
      // Create wavy tentacle path
      const pointAngle = Math.atan2(dy, dx);
      const normalizedPointAngle = (pointAngle + Math.PI * 2) % (Math.PI * 2);
      const normalizedTentacleAngle = (tentacleAngle + Math.PI * 2) % (Math.PI * 2);
      
      // Check if point is roughly aligned with tentacle direction
      let angleDiff = Math.abs(normalizedPointAngle - normalizedTentacleAngle);
      if (angleDiff > Math.PI) angleDiff = Math.PI * 2 - angleDiff;
      
      // Allow wider angle for wavy tentacles
      if (angleDiff < Math.PI / 3) {
        // Calculate wave offset at this distance
        const waveOffset = Math.sin((distance / PIXEL_SIZE) * 0.5 + time * this.waveSpeed) * this.waveAmplitude;
        const perpendicularAngle = tentacleAngle + Math.PI / 2;
        const expectedX = centerX + Math.cos(tentacleAngle) * distance + Math.cos(perpendicularAngle) * waveOffset;
        const expectedY = centerY + Math.sin(tentacleAngle) * distance + Math.sin(perpendicularAngle) * waveOffset;
        
        const distFromTentacle = Math.sqrt((x - expectedX) ** 2 + (y - expectedY) ** 2);
        
        if (distFromTentacle < lineWidth * PIXEL_SIZE * 0.4) {
          return true;
        }
      }
    }
    
    return false;
  }

  update(deltaTime, mouseX, mouseY, mouseMoveDistance) {
    // Tentacles wave based on time
  }
}

