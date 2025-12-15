import { Layer } from "../Renderer.js";
import { pixelToGrid } from "../graphics/Constants.js";

export class MouseInteractionLayer extends Layer {
  constructor() {
    super();
    this.mousePos = { x: -1, y: -1 };
    this.prevMouseGrid = { x: -1, y: -1 };
    this.gridLayer = null;
  }

  setGridLayer(gridLayer) {
    this.gridLayer = gridLayer;
  }

  handleMouseMove(x, y) {
    this.mousePos = { x, y };
    const gridX = pixelToGrid(x);
    const gridY = pixelToGrid(y);

    if (gridX !== this.prevMouseGrid.x || gridY !== this.prevMouseGrid.y) {
      this.prevMouseGrid = { x: gridX, y: gridY };

      // Randomly change cell to yellow or black
      if (this.gridLayer) {
        const shouldFill = Math.random() < 0.5;
        this.gridLayer.setCell(gridX, gridY, shouldFill);
      }
    }
  }

  render(ctx, width, height, time) {
    // This layer modifies the grid layer, so no direct rendering needed
    // The grid layer will render the updated state
  }
}
