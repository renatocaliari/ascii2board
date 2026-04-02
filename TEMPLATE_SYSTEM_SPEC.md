# ASCII2Board - Intelligent Template System

## Concept: Componentization + Content

```
┌─────────────────────────────────────────────────────────────┐
│                    ASCII2BOARD CLI                           │
│                                                              │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐  │
│  │   INPUT      │    │  TEMPLATE    │    │   OUTPUT     │  │
│  │  (ASCII/     │───>│  (Schema     │───>│  (.excalidraw│  │
│  │   Description│    │   Excalidraw)│    │   .template  │  │
│  └──────────────┘    └──────────────┘    │   .content   │  │
│         │                    ▲             └──────────────┘  │
│         │                    │                               │
│         └──────────────────┘                               │
│              PATTERN                                       │
│              DETECTION                                       │
└─────────────────────────────────────────────────────────────┘
```

## Processing Phases

### Phase 1: Analysis (Detect)
CLI analyzes input and identifies repeated patterns:

```typescript
interface PatternDetection {
  type: 'card' | 'box' | 'column' | 'row' | 'custom';
  count: number;
  commonProperties: {
    width: number;
    height: number;
    backgroundColor?: string;
    strokeColor?: string;
  };
  variableProperties: string[]; // text, label, id
  confidence: number; // 0-1
}

// Detection example:
{
  type: 'card',
  count: 30,
  commonProperties: {
    width: 200,
    height: 140,
    backgroundColor: '#ffffff'
  },
  variableProperties: ['headerColor', 'icon', 'question', 'cardNumber'],
  confidence: 0.95
}
```

### Phase 2: Extraction (Extract)
Separates into two files:

**File 1: Template (`cards.template.json`)**
```json
{
  "schema": "excalidraw-template-v1",
  "templateType": "card-deck",
  "components": [
    {
      "id": "card-base",
      "type": "rectangle",
      "width": 200,
      "height": 140,
      "roundness": { "type": 2 },
      "strokeColor": "#1e1e1e",
      "strokeWidth": 2,
      "roughness": 1
    },
    {
      "id": "card-header",
      "type": "rectangle",
      "height": 30,
      "fillStyle": "solid",
      "template": {
        "backgroundColor": "{{headerColor}}"
      }
    },
    {
      "id": "card-header-text",
      "type": "text",
      "fontSize": 14,
      "fontFamily": 1,
      "template": {
        "text": "{{icon}} {{typeName}}"
      }
    },
    {
      "id": "card-body-text",
      "type": "text",
      "fontSize": 12,
      "template": {
        "text": "{{content}}"
      }
    }
  ],
  "layout": {
    "type": "grid",
    "columns": 5,
    "spacingX": 20,
    "spacingY": 20,
    "startX": 50,
    "startY": 50
  },
  "grouping": {
    "strategy": "per-item",
    "groupTemplate": "card-{{index}}"
  }
}
```

**File 2: Content (`cards.content.json`)**
```json
{
  "contentType": "card-deck",
  "items": [
    {
      "index": 1,
      "typeName": "ACTION",
      "icon": "🎬",
      "headerColor": "#4dabf7",
      "content": "What small step did you take recently?"
    },
    {
      "index": 2,
      "typeName": "ACTION",
      "icon": "🎬",
      "headerColor": "#4dabf7",
      "content": "Describe a moment when you did something differently"
    }
  ]
}
```

### Phase 3: Generation (Generate)
CLI combines template + content → Final JSON

```typescript
function generateFromTemplate(
  template: TemplateSchema,
  content: ContentData
): ExcalidrawJson {
  const elements = [];
  
  content.items.forEach((item, index) => {
    // Calculate position
    const { x, y } = calculateGridPosition(index, template.layout);
    
    // Clone template components
    const cardElements = template.components.map(comp => {
      const clone = { ...comp };
      
      // Apply position
      clone.x = x + (comp.offsetX || 0);
      clone.y = y + (comp.offsetY || 0);
      
      // Apply template variables
      if (comp.template) {
        Object.keys(comp.template).forEach(key => {
          const templateValue = comp.template[key];
          if (typeof templateValue === 'string' && 
              templateValue.includes('{{')) {
            clone[key] = interpolate(templateValue, item);
          }
        });
      }
      
      // Apply grouping
      if (template.grouping) {
        clone.groupIds = [
          interpolate(template.grouping.groupTemplate, item)
        ];
      }
      
      return clone;
    });
    
    elements.push(...cardElements);
  });
  
  return {
    type: 'excalidraw',
    version: 2,
    elements,
    appState: template.defaultAppState
  };
}
```

