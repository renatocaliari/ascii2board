/**
 * Pattern Detector - Analyzes Excalidraw elements to find repeated patterns
 */

import {
  ExcalidrawElement,
  DetectedPattern,
  PatternDetectionResult,
  TemplateSchema,
  LayoutConfig,
  GroupingConfig,
  ContentData,
  ContentItem
} from './template-types.js';

interface ElementCluster {
  elements: ExcalidrawElement[];
  centroid: {
    width: number;
    height: number;
    x: number;
    y: number;
  };
  variance: {
    width: number;
    height: number;
  };
}

/**
 * Calculate variance of a set of numbers
 */
function calculateVariance(values: number[]): number {
  if (values.length === 0) return 0;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  return values.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / values.length;
}

/**
 * Check if two elements have similar dimensions
 */
function haveSimilarDimensions(
  e1: ExcalidrawElement,
  e2: ExcalidrawElement,
  threshold = 0.15
): boolean {
  const widthDiff = Math.abs(e1.width - e2.width) / Math.max(e1.width, e2.width);
  const heightDiff = Math.abs(e1.height - e2.height) / Math.max(e1.height, e2.height);
  return widthDiff < threshold && heightDiff < threshold;
}

/**
 * Check if two elements have similar visual properties
 */
function haveSimilarProperties(
  e1: ExcalidrawElement,
  e2: ExcalidrawElement,
  strict = false
): boolean {
  // Basic property checks
  if (e1.type !== e2.type) return false;
  
  // For rectangles/boxes, check colors
  if (e1.type === 'rectangle') {
    if (strict) {
      if (e1.backgroundColor !== e2.backgroundColor) return false;
      if (e1.strokeColor !== e2.strokeColor) return false;
    }
  }
  
  // Check text elements for font size
  if (e1.type === 'text' && e2.type === 'text') {
    if (e1.fontSize !== e2.fontSize) return false;
  }
  
  return true;
}

/**
 * Cluster elements by their properties
 */
function clusterElements(elements: ExcalidrawElement[]): ElementCluster[] {
  const clusters: ElementCluster[] = [];
  const visited = new Set<string>();
  
  for (const element of elements) {
    if (visited.has(element.id)) continue;
    
    // Find similar elements
    const similarElements: ExcalidrawElement[] = [element];
    visited.add(element.id);
    
    for (const other of elements) {
      if (visited.has(other.id)) continue;
      if (element.id === other.id) continue;
      
      if (haveSimilarDimensions(element, other) && 
          haveSimilarProperties(element, other)) {
        similarElements.push(other);
        visited.add(other.id);
      }
    }
    
    if (similarElements.length >= 2) {
      // Calculate centroid
      const centroid = {
        width: similarElements.reduce((sum, e) => sum + e.width, 0) / similarElements.length,
        height: similarElements.reduce((sum, e) => sum + e.height, 0) / similarElements.length,
        x: similarElements.reduce((sum, e) => sum + e.x, 0) / similarElements.length,
        y: similarElements.reduce((sum, e) => sum + e.y, 0) / similarElements.length,
      };
      
      // Calculate variance
      const variance = {
        width: calculateVariance(similarElements.map(e => e.width)),
        height: calculateVariance(similarElements.map(e => e.height)),
      };
      
      clusters.push({
        elements: similarElements,
        centroid,
        variance,
      });
    }
  }
  
  return clusters;
}

/**
 * Detect if elements form a grid layout
 */
function detectGridLayout(elements: ExcalidrawElement[]): LayoutConfig | null {
  if (elements.length < 4) return null;
  
  // Sort by Y then X
  const sorted = [...elements].sort((a, b) => {
    if (Math.abs(a.y - b.y) > 50) return a.y - b.y;
    return a.x - b.x;
  });
  
  // Try to detect columns
  const firstRow = sorted.filter(e => Math.abs(e.y - sorted[0].y) < 100);
  const columns = firstRow.length;
  
  if (columns >= 2 && elements.length % columns === 0) {
    const rows = elements.length / columns;
    
    // Calculate spacing
    const spacingX = firstRow.length > 1 
      ? (firstRow[1].x - firstRow[0].x) - firstRow[0].width 
      : 20;
    const rowHeights = [];
    for (let i = 0; i < rows - 1; i++) {
      const row1 = sorted.slice(i * columns, (i + 1) * columns);
      const row2 = sorted.slice((i + 1) * columns, (i + 2) * columns);
      if (row1.length > 0 && row2.length > 0) {
        rowHeights.push(row2[0].y - (row1[0].y + row1[0].height));
      }
    }
    const spacingY = rowHeights.length > 0 
      ? rowHeights.reduce((a, b) => a + b, 0) / rowHeights.length 
      : 20;
    
    return {
      type: 'grid',
      columns,
      rows,
      spacingX: Math.max(10, spacingX),
      spacingY: Math.max(10, spacingY),
      startX: sorted[0].x,
      startY: sorted[0].y,
    };
  }
  
  return null;
}

