import chalk from 'chalk';
import ora from 'ora';
import inquirer from 'inquirer';
import { analyzeRepository } from '../analyzer/index.js';
import { generateReadme } from '../generator/index.js';
import { writeReadme } from '../utils/fileWriter.js';

interface GenerateOptions {
  provider: string;
  model?: string;
  output: string;
  auto: boolean;
}

export async function generate(path: string, options: GenerateOptions) {
  try {
    console.log(); // Add spacing

    // Analyze repository
    const spinner = ora('Analyzing repository...').start();
    const analysis = await analyzeRepository(path);
    spinner.succeed(chalk.green('Repository analyzed successfully'));

    // Show analysis summary
    console.log(chalk.cyan('\nRepository Info:'));
    console.log(`  ${chalk.bold('Name:')} ${analysis.name}`);
    console.log(`  ${chalk.bold('Languages:')} ${analysis.languages.join(', ')}`);
    console.log(`  ${chalk.bold('Files:')} ${analysis.fileCount}`);

    // Interactive prompts if not auto mode
    let userPreferences = {};
    if (!options.auto) {
      userPreferences = await inquirer.prompt([
        {
          type: 'list',
          name: 'style',
          message: 'Choose README style:',
          choices: ['Minimal', 'Standard', 'Comprehensive'],
          default: 'Standard',
        },
        {
          type: 'checkbox',
          name: 'sections',
          message: 'Select sections to include:',
          choices: [
            { name: 'Installation', checked: true },
            { name: 'Usage', checked: true },
            { name: 'API Documentation', checked: false },
            { name: 'Contributing', checked: true },
            { name: 'License', checked: true },
            { name: 'Tests', checked: true },
          ],
        },
      ]);
    }

    // Generate README
    const generateSpinner = ora('Generating README with AI...').start();
    const readme = await generateReadme(analysis, {
      provider: options.provider,
      model: options.model,
      ...userPreferences,
    });
    generateSpinner.succeed(chalk.green('README generated successfully'));

    // Preview
    console.log(chalk.cyan('\n--- Preview ---\n'));
    console.log(readme.substring(0, 500) + '...\n');

    // Confirm write
    const { shouldWrite } = await inquirer.prompt([
      {
        type: 'confirm',
        name: 'shouldWrite',
        message: `Write to ${options.output}?`,
        default: true,
      },
    ]);

    if (shouldWrite) {
      await writeReadme(path, options.output, readme);
      console.log(chalk.green(`\n✓ README written to ${options.output}`));
    } else {
      console.log(chalk.yellow('\nGeneration cancelled'));
    }
  } catch (error) {
    console.error(chalk.red('Error:'), error instanceof Error ? error.message : error);
    process.exit(1);
  }
}
