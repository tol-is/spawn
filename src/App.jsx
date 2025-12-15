import { useEffect, useRef, useState } from "react";
import "./App.css";
import { Renderer } from "./Renderer.js";
import { GridLayer } from "./layers/GridLayer.js";
import { MouseInteractionLayer } from "./layers/MouseInteractionLayer.js";
import { PatternLayer } from "./layers/PatternLayer.js";
import { PIXEL_SIZE, pixelToGrid, gridToPixelCenter } from "./graphics/Constants.js";

function App() {
  const canvasRef = useRef(null);
  const rendererRef = useRef(null);
  const gridLayerRef = useRef(null);
  const mouseLayerRef = useRef(null);
  const patternLayerRef = useRef(null);
  const [patternType, setPatternType] = useState("starburst");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Initialize renderer
    const renderer = new Renderer(canvas);
    rendererRef.current = renderer;

    // Create and add layers
    const gridLayer = new GridLayer();
    const mouseLayer = new MouseInteractionLayer();
    const patternLayer = new PatternLayer();

    gridLayerRef.current = gridLayer;
    mouseLayerRef.current = mouseLayer;
    patternLayerRef.current = patternLayer;

    // Set up layer dependencies
    mouseLayer.setGridLayer(gridLayer);
    patternLayer.setGridLayer(gridLayer);

    // Add layers to renderer (order matters - grid first, then patterns)
    renderer.addLayer(gridLayer);
    renderer.addLayer(mouseLayer);
    renderer.addLayer(patternLayer);

    // Resize handler
    const resizeCanvas = () => {
      renderer.resize(window.innerWidth, window.innerHeight);
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    // Start renderer
    renderer.start();

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      renderer.stop();
    };
  }, []);

  const isDraggingRef = useRef(false);
  const lastPatternTimeRef = useRef(0);
  const lastPatternXRef = useRef(0);
  const lastPatternYRef = useRef(0);
  const throttleInterval = 300; // milliseconds between pattern additions
  const minDistance = PIXEL_SIZE * 5; // minimum distance between patterns

  useEffect(() => {
    const handleMouseMove = (e) => {
      const mouseX = e.clientX;
      const mouseY = e.clientY;

      // Update mouse interaction layer
      if (mouseLayerRef.current) {
        mouseLayerRef.current.handleMouseMove(mouseX, mouseY);
      }

      // Update pattern angles
      if (patternLayerRef.current) {
        patternLayerRef.current.updatePatternAngle(mouseX, mouseY);
      }

      // Handle drag pattern creation
      if (isDraggingRef.current && patternLayerRef.current) {
        const now = performance.now();
        const timeSinceLastPattern = now - lastPatternTimeRef.current;
        const dx = mouseX - lastPatternXRef.current;
        const dy = mouseY - lastPatternYRef.current;
        const distance = Math.sqrt(dx * dx + dy * dy);

        // Add pattern if throttle time has passed AND minimum distance reached
        if (timeSinceLastPattern >= throttleInterval && distance >= minDistance) {
          const gridX = pixelToGrid(mouseX);
          const gridY = pixelToGrid(mouseY);
          const centerX = gridToPixelCenter(gridX);
          const centerY = gridToPixelCenter(gridY);
          const initialAngle = Math.atan2(mouseY - centerY, mouseX - centerX);

          patternLayerRef.current.addPattern(mouseX, mouseY, initialAngle);
          
          lastPatternTimeRef.current = now;
          lastPatternXRef.current = mouseX;
          lastPatternYRef.current = mouseY;
        }
      }
    };

    const handleMouseDown = (e) => {
      isDraggingRef.current = true;
      const mouseX = e.clientX;
      const mouseY = e.clientY;
      
      // Add initial pattern on mouse down
      if (patternLayerRef.current) {
        const gridX = pixelToGrid(mouseX);
        const gridY = pixelToGrid(mouseY);
        const centerX = gridToPixelCenter(gridX);
        const centerY = gridToPixelCenter(gridY);
        const initialAngle = Math.atan2(mouseY - centerY, mouseX - centerX);

        patternLayerRef.current.addPattern(mouseX, mouseY, initialAngle);
        
        lastPatternTimeRef.current = performance.now();
        lastPatternXRef.current = mouseX;
        lastPatternYRef.current = mouseY;
      }
    };

    const handleMouseUp = () => {
      isDraggingRef.current = false;
    };

    const handleMouseLeave = () => {
      isDraggingRef.current = false;
    };

    const handleKeyPress = (e) => {
      // Switch pattern type with number keys
      switch (e.key) {
        case "1":
          patternLayerRef.current?.setPatternType("starburst");
          setPatternType("starburst");
          break;
        case "2":
          patternLayerRef.current?.setPatternType("arrow");
          setPatternType("arrow");
          break;
        case "3":
          patternLayerRef.current?.setPatternType("exploding");
          setPatternType("exploding");
          break;
        case "4":
          patternLayerRef.current?.setPatternType("rainfall");
          setPatternType("rainfall");
          break;
        case "5":
          patternLayerRef.current?.setPatternType("tentacles");
          setPatternType("tentacles");
          break;
        case "6":
          patternLayerRef.current?.setPatternType("eyes");
          setPatternType("eyes");
          break;
        case "7":
          patternLayerRef.current?.setPatternType("glitch");
          setPatternType("glitch");
          break;
        case " ": // Spacebar to lock/unlock current pattern
          e.preventDefault();
          if (
            patternLayerRef.current &&
            patternLayerRef.current.activePatternIndex >= 0
          ) {
            const pattern =
              patternLayerRef.current.patterns[
                patternLayerRef.current.activePatternIndex
              ];
            if (pattern) {
              pattern.locked = !pattern.locked;
            }
          }
          break;
      }
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mouseup", handleMouseUp);
    window.addEventListener("mouseleave", handleMouseLeave);
    window.addEventListener("keydown", handleKeyPress);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mouseup", handleMouseUp);
      window.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("keydown", handleKeyPress);
    };
  }, []);

  return (
    <div className="app">
      <canvas ref={canvasRef} className="canvas" />
      <div className="controls">
        <div className="control-item">
          Pattern Type: <strong>{patternType}</strong>
        </div>
        <div className="control-item">Press 1-7 to change type</div>
        <div className="control-item">Click or drag to add patterns</div>
        <div className="control-item">Spacebar to lock/unlock</div>
      </div>
    </div>
  );
}

export default App;
