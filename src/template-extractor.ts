/**
 * Template Extractor - Extracts template and content from Excalidraw elements
 */

import {
  ExcalidrawElement,
  ExcalidrawJson,
  TemplateSchema,
  TemplateComponent,
  LayoutConfig,
  GroupingConfig,
  ContentData,
  ContentItem,
  DetectedPattern,
  ExtractionResult,
} from './template-types.js';
import { detectPatterns, analyzeContentStructure } from './pattern-detector.js';

/**
 * Generate a unique ID
 */
function generateId(): string {
  return 'id_' + Math.random().toString(36).substring(2, 9);
}

/**
 * Find elements that are likely part of the same item (e.g., card)
 */
function findItemGroups(
  elements: ExcalidrawElement[],
  pattern: DetectedPattern
): ExcalidrawElement[][] {
  const groups: ExcalidrawElement[][] = [];
  const visited = new Set<string>();
  
  // Sort elements by position
  const sorted = [...elements].sort((a, b) => {
    if (Math.abs(a.y - b.y) > 50) return a.y - b.y;
    return a.x - b.x;
  });
  
  // Group by proximity
  const baseElements = sorted.filter(e => 
    e.type === 'rectangle' && 
    !visited.has(e.id)
  );
  
  for (const base of baseElements) {
    if (visited.has(base.id)) continue;
    
    const group: ExcalidrawElement[] = [base];
    visited.add(base.id);
    
    // Find elements inside or near this base
    const centerX = base.x + base.width / 2;
    const centerY = base.y + base.height / 2;
    const threshold = Math.max(base.width, base.height) * 0.6;
    
    for (const other of sorted) {
      if (visited.has(other.id)) continue;
      if (other.id === base.id) continue;
      
      const otherCenterX = other.x + other.width / 2;
      const otherCenterY = other.y + other.height / 2;
      
      const distance = Math.sqrt(
        Math.pow(centerX - otherCenterX, 2) + 
        Math.pow(centerY - otherCenterY, 2)
      );
      
      if (distance < threshold) {
        group.push(other);
        visited.add(other.id);
      }
    }
    
    if (group.length >= 1) {
      groups.push(group);
    }
  }
  
  return groups;
}

/**
 * Create template components from item groups
 */
function createTemplateComponents(
  itemGroups: ExcalidrawElement[][]
): TemplateComponent[] {
  if (itemGroups.length === 0) return [];
  
  // Use the first item as template
  const firstItem = itemGroups[0];
  const base = firstItem.find(e => e.type === 'rectangle');
  
  if (!base) return [];
  
  const components: TemplateComponent[] = [];
  
  // Base rectangle
  components.push({
    id: 'card-base',
    type: 'rectangle',
    width: base.width,
    height: base.height,
    strokeColor: base.strokeColor,
    fillStyle: base.fillStyle,
    strokeWidth: base.strokeWidth,
    strokeStyle: base.strokeStyle,
    roughness: base.roughness,
    opacity: base.opacity,
    roundness: base.roundness,
    offsetX: 0,
    offsetY: 0,
    template: {
      x: '{{startX}} + ({{column}} * ({{width}} + {{spacingX}}))',
      y: '{{startY}} + ({{row}} * ({{height}} + {{spacingY}}))',
      backgroundColor: '{{backgroundColor}}',
    },
  });
  
  // Header (top portion)
  const headerElements = firstItem.filter(e => 
    e.type === 'rectangle' && 
    e.height < base.height * 0.4 &&
    e.y < base.y + base.height * 0.5
  );
  
  if (headerElements.length > 0) {
    const header = headerElements[0];
    components.push({
      id: 'card-header',
      type: 'rectangle',
      width: header.width,
      height: header.height,
      fillStyle: 'solid',
      strokeWidth: 0,
      offsetX: header.x - base.x,
      offsetY: header.y - base.y,
      template: {
        backgroundColor: '{{headerColor}}',
      },
    });
  }
  
  // Text elements
  const textElements = firstItem.filter(e => e.type === 'text');
  
  textElements.forEach((text, idx) => {
    const isHeaderText = text.y < base.y + base.height * 0.4;
    const id = isHeaderText ? 'card-header-text' : `card-body-text-${idx}`;
    
    components.push({
      id,
      type: 'text',
      fontSize: text.fontSize,
      fontFamily: text.fontFamily,
      textAlign: text.textAlign,
      verticalAlign: text.verticalAlign,
      lineHeight: text.lineHeight,
      offsetX: text.x - base.x,
      offsetY: text.y - base.y,
      template: {
        text: isHeaderText ? '{{icon}} {{typeName}}' : '{{content}}',
        color: text.strokeColor,
      },
    });
  });
  
  return components;
}

/**
 * Extract content from item groups
 */
