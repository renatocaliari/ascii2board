/**
 * Template Compiler - Compiles template + content into Excalidraw JSON
 */

import {
  ExcalidrawJson,
  ExcalidrawElement,
  TemplateSchema,
  TemplateComponent,
  LayoutConfig,
  ContentData,
  ContentItem,
  CompileOptions,
  InterpolationContext,
} from './template-types.js';

/**
 * Generate a unique ID for an element
 */
function generateElementId(type: string, itemIndex: number, componentId: string): string {
  return `${type}_${itemIndex}_${componentId}_${Math.random().toString(36).substring(2, 7)}`;
}

/**
 * Interpolate template variables
 */
function interpolate(template: string, context: InterpolationContext): string {
  const { item, index, total, layout } = context;
  
  // Calculate grid position
  const columns = layout.columns || 5;
  const row = Math.floor(index / columns);
  const column = index % columns;
  
  // Replace variables
  let result = template;
  
  // Item properties
  Object.keys(item).forEach(key => {
    const value = item[key];
    if (typeof value === 'string' || typeof value === 'number') {
      result = result.replace(new RegExp(`{{${key}}}`, 'g'), String(value));
    }
  });
  
  // Built-in variables
  result = result
    .replace(/{{index}}/g, String(index))
    .replace(/{{row}}/g, String(row))
    .replace(/{{column}}/g, String(column))
    .replace(/{{total}}/g, String(total));
  
  // Layout properties
  if (layout.spacingX !== undefined) {
    result = result.replace(/{{spacingX}}/g, String(layout.spacingX));
  }
  if (layout.spacingY !== undefined) {
    result = result.replace(/{{spacingY}}/g, String(layout.spacingY));
  }
  if (layout.startX !== undefined) {
    result = result.replace(/{{startX}}/g, String(layout.startX));
  }
  if (layout.startY !== undefined) {
    result = result.replace(/{{startY}}/g, String(layout.startY));
  }
  
  // Evaluate simple math expressions
  result = evaluateExpression(result);
  
  return result;
}

/**
 * Evaluate simple math expressions in a string
 * Handles patterns like "{{startX}} + ({{column}} * ({{width}} + {{spacingX}}))"
 */
function evaluateExpression(str: string): string {
  // Find and evaluate expressions inside the string
  const mathPattern = /([\d\s+\-*/()]+)/g;
  
  return str.replace(mathPattern, (match) => {
    try {
      // Check if it looks like a valid math expression
      if (/^[\d\s+\-*/().]+$/.test(match.trim())) {
        // eslint-disable-next-line no-eval
        const result = eval(match);
        return String(Math.round(result));
      }
    } catch {
      // Not a valid expression, return as-is
    }
    return match;
  });
}

/**
 * Calculate text height based on content, width, font size and line height
 */
function calculateTextHeight(
  text: string,
  width: number,
  fontSize: number,
  lineHeight: number
): number {
  if (!text) return fontSize * lineHeight;
  
  // Estimate characters per line based on font size and width
  // Average character width is roughly 0.6 * fontSize for standard fonts
  const avgCharWidth = fontSize * 0.6;
  const charsPerLine = Math.floor(width / avgCharWidth);
  
  if (charsPerLine <= 0) return fontSize * lineHeight;
  
  // Count lines needed
  const words = text.split(' ');
  let lines = 1;
  let currentLineLength = 0;
  
  for (const word of words) {
    const wordLength = word.length;
    
    if (currentLineLength + wordLength + 1 > charsPerLine) {
      // Word doesn't fit, start new line
      lines++;
      currentLineLength = wordLength;
    } else {
      currentLineLength += wordLength + 1;
    }
  }
  
  // Calculate height: lines * fontSize * lineHeight + padding
  const padding = fontSize * 0.5; // Some padding
  return Math.max(lines * fontSize * lineHeight + padding, fontSize * lineHeight);
}

/**
 * Estimate lines of text that will fit in given height
 */
