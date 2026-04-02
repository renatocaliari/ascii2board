import { promises as fs } from 'fs';
import { spawn } from 'child_process';
import { platform } from 'os';

export async function writeOutput(
  json: string,
  options: {
    output?: string;
    open?: boolean;
  }
): Promise<void> {
  if (options.output) {
    await fs.writeFile(options.output, json, 'utf-8');
    console.error(`Output written to: ${options.output}`);

    if (options.open) {
      await openInBrowser(options.output);
    }
  } else {
    // Write to stdout
    console.log(json);
  }
}

async function openInBrowser(filePath: string): Promise<void> {
  const absolutePath = await fs.realpath(filePath);
  const fileUrl = `file://${absolutePath}`;
  
  // Encode the JSON for URL sharing (base64)
  const jsonContent = await fs.readFile(filePath, 'utf-8');
  const base64Data = Buffer.from(jsonContent).toString('base64');
  const excalidrawUrl = `https://excalidraw.com/#json=${encodeURIComponent(base64Data)}`;
  
  console.error('Opening Excalidraw...');
  console.error(`File saved at: ${fileUrl}`);
  console.error('Note: Please use File > Open to import the .excalidraw file, or copy-paste the JSON.');
  
  const command = platform() === 'darwin' ? 'open' : platform() === 'win32' ? 'start' : 'xdg-open';
  
  return new Promise((resolve, reject) => {
    const child = spawn(command, [excalidrawUrl], { 
      stdio: 'ignore',
      detached: true 
    });
    
    child.on('error', (err) => {
      console.error(`Warning: Could not open browser: ${err.message}`);
      resolve();
    });
    
    child.unref();
    resolve();
  });
}