function extractContent(
  itemGroups: ExcalidrawElement[][]
): ContentItem[] {
  const items: ContentItem[] = [];
  
  for (let i = 0; i < itemGroups.length; i++) {
    const group = itemGroups[i];
    const base = group.find(e => e.type === 'rectangle');
    const texts = group.filter(e => e.type === 'text');
    
    const item: ContentItem = {
      index: i + 1,
    };
    
    if (base) {
      item.backgroundColor = base.backgroundColor || '#ffffff';
    }
    
    // Extract header info
    const headerText = texts.find(t => 
      t.y < (base?.y || 0) + (base?.height || 0) * 0.4
    );
    
    if (headerText?.text) {
      // Try to extract icon and type name
      const parts = headerText.text.split(/\s+/);
      if (parts.length >= 2) {
        // Check if first part is an icon (emoji or symbol)
        const firstPart = parts[0];
        if (/[\u{1F300}-\u{1F9FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]/u.test(firstPart) ||
            firstPart.length <= 2) {
          item.icon = firstPart;
          item.typeName = parts.slice(1).join(' ');
        } else {
          item.typeName = headerText.text;
        }
      } else {
        item.typeName = headerText.text;
      }
      
      item.headerColor = headerText.backgroundColor || base?.backgroundColor;
    }
    
    // Extract content from body texts
    const bodyTexts = texts.filter(t => 
      !headerText || t.id !== headerText.id
    );
    
    if (bodyTexts.length > 0) {
      item.content = bodyTexts.map(t => t.text).filter(Boolean).join('\n');
    }
    
    items.push(item);
  }
  
  return items;
}

/**
 * Determine layout from pattern
 */
function determineLayout(pattern: DetectedPattern): LayoutConfig {
  if (pattern.boundingBox) {
    const { minX, maxX, minY, maxY } = pattern.boundingBox;
    const rangeX = maxX - minX;
    const rangeY = maxY - minY;
    
    // Estimate grid
    if (rangeX > rangeY) {
      // More horizontal - likely grid or horizontal
      const itemWidth = pattern.commonProperties.width;
      const estimatedCols = Math.round(rangeX / (itemWidth + 20));
      
      if (estimatedCols > 1 && pattern.count > estimatedCols) {
        return {
          type: 'grid',
          columns: estimatedCols,
          rows: Math.ceil(pattern.count / estimatedCols),
          spacingX: Math.round((rangeX - (estimatedCols * itemWidth)) / (estimatedCols - 1)),
          spacingY: 20,
          startX: minX,
          startY: minY,
        };
      }
      
      return {
        type: 'horizontal',
        spacingX: 20,
        startX: minX,
        startY: minY,
      };
    } else {
      // More vertical
      return {
        type: 'vertical',
        spacingY: 20,
        startX: minX,
        startY: minY,
      };
    }
  }
  
  return {
    type: 'grid',
    columns: Math.min(5, pattern.count),
    spacingX: 20,
    spacingY: 20,
    startX: 50,
    startY: 50,
  };
}

/**
 * Main extraction function
 */
export function extractTemplateAndContent(
  excalidrawJson: ExcalidrawJson
): ExtractionResult {
  const elements = excalidrawJson.elements;
  
  // Detect patterns
  const detection = detectPatterns(elements);
  
  if (detection.patterns.length === 0 || detection.confidence < 0.3) {
    throw new Error(
      'Could not detect a clear pattern in the input. ' +
      'The elements may be too varied or not form a recognizable pattern.'
    );
  }
  
  const pattern = detection.patterns[0];
  
  // Group elements into items
  const itemGroups = findItemGroups(elements, pattern);
  
  if (itemGroups.length === 0) {
    throw new Error('Could not identify individual items from the detected pattern.');
  }
  
  // Create template components
  const components = createTemplateComponents(itemGroups);
  
  // Determine layout
  const layout = determineLayout(pattern);
  
  // Create grouping config
  const grouping: GroupingConfig = {
    strategy: 'per-item',
    groupTemplate: 'item-{{index}}',
  };
  
  // Build template
  const template: TemplateSchema = {
    schema: 'excalidraw-template-v1',
    templateType: (detection.suggestedTemplateType || 'custom') as TemplateSchema['templateType'],
    metadata: {
      name: `Extracted ${pattern.type} template`,
      description: `Auto-extracted template with ${pattern.count} ${pattern.type}s`,
      version: '1.0.0',
      createdAt: new Date().toISOString(),
    },
    components,
    layout,
    grouping,
    defaultAppState: excalidrawJson.appState || {
      gridSize: null,
      viewBackgroundColor: '#ffffff',
    },
  };
  
  // Extract content
  const contentItems = extractContent(itemGroups);
  
  const content: ContentData = {
    contentType: pattern.type,
    metadata: {
      name: `${pattern.type} content`,
      description: `Content for ${contentItems.length} items`,
      source: 'extracted',
    },
    items: contentItems,
  };
  
  return {
    template,
    content,
    statistics: {
      templateComponents: components.length,
      contentItems: contentItems.length,
      estimatedElements: components.length * contentItems.length,
    },
  };
}

/**
 * Extract from description (when we don't have Excalidraw JSON yet)
 * This is a placeholder - actual implementation would call LLM
 */
export async function extractFromDescription(
  description: string,
  options: {
    pattern?: string;
    count?: number;
    layout?: string;
    columns?: number;
    spacing?: number;
  } = {}
): Promise<ExtractionResult> {
  // Detect pattern type from description
  const lowerDesc = description.toLowerCase();
  let detectedType = 'custom';
  
  if (lowerDesc.includes('card') || lowerDesc.includes('carta')) {
    detectedType = 'card';
  } else if (lowerDesc.includes('kanban') || lowerDesc.includes('column')) {
    detectedType = 'kanban-board';
  } else if (lowerDesc.includes('timeline') || lowerDesc.includes('row')) {
    detectedType = 'timeline';
  } else if (lowerDesc.includes('swot') || lowerDesc.includes('matrix')) {
    detectedType = 'swot-matrix';
  }
  
  // For now, throw error - actual implementation would use LLM
  throw new Error(
    'Direct extraction from description requires LLM processing. ' +
    'Use the standard generation flow first, then extract template from the result.'
  );
}

/**
 * Save extraction results to files
 */
export function generateOutputFiles(
  result: ExtractionResult,
  prefix: string
): {
  templatePath: string;
  contentPath: string;
  excalidrawPath: string;
} {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  
  return {
    templatePath: `${prefix}.template.json`,
    contentPath: `${prefix}.content.json`,
    excalidrawPath: `${prefix}.excalidraw`,
  };
}
