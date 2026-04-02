/**
 * Templates Index - Main entry point for template functionality
 */

export {
  // Built-in templates
  getAllBuiltInTemplates,
  getBuiltInTemplate,
  listBuiltInTemplateIds,
  getTemplateInfo,
  cardDeckTemplate,
  kanbanBoardTemplate,
  swotMatrixTemplate,
  timelineHorizontalTemplate,
  orgChartTemplate,
} from './built-in-templates.js';

// Re-export template types
export type {
  ExcalidrawElement,
  ExcalidrawJson,
  TemplateSchema,
  TemplateComponent,
  LayoutConfig,
  GroupingConfig,
  ContentData,
  ContentItem,
  DetectedPattern,
  PatternDetectionResult,
  ExtractionResult,
  CompileOptions,
  InterpolationContext,
  BuiltInTemplate,
} from '../template-types.js';
