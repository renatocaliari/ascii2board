/**
 * Built-in Templates Library
 * Pre-defined templates for common use cases
 */

import { TemplateSchema, BuiltInTemplate } from '../template-types.js';

/**
 * Standard card deck template
 */
export const cardDeckTemplate: TemplateSchema = {
  schema: 'excalidraw-template-v1',
  templateType: 'card-deck',
  metadata: {
    name: 'Standard Card Deck',
    description: 'Playing card format with header and body',
    version: '1.0.0',
    createdAt: new Date().toISOString(),
  },
  components: [
    {
      id: 'card-base',
      type: 'rectangle',
      width: 220,
      height: 180,  // Increased from 160
      roundness: { type: 2 },
      strokeColor: '#1e1e1e',
      strokeWidth: 2,
      roughness: 1,
      offsetX: 0,
      offsetY: 0,
      template: {
        x: '{{startX}} + ({{column}} * 240)',
        y: '{{startY}} + ({{row}} * 200)',  // Increased spacing from 180
        backgroundColor: '#ffffff',
      },
    },
    {
      id: 'card-header',
      type: 'rectangle',
      width: 220,
      height: 35,
      fillStyle: 'solid',
      strokeWidth: 0,
      roundness: { type: 2 },
      offsetX: 0,
      offsetY: 0,
      template: {
        x: '{{startX}} + ({{column}} * 240)',
        y: '{{startY}} + ({{row}} * 200)',
        backgroundColor: '{{headerColor}}',
      },
    },
    {
      id: 'card-header-text',
      type: 'text',
      fontSize: 14,
      fontFamily: 1,
      textAlign: 'center',
      verticalAlign: 'middle',
      lineHeight: 1.25,
      offsetX: 110,
      offsetY: 17.5,
      template: {
        x: '{{startX}} + ({{column}} * 240) + 110',
        y: '{{startY}} + ({{row}} * 200) + 17.5',
        text: '{{icon}} {{typeName}}',
      },
    },
    {
      id: 'card-number',
      type: 'text',
      fontSize: 12,
      fontFamily: 1,
      textAlign: 'right',
      verticalAlign: 'top',
      lineHeight: 1.25,
      offsetX: 200,
      offsetY: 5,
      template: {
        x: '{{startX}} + ({{column}} * 240) + 200',
        y: '{{startY}} + ({{row}} * 200) + 5',
        text: '#{{index}}',
        strokeColor: '#ffffff',
      },
    },
    {
      id: 'card-content',
      type: 'text',
      fontSize: 11,
      fontFamily: 1,
      textAlign: 'left',
      verticalAlign: 'top',
      lineHeight: 1.35,
      width: 200,  // Added explicit width
      offsetX: 15,
      offsetY: 50,
      template: {
        x: '{{startX}} + ({{column}} * 240) + 15',
        y: '{{startY}} + ({{row}} * 200) + 50',
        text: '{{content}}',
      },
    },
  ],
  layout: {
    type: 'grid',
    columns: 5,
    spacingX: 20,
    spacingY: 20,
    startX: 50,
    startY: 50,
  },
  grouping: {
    strategy: 'per-item',
    groupTemplate: 'card-{{index}}',
  },
  defaultAppState: {
    gridSize: null,
    viewBackgroundColor: '#ffffff',
  },
};

/**
 * Kanban board template
 */
