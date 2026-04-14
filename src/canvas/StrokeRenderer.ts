// Stroke rendering to Canvas 2D context

import type { Stroke } from '../types/brush';
import { StockBrush, colorToCSSRGBA, colorToRGBA } from '../types/brush';
import type { Offset } from '../types/primitives';

export interface StrokeRenderOptions {
  // Override stroke color (for selection highlighting, etc.)
  colorOverride?: string;
  // Override stroke opacity (0-1)
  opacityOverride?: number;
  // Draw debug points
  showPoints?: boolean;
  // Multiply stroke size by this factor (for animations)
  sizeMultiplier?: number;
}

// Render a single stroke
export function renderStroke(
  ctx: CanvasRenderingContext2D,
  stroke: Stroke,
  options: StrokeRenderOptions = {}
): void {
  const inputs = stroke.inputs.inputs;
  if (inputs.length === 0) return;

  const brush = stroke.brush;
  const sizeMultiplier = options.sizeMultiplier ?? 1;

  // Save canvas state
  ctx.save();

  // Apply brush-specific rendering based on type
  switch (brush.stockBrush) {
    case StockBrush.HIGHLIGHTER:
      renderHighlighterStroke(ctx, stroke, inputs, options, sizeMultiplier);
      break;
    case StockBrush.PENCIL:
      renderPencilStroke(ctx, stroke, inputs, options, sizeMultiplier);
      break;
    case StockBrush.CRAYON:
      renderCrayonStroke(ctx, stroke, inputs, options, sizeMultiplier);
      break;
    case StockBrush.CHALK:
      renderChalkStroke(ctx, stroke, inputs, options, sizeMultiplier);
      break;
    case StockBrush.BRUSH:
      renderBrushStroke(ctx, stroke, inputs, options, sizeMultiplier);
      break;
    case StockBrush.MARKER:
      renderMarkerStroke(ctx, stroke, inputs, options, sizeMultiplier);
      break;
    case StockBrush.BALLPOINT:
    case StockBrush.PEN:
    default:
      renderBallpointStroke(ctx, stroke, inputs, options, sizeMultiplier);
      break;
  }

  // Draw debug points if requested
  if (options.showPoints) {
    renderDebugPoints(ctx, inputs);
  }

  // Restore canvas state
  ctx.restore();
}

// Ballpoint/Pen - clean, consistent lines
function renderBallpointStroke(
  ctx: CanvasRenderingContext2D,
  stroke: Stroke,
  inputs: Array<{ x: number; y: number }>,
  options: StrokeRenderOptions,
  sizeMultiplier: number
): void {
  const brush = stroke.brush;
  const color = options.colorOverride ?? colorToCSSRGBA(brush.color);

  ctx.strokeStyle = color;
  ctx.lineWidth = brush.size * sizeMultiplier;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.globalCompositeOperation = 'source-over';

  renderSimpleStroke(ctx, inputs);
}

// Pencil - thin, with light grey color and dotted texture
function renderPencilStroke(
  ctx: CanvasRenderingContext2D,
  stroke: Stroke,
  inputs: Array<{ x: number; y: number }>,
  options: StrokeRenderOptions,
  sizeMultiplier: number
): void {
  const brush = stroke.brush;
  const { r, g, b } = colorToRGBA(brush.color);

  // Pencil is very thin and light - use dashed effect
  ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.5)`;
  ctx.lineWidth = brush.size * 0.4 * sizeMultiplier; // Very thin
  ctx.lineCap = 'butt';
  ctx.lineJoin = 'miter';
  ctx.setLineDash([2, 2]); // Dashed line effect
  ctx.globalCompositeOperation = 'source-over';

  renderSimpleStroke(ctx, inputs);
  ctx.setLineDash([]); // Reset
}

// Marker - very thick, bold lines with flat cap
function renderMarkerStroke(
  ctx: CanvasRenderingContext2D,
  stroke: Stroke,
  inputs: Array<{ x: number; y: number }>,
  options: StrokeRenderOptions,
  sizeMultiplier: number
): void {
  const brush = stroke.brush;
  const color = options.colorOverride ?? colorToCSSRGBA(brush.color);

  ctx.strokeStyle = color;
  ctx.lineWidth = brush.size * 2.5 * sizeMultiplier; // Very thick
  ctx.lineCap = 'square'; // Flat edges - notably different
  ctx.lineJoin = 'miter';
  ctx.globalCompositeOperation = 'source-over';

  renderSimpleStroke(ctx, inputs);
}

// Crayon - thick, with outer glow effect
function renderCrayonStroke(
  ctx: CanvasRenderingContext2D,
  stroke: Stroke,
  inputs: Array<{ x: number; y: number }>,
  options: StrokeRenderOptions,
  sizeMultiplier: number
): void {
  const brush = stroke.brush;
  const { r, g, b } = colorToRGBA(brush.color);
  const color = options.colorOverride ?? colorToCSSRGBA(brush.color);

  // Draw outer light layer first (glow effect)
  ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.3)`;
  ctx.lineWidth = brush.size * 2.2 * sizeMultiplier;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.globalCompositeOperation = 'source-over';
  renderSimpleStroke(ctx, inputs);

  // Draw solid inner layer
  ctx.strokeStyle = color;
  ctx.lineWidth = brush.size * 1.3 * sizeMultiplier;
  renderSimpleStroke(ctx, inputs);
}