function estimateTextLines(
  text: string,
  maxWidth: number,
  fontSize: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let currentLine = '';
  
  const avgCharWidth = fontSize * 0.6;
  const charsPerLine = Math.floor(maxWidth / avgCharWidth);
  
  for (const word of words) {
    if ((currentLine + ' ' + word).trim().length <= charsPerLine) {
      currentLine = currentLine ? currentLine + ' ' + word : word;
    } else {
      if (currentLine) lines.push(currentLine);
      currentLine = word;
    }
  }
  
  if (currentLine) lines.push(currentLine);
  
  return lines.length > 0 ? lines : [text];
}
function calculatePosition(
  index: number,
  layout: LayoutConfig,
  itemWidth: number,
  itemHeight: number
): { x: number; y: number } {
  const startX = layout.startX ?? 50;
  const startY = layout.startY ?? 50;
  const spacingX = layout.spacingX ?? 20;
  const spacingY = layout.spacingY ?? 20;
  
  switch (layout.type) {
    case 'grid': {
      const columns = layout.columns || 5;
      const row = Math.floor(index / columns);
      const column = index % columns;
      
      return {
        x: startX + column * (itemWidth + spacingX),
        y: startY + row * (itemHeight + spacingY),
      };
    }
    
    case 'horizontal': {
      return {
        x: startX + index * (itemWidth + spacingX),
        y: startY,
      };
    }
    
    case 'vertical': {
      return {
        x: startX,
        y: startY + index * (itemHeight + spacingY),
      };
    }
    
    case 'custom': {
      if (layout.positions && layout.positions[index]) {
        return layout.positions[index];
      }
      // Fallback to grid
      const columns = 5;
      const row = Math.floor(index / columns);
      const column = index % columns;
      return {
        x: startX + column * (itemWidth + spacingX),
        y: startY + row * (itemHeight + spacingY),
      };
    }
    
    default: {
      return { x: startX, y: startY };
    }
  }
}

/**
 * Create an element from a template component
 */
function createElementFromComponent(
  component: TemplateComponent,
  context: InterpolationContext,
  basePosition: { x: number; y: number }
): ExcalidrawElement {
  const element: ExcalidrawElement = {
    id: generateElementId(component.type, context.index, component.id),
    type: component.type,
    x: basePosition.x + (component.offsetX ?? 0),
    y: basePosition.y + (component.offsetY ?? 0),
    width: component.width ?? 100,
    height: component.height ?? 100,
    angle: component.angle ?? 0,
    strokeColor: component.strokeColor ?? '#1e1e1e',
    backgroundColor: component.backgroundColor ?? 'transparent',
    fillStyle: component.fillStyle as any ?? 'solid',
    strokeWidth: component.strokeWidth ?? 2,
    strokeStyle: component.strokeStyle as any ?? 'solid',
    roughness: component.roughness ?? 1,
    opacity: component.opacity ?? 100,
    groupIds: [],
    roundness: component.roundness ?? null,
  };
  
  // Apply template variables
  if (component.template) {
    Object.keys(component.template).forEach(key => {
      const templateValue = component.template![key];
      if (templateValue && typeof templateValue === 'string') {
        const interpolated = interpolate(templateValue, context);
        
        // Handle numeric properties
        if (['x', 'y', 'width', 'height', 'fontSize', 'opacity', 'strokeWidth'].includes(key)) {
          const numValue = parseFloat(interpolated);
          if (!isNaN(numValue)) {
            (element as any)[key] = numValue;
          }
        } else {
          (element as any)[key] = interpolated;
        }
      }
    });
  }
  
  // Handle text-specific properties
  if (component.type === 'text') {
    element.fontSize = component.fontSize ?? 16;
    element.fontFamily = component.fontFamily ?? 1;
    element.textAlign = component.textAlign as any ?? 'center';
    element.verticalAlign = component.verticalAlign as any ?? 'top';
    element.lineHeight = component.lineHeight ?? 1.25;
    
    // Set width for text wrapping - use component width or a reasonable default
    const textWidth = component.width ?? 190; // Slightly less than card width (220) for padding
    element.width = textWidth;
    
    // Calculate dynamic height based on text content
    if (element.text) {
      const lineHeight = element.lineHeight ?? 1.25;
      const maxTextWidth = textWidth - 10; // Padding
      
      // Calculate how many lines the text will take
      const lines = estimateTextLines(element.text, maxTextWidth, element.fontSize);
      const numLines = lines.length;
      
      // Calculate height: number of lines * fontSize * lineHeight + padding
      const calculatedHeight = Math.max(
        numLines * element.fontSize * lineHeight + 10, // +10 for padding
        element.fontSize * lineHeight // Minimum one line
      );
      
      element.height = calculatedHeight;
      element.baseline = Math.round(element.fontSize * 0.8);
      
      // Truncate text if it's too long for a reasonable card (more than 6 lines to leave room)
      if (numLines > 6) {
        const truncatedLines = lines.slice(0, 5);
        element.text = truncatedLines.join(' ') + '...';
        element.height = 6 * element.fontSize * lineHeight + 10;
      }
    } else {
      element.height = element.fontSize * element.lineHeight;
      element.baseline = Math.round((component.fontSize ?? 16) * 0.8);
    }
  }
  
  return element;
}

