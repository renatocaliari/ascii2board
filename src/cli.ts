#!/usr/bin/env node

import { Command } from 'commander';
import { readInput } from './reader.js';
import { callLlm, listProviders } from './llm.js';
import { validateExcalidrawJson } from './validator.js';
import { writeOutput } from './writer.js';
import { DEFAULT_MODELS } from './providers/index.js';
import {
  extractTemplateAndContent,
  generateOutputFiles,
} from './template-extractor.js';
import {
  compileTemplate,
  validateTemplateContent,
  getCompileStatistics,
} from './template-compiler.js';
import {
  getAllBuiltInTemplates,
  getBuiltInTemplate,
  listBuiltInTemplateIds,
} from './templates/index.js';
import { TemplateCommandOptions, CompileCommandOptions } from './template-types.js';
import * as fs from 'fs/promises';
import * as path from 'path';

const VERSION = '1.1.0';

const program = new Command();

// Main command (default behavior)
program
  .name('ascii2board')
  .description('Convert ASCII art board descriptions into Excalidraw JSON using multiple AI providers')
  .version(VERSION)
  .option('-f, --file <path>', 'Path to .md or .txt file with ASCII art')
  .option('-d, --describe <text>', 'Natural language description of the desired board')
  .option('-o, --output <path>', 'Output file path (default: stdout)')
  .option('-p, --provider <name>', 'AI provider: anthropic, fireworks, openrouter, minimax (auto-detected from env vars)')
  .option('-m, --model <model>', 'Model ID (provider-specific, see --list-providers)')
  .option('--open', 'After generating, open the file in browser via excalidraw.com')
  .option('--list-providers', 'List all available providers and their models')
  .option('--temperature <number>', 'Temperature for generation (0-2, default: 0)')
  .option('--max-tokens <number>', 'Maximum tokens to generate (default: 8096)')
  .option('--template <id>', 'Use a built-in template (@card-deck, @kanban, @swot-matrix, @timeline, @org-chart)')
  .option('--mode <mode>', 'Generation mode: standard, template (extract template + content), compile (template + content → excalidraw)', 'standard')
  .option('--auto-extract', 'Automatically detect patterns and extract template + content files after generation')
  .option('--output-prefix <prefix>', 'Output file prefix when using --auto-extract (generates .excalidraw, .template.json, .content.json)')
  .action(async (options) => {
    // Handle --list-providers
    if (options.listProviders) {
      listProviders();
      process.exit(0);
    }

    // Handle built-in template
    if (options.template && options.template.startsWith('@')) {
      const templateId = options.template.substring(1);
      const template = getBuiltInTemplate(templateId);
      
      if (!template) {
        console.error(`Error: Built-in template "${templateId}" not found.`);
        console.error('');
        console.error('Available templates:');
        listBuiltInTemplateIds().forEach(id => console.error(`  @${id}`));
        process.exit(1);
      }
      
      // Generate from template + description
      if (!options.describe && !options.file) {
        console.error('Error: --describe or --file is required when using --template');
        process.exit(1);
      }
      
      await generateFromTemplate(template, options);
      return;
    }

    // Handle mode: template (extract)
    if (options.mode === 'template') {
      await extractTemplateCommand(options);
      return;
    }

    // Handle mode: compile
    if (options.mode === 'compile') {
      console.error('Error: Use the "compile" subcommand instead of --mode compile');
      console.error('');
      console.error('Example: ascii2board compile -t template.json -c content.json');
      process.exit(1);
    }

    // Standard generation mode
    await standardGeneration(options);
  });