## CLI Commands

```bash
# Default mode (auto-detect)
ascii2board --file cards.md --output board.excalidraw

# Template mode: generates 3 files
ascii2board extract -f cards.md -o ecoautoria-cards
# Generates:
# - ecoautoria-cards.template.json
# - ecoautoria-cards.content.json  
# - ecoautoria-cards.excalidraw

# Compile mode: template + content → JSON
ascii2board compile \
  -t ecoautoria-cards.template.json \
  -c ecoautoria-cards.content.json \
  -o board.excalidraw

# Use built-in template
ascii2board compile -t @card-deck -c my-cards.content.json

# Merge multiple files
ascii2board merge -i board.excalidraw cards.excalidraw -o complete.excalidraw
```

## Available Templates

| Template ID | Description | Use Case |
|-------------|-------------|----------|
| `@card-deck` | Playing cards with header and body | Question cards, flashcards |
| `@kanban` | 3-column board | Task management |
| `@swot-matrix` | 2x2 SWOT matrix | Strategic analysis |
| `@timeline` | Horizontal timeline | Event sequences |
| `@org-chart` | Hierarchical org chart | Team structures |

## Use Cases

### 1. Quick Iteration
```bash
# First generation
ascii2board extract -f cards-v1.md -o v1

# Edit only content
nano v1.content.json

# Recompile
ascii2board compile -t v1.template.json -c v1.content.json -o board-v2.excalidraw
```

### 2. Multi-language
```bash
# Single template, different content
ascii2board compile -t cards.template.json -c cards-en.content.json -o cards-en.excalidraw
ascii2board compile -t cards.template.json -c cards-pt.content.json -o cards-pt.excalidraw
```

### 3. Visual Variations
```bash
# Same content, different templates
ascii2board compile -t cards-large.template.json -c cards.content.json -o cards-large.excalidraw
ascii2board compile -t cards-compact.template.json -c cards.content.json -o cards-compact.excalidraw
```

## Benefits

| Aspect | Before | After |
|--------|--------|-------|
| **Iteration** | Regenerate everything | Edit only content |
| **Consistency** | LLM may vary structure | Template guarantees consistency |
| **Performance** | 30 cards = timeout | Template = instant |
| **Versioning** | Large files | Small template + content |
| **Reusability** | Copy/paste JSON | Reuse template |
| **Maintenance** | Edit JSON manually | Edit readable content |

## Architecture

### Pattern Detection
- Clustering algorithm by size, type, color, relative positions
- Returns detected patterns with confidence scores

### Template Compilation
- Variable interpolation with `{{variable}}` syntax
- Built-in variables: `{{index}}`, `{{row}}`, `{{column}}`, `{{total}}`
- Math expressions evaluation

### File Structure
```
ascii2board/
├── src/
│   ├── cli.ts                 # Main CLI entry
│   ├── template-compiler.ts # Template → Excalidraw
│   ├── template-extractor.ts # Extract from existing files
│   ├── pattern-detector.ts   # Detect repeated patterns
│   ├── templates/
│   │   └── built-in-templates.ts # @card-deck, @kanban, etc.
│   └── providers/             # AI providers
├── templates/                 # User templates (optional)
└── dist/                     # Compiled output
```

## Template Schema

Templates follow the `excalidraw-template-v1` schema with:
- **Components**: Reusable elements with variable placeholders
- **Layout**: Grid, horizontal, vertical, or custom positioning
- **Grouping**: Strategy for creating draggable groups
- **Variables**: Content fields and built-in variables

## License

MIT - Open Source
