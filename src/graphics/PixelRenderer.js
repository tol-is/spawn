// Pixel-based graphics renderer
import { PIXEL_SIZE, PIXEL_DRAW_SIZE, GAP_SIZE } from "./Constants.js";
import { GRAY_BORDER_RGB, LIGHT_BORDER_RGB } from "./Colors.js";

export class PixelRenderer {
  constructor(ctx, width, height) {
    this.ctx = ctx;
    this.width = width;
    this.height = height;
    this.PIXEL_SIZE = PIXEL_SIZE;
    this.PIXEL_DRAW_SIZE = PIXEL_DRAW_SIZE;
    this.GAP_SIZE = GAP_SIZE;
  }

  resize(width, height) {
    this.width = width;
    this.height = height;
  }

  // Draw a single pixel cell
  drawPixel(x, y, color) {
    const px = x * this.PIXEL_SIZE;
    const py = y * this.PIXEL_SIZE;

    this.ctx.fillStyle = color;
    this.ctx.fillRect(px, py, this.PIXEL_DRAW_SIZE, this.PIXEL_DRAW_SIZE);
  }

  // Draw grid of pixels using ImageData for performance
  drawPixelGrid(gridState, cols, rows, yellowColor, blackColor) {
    const imageData = this.ctx.createImageData(this.width, this.height);
    const data = imageData.data;

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const px = x * this.PIXEL_SIZE;
        const py = y * this.PIXEL_SIZE;
        const isYellow = gridState[y][x];

        // Fill pixel area with gap
        for (
          let pyOffset = 0;
          pyOffset < this.PIXEL_SIZE && py + pyOffset < this.height;
          pyOffset++
        ) {
          for (
            let pxOffset = 0;
            pxOffset < this.PIXEL_SIZE && px + pxOffset < this.width;
            pxOffset++
          ) {
            const pixelIndex =
              ((py + pyOffset) * this.width + (px + pxOffset)) * 4;

            const localX = pxOffset;
            const localY = pyOffset;

            if (
              localX < this.PIXEL_DRAW_SIZE &&
              localY < this.PIXEL_DRAW_SIZE
            ) {
              // Check borders for 3D effect
              const isLeftBorder = localX === 0;
              const isTopBorder = localY === 0;
              const isRightBorder = localX >= this.PIXEL_DRAW_SIZE - 1;
              const isBottomBorder = localY >= this.PIXEL_DRAW_SIZE - 1;

              if (isYellow) {
                // Yellow pixels: light border on left/top, gray border on right/bottom, black fill
                if (isLeftBorder || isTopBorder) {
                  // Light border for raised effect
                  data[pixelIndex] = LIGHT_BORDER_RGB.r;
                  data[pixelIndex + 1] = LIGHT_BORDER_RGB.g;
                  data[pixelIndex + 2] = LIGHT_BORDER_RGB.b;
                  data[pixelIndex + 3] = 255;
                } else if (isRightBorder || isBottomBorder) {
                  // Gray border for shadow effect
                  data[pixelIndex] = GRAY_BORDER_RGB.r;
                  data[pixelIndex + 1] = GRAY_BORDER_RGB.g;
                  data[pixelIndex + 2] = GRAY_BORDER_RGB.b;
                  data[pixelIndex + 3] = 255;
                } else {
                  // Inside the square - black fill
                  data[pixelIndex] = blackColor.r;
                  data[pixelIndex + 1] = blackColor.g;
                  data[pixelIndex + 2] = blackColor.b;
                  data[pixelIndex + 3] = 255;
                }
              } else {
                // Black pixels: gray border on right/bottom only
                if (isRightBorder || isBottomBorder) {
                  // Gray border for pseudo-3D effect
                  data[pixelIndex] = GRAY_BORDER_RGB.r;
                  data[pixelIndex + 1] = GRAY_BORDER_RGB.g;
                  data[pixelIndex + 2] = GRAY_BORDER_RGB.b;
                  data[pixelIndex + 3] = 255;
                } else {
                  // Inside the square - black
                  data[pixelIndex] = blackColor.r;
                  data[pixelIndex + 1] = blackColor.g;
                  data[pixelIndex + 2] = blackColor.b;
                  data[pixelIndex + 3] = 255;
                }
              }
            } else {
              // In the gap area - always black background
              data[pixelIndex] = blackColor.r;
              data[pixelIndex + 1] = blackColor.g;
              data[pixelIndex + 2] = blackColor.b;
              data[pixelIndex + 3] = 255;
            }
          }
        }
      }
    }

    this.ctx.putImageData(imageData, 0, 0);
  }

  // Draw pattern overlay on existing canvas
  drawPatternOverlay(patternCells, cols, rows) {
    const imageData = this.ctx.getImageData(0, 0, this.width, this.height);
    const data = imageData.data;

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        if (patternCells[y] && patternCells[y][x]) {
          const px = x * this.PIXEL_SIZE;
          const py = y * this.PIXEL_SIZE;

          // Draw black pixel for pattern
          for (
            let pyOffset = 0;
            pyOffset < this.PIXEL_SIZE && py + pyOffset < this.height;
            pyOffset++
          ) {
            for (
              let pxOffset = 0;
              pxOffset < this.PIXEL_SIZE && px + pxOffset < this.width;
              pxOffset++
            ) {
              const pixelIndex =
                ((py + pyOffset) * this.width + (px + pxOffset)) * 4;

              const localX = pxOffset;
              const localY = pyOffset;

              if (
                localX < this.PIXEL_DRAW_SIZE &&
                localY < this.PIXEL_DRAW_SIZE
              ) {
                // Check if on right or bottom border for 3D effect
                const isRightBorder = localX >= this.PIXEL_DRAW_SIZE - 1;
                const isBottomBorder = localY >= this.PIXEL_DRAW_SIZE - 1;

                if (isRightBorder || isBottomBorder) {
                  // Gray border for pseudo-3D effect
                  data[pixelIndex] = GRAY_BORDER_RGB.r;
                  data[pixelIndex + 1] = GRAY_BORDER_RGB.g;
                  data[pixelIndex + 2] = GRAY_BORDER_RGB.b;
                  data[pixelIndex + 3] = 255;
                } else {
                  // Draw black on pattern
                  data[pixelIndex] = 0;
                  data[pixelIndex + 1] = 0;
                  data[pixelIndex + 2] = 0;
                  data[pixelIndex + 3] = 255;
                }
              }
            }
          }
        }
      }
    }

    this.ctx.putImageData(imageData, 0, 0);
  }

  // Clear canvas
  clear(color = { r: 0, g: 0, b: 0 }) {
    this.ctx.fillStyle = `rgb(${color.r}, ${color.g}, ${color.b})`;
    this.ctx.fillRect(0, 0, this.width, this.height);
  }
}