// Template extraction subcommand
program
  .command('extract')
  .description('Extract template and content from an Excalidraw file or generate from description')
  .option('-f, --file <path>', 'Path to .excalidraw file to extract from')
  .option('-d, --describe <text>', 'Natural language description (will generate first)')
  .requiredOption('-o, --output-prefix <prefix>', 'Output file prefix (generates .template.json, .content.json, .excalidraw)')
  .option('-p, --provider <name>', 'AI provider (when using --describe)')
  .option('-m, --model <model>', 'Model ID (when using --describe)')
  .option('--temperature <number>', 'Temperature (when using --describe)', '0')
  .option('--max-tokens <number>', 'Max tokens (when using --describe)', '8096')
  .action(async (options: TemplateCommandOptions) => {
    try {
      if (!options.file && !options.describe) {
        console.error('Error: Either --file or --describe must be provided');
        process.exit(1);
      }

      let excalidrawJson: any;

      if (options.file) {
        // Read existing Excalidraw file
        console.error(`Reading Excalidraw file: ${options.file}`);
        const content = await fs.readFile(options.file, 'utf-8');
        excalidrawJson = JSON.parse(content);
      } else {
        // Generate from description first
        console.error('Generating board from description...');
        const provider = options.provider || autoDetectProvider() || 'anthropic';
        const model = options.model || DEFAULT_MODELS[provider as keyof typeof DEFAULT_MODELS];
        
        console.error(`Using provider: ${provider} (${model})`);
        
        const jsonString = await callLlm('describe', options.describe!, {
          provider: options.provider,
          model: options.model,
          temperature: options.temperature ? parseFloat(String(options.temperature)) : 0,
          maxTokens: options.maxTokens ? parseInt(String(options.maxTokens), 10) : 8096,
        });
        
        excalidrawJson = JSON.parse(jsonString);
        
        // Save intermediate .excalidraw file
        const excalidrawPath = `${options.outputPrefix}.excalidraw`;
        await fs.writeFile(excalidrawPath, JSON.stringify(excalidrawJson, null, 2));
        console.error(`Saved: ${excalidrawPath}`);
      }

      // Extract template and content
      console.error('Extracting template and content...');
      const result = extractTemplateAndContent(excalidrawJson);

      // Generate output paths
      const paths = generateOutputFiles(result, options.outputPrefix);

      // Save template
      await fs.writeFile(
        paths.templatePath,
        JSON.stringify(result.template, null, 2)
      );
      console.error(`Saved: ${paths.templatePath}`);

      // Save content
      await fs.writeFile(
        paths.contentPath,
        JSON.stringify(result.content, null, 2)
      );
      console.error(`Saved: ${paths.contentPath}`);

      // Show statistics
      console.error('');
      console.error('Extraction complete!');
      console.error(`  Template components: ${result.statistics.templateComponents}`);
      console.error(`  Content items: ${result.statistics.contentItems}`);
      console.error(`  Estimated elements: ${result.statistics.estimatedElements}`);
      console.error('');
      console.error('Next steps:');
      console.error(`  Edit: ${paths.contentPath}`);
      console.error(`  Compile: ascii2board compile -t ${paths.templatePath} -c ${paths.contentPath}`);

    } catch (error) {
      console.error(`Error: ${(error as Error).message}`);
      process.exit(1);
    }
  });

