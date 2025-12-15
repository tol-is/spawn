// Abstract Renderer with Layer System
export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d", { alpha: false });
    this.layers = [];
    this.isRunning = false;
    this.animationFrameId = null;
    this.lastTime = performance.now();
  }

  addLayer(layer) {
    this.layers.push(layer);
    layer.setRenderer(this);
    return layer;
  }

  removeLayer(layer) {
    const index = this.layers.indexOf(layer);
    if (index > -1) {
      this.layers.splice(index, 1);
      layer.setRenderer(null);
    }
  }

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.lastTime = performance.now();
    this.animate();
  }

  stop() {
    this.isRunning = false;
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  animate = () => {
    if (!this.isRunning) return;

    const currentTime = performance.now();
    const deltaTime = (currentTime - this.lastTime) / 1000; // Convert to seconds
    this.lastTime = currentTime;
    const time = currentTime / 1000; // Total time in seconds

    // Update all layers
    for (const layer of this.layers) {
      if (layer.update) {
        layer.update(deltaTime, time);
      }
    }

    // Render all layers
    this.render(time);

    this.animationFrameId = requestAnimationFrame(this.animate);
  };

  render(time) {
    const { width, height } = this.canvas;

    // Clear canvas
    this.ctx.fillStyle = "#000";
    this.ctx.fillRect(0, 0, width, height);

    // Render each layer
    for (const layer of this.layers) {
      if (layer.render) {
        layer.render(this.ctx, width, height, time);
      }
    }
  }

  resize(width, height) {
    this.canvas.width = width;
    this.canvas.height = height;

    // Notify all layers of resize
    for (const layer of this.layers) {
      if (layer.onResize) {
        layer.onResize(width, height);
      }
    }
  }
}

// Base Layer class
export class Layer {
  constructor() {
    this.renderer = null;
    this.enabled = true;
  }

  setRenderer(renderer) {
    this.renderer = renderer;
  }

  // Override these methods in subclasses
  update(deltaTime, time) {
    // Animation logic
  }

  render(ctx, width, height, time) {
    // Rendering logic
  }

  onResize(width, height) {
    // Handle resize
  }
}
