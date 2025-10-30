import chalk from 'chalk';
import inquirer from 'inquirer';
import { setApiKey, getConfiguredProviders } from '../utils/envManager.js';
import { createBox } from '../ui/box.js';

export async function login() {
  const configured = await getConfiguredProviders();

  console.log();
  console.log(createBox('API Key Configuration', [
    'Configure your AI provider API keys',
    '',
    `${configured.anthropic ? '✓' : '○'} Anthropic (Claude)`,
    `${configured.openai ? '✓' : '○'} OpenAI (GPT)`,
    `${configured.google ? '✓' : '○'} Google (Gemini)`,
  ], {
    borderColor: 'cyan',
    margin: 1,
  }));
  console.log();

  const { provider } = await inquirer.prompt([
    {
      type: 'list',
      name: 'provider',
      message: 'Select provider to configure:',
      choices: [
        {
          name: `${configured.anthropic ? '✓' : '○'} Anthropic (Claude)`,
          value: 'anthropic',
        },
        {
          name: `${configured.openai ? '✓' : '○'} OpenAI (GPT)`,
          value: 'openai',
        },
        {
          name: `${configured.google ? '✓' : '○'} Google (Gemini)`,
          value: 'google',
        },
        {
          name: '← Back to main menu',
          value: 'back',
        },
      ],
    },
  ]);

  if (provider === 'back') {
    return;
  }

  const providerNames = {
    anthropic: 'Anthropic (Claude)',
    openai: 'OpenAI (GPT)',
    google: 'Google (Gemini)',
  };

  const providerLinks = {
    anthropic: 'https://console.anthropic.com/settings/keys',
    openai: 'https://platform.openai.com/api-keys',
    google: 'https://aistudio.google.com/app/apikey',
  };

  console.log(chalk.cyan(`\nConfiguring: ${providerNames[provider as keyof typeof providerNames]}`));
  console.log(chalk.gray(`Get your API key from: ${providerLinks[provider as keyof typeof providerLinks]}\n`));

  const { apiKey } = await inquirer.prompt([
    {
      type: 'password',
      name: 'apiKey',
      message: 'Enter your API key:',
      mask: '*',
      validate: (input: string) => {
        if (!input || input.trim() === '') {
          return 'API key cannot be empty';
        }
        return true;
      },
    },
  ]);

  const { confirm } = await inquirer.prompt([
    {
      type: 'confirm',
      name: 'confirm',
      message: configured[provider as keyof typeof configured]
        ? 'An API key already exists. Do you want to replace it?'
        : 'Save this API key?',
      default: true,
    },
  ]);

  if (confirm) {
    try {
      await setApiKey(provider as 'anthropic' | 'openai' | 'google', apiKey.trim());
      console.log(chalk.green(`\n✓ API key for ${providerNames[provider as keyof typeof providerNames]} saved successfully!\n`));
    } catch (error) {
      console.error(chalk.red('\nError saving API key:'), error instanceof Error ? error.message : error);
    }
  } else {
    console.log(chalk.yellow('\nAPI key not saved.\n'));
  }

  // Ask if they want to configure another
  const { configureAnother } = await inquirer.prompt([
    {
      type: 'confirm',
      name: 'configureAnother',
      message: 'Configure another provider?',
      default: false,
    },
  ]);

  if (configureAnother) {
    await login();
  }
}