// Compile subcommand
program
  .command('compile')
  .description('Compile a template and content file into Excalidraw JSON')
  .requiredOption('-t, --template <path>', 'Template file path (.template.json) or built-in (@card-deck, @kanban, etc)')
  .requiredOption('-c, --content <path>', 'Content file path (.content.json or .json)')
  .option('-o, --output <path>', 'Output Excalidraw file path')
  .option('--columns <n>', 'Override number of columns in grid layout')
  .option('--spacing <n>', 'Override spacing between items')
  .option('--open', 'Open the result in browser')
  .action(async (options: CompileCommandOptions) => {
    try {
      // Load template
      let template: any;
      
      if (options.template.startsWith('@')) {
        // Built-in template
        const templateId = options.template.substring(1);
        const builtIn = getBuiltInTemplate(templateId);
        
        if (!builtIn) {
          console.error(`Error: Built-in template "${templateId}" not found.`);
          console.error('');
          console.error('Available:');
          listBuiltInTemplateIds().forEach(id => console.error(`  @${id}`));
          process.exit(1);
        }
        
        template = builtIn;
        console.error(`Using built-in template: @${templateId}`);
      } else {
        // Load from file
        console.error(`Loading template: ${options.template}`);
        const templateContent = await fs.readFile(options.template, 'utf-8');
        template = JSON.parse(templateContent);
      }

      // Load content
      console.error(`Loading content: ${options.content}`);
      const contentData = await fs.readFile(options.content, 'utf-8');
      const content = JSON.parse(contentData);

      // Validate
      console.error('Validating template and content...');
      const validation = validateTemplateContent(template, content);
      
      if (!validation.valid) {
        console.error('Warning: Validation issues found:');
        validation.errors.forEach(err => console.error(`  - ${err}`));
      }

      // Show statistics
      const stats = getCompileStatistics(template, content);
      console.error(`Will generate ${stats.totalElements} elements (${stats.estimatedFileSize})`);

      // Apply layout overrides
      const overrides: any = {};
      if (options.columns) {
        overrides.layout = { columns: parseInt(String(options.columns), 10) };
      }
      if (options.spacing) {
        const spacing = parseInt(String(options.spacing), 10);
        if (!overrides.layout) overrides.layout = {};
        overrides.layout.spacingX = spacing;
        overrides.layout.spacingY = spacing;
      }

      // Compile
      console.error('Compiling...');
      const excalidrawJson = compileTemplate({
        template,
        content,
        overrides,
      });

      // Validate output
      const outputValidation = validateExcalidrawJson(excalidrawJson);
      if (!outputValidation.valid) {
        console.error('Warning: Output validation issues:');
        outputValidation.errors.forEach(err => console.error(`  - ${err}`));
      }

      // Determine output path
      const outputPath = options.output || 
        options.content.replace('.content.json', '.excalidraw').replace('.json', '.excalidraw');

      // Write output
      const prettyJson = JSON.stringify(excalidrawJson, null, 2);
      await fs.writeFile(outputPath, prettyJson);
      console.error(`Saved: ${outputPath}`);

      // Open if requested
      if (options.open) {
        await writeOutput(prettyJson, { output: outputPath, open: true });
      }

      console.error('');
      console.error('Compile complete!');

    } catch (error) {
      console.error(`Error: ${(error as Error).message}`);
      process.exit(1);
    }
  });

// List templates subcommand
program
  .command('templates')
  .description('List all available built-in templates')
  .action(() => {
    console.log('Built-in Templates:');
    console.log('');
    
    const templates = getAllBuiltInTemplates();
    
    templates.forEach(t => {
      console.log(`  @${t.id}`);
      console.log(`    ${t.name}`);
      console.log(`    ${t.description}`);
      console.log('');
    });
    
    console.log('Usage examples:');
    console.log('  ascii2board --template @card-deck --describe "10 question cards"');
    console.log('  ascii2board compile -t @kanban -c my-tasks.content.json');
  });