/**
 * Compile template and content into Excalidraw JSON
 */
export function compileTemplate(options: CompileOptions): ExcalidrawJson {
  const { template, content, overrides } = options;
  
  // Apply layout overrides if provided
  const layout: LayoutConfig = overrides?.layout 
    ? { ...template.layout, ...overrides.layout }
    : template.layout;
  
  // Determine item dimensions from first component
  const baseComponent = template.components.find((c: TemplateComponent) => c.id === 'card-base' || c.type === 'rectangle');
  const itemWidth = baseComponent?.width ?? 200;
  const itemHeight = baseComponent?.height ?? 140;
  
  const elements: ExcalidrawElement[] = [];
  
  // Generate elements for each content item
  for (let i = 0; i < content.items.length; i++) {
    const item = content.items[i];
    const context: InterpolationContext = {
      item,
      index: i,
      total: content.items.length,
      layout,
    };
    
    // Calculate base position for this item
    const basePosition = calculatePosition(i, layout, itemWidth, itemHeight);
    
    // Generate a unique groupId for this item
    let itemGroupId: string | undefined;
    if (template.grouping?.strategy === 'per-item' && template.grouping.groupTemplate) {
      const rawGroupId = interpolate(template.grouping.groupTemplate, context);
      // Ensure unique groupId by appending a random suffix if needed
      itemGroupId = `${rawGroupId}_${i}`;
    }
    
    // Track max height for this item (for dynamic card sizing)
    let maxContentHeight = 0;
    const itemElements: ExcalidrawElement[] = [];
    
    // Generate elements from components
    for (const component of template.components) {
      const element = createElementFromComponent(component, context, basePosition);
      
      // Track text height for dynamic card sizing
      if (component.type === 'text' && element.height) {
        const bottomY = (element.y - basePosition.y) + element.height;
        maxContentHeight = Math.max(maxContentHeight, bottomY);
      }
      
      // Apply grouping - all elements of this item share the same groupId
      if (itemGroupId) {
        element.groupIds = [itemGroupId];
      }
      
      itemElements.push(element);
    }
    
    // Adjust base rectangle height if content is taller
    if (maxContentHeight > itemHeight) {
      const baseRect = itemElements.find(e => e.type === 'rectangle' && e.id.includes('base'));
      if (baseRect) {
        baseRect.height = Math.min(maxContentHeight + 20, itemHeight * 2); // Cap at 2x original height
      }
    }
    
    elements.push(...itemElements);
  }
  
  return {
    type: 'excalidraw',
    version: 2,
    source: 'ascii2board-template',
    elements,
    appState: template.defaultAppState || {
      gridSize: null,
      viewBackgroundColor: '#ffffff',
    },
    files: {},
  };
}

/**
 * Compile with custom layout parameters
 */
export function compileWithLayout(
  template: TemplateSchema,
  content: ContentData,
  layoutOverrides: Partial<LayoutConfig>
): ExcalidrawJson {
  return compileTemplate({
    template,
    content,
    overrides: {
      layout: layoutOverrides,
    },
  });
}

/**
 * Merge multiple compiled results
 */
