# ASCII2Board

Convert ASCII art and natural language descriptions into beautiful Excalidraw boards using AI. Supports multiple providers including Anthropic, Fireworks, OpenRouter, and MiniMax.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## Features

- 🎨 **Transform ASCII art** into interactive Excalidraw diagrams
- 📝 **Natural language support** - describe what you want in plain English
- 🤖 **Multi-provider AI** - Choose from Anthropic, Fireworks, OpenRouter, MiniMax
- 🔄 **Template System** - Extract patterns and reuse designs
- 🎯 **Built-in templates** - Card decks, Kanban boards, SWOT matrices, timelines
- 💾 **Valid Excalidraw JSON** - Direct import to excalidraw.com
- 🚀 **Fast compilation** - Generate complex boards instantly with templates

## Installation

```bash
npm install -g ascii2board
```

Or for local development:

```bash
git clone https://github.com/calirenato82/ascii2board.git
cd ascii2board
npm install
npm run build
npm link
```

## Quick Start

### 1. Set up your API key

```bash
# Option 1: Anthropic (recommended)
export ANTHROPIC_API_KEY="your-key-here"

# Option 2: Fireworks
export FIREWORKS_API_KEY="your-key-here"

# Option 3: OpenRouter (free models available)
export OPENROUTER_API_KEY="your-key-here"

# Option 4: MiniMax
export MINIMAX_API_KEY="your-key-here"
```

### 2. Generate from ASCII

Create a file `board.md`:

```
+----------------+----------------+----------------+
|     To Do      |     Doing      |     Done       |
+----------------+----------------+----------------+
| - Task 1       | - Task 2       | - Task 3       |
| - Task 4       |                |                |
+----------------+----------------+----------------+
```

Run:
```bash
ascii2board --file board.md --output kanban.excalidraw
```

### 3. Generate from Description

```bash
ascii2board --describe "A kanban board with 3 columns: To Do, Doing, Done" \
  --output kanban.excalidraw
```

### 4. Use Built-in Templates

Generate 30 question cards instantly:

```bash
# First, create a content file cards.content.json
ascii2board compile -t @card-deck -c cards.content.json -o cards.excalidraw
```

## Template System (New!)

The template system allows you to:
- **Extract patterns** from existing Excalidraw files
- **Reuse designs** with different content
- **Iterate quickly** by editing JSON content files
- **Support multiple languages** with the same template

### Example Workflow

```bash
# 1. Extract template from existing file
ascii2board extract -f existing-board.excalidraw -o my-template

# Generates:
# - my-template.template.json (visual schema)
# - my-template.content.json (editable content)
# - my-template.excalidraw (original)

# 2. Edit the content file
nano my-template.content.json

# 3. Recompile with changes
ascii2board compile -t my-template.template.json \
  -c my-template.content.json \
  -o updated-board.excalidraw

# 4. Merge with other boards
ascii2board merge -i board-1.excalidraw board-2.excalidraw \
  --outfile combined.excalidraw
```

## Available Commands

```bash
# Standard generation
ascii2board --file input.md --output board.excalidraw

# Compile with template
ascii2board compile -t @card-deck -c content.json -o output.excalidraw

# Extract template from file
ascii2board extract -f board.excalidraw -o extracted

# Merge multiple files
ascii2board merge -i file1.excalidraw file2.excalidraw --outfile merged.excalidraw

# List built-in templates
ascii2board templates
```

## Built-in Templates

| Template | Description | Use Case |
|----------|-------------|----------|
| `@card-deck` | Playing cards with header and body text | Question cards, flashcards, game cards |
| `@kanban` | 3-column board with cards | Task management, agile boards |
| `@swot-matrix` | 2x2 colored quadrants | Strategic analysis |
| `@timeline` | Horizontal timeline with events | Project roadmaps, historical timelines |
| `@org-chart` | Hierarchical organization chart | Team structures, reporting lines |

## Supported AI Providers

| Provider | Environment Variable | Default Model | Notes |
|----------|---------------------|---------------|-------|
| **Anthropic** | `ANTHROPIC_API_KEY` | `claude-sonnet-4-20250514` | Most reliable |
| **Fireworks** | `FIREWORKS_API_KEY` | `accounts/fireworks/models/kimi-k2p5` | Fast, includes Kimi |
| **OpenRouter** | `OPENROUTER_API_KEY` | `google/gemma-3-27b-it:free` | Free models available |
| **MiniMax** | `MINIMAX_API_KEY` | `MiniMax-Text-01` | M2.7 and others |

## Example: Ecoautoria Game Cards

Generate all cards for the Ecoautoria narrative game:

```bash
# Generate action cards (10 cards)
ascii2board compile -t @card-deck \
  -c ecoautoria-action.content.json \
  -o ecoautoria-action.excalidraw

# Generate context cards (10 cards)
ascii2board compile -t @card-deck \
  -c ecoautoria-context.content.json \
  -o ecoautoria-context.excalidraw

# Generate perception cards (10 cards)
ascii2board compile -t @card-deck \
  -c ecoautoria-perception.content.json \
  -o ecoautoria-perception.excalidraw

# Generate seals cards (35 cards, 7 columns)
ascii2board compile -t @card-deck \
  -c ecoautoria-seals.content.json \
  --columns 7 \
  -o ecoautoria-seals.excalidraw

# Merge everything with the game board
ascii2board merge \
  -i board.excalidraw \
     action.excalidraw \
     context.excalidraw \
     perception.excalidraw \
     seals.excalidraw \
  --outfile ecoautoria-complete-game.excalidraw
```

## Development

```bash
# Install dependencies
npm install

# Build
npm run build

# Run in dev mode
npm run dev -- --file test.md

# Run tests
npm test
```

## How It Works

1. **Input Parsing**: CLI reads ASCII art or natural language description
2. **AI Generation**: LLM generates Excalidraw JSON with proper structure
3. **Template System** (optional): 
   - Detect patterns in generated output
   - Extract reusable template schema
   - Compile with different content
4. **Validation**: Ensures output is valid Excalidraw JSON
5. **Merge**: Combine multiple files with unique grouping

## Architecture

```
src/
├── cli.ts                    # Main CLI entry point
├── template-compiler.ts      # Compile templates to Excalidraw
├── template-extractor.ts     # Extract patterns from files
├── pattern-detector.ts       # Detect repeated visual patterns
├── templates/
│   ├── built-in-templates.ts # @card-deck, @kanban, etc.
│   └── index.ts              # Template exports
├── providers/                # AI provider implementations
│   ├── anthropic.ts
│   ├── fireworks.ts
│   ├── openrouter.ts
│   └── minimax.ts
├── llm.ts                   # Provider-agnostic LLM interface
├── validator.ts             # Excalidraw JSON validation
├── reader.ts                # Input reading
└── writer.ts                # Output handling
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- [Excalidraw](https://excalidraw.com) - The amazing whiteboarding tool
- [Vercel AI SDK](https://sdk.vercel.ai) - Unified AI SDK for multiple providers
- All AI providers supporting this project

## Support

If you find this tool helpful, please consider:
- ⭐ Starring the repository
- 🐛 Reporting issues
- 💡 Suggesting features
- 🤝 Contributing code

---

**Made with ❤️ for the Excalidraw community**