// Merge subcommand
program
  .command('merge')
  .description('Merge multiple Excalidraw files into a single file')
  .requiredOption('-i, --inputs <paths...>', 'Input Excalidraw files (space-separated or comma-separated)')
  .option('--outfile <path>', 'Output merged file path', 'merged.excalidraw')
  .option('--spacing <n>', 'Vertical spacing between merged sections in pixels', '100')
  .option('--open', 'Open the result in browser')
  .action(async (options) => {
    try {
      const inputPaths: string[] = [];
      
      // Parse inputs (could be space-separated or comma-separated)
      if (Array.isArray(options.inputs)) {
        inputPaths.push(...options.inputs);
      } else {
        // Split by comma or space
        inputPaths.push(...options.inputs.split(/[,\s]+/).filter((s: string) => s.trim()));
      }
      
      if (inputPaths.length === 0) {
        console.error('Error: No input files specified');
        process.exit(1);
      }
      
      if (inputPaths.length === 1) {
        console.error('Warning: Only one input file specified. Nothing to merge.');
      }
      
      console.error(`Merging ${inputPaths.length} files...`);
      
      // Load all input files
      const excalidrawFiles: any[] = [];
      
      for (const inputPath of inputPaths) {
        try {
          console.error(`  Loading: ${inputPath}`);
          const content = await fs.readFile(inputPath, 'utf-8');
          const json = JSON.parse(content);
          
          // Validate it's an excalidraw file
          if (json.type !== 'excalidraw' || !Array.isArray(json.elements)) {
            console.error(`    Warning: ${inputPath} does not appear to be a valid Excalidraw file`);
            continue;
          }
          
          excalidrawFiles.push(json);
        } catch (error) {
          console.error(`    Error loading ${inputPath}: ${(error as Error).message}`);
        }
      }
      
      if (excalidrawFiles.length === 0) {
        console.error('Error: No valid Excalidraw files could be loaded');
        process.exit(1);
      }
      
      if (excalidrawFiles.length === 1) {
        console.error('Only one valid file loaded. Copying to output...');
      }
      
      // Generate file prefixes from filenames
      const filePrefixes = inputPaths.map((path: string, index: number) => {
        // Extract filename without extension
        const basename = path.split('/').pop() || '';
        const name = basename.replace(/\.excalidraw$/, '').replace(/\.json$/, '');
        // Extract meaningful part: ecoautoria-ACAO -> acao, ecoautoria-SELOS -> selos
        const parts = name.split('-');
        if (parts.length >= 2) {
          // Use last meaningful part (acao, contexto, percepcao, selos)
          const lastPart = parts[parts.length - 1];
          // Remove version numbers like v2, v3
          return lastPart.replace(/v\d+$/, '').toLowerCase() || `deck-${index}`;
        }
        return name.toLowerCase() || `deck-${index}`;
      });
      
      console.error(`Using prefixes: ${filePrefixes.join(', ')}`);
      
      // Merge files with unique groupIds
      const { mergeCompiledResults } = await import('./template-compiler.js');
      const spacing = parseInt(options.spacing, 10) || 100;
      
      const merged = mergeCompiledResults(excalidrawFiles, spacing, filePrefixes);
      
      // Validate merged result
      const validation = validateExcalidrawJson(merged);
      if (!validation.valid) {
        console.error('Warning: Merged file validation issues:');
        validation.errors.forEach(err => console.error(`  - ${err}`));
      }
      
      // Write output
      const totalElements = merged.elements.length;
      const outputPath = options.outfile;
      const prettyJson = JSON.stringify(merged, null, 2);
      
      await fs.writeFile(outputPath, prettyJson);
      console.error(`\nMerged ${excalidrawFiles.length} files into ${outputPath}`);
      console.error(`Total elements: ${totalElements}`);
      
      // Open if requested
      if (options.open) {
        await writeOutput(prettyJson, { output: outputPath, open: true });
      }
      
      console.error('\nMerge complete!');
      
    } catch (error) {
      console.error(`Error: ${(error as Error).message}`);
      process.exit(1);
    }
  });

