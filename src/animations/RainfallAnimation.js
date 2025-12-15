import { PIXEL_SIZE } from "../graphics/Constants.js";

export class RainfallAnimation {
  constructor(pattern) {
    this.pattern = pattern;
    this.fallSpeed = PIXEL_SIZE * 3; // pixels per second
    this.lineLength = PIXEL_SIZE * 4; // length of each raindrop line
    this.startY = null; // Will be set on first update
  }

  isOnPattern(x, y, centerX, centerY, time) {
    const { radius } = this.pattern;
    const lineWidth = 0.5;

    const dx = x - centerX;

    if (Math.abs(dx) > radius * PIXEL_SIZE) return false;

    // Create multiple vertical lines spaced horizontally
    const numLines = 12; // More lines for heavier rainfall
    const spacing = (radius * PIXEL_SIZE * 2) / numLines;

    // Calculate time offset from pattern creation
    const patternTime = time - (this.pattern.createdAt || 0);

    for (let i = -numLines; i <= numLines; i++) {
      const lineX = centerX + i * spacing;
      const distanceFromLine = Math.abs(x - lineX);

      // Calculate vertical position of the falling line
      // Each line starts at a different offset and falls continuously
      const lineOffset = (i + numLines) * 0.3; // Stagger the lines
      const lineTopY =
        centerY -
        radius * PIXEL_SIZE +
        ((patternTime * this.fallSpeed + lineOffset * PIXEL_SIZE * 2) %
          (radius * PIXEL_SIZE * 2 + this.lineLength));
      const lineBottomY = lineTopY + this.lineLength;

      // Check if point is within the vertical line segment
      if (
        distanceFromLine < lineWidth * PIXEL_SIZE * 0.4 &&
        y >= lineTopY &&
        y <= lineBottomY
      ) {
        return true;
      }
    }
    return false;
  }

  update(deltaTime, mouseX, mouseY, mouseMoveDistance) {
    // Track start position for completion check
    if (this.startY === null) {
      const patternCenterY = this.pattern.centerY * PIXEL_SIZE + PIXEL_SIZE / 2;
      this.startY = patternCenterY - this.pattern.radius * PIXEL_SIZE;
    }
  }

  isComplete() {
    // Check if all raindrops have fallen out of viewport
    if (this.startY === null) return false;

    // Calculate how far the raindrops have fallen
    const patternTime =
      performance.now() / 1000 - (this.pattern.createdAt || 0);
    const distanceFallen = patternTime * this.fallSpeed;

    // Check if raindrops have fallen far enough that they're all below viewport
    // Once the top of the pattern + distance fallen > viewport bottom + line length, all are out
    const viewportBottom = window.innerHeight || 800; // Fallback if window not available

    // Complete when raindrops have scrolled completely past the viewport
    return this.startY + distanceFallen > viewportBottom + this.lineLength;
  }
}
