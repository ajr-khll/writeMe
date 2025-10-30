#!/usr/bin/env node

import inquirer from 'inquirer';
import chalk from 'chalk';
import { generate } from './commands/generate.js';
import { config } from './commands/config.js';
import { preview } from './commands/preview.js';
import { login } from './commands/login.js';
import { selectModel } from './commands/selectModel.js';
import { displayWelcome } from './ui/welcome.js';
import { createMenuBox } from './ui/box.js';

async function main() {
  displayWelcome();

  // Display the menu in a box
  const menuOptions = [
    'Generate README.md',
    'Preview README (without writing)',
    'Select AI Model',
    'Configure API Keys',
    'Exit',
  ];

  console.log(createMenuBox('What would you like to do?', menuOptions, {
    borderColor: 'cyan',
    margin: 1,
  }));
  console.log(); // Add spacing

  const { action } = await inquirer.prompt([
    {
      type: 'list',
      name: 'action',
      message: 'Select an option:',
      choices: [
        {
          name: 'Generate README.md',
          value: 'generate',
        },
        {
          name: 'Preview README (without writing)',
          value: 'preview',
        },
        {
          name: 'Select AI Model',
          value: 'selectModel',
        },
        {
          name: 'Configure API Keys',
          value: 'login',
        },
        {
          name: 'Exit',
          value: 'exit',
        },
      ],
    },
  ]);

  if (action === 'exit') {
    console.log(chalk.cyan('\nGoodbye!\n'));
    process.exit(0);
  }

  // Handle login and model selection separately
  if (action === 'login') {
    await login();
    // Restart the main menu
    return main();
  }

  if (action === 'selectModel') {
    const modelSelection = await selectModel();
    if (!modelSelection) {
      // No API keys configured, restart menu
      return main();
    }
    console.log(chalk.green(`\n✓ Selected: ${modelSelection.provider} - ${modelSelection.model}\n`));
    // Continue to ask for path and action
  }

  // For generate and preview actions
  const { path } = await inquirer.prompt([
    {
      type: 'input',
      name: 'path',
      message: 'Repository path:',
      default: '.',
    },
  ]);

  // Get model selection
  const modelSelection = await selectModel();
  if (!modelSelection) {
    console.log(chalk.yellow('\nPlease configure an API key first.\n'));
    return main();
  }

  try {
    switch (action) {
      case 'generate':
        await generate(path, {
          provider: modelSelection.provider,
          model: modelSelection.model,
          output: 'README.md',
          auto: false,
        });
        break;
      case 'preview':
        await preview(path, {
          provider: modelSelection.provider,
          model: modelSelection.model,
        });
        break;
      case 'config':
        await config({});
        break;
    }
  } catch (error) {
    console.error(chalk.red('\nError:'), error instanceof Error ? error.message : error);
    process.exit(1);
  }
}

main();