// Auto-extract template from generated Excalidraw
async function autoExtractTemplate(
  excalidrawJson: any,
  outputPrefix?: string
): Promise<void> {
  try {
    console.error('\n🔍 Auto-detecting patterns for template extraction...');
    
    // Import required modules
    const { extractTemplateAndContent, generateOutputFiles } = await import('./template-extractor.js');
    
    // Extract template and content
    const result = extractTemplateAndContent(excalidrawJson);
    
    // Check confidence - only save if patterns were detected with sufficient confidence
    const confidence = result.template.metadata.description.includes('0.') 
      ? parseFloat(result.template.metadata.description.match(/[\d.]+/)?.[0] || '0')
      : 1.0;
    
    if (result.statistics.contentItems < 2) {
      console.error('ℹ️  No repeated patterns detected. Skipping template extraction.');
      console.error('   (At least 2 similar items needed to create a template)');
      return;
    }
    
    console.error(`✅ Detected ${result.statistics.contentItems} items with ${result.statistics.templateComponents} components`);
    console.error(`   Confidence: ${(confidence * 100).toFixed(0)}%`);
    
    // Generate output paths
    const prefix = outputPrefix || 'extracted';
    const paths = generateOutputFiles(result, prefix);
    
    // Save template
    await fs.writeFile(
      paths.templatePath,
      JSON.stringify(result.template, null, 2)
    );
    console.error(`📄 Template saved: ${paths.templatePath}`);
    
    // Save content
    await fs.writeFile(
      paths.contentPath,
      JSON.stringify(result.content, null, 2)
    );
    console.error(`📄 Content saved: ${paths.contentPath}`);
    
    console.error('\n✨ Auto-extraction complete!');
    console.error('   You can now:');
    console.error(`   • Edit content: ${paths.contentPath}`);
    console.error(`   • Recompile: ascii2board compile -t ${paths.templatePath} -c ${paths.contentPath}`);
    
  } catch (error) {
    console.error('⚠️  Auto-extraction failed:', (error as Error).message);
    console.error('   The .excalidraw file was still saved successfully.');
  }
}

// Standard generation function
async function standardGeneration(options: any) {
  // Validate input options
  if (!options.file && !options.describe) {
    console.error('Error: Either --file or --describe must be provided.');
    console.error('');
    console.error('Examples:');
    console.error('  ascii2board --file ./board.md --output ./board.excalidraw');
    console.error('  ascii2board --describe "kanban board with 3 columns"');
    console.error('  ascii2board --file cards.md --auto-extract --output-prefix my-cards');
    console.error('');
    console.error('  # Extract template from generated board:');
    console.error('  ascii2board extract -f board.excalidraw -o my-template');
    console.error('');
    console.error('  # Compile with custom content:');
    console.error('  ascii2board compile -t my-template.template.json -c my-content.content.json');
    process.exit(1);
  }

  try {
    // Step 1: Read input
    const { type, content } = await readInput({
      file: options.file,
      describe: options.describe,
    });

    console.error(`Reading ${type === 'file' ? 'file' : 'description'}...`);

    // Show which provider is being used
    const provider = options.provider || autoDetectProvider() || 'anthropic';
    const model = options.model || DEFAULT_MODELS[provider as keyof typeof DEFAULT_MODELS];
    console.error(`Using provider: ${provider} (${model})`);

    // Step 2: Call LLM
    console.error('Converting to Excalidraw JSON...');
    const jsonString = await callLlm(type, content, {
      provider: options.provider,
      model: options.model,
      temperature: options.temperature ? parseFloat(String(options.temperature)) : undefined,
      maxTokens: options.maxTokens ? parseInt(String(options.maxTokens), 10) : undefined,
    });

    // Step 3: Validate (non-blocking)
    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(jsonString);
      const validation = validateExcalidrawJson(parsedJson);
      
      if (!validation.valid) {
        console.error('Warning: Validation issues found:');
        validation.errors.forEach(err => console.error(`  - ${err}`));
        console.error('Output will still be written.');
      }
    } catch (parseError) {
      console.error('Warning: Could not validate JSON structure');
    }

    // Step 4: Write output
    const prettyJson = JSON.stringify(parsedJson || JSON.parse(jsonString), null, 2);
    
    // Determine output path
    const outputPath = options.output || (options.outputPrefix ? `${options.outputPrefix}.excalidraw` : undefined);
    
    await writeOutput(prettyJson, {
      output: outputPath,
      open: options.open,
    });
    
    // Step 5: Auto-extract template if requested
    if (options.autoExtract && parsedJson) {
      await autoExtractTemplate(parsedJson as any, options.outputPrefix);
    }

  } catch (error) {
    console.error(`Error: ${(error as Error).message}`);
    process.exit(1);
  }
}

