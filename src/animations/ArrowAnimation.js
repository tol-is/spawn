import { PIXEL_SIZE, gridToPixelCenter } from "../graphics/Constants.js";

export class ArrowAnimation {
  constructor(pattern) {
    this.pattern = pattern;
    // Set random direction on creation
    this.direction = Math.random() * Math.PI * 2;
    this.speed = PIXEL_SIZE * 4; // pixels per second
    this.position = { 
      x: gridToPixelCenter(pattern.centerX), 
      y: gridToPixelCenter(pattern.centerY) 
    };
    this.arrowLength = PIXEL_SIZE * 2.5;
    this.arrowHeadLength = PIXEL_SIZE * 0.8;
  }

  isOnPattern(x, y, centerX, centerY, time) {
    const lineWidth = 0.3;
    
    // Use current position
    const dx = x - this.position.x;
    const dy = y - this.position.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance < 1 || distance > this.arrowLength) return false;
    
    const pointAngle = Math.atan2(dy, dx);
    
    // Check if point is on the arrow shaft (straight line)
    let angleDiff = Math.abs(pointAngle - this.direction);
    if (angleDiff > Math.PI) angleDiff = Math.PI * 2 - angleDiff;
    
    const shaftThreshold = lineWidth * 0.4;
    if (angleDiff < shaftThreshold && distance < this.arrowLength - this.arrowHeadLength) {
      return true;
    }
    
    // Check if point is on arrow head (V shape at the end)
    if (distance > this.arrowLength - this.arrowHeadLength) {
      // Left side of arrow head
      const leftHeadAngle = this.direction - Math.PI / 6;
      angleDiff = Math.abs(pointAngle - leftHeadAngle);
      if (angleDiff > Math.PI) angleDiff = Math.PI * 2 - angleDiff;
      if (angleDiff < shaftThreshold) return true;
      
      // Right side of arrow head
      const rightHeadAngle = this.direction + Math.PI / 6;
      angleDiff = Math.abs(pointAngle - rightHeadAngle);
      if (angleDiff > Math.PI) angleDiff = Math.PI * 2 - angleDiff;
      if (angleDiff < shaftThreshold) return true;
    }
    
    return false;
  }

  update(deltaTime, mouseX, mouseY, mouseMoveDistance) {
    // Move arrow in its direction
    this.position.x += Math.cos(this.direction) * this.speed * deltaTime;
    this.position.y += Math.sin(this.direction) * this.speed * deltaTime;
  }

  getPosition() {
    return this.position;
  }

  isComplete() {
    // Check if arrow is out of viewport
    const viewportWidth = window.innerWidth || 1200;
    const viewportHeight = window.innerHeight || 800;
    
    return this.position.x < -this.arrowLength || 
           this.position.x > viewportWidth + this.arrowLength ||
           this.position.y < -this.arrowLength || 
           this.position.y > viewportHeight + this.arrowLength;
  }
}