/**
 * Detect if elements form a horizontal or vertical line
 */
function detectLinearLayout(elements: ExcalidrawElement[]): LayoutConfig | null {
  if (elements.length < 2) return null;
  
  const sortedByX = [...elements].sort((a, b) => a.x - b.x);
  const sortedByY = [...elements].sort((a, b) => a.y - b.y);
  
  // Check if more horizontal or vertical
  const xRange = sortedByX[sortedByX.length - 1].x - sortedByX[0].x;
  const yRange = sortedByY[sortedByY.length - 1].y - sortedByY[0].y;
  
  if (xRange > yRange * 2) {
    // Horizontal layout
    const spacings = [];
    for (let i = 0; i < sortedByX.length - 1; i++) {
      spacings.push(
        sortedByX[i + 1].x - (sortedByX[i].x + sortedByX[i].width)
      );
    }
    const spacing = spacings.length > 0
      ? spacings.reduce((a, b) => a + b, 0) / spacings.length
      : 20;
    
    return {
      type: 'horizontal',
      spacingX: Math.max(10, spacing),
      startX: sortedByX[0].x,
      startY: sortedByX[0].y,
    };
  } else if (yRange > xRange * 2) {
    // Vertical layout
    const spacings = [];
    for (let i = 0; i < sortedByY.length - 1; i++) {
      spacings.push(
        sortedByY[i + 1].y - (sortedByY[i].y + sortedByY[i].height)
      );
    }
    const spacing = spacings.length > 0
      ? spacings.reduce((a, b) => a + b, 0) / spacings.length
      : 20;
    
    return {
      type: 'vertical',
      spacingY: Math.max(10, spacing),
      startX: sortedByY[0].x,
      startY: sortedByY[0].y,
    };
  }
  
  return null;
}

/**
 * Determine the pattern type from elements
 */
function determinePatternType(
  elements: ExcalidrawElement[],
  layout: LayoutConfig
): DetectedPattern['type'] {
  // Check for cards (rectangles + text combinations)
  const rectangles = elements.filter(e => e.type === 'rectangle');
  const texts = elements.filter(e => e.type === 'text');
  
  if (rectangles.length > 0 && texts.length > 0) {
    // If roughly 1 text per rectangle, it's likely a card
    const ratio = texts.length / rectangles.length;
    if (ratio >= 0.8 && ratio <= 2) {
      return 'card';
    }
  }
  
  // Check for boxes/columns
  if (layout.type === 'vertical' || (layout.type === 'grid' && layout.columns === 1)) {
    return 'column';
  }
  
  // Check for rows
  if (layout.type === 'horizontal' || (layout.type === 'grid' && (layout.rows === 1 || layout.rows === undefined))) {
    return 'row';
  }
  
  // Default to box
  return 'box';
}

/**
 * Calculate bounding box for elements
 */
function calculateBoundingBox(elements: ExcalidrawElement[]): DetectedPattern['boundingBox'] {
  const xs = elements.map(e => e.x);
  const ys = elements.map(e => e.y);
  const maxXs = elements.map(e => e.x + e.width);
  const maxYs = elements.map(e => e.y + e.height);
  
  return {
    minX: Math.min(...xs),
    maxX: Math.max(...maxXs),
    minY: Math.min(...ys),
    maxY: Math.max(...maxYs),
  };
}

/**
 * Main pattern detection function
 */