// Chalk - very soft, pastel-like, very transparent
function renderChalkStroke(
  ctx: CanvasRenderingContext2D,
  stroke: Stroke,
  inputs: Array<{ x: number; y: number }>,
  options: StrokeRenderOptions,
  sizeMultiplier: number
): void {
  const brush = stroke.brush;
  const { r, g, b } = colorToRGBA(brush.color);

  // Chalk is very wide and transparent like powder
  ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.15)`;
  ctx.lineWidth = brush.size * 3 * sizeMultiplier; // Very wide
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.globalCompositeOperation = 'source-over';

  // Draw many passes for chalk texture
  for (let i = 0; i < 5; i++) {
    renderSimpleStroke(ctx, inputs);
  }
}

// Brush - artistic, clean
function renderBrushStroke(
  ctx: CanvasRenderingContext2D,
  stroke: Stroke,
  inputs: Array<{ x: number; y: number }>,
  options: StrokeRenderOptions,
  sizeMultiplier: number
): void {
  const brush = stroke.brush;
  const color = options.colorOverride ?? colorToCSSRGBA(brush.color);

  ctx.strokeStyle = color;
  ctx.lineWidth = brush.size * 1.8 * sizeMultiplier;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.globalCompositeOperation = 'source-over';

  renderSimpleStroke(ctx, inputs);
}

// Highlighter - very wide, very transparent (like real highlighter)
function renderHighlighterStroke(
  ctx: CanvasRenderingContext2D,
  stroke: Stroke,
  inputs: Array<{ x: number; y: number }>,
  options: StrokeRenderOptions,
  sizeMultiplier: number
): void {
  const brush = stroke.brush;
  const { r, g, b } = colorToRGBA(brush.color);

  // Highlighter is extremely wide and very transparent
  ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.2)`;
  ctx.lineWidth = brush.size * 4 * sizeMultiplier; // Extremely wide
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.globalCompositeOperation = 'source-over';

  // Draw twice for more visibility
  for (let i = 0; i < 2; i++) {
    renderSimpleStroke(ctx, inputs);
  }
}