export const kanbanBoardTemplate: TemplateSchema = {
  schema: 'excalidraw-template-v1',
  templateType: 'kanban-board',
  metadata: {
    name: 'Kanban Board',
    description: 'Three-column kanban board (To Do, Doing, Done)',
    version: '1.0.0',
    createdAt: new Date().toISOString(),
  },
  components: [
    {
      id: 'column-bg',
      type: 'rectangle',
      width: 280,
      height: 600,
      roundness: { type: 2 },
      strokeColor: '#e9ecef',
      strokeWidth: 2,
      backgroundColor: '#f8f9fa',
      fillStyle: 'solid',
      roughness: 1,
      offsetX: 0,
      offsetY: 0,
      template: {
        x: '{{startX}} + ({{column}} * 300)',
        y: '{{startY}}',
      },
    },
    {
      id: 'column-header',
      type: 'rectangle',
      width: 280,
      height: 50,
      roundness: { type: 2 },
      fillStyle: 'solid',
      strokeWidth: 0,
      offsetX: 0,
      offsetY: 0,
      template: {
        x: '{{startX}} + ({{column}} * 300)',
        y: '{{startY}}',
        backgroundColor: '{{headerColor}}',
      },
    },
    {
      id: 'column-title',
      type: 'text',
      fontSize: 18,
      fontFamily: 1,
      textAlign: 'center',
      verticalAlign: 'middle',
      lineHeight: 1.25,
      offsetX: 140,
      offsetY: 25,
      template: {
        x: '{{startX}} + ({{column}} * 300) + 140',
        y: '{{startY}} + 25',
        text: '{{columnName}}',
      },
    },
    {
      id: 'card-in-column',
      type: 'rectangle',
      width: 260,
      height: 80,
      roundness: { type: 2 },
      strokeColor: '#dee2e6',
      backgroundColor: '#ffffff',
      fillStyle: 'solid',
      strokeWidth: 1,
      roughness: 1,
      offsetX: 10,
      offsetY: 70,
      template: {
        x: '{{startX}} + ({{column}} * 300) + 10',
        y: '{{startY}} + 70 + ({{cardIndex}} * 90)',
      },
    },
    {
      id: 'card-text',
      type: 'text',
      fontSize: 13,
      fontFamily: 1,
      textAlign: 'left',
      verticalAlign: 'top',
      lineHeight: 1.3,
      offsetX: 20,
      offsetY: 80,
      template: {
        x: '{{startX}} + ({{column}} * 300) + 20',
        y: '{{startY}} + 80 + ({{cardIndex}} * 90)',
        text: '{{content}}',
      },
    },
  ],
  layout: {
    type: 'horizontal',
    spacingX: 20,
    startX: 50,
    startY: 50,
  },
  grouping: {
    strategy: 'by-type',
  },
  defaultAppState: {
    gridSize: null,
    viewBackgroundColor: '#ffffff',
  },
};

/**
 * SWOT Matrix template
 */
export const swotMatrixTemplate: TemplateSchema = {
  schema: 'excalidraw-template-v1',
  templateType: 'swot-matrix',
  metadata: {
    name: 'SWOT Analysis Matrix',
    description: '2x2 SWOT matrix with colored quadrants',
    version: '1.0.0',
    createdAt: new Date().toISOString(),
  },
  components: [
    {
      id: 'quadrant-bg',
      type: 'rectangle',
      width: 350,
      height: 350,
      roundness: { type: 2 },
      strokeColor: '#1e1e1e',
      strokeWidth: 2,
      roughness: 1,
      offsetX: 0,
      offsetY: 0,
      template: {
        x: '{{startX}} + ({{column}} * 370)',
        y: '{{startY}} + ({{row}} * 370)',
        backgroundColor: '{{backgroundColor}}',
      },
    },
    {
      id: 'quadrant-header',
      type: 'rectangle',
      width: 350,
      height: 50,
      fillStyle: 'solid',
      strokeWidth: 0,
      roundness: { type: 2 },
      offsetX: 0,
      offsetY: 0,
      template: {
        x: '{{startX}} + ({{column}} * 370)',
        y: '{{startY}} + ({{row}} * 370)',
        backgroundColor: '{{headerColor}}',
      },
    },
    {
      id: 'quadrant-title',
      type: 'text',
      fontSize: 20,
      fontFamily: 1,
      textAlign: 'center',
      verticalAlign: 'middle',
      lineHeight: 1.25,
      offsetX: 175,
      offsetY: 25,
      template: {
        x: '{{startX}} + ({{column}} * 370) + 175',
        y: '{{startY}} + ({{row}} * 370) + 25',
        text: '{{title}}',
        strokeColor: '#ffffff',
      },
    },
    {
      id: 'quadrant-content',
      type: 'text',
      fontSize: 14,
      fontFamily: 1,
      textAlign: 'left',
      verticalAlign: 'top',
      lineHeight: 1.4,
      offsetX: 20,
      offsetY: 70,
      template: {
        x: '{{startX}} + ({{column}} * 370) + 20',
        y: '{{startY}} + ({{row}} * 370) + 70',
        text: '{{content}}',
      },
    },
  ],
  layout: {
    type: 'grid',
    columns: 2,
    rows: 2,
    spacingX: 20,
    spacingY: 20,
    startX: 50,
    startY: 50,
  },
  grouping: {
    strategy: 'per-item',
    groupTemplate: 'quadrant-{{index}}',
  },
  defaultAppState: {
    gridSize: null,
    viewBackgroundColor: '#ffffff',
  },
};