export function detectPatterns(elements: ExcalidrawElement[]): PatternDetectionResult {
  if (elements.length === 0) {
    return {
      patterns: [],
      totalElements: 0,
      detectedElements: 0,
      confidence: 0,
    };
  }
  
  // Cluster elements
  const clusters = clusterElements(elements);
  
  // Find the largest cluster (most likely the pattern)
  const sortedClusters = clusters.sort((a, b) => b.elements.length - a.elements.length);
  const mainCluster = sortedClusters[0];
  
  if (!mainCluster || mainCluster.elements.length < 2) {
    return {
      patterns: [],
      totalElements: elements.length,
      detectedElements: 0,
      confidence: 0,
    };
  }
  
  // Detect layout
  const gridLayout = detectGridLayout(mainCluster.elements);
  const linearLayout = detectLinearLayout(mainCluster.elements);
  const layout = gridLayout || linearLayout || {
    type: 'custom',
    startX: mainCluster.centroid.x,
    startY: mainCluster.centroid.y,
  };
  
  // Determine pattern type
  const type = determinePatternType(mainCluster.elements, layout);
  
  // Calculate variable properties
  const variableProperties: string[] = [];
  const first = mainCluster.elements[0];
  
  // Check if backgroundColor varies
  const hasVariedColors = mainCluster.elements.some(e => 
    e.backgroundColor !== first.backgroundColor
  );
  if (hasVariedColors) {
    variableProperties.push('backgroundColor');
  }
  
  // Check if text varies
  const texts = mainCluster.elements.filter(e => e.type === 'text');
  if (texts.length > 1) {
    const hasVariedText = texts.some(e => e.text !== texts[0].text);
    if (hasVariedText) {
      variableProperties.push('text');
    }
  }
  
  // Create pattern
  const pattern: DetectedPattern = {
    type,
    count: mainCluster.elements.length,
    confidence: Math.min(1, mainCluster.elements.length / 3) * 
                (1 - (mainCluster.variance.width + mainCluster.variance.height) / 10000),
    commonProperties: {
      width: Math.round(mainCluster.centroid.width),
      height: Math.round(mainCluster.centroid.height),
      backgroundColor: first.backgroundColor,
      strokeColor: first.strokeColor,
      strokeWidth: first.strokeWidth,
      roundness: first.roundness?.type ?? null,
    },
    variableProperties,
    boundingBox: calculateBoundingBox(mainCluster.elements),
    sampleElements: mainCluster.elements.slice(0, 3), // Keep first 3 as samples
  };
  
  // Calculate total detected elements
  const detectedElements = clusters.reduce((sum, c) => sum + c.elements.length, 0);
  
  return {
    patterns: [pattern],
    totalElements: elements.length,
    detectedElements,
    confidence: pattern.confidence,
    suggestedTemplateType: type === 'card' ? 'card-deck' : 
                           type === 'column' ? 'kanban-board' : 
                           type === 'row' ? 'timeline' : 'custom',
  };
}

/**
 * Detect patterns from a subset of elements (for partial detection)
 */
export function detectPatternInSubset(
  elements: ExcalidrawElement[],
  patternType: string
): PatternDetectionResult {
  // Filter elements by expected type
  let filtered = elements;
  
  if (patternType === 'card') {
    // For cards, look for rectangle + text combinations
    filtered = elements.filter(e => e.type === 'rectangle' || e.type === 'text');
  } else if (patternType === 'box') {
    filtered = elements.filter(e => e.type === 'rectangle');
  }
  
  return detectPatterns(filtered);
}

/**
 * Analyze text content to suggest content structure
 */
export function analyzeContentStructure(elements: ExcalidrawElement[]): {
  hasIcons: boolean;
  hasHeaders: boolean;
  hasNumbering: boolean;
  contentFields: string[];
} {
  const texts = elements
    .filter(e => e.type === 'text' && e.text)
    .map(e => e.text!);
  
  // Check for icons (emoji or special chars)
  const iconPattern = /[\u{1F300}-\u{1F9FF}]/u;
  const hasIcons = texts.some(t => iconPattern.test(t));
  
  // Check for headers (short text, often in header area)
  const hasHeaders = texts.some(t => {
    const lines = t.split('\n');
    return lines.length > 1 && lines[0].length < 30;
  });
  
  // Check for numbering
  const numberPattern = /^\d+\.|^\d+:|^\w+\s*\d+:/;
  const hasNumbering = texts.some(t => numberPattern.test(t));
  
  // Determine content fields
  const contentFields = ['content'];
  if (hasIcons) contentFields.push('icon');
  if (hasHeaders) contentFields.push('header');
  if (hasNumbering) contentFields.push('number');
  
  return {
    hasIcons,
    hasHeaders,
    hasNumbering,
    contentFields,
  };
}
