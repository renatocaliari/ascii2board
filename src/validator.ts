export interface ExcalidrawElement {
  id: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  angle?: number;
  strokeColor?: string;
  backgroundColor?: string;
  fillStyle?: string;
  strokeWidth?: number;
  strokeStyle?: string;
  roughness?: number;
  opacity?: number;
  groupIds?: string[];
  frameId?: string | null;
  roundness?: { type: number } | null;
  isDeleted?: boolean;
  boundElements?: unknown[] | null;
  updated?: number;
  link?: string | null;
  locked?: boolean;
  // Text specific
  text?: string;
  fontSize?: number;
  fontFamily?: number;
  textAlign?: string;
  verticalAlign?: string;
  baseline?: number;
  containerId?: string | null;
  originalText?: string;
  lineHeight?: number;
  // Arrow specific
  points?: number[][];
  lastCommittedPoint?: null;
  startBinding?: null;
  endBinding?: null;
  startArrowhead?: null;
  endArrowhead?: string;
}

export interface ExcalidrawJson {
  type: string;
  version: number;
  source: string;
  elements: ExcalidrawElement[];
  appState: {
    gridSize: null;
    viewBackgroundColor: string;
  };
  files: Record<string, unknown>;
}

export function validateExcalidrawJson(json: unknown): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (typeof json !== 'object' || json === null) {
    return { valid: false, errors: ['Root must be an object'] };
  }

  const root = json as Record<string, unknown>;

  // Check root type
  if (root.type !== 'excalidraw') {
    errors.push(`Root type must be "excalidraw", got: ${String(root.type)}`);
  }

  // Check elements array
  if (!Array.isArray(root.elements)) {
    errors.push('elements must be an array');
  } else {
    // Validate each element
    for (let i = 0; i < root.elements.length; i++) {
      const element = root.elements[i] as ExcalidrawElement;
      const elementErrors = validateElement(element, i);
      errors.push(...elementErrors);
    }
  }

  return { valid: errors.length === 0, errors };
}

function validateElement(element: ExcalidrawElement, index: number): string[] {
  const errors: string[] = [];
  const prefix = `elements[${index}]`;

  if (typeof element !== 'object' || element === null) {
    return [`${prefix} must be an object`];
  }

  // Required fields
  if (typeof element.id !== 'string') {
    errors.push(`${prefix}.id must be a string`);
  }

  if (typeof element.type !== 'string') {
    errors.push(`${prefix}.type must be a string`);
  }

  if (typeof element.x !== 'number') {
    errors.push(`${prefix}.x must be a number`);
  }

  if (typeof element.y !== 'number') {
    errors.push(`${prefix}.y must be a number`);
  }

  if (typeof element.width !== 'number') {
    errors.push(`${prefix}.width must be a number`);
  }

  if (typeof element.height !== 'number') {
    errors.push(`${prefix}.height must be a number`);
  }

  // Valid element types
  const validTypes = ['rectangle', 'ellipse', 'diamond', 'text', 'arrow', 'line', 'freedraw', 'image'];
  if (element.type && !validTypes.includes(element.type)) {
    errors.push(`${prefix}.type "${element.type}" is not a standard Excalidraw type`);
  }

  return errors;
}
