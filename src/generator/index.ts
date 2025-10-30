import { ChatAnthropic } from '@langchain/anthropic';
import { ChatOpenAI } from '@langchain/openai';
import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import type { BaseChatModel } from '@langchain/core/language_models/chat_models';
import type { RepositoryAnalysis } from '../analyzer/index.js';

interface GenerateOptions {
  provider: string;
  model?: string;
  style?: string;
  sections?: string[];
}

export async function generateReadme(
  analysis: RepositoryAnalysis,
  options: GenerateOptions
): Promise<string> {
  const llm = createLLM(options.provider, options.model);
  const prompt = buildPrompt(analysis, options);

  const response = await llm.invoke(prompt);
  return response.content.toString();
}

function createLLM(provider: string, model?: string): BaseChatModel {
  switch (provider.toLowerCase()) {
    case 'anthropic':
    case 'claude': {
      const apiKey = process.env.ANTHROPIC_API_KEY;
      if (!apiKey) {
        throw new Error('ANTHROPIC_API_KEY not found in environment variables');
      }
      return new ChatAnthropic({
        apiKey,
        model: model || 'claude-3-5-sonnet-20241022',
        temperature: 0.7,
      });
    }

    case 'openai':
    case 'gpt': {
      const apiKey = process.env.OPENAI_API_KEY;
      if (!apiKey) {
        throw new Error('OPENAI_API_KEY not found in environment variables');
      }
      return new ChatOpenAI({
        apiKey,
        model: model || 'gpt-4o',
        temperature: 0.7,
      });
    }

    case 'google':
    case 'gemini': {
      const apiKey = process.env.GOOGLE_API_KEY;
      if (!apiKey) {
        throw new Error('GOOGLE_API_KEY not found in environment variables');
      }
      return new ChatGoogleGenerativeAI({
        apiKey,
        model: model || 'gemini-1.5-pro',
        temperature: 0.7,
      });
    }

    default:
      throw new Error(
        `Unsupported provider: ${provider}. Supported providers: anthropic, openai, google`
      );
  }
}

function buildPrompt(analysis: RepositoryAnalysis, options: GenerateOptions): string {
  return `You are a technical writer creating a README.md file for a software project.

Project Information:
- Name: ${analysis.name}
- Languages: ${analysis.languages.join(', ')}
- File Count: ${analysis.fileCount}
- Has Tests: ${analysis.hasTests}
- Has CI: ${analysis.hasCi}
- Dependencies: ${JSON.stringify(analysis.dependencies, null, 2)}

Project Structure:
${analysis.structure.map(item => `- ${item}`).join('\n')}

${analysis.existingReadme ? `Existing README:\n${analysis.existingReadme}\n\n` : ''}

Please generate a comprehensive README.md file that includes:
1. Project title and description
2. Installation instructions
3. Usage examples
4. Features
5. Contributing guidelines (if applicable)
6. License information

Style: ${options.style || 'Standard'}
${options.sections ? `Include these sections: ${options.sections.join(', ')}` : ''}

Generate only the README content in Markdown format. Do not include any explanations or meta-commentary.`;
}