// Generate from built-in template
async function generateFromTemplate(template: any, options: any) {
  try {
    let contentData: any;

    if (options.file) {
      // Read content from file
      console.error(`Reading content file: ${options.file}`);
      const fileContent = await fs.readFile(options.file, 'utf-8');
      
      // Try to parse as content.json format
      try {
        const parsed = JSON.parse(fileContent);
        if (parsed.contentType && parsed.items) {
          contentData = parsed;
        } else if (Array.isArray(parsed)) {
          // Assume array of content items
          contentData = {
            contentType: 'custom',
            items: parsed.map((item, i) => ({
              index: i + 1,
              content: typeof item === 'string' ? item : JSON.stringify(item),
            })),
          };
        }
      } catch {
        // Treat as plain text, one item per line
        const lines = fileContent.split('\n').filter(l => l.trim());
        contentData = {
          contentType: 'custom',
          items: lines.map((line, i) => ({
            index: i + 1,
            content: line,
          })),
        };
      }
    } else if (options.describe) {
      // Generate content from description using LLM
      console.error('Parsing description into structured content...');
      
      const provider = options.provider || autoDetectProvider() || 'anthropic';
      const model = options.model || DEFAULT_MODELS[provider as keyof typeof DEFAULT_MODELS];
      
      console.error(`Using provider: ${provider} (${model})`);
      
      // Create a specialized prompt for content extraction
      const contentPrompt = `Extract structured content items from this description. 
Return a JSON array where each item has an "index" and relevant fields.

Description: ${options.describe}

Expected format:
[
  { "index": 1, "typeName": "Type", "icon": "🎬", "headerColor": "#4dabf7", "content": "Question text" },
  ...
]`;

      const jsonString = await callLlm('describe', contentPrompt, {
        provider: options.provider,
        model: options.model,
        temperature: 0.1,
        maxTokens: 4000,
      });

      try {
        const items = JSON.parse(jsonString);
        contentData = {
          contentType: 'extracted',
          items: Array.isArray(items) ? items : [items],
        };
      } catch {
        // Fallback: create single item
        contentData = {
          contentType: 'custom',
          items: [{
            index: 1,
            content: options.describe,
          }],
        };
      }
    }

    // Compile
    console.error(`Compiling ${contentData.items.length} items...`);
    const excalidrawJson = compileTemplate({
      template,
      content: contentData,
    });

    // Validate
    const validation = validateExcalidrawJson(excalidrawJson);
    if (!validation.valid) {
      console.error('Warning: Validation issues:');
      validation.errors.forEach(err => console.error(`  - ${err}`));
    }

    // Write output
    const outputPath = options.output || 'output.excalidraw';
    const prettyJson = JSON.stringify(excalidrawJson, null, 2);
    await fs.writeFile(outputPath, prettyJson);
    console.error(`Saved: ${outputPath}`);

    if (options.open) {
      await writeOutput(prettyJson, { output: outputPath, open: true });
    }

  } catch (error) {
    console.error(`Error: ${(error as Error).message}`);
    process.exit(1);
  }
}

// Extract template command
async function extractTemplateCommand(options: any) {
  if (!options.file && !options.describe) {
    console.error('Error: Either --file or --describe must be provided for template extraction');
    process.exit(1);
  }

  if (!options.outputPrefix) {
    console.error('Error: --output-prefix is required');
    process.exit(1);
  }

  // Delegate to extract subcommand
  const extractCmd = program.commands.find(c => c.name() === 'extract');
  if (extractCmd) {
    await extractCmd.action(options);
  }
}

function autoDetectProvider(): string | null {
  if (process.env.ANTHROPIC_API_KEY) return 'anthropic';
  if (process.env.FIREWORKS_API_KEY) return 'fireworks';
  if (process.env.OPENROUTER_API_KEY) return 'openrouter';
  if (process.env.MINIMAX_API_KEY) return 'minimax';
  return null;
}

program.parse();
