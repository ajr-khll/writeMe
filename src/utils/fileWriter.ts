import fs from 'fs/promises';
import path from 'path';

export async function writeReadme(
  repoPath: string,
  filename: string,
  content: string
): Promise<void> {
  const filePath = path.join(repoPath, filename);

  // Backup existing file if it exists
  try {
    await fs.access(filePath);
    const backupPath = `${filePath}.backup`;
    await fs.copyFile(filePath, backupPath);
  } catch {
    // File doesn't exist, no backup needed
  }

  await fs.writeFile(filePath, content, 'utf-8');
}
