// Graphics constants
export const PIXEL_SIZE = 16;
export const PIXEL_DRAW_SIZE = 10;
export const GAP_SIZE = PIXEL_SIZE - PIXEL_DRAW_SIZE;

// Helper functions to reduce PIXEL_SIZE repetition
export const gridToPixel = (gridCoord) => gridCoord * PIXEL_SIZE;
export const gridToPixelCenter = (gridCoord) =>
  gridCoord * PIXEL_SIZE + PIXEL_SIZE / 2;
export const pixelToGrid = (pixelCoord) => Math.floor(pixelCoord / PIXEL_SIZE);
export const pixelToGridCeil = (pixelCoord) =>
  Math.ceil(pixelCoord / PIXEL_SIZE);
export const getGridDimensions = (width, height) => ({
  cols: Math.ceil(width / PIXEL_SIZE),
  rows: Math.ceil(height / PIXEL_SIZE),
});