export function mergeCompiledResults(
  results: ExcalidrawJson[],
  spacing = 100,
  filePrefixes?: string[]
): ExcalidrawJson {
  const merged: ExcalidrawJson = {
    type: 'excalidraw',
    version: 2,
    source: 'ascii2board-template-merged',
    elements: [],
    appState: results[0]?.appState || {
      gridSize: null,
      viewBackgroundColor: '#ffffff',
    },
    files: {},
  };
  
  let offsetY = 0;
  
  for (let fileIndex = 0; fileIndex < results.length; fileIndex++) {
    const result = results[fileIndex];
    const prefix = filePrefixes?.[fileIndex] || `deck-${fileIndex}`;
    
    // Calculate bounding box of this result
    const ys = result.elements.map(e => e.y);
    const maxYs = result.elements.map(e => e.y + e.height);
    const minY = Math.min(...ys);
    const maxY = Math.max(...maxYs);
    const height = maxY - minY;
    
    // Create a map of old groupIds to new unique groupIds
    const groupIdMap = new Map<string, string>();
    
    // Offset elements and make groupIds unique
    const offsetElements = result.elements.map(e => {
      const newElement = {
        ...e,
        y: e.y - minY + offsetY, // Normalize Y and apply offset
      };
      
      // Make groupIds unique by adding deck prefix
      if (e.groupIds && e.groupIds.length > 0) {
        const newGroupIds = e.groupIds.map(oldId => {
          if (!groupIdMap.has(oldId)) {
            groupIdMap.set(oldId, `${prefix}-${oldId}`);
          }
          return groupIdMap.get(oldId)!;
        });
        newElement.groupIds = newGroupIds;
      }
      
      return newElement;
    });
    
    merged.elements.push(...offsetElements);
    
    // Update offset for next result
    offsetY += height + spacing;
  }
  
  return merged;
}

/**
 * Validate that template and content are compatible
 */
export function validateTemplateContent(
  template: TemplateSchema,
  content: ContentData
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  // Check if content items have required fields
  if (content.items.length === 0) {
    errors.push('Content has no items');
  }
  
  // Check template components
  if (template.components.length === 0) {
    errors.push('Template has no components');
  }
  
  // Validate that template variables can be resolved
  const firstItem = content.items[0];
  const context: InterpolationContext = {
    item: firstItem,
    index: 0,
    total: content.items.length,
    layout: template.layout,
  };
  
  for (const component of template.components) {
    if (component.template) {
      Object.keys(component.template).forEach(key => {
        const templateValue = component.template![key];
        if (templateValue && typeof templateValue === 'string') {
          try {
            const result = interpolate(templateValue, context);
            // Check if there are still unresolved variables
            if (result.includes('{{') && result.includes('}}')) {
              errors.push(`Unresolved variable in component ${component.id}: ${templateValue}`);
            }
          } catch (error) {
            errors.push(`Failed to interpolate ${key} in component ${component.id}: ${error}`);
          }
        }
      });
    }
  }
  
  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Get statistics about compiled result
 */
export function getCompileStatistics(
  template: TemplateSchema,
  content: ContentData
): {
  totalElements: number;
  elementsPerItem: number;
  estimatedFileSize: string;
  boundingBox: { width: number; height: number };
} {
  const elementsPerItem = template.components.length;
  const totalElements = elementsPerItem * content.items.length;
  
  // Estimate file size (rough calculation)
  const avgElementSize = 500; // bytes
  const estimatedSize = (totalElements * avgElementSize) / 1024;
  
  // Calculate bounding box
  const baseComponent = template.components.find(c => c.id === 'card-base' || c.type === 'rectangle');
  const itemWidth = baseComponent?.width ?? 200;
  const itemHeight = baseComponent?.height ?? 140;
  
  const layout = template.layout;
  const columns = layout.columns || 5;
  const rows = Math.ceil(content.items.length / columns);
  
  const spacingX = layout.spacingX ?? 20;
  const spacingY = layout.spacingY ?? 20;
  
  return {
    totalElements,
    elementsPerItem,
    estimatedFileSize: estimatedSize > 1024 
      ? `${(estimatedSize / 1024).toFixed(1)} MB` 
      : `${Math.round(estimatedSize)} KB`,
    boundingBox: {
      width: columns * (itemWidth + spacingX) - spacingX + 100,
      height: rows * (itemHeight + spacingY) - spacingY + 100,
    },
  };
}