/**
 * Horizontal timeline template
 */
export const timelineHorizontalTemplate: TemplateSchema = {
  schema: 'excalidraw-template-v1',
  templateType: 'timeline',
  metadata: {
    name: 'Horizontal Timeline',
    description: 'Left-to-right timeline with connected events',
    version: '1.0.0',
    createdAt: new Date().toISOString(),
  },
  components: [
    {
      id: 'timeline-line',
      type: 'line',
      width: 200,
      height: 0,
      strokeColor: '#495057',
      strokeWidth: 3,
      roughness: 0,
      points: [[0, 0], [200, 0]],
      offsetX: 0,
      offsetY: 100,
      template: {
        x: '{{startX}} + ({{index}} * 250)',
        y: '{{startY}} + 100',
      },
    },
    {
      id: 'event-node',
      type: 'rectangle',
      width: 40,
      height: 40,
      roundness: { type: 3 }, // Circle
      strokeColor: '{{nodeColor}}',
      backgroundColor: '{{nodeColor}}',
      fillStyle: 'solid',
      strokeWidth: 2,
      roughness: 1,
      offsetX: 100,
      offsetY: 80,
      template: {
        x: '{{startX}} + ({{index}} * 250) + 100',
        y: '{{startY}} + 80',
      },
    },
    {
      id: 'event-date',
      type: 'text',
      fontSize: 14,
      fontFamily: 1,
      textAlign: 'center',
      verticalAlign: 'bottom',
      lineHeight: 1.25,
      offsetX: 120,
      offsetY: 60,
      template: {
        x: '{{startX}} + ({{index}} * 250) + 120',
        y: '{{startY}} + 60',
        text: '{{date}}',
      },
    },
    {
      id: 'event-title',
      type: 'text',
      fontSize: 16,
      fontFamily: 1,
      textAlign: 'center',
      verticalAlign: 'top',
      lineHeight: 1.25,
      offsetX: 120,
      offsetY: 130,
      template: {
        x: '{{startX}} + ({{index}} * 250) + 120',
        y: '{{startY}} + 130',
        text: '{{title}}',
      },
    },
    {
      id: 'event-description',
      type: 'text',
      fontSize: 12,
      fontFamily: 1,
      textAlign: 'center',
      verticalAlign: 'top',
      lineHeight: 1.3,
      offsetX: 120,
      offsetY: 155,
      template: {
        x: '{{startX}} + ({{index}} * 250) + 120',
        y: '{{startY}} + 155',
        text: '{{description}}',
      },
    },
  ],
  layout: {
    type: 'horizontal',
    spacingX: 250,
    startX: 50,
    startY: 50,
  },
  grouping: {
    strategy: 'per-item',
    groupTemplate: 'event-{{index}}',
  },
  defaultAppState: {
    gridSize: null,
    viewBackgroundColor: '#ffffff',
  },
};

/**
 * Org chart template
 */
