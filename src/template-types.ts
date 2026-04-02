/**
 * Template System Types for ascii2board
 * Defines the schema for template-based Excalidraw generation
 */

/**
 * Base Excalidraw element (simplified)
 */
export interface ExcalidrawElement {
  id: string;
  type: 'rectangle' | 'text' | 'arrow' | 'ellipse' | 'diamond' | 'line' | 'freedraw';
  x: number;
  y: number;
  width: number;
  height: number;
  angle?: number;
  strokeColor?: string;
  backgroundColor?: string;
  fillStyle?: 'hachure' | 'solid' | 'zigzag' | 'cross-hatch';
  strokeWidth?: number;
  strokeStyle?: 'solid' | 'dashed' | 'dotted';
  roughness?: number;
  opacity?: number;
  groupIds?: string[];
  roundness?: { type: number } | null;
  text?: string;
  fontSize?: number;
  fontFamily?: number;
  textAlign?: 'left' | 'center' | 'right';
  verticalAlign?: 'top' | 'middle' | 'bottom';
  baseline?: number;
  lineHeight?: number;
  points?: number[][]; // For arrows/lines
  startArrowhead?: 'arrow' | null;
  endArrowhead?: 'arrow' | null;
  // Allow additional properties
  [key: string]: unknown;
}

/**
 * Full Excalidraw JSON structure
 */
export interface ExcalidrawJson {
  type: 'excalidraw';
  version: number;
  source: string;
  elements: ExcalidrawElement[];
  appState?: {
    gridSize?: number | null;
    viewBackgroundColor?: string;
  };
  files?: Record<string, unknown>;
}

/**
 * Template variable placeholder
 */
export type TemplateVariable = string;

/**
 * Template component - a reusable element with variable placeholders
 */
export interface TemplateComponent {
  id: string;
  type: ExcalidrawElement['type'];
  // Fixed properties
  width?: number;
  height?: number;
  angle?: number;
  strokeColor?: string;
  backgroundColor?: string;  // Added
  fillStyle?: string;
  strokeWidth?: number;
  strokeStyle?: string;
  roughness?: number;
  opacity?: number;
  fontSize?: number;
  fontFamily?: number;
  textAlign?: string;
  verticalAlign?: string;
  lineHeight?: number;
  roundness?: { type: number } | null;
  startArrowhead?: string | null;
  endArrowhead?: string | null;
  points?: number[][];  // Added for lines/arrows
  // Template properties with variables
  template?: {
    x?: string;           // e.g., "{{startX}} + {{offsetX}}"
    y?: string;           // e.g., "{{startY}} + {{offsetY}}"
    backgroundColor?: string;
    strokeColor?: string;
    text?: string;        // e.g., "{{icon}} {{typeName}}"
    [key: string]: string | undefined;
  };
  // Relative positioning within item
  offsetX?: number;
  offsetY?: number;
}

/**
 * Layout configuration for arranging items
 */
export interface LayoutConfig {
  type: 'grid' | 'horizontal' | 'vertical' | 'custom';
  columns?: number;
  rows?: number;
  spacingX?: number;
  spacingY?: number;
  startX?: number;
  startY?: number;
  // Custom positions for each item (if type is 'custom')
  positions?: Array<{ x: number; y: number }>;
}

/**
 * Grouping strategy
 */
export interface GroupingConfig {
  strategy: 'per-item' | 'by-type' | 'none';
  groupTemplate?: string;  // e.g., "card-{{index}}"
}

/**
 * Template schema - the complete template definition
 */
export interface TemplateSchema {
  schema: 'excalidraw-template-v1';
  templateType: 'card-deck' | 'kanban-board' | 'swot-matrix' | 'org-chart' | 'timeline' | 'custom';
  metadata: {
    name: string;
    description: string;
    version: string;
    createdAt: string;
  };
  components: TemplateComponent[];
  layout: LayoutConfig;
  grouping?: GroupingConfig;
  defaultAppState?: {
    gridSize?: number | null;
    viewBackgroundColor?: string;
  };
}

/**
 * Content item - a single instance of content
 */
export interface ContentItem {
  index: number;
  [key: string]: string | number | boolean | undefined;
}

/**
 * Content data - collection of items to render
 */
export interface ContentData {
  contentType: string;
  metadata?: {
    name?: string;
    description?: string;
    source?: string;
  };
  items: ContentItem[];
}

/**
 * Detected pattern from analyzing elements
 */
export interface DetectedPattern {
  type: 'card' | 'box' | 'column' | 'row' | 'custom';
  count: number;
  confidence: number;  // 0-1
  commonProperties: {
    width: number;
    height: number;
    backgroundColor?: string;
    strokeColor?: string;
    strokeWidth?: number;
    roundness?: number | null;
  };
  variableProperties: string[];  // Properties that vary between instances
  boundingBox?: {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  };
  // Sample elements for template extraction
  sampleElements?: ExcalidrawElement[];
}

/**
 * Pattern detection result
 */
export interface PatternDetectionResult {
  patterns: DetectedPattern[];
  totalElements: number;
  detectedElements: number;
  confidence: number;
  suggestedTemplateType?: string;
}

/**
 * Extraction result
 */
export interface ExtractionResult {
  template: TemplateSchema;
  content: ContentData;
  statistics: {
    templateComponents: number;
    contentItems: number;
    estimatedElements: number;
  };
}

/**
 * Compile options
 */
export interface CompileOptions {
  template: TemplateSchema;
  content: ContentData;
  overrides?: {
    layout?: Partial<LayoutConfig>;
    grouping?: Partial<GroupingConfig>;
  };
}

/**
 * CLI Template command options
 */
export interface TemplateCommandOptions {
  file?: string;
  describe?: string;
  outputPrefix: string;
  pattern?: string;
  count?: number;
  layout?: string;
  columns?: number;
  spacing?: number;
  provider?: string;
  model?: string;
  apiKey?: string;
  baseURL?: string;
  temperature?: number;
  maxTokens?: number;
}

/**
 * CLI Compile command options
 */
export interface CompileCommandOptions {
  template: string;
  content: string;
  output?: string;
  layout?: string;
  columns?: number;
  spacing?: number;
  open?: boolean;
}

/**
 * Built-in template definition
 */
export interface BuiltInTemplate {
  id: string;
  name: string;
  description: string;
  schema: TemplateSchema;
}

/**
 * Variable interpolation context
 */
export interface InterpolationContext {
  item: ContentItem;
  index: number;
  total: number;
  layout: LayoutConfig;
}
