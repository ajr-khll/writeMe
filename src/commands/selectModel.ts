import chalk from 'chalk';
import inquirer from 'inquirer';
import { getConfiguredProviders } from '../utils/envManager.js';
import { createBox } from '../ui/box.js';

export interface ModelSelection {
  provider: string;
  model?: string;
}

export async function selectModel(): Promise<ModelSelection | null> {
  const configured = await getConfiguredProviders();

  const availableProviders = [];
  if (configured.anthropic) availableProviders.push('anthropic');
  if (configured.openai) availableProviders.push('openai');
  if (configured.google) availableProviders.push('google');

  if (availableProviders.length === 0) {
    console.log();
    console.log(createBox('No API Keys Configured', [
      'Please configure at least one API key first.',
      'Select "Configure API Keys" from the main menu.',
    ], {
      borderColor: 'yellow',
      margin: 1,
    }));
    console.log();
    return null;
  }

  const providerChoices = [];
  if (configured.anthropic) {
    providerChoices.push({ name: 'Anthropic (Claude)', value: 'anthropic' });
  }
  if (configured.openai) {
    providerChoices.push({ name: 'OpenAI (GPT)', value: 'openai' });
  }
  if (configured.google) {
    providerChoices.push({ name: 'Google (Gemini)', value: 'google' });
  }

  const { provider } = await inquirer.prompt([
    {
      type: 'list',
      name: 'provider',
      message: 'Select AI provider:',
      choices: providerChoices,
    },
  ]);

  // Model selection based on provider
  const modelChoices: { [key: string]: Array<{ name: string; value: string }> } = {
    anthropic: [
      { name: 'Claude 3.5 Sonnet (Recommended)', value: 'claude-3-5-sonnet-20241022' },
      { name: 'Claude 3 Opus', value: 'claude-3-opus-20240229' },
      { name: 'Claude 3 Sonnet', value: 'claude-3-sonnet-20240229' },
      { name: 'Claude 3 Haiku', value: 'claude-3-haiku-20240307' },
    ],
    openai: [
      { name: 'GPT-4o (Recommended)', value: 'gpt-4o' },
      { name: 'GPT-4 Turbo', value: 'gpt-4-turbo' },
      { name: 'GPT-4', value: 'gpt-4' },
      { name: 'GPT-3.5 Turbo', value: 'gpt-3.5-turbo' },
    ],
    google: [
      { name: 'Gemini 1.5 Pro (Recommended)', value: 'gemini-1.5-pro' },
      { name: 'Gemini 1.5 Flash', value: 'gemini-1.5-flash' },
    ],
  };

  const { model } = await inquirer.prompt([
    {
      type: 'list',
      name: 'model',
      message: 'Select model:',
      choices: modelChoices[provider],
    },
  ]);

  return { provider, model };
}