// Simple stroke rendering (constant width)
function renderSimpleStroke(
  ctx: CanvasRenderingContext2D,
  inputs: Array<{ x: number; y: number }>
): void {
  if (inputs.length === 0) return;

  ctx.beginPath();

  if (inputs.length === 1) {
    // Single point - draw a dot
    const p = inputs[0];
    ctx.arc(p.x, p.y, ctx.lineWidth / 2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  // Use quadratic curves for smooth strokes
  ctx.moveTo(inputs[0].x, inputs[0].y);

  if (inputs.length === 2) {
    // Two points - simple line
    ctx.lineTo(inputs[1].x, inputs[1].y);
  } else {
    // Multiple points - use midpoints for smooth curves
    for (let i = 1; i < inputs.length - 1; i++) {
      const current = inputs[i];
      const next = inputs[i + 1];
      const midX = (current.x + next.x) / 2;
      const midY = (current.y + next.y) / 2;
      ctx.quadraticCurveTo(current.x, current.y, midX, midY);
    }

    // Connect to last point
    const last = inputs[inputs.length - 1];
    const secondLast = inputs[inputs.length - 2];
    ctx.quadraticCurveTo(secondLast.x, secondLast.y, last.x, last.y);
  }

  ctx.stroke();
}

// Variable width stroke rendering (pressure-sensitive)
function renderVariableWidthStroke(
  ctx: CanvasRenderingContext2D,
  stroke: Stroke,
  _options: StrokeRenderOptions,
  sizeMultiplier: number = 1
): void {
  const inputs = stroke.inputs.inputs;
  const baseWidth = stroke.brush.size * sizeMultiplier;

  if (inputs.length < 2) {
    // Single point
    const p = inputs[0];
    const pressure = p.pressure ?? 1.0;
    const radius = (baseWidth * pressure) / 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  // Draw stroke segments with varying width
  for (let i = 0; i < inputs.length - 1; i++) {
    const p1 = inputs[i];
    const p2 = inputs[i + 1];
    const pressure1 = p1.pressure ?? 1.0;
    const pressure2 = p2.pressure ?? 1.0;
    const avgPressure = (pressure1 + pressure2) / 2;

    ctx.lineWidth = baseWidth * avgPressure;
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();
  }

  // Draw circles at each point for smooth joints
  ctx.fillStyle = ctx.strokeStyle;
  for (const p of inputs) {
    const pressure = p.pressure ?? 1.0;
    const radius = (baseWidth * pressure) / 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Render debug points
function renderDebugPoints(
  ctx: CanvasRenderingContext2D,
  inputs: Array<{ x: number; y: number }>
): void {
  ctx.fillStyle = 'rgba(255, 0, 0, 0.5)';
  for (const p of inputs) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Render multiple strokes
export function renderStrokes(
  ctx: CanvasRenderingContext2D,
  strokes: Stroke[],
  options: StrokeRenderOptions = {}
): void {
  for (const stroke of strokes) {
    renderStroke(ctx, stroke, options);
  }
}

// Calculate stroke bounds
export function getStrokeBounds(
  stroke: Stroke
): { left: number; top: number; right: number; bottom: number } | null {
  const inputs = stroke.inputs.inputs;
  if (inputs.length === 0) return null;

  let left = inputs[0].x;
  let top = inputs[0].y;
  let right = inputs[0].x;
  let bottom = inputs[0].y;

  for (const input of inputs) {
    left = Math.min(left, input.x);
    top = Math.min(top, input.y);
    right = Math.max(right, input.x);
    bottom = Math.max(bottom, input.y);
  }

  const halfSize = stroke.brush.size / 2;
  return {
    left: left - halfSize,
    top: top - halfSize,
    right: right + halfSize,
    bottom: bottom + halfSize,
  };
}

// Calculate combined bounds for multiple strokes
export function getStrokesBounds(
  strokes: Stroke[]
): { left: number; top: number; right: number; bottom: number } | null {
  if (strokes.length === 0) return null;

  let left = Infinity;
  let top = Infinity;
  let right = -Infinity;
  let bottom = -Infinity;

  for (const stroke of strokes) {
    const bounds = getStrokeBounds(stroke);
    if (bounds) {
      left = Math.min(left, bounds.left);
      top = Math.min(top, bounds.top);
      right = Math.max(right, bounds.right);
      bottom = Math.max(bottom, bounds.bottom);
    }
  }

  if (!isFinite(left)) return null;

  return { left, top, right, bottom };
}

// Check if a point is near a stroke
export function isPointNearStroke(
  point: Offset,
  stroke: Stroke,
  tolerance: number = 10
): boolean {
  const inputs = stroke.inputs.inputs;
  const effectiveTolerance = tolerance + stroke.brush.size / 2;

  for (let i = 0; i < inputs.length - 1; i++) {
    const p1 = inputs[i];
    const p2 = inputs[i + 1];
    const dist = pointToSegmentDistance(point, { x: p1.x, y: p1.y }, { x: p2.x, y: p2.y });
    if (dist <= effectiveTolerance) {
      return true;
    }
  }

  // Also check if near any single point
  for (const p of inputs) {
    const dist = Math.sqrt((point.x - p.x) ** 2 + (point.y - p.y) ** 2);
    if (dist <= effectiveTolerance) {
      return true;
    }
  }

  return false;
}

// Calculate distance from point to line segment
function pointToSegmentDistance(point: Offset, segStart: Offset, segEnd: Offset): number {
  const dx = segEnd.x - segStart.x;
  const dy = segEnd.y - segStart.y;
  const lengthSquared = dx * dx + dy * dy;

  if (lengthSquared === 0) {
    // Segment is a point
    return Math.sqrt((point.x - segStart.x) ** 2 + (point.y - segStart.y) ** 2);
  }

  // Project point onto line
  let t = ((point.x - segStart.x) * dx + (point.y - segStart.y) * dy) / lengthSquared;
  t = Math.max(0, Math.min(1, t));

  const projX = segStart.x + t * dx;
  const projY = segStart.y + t * dy;

  return Math.sqrt((point.x - projX) ** 2 + (point.y - projY) ** 2);
}