export const orgChartTemplate: TemplateSchema = {
  schema: 'excalidraw-template-v1',
  templateType: 'org-chart',
  metadata: {
    name: 'Organization Chart',
    description: 'Hierarchical org chart with manager and reports',
    version: '1.0.0',
    createdAt: new Date().toISOString(),
  },
  components: [
    {
      id: 'org-box',
      type: 'rectangle',
      width: 200,
      height: 80,
      roundness: { type: 2 },
      strokeColor: '#1e1e1e',
      backgroundColor: '#e7f5ff',
      fillStyle: 'solid',
      strokeWidth: 2,
      roughness: 1,
      offsetX: 0,
      offsetY: 0,
      template: {
        x: '{{startX}} + ({{column}} * 220)',
        y: '{{startY}} + ({{row}} * 150)',
        backgroundColor: '{{boxColor}}',
      },
    },
    {
      id: 'org-name',
      type: 'text',
      fontSize: 16,
      fontFamily: 1,
      textAlign: 'center',
      verticalAlign: 'middle',
      lineHeight: 1.25,
      offsetX: 100,
      offsetY: 25,
      template: {
        x: '{{startX}} + ({{column}} * 220) + 100',
        y: '{{startY}} + ({{row}} * 150) + 25',
        text: '{{name}}',
      },
    },
    {
      id: 'org-role',
      type: 'text',
      fontSize: 12,
      fontFamily: 1,
      textAlign: 'center',
      verticalAlign: 'middle',
      lineHeight: 1.25,
      offsetX: 100,
      offsetY: 55,
      template: {
        x: '{{startX}} + ({{column}} * 220) + 100',
        y: '{{startY}} + ({{row}} * 150) + 55',
        text: '{{role}}',
        strokeColor: '#666666',
      },
    },
    {
      id: 'connector-vertical',
      type: 'line',
      width: 0,
      height: 40,
      strokeColor: '#868e96',
      strokeWidth: 2,
      points: [[0, 0], [0, 40]],
      offsetX: 100,
      offsetY: 80,
      template: {
        x: '{{startX}} + ({{column}} * 220) + 100',
        y: '{{startY}} + ({{row}} * 150) + 80',
      },
    },
    {
      id: 'connector-horizontal',
      type: 'line',
      width: 220,
      height: 0,
      strokeColor: '#868e96',
      strokeWidth: 2,
      points: [[0, 0], [220, 0]],
      offsetX: -10,
      offsetY: 120,
      template: {
        x: '{{startX}} + ({{column}} * 220) - 10',
        y: '{{startY}} + ({{row}} * 150) + 120',
      },
    },
  ],
  layout: {
    type: 'grid',
    columns: 3,
    spacingX: 20,
    spacingY: 70,
    startX: 50,
    startY: 50,
  },
  grouping: {
    strategy: 'per-item',
    groupTemplate: 'person-{{index}}',
  },
  defaultAppState: {
    gridSize: null,
    viewBackgroundColor: '#ffffff',
  },
};

/**
 * Get all built-in templates
 */
export function getAllBuiltInTemplates(): BuiltInTemplate[] {
  return [
    {
      id: 'card-deck',
      name: 'Standard Card Deck',
      description: 'Playing card format with header, icon, and body text. Perfect for question cards, flashcards, and game cards.',
      schema: cardDeckTemplate,
    },
    {
      id: 'kanban-board',
      name: 'Kanban Board',
      description: 'Three-column board (To Do, Doing, Done) with cards in each column. Great for task management.',
      schema: kanbanBoardTemplate,
    },
    {
      id: 'swot-matrix',
      name: 'SWOT Analysis Matrix',
      description: '2x2 matrix for Strengths, Weaknesses, Opportunities, Threats. Colored quadrants.',
      schema: swotMatrixTemplate,
    },
    {
      id: 'timeline',
      name: 'Horizontal Timeline',
      description: 'Left-to-right timeline with events, dates, and descriptions. Connected by lines.',
      schema: timelineHorizontalTemplate,
    },
    {
      id: 'org-chart',
      name: 'Organization Chart',
      description: 'Hierarchical organizational chart with boxes and connecting lines.',
      schema: orgChartTemplate,
    },
  ];
}

/**
 * Get a specific built-in template by ID
 */
export function getBuiltInTemplate(id: string): TemplateSchema | null {
  const templates = getAllBuiltInTemplates();
  const found = templates.find(t => t.id === id);
  return found?.schema ?? null;
}

/**
 * List all available built-in template IDs
 */
export function listBuiltInTemplateIds(): string[] {
  return getAllBuiltInTemplates().map(t => t.id);
}

/**
 * Get template info without the full schema
 */
export function getTemplateInfo(id: string): { id: string; name: string; description: string } | null {
  const templates = getAllBuiltInTemplates();
  const found = templates.find(t => t.id === id);
  
  if (!found) return null;
  
  return {
    id: found.id,
    name: found.name,
    description: found.description,
  };
}
