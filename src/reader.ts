import { promises as fs } from 'fs';

export async function readInput(options: {
  file?: string;
  describe?: string;
}): Promise<{ type: 'file' | 'describe'; content: string }> {
  if (options.file) {
    try {
      const content = await fs.readFile(options.file, 'utf-8');
      return { type: 'file', content };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        throw new Error(`File not found: ${options.file}`);
      }
      throw new Error(`Error reading file: ${(error as Error).message}`);
    }
  }

  if (options.describe) {
    return { type: 'describe', content: options.describe };
  }

  throw new Error('Either --file or --describe must be provided. Use --help for usage information.');
}
