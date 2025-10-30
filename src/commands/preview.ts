import chalk from 'chalk';
import ora from 'ora';
import { analyzeRepository } from '../analyzer/index.js';
import { generateReadme } from '../generator/index.js';

interface PreviewOptions {
  provider: string;
  model?: string;
}

export async function preview(path: string, options: PreviewOptions) {
  try {
    const spinner = ora('Analyzing repository...').start();
    const analysis = await analyzeRepository(path);
    spinner.text = 'Generating README...';

    const readme = await generateReadme(analysis, {
      provider: options.provider,
      model: options.model,
    });

    spinner.succeed(chalk.green('README generated'));

    console.log(chalk.cyan('\n--- Generated README ---\n'));
    console.log(readme);
  } catch (error) {
    console.error(chalk.red('Error:'), error instanceof Error ? error.message : error);
    process.exit(1);
  }
}
