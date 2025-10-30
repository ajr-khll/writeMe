import chalk from 'chalk';

/**
 * Unicode box drawing characters
 */
const BOX_CHARS = {
  topLeft: '╭',
  topRight: '╮',
  bottomLeft: '╰',
  bottomRight: '╯',
  horizontal: '─',
  vertical: '│',
  verticalBold: '┃',
};

export interface BoxOptions {
  padding?: number;
  margin?: number;
  borderColor?: string;
  borderStyle?: 'single' | 'bold';
  title?: string;
  titleColor?: string;
  width?: number; // If not set, auto-calculate based on content
}

/**
 * Creates a box with rounded corners around content
 */
export function createBox(content: string | string[], options: BoxOptions = {}): string {
  const {
    padding = 1,
    margin = 0,
    borderColor = 'cyan',
    borderStyle = 'single',
    title,
    titleColor = 'cyan',
    width,
  } = options;

  const lines = Array.isArray(content) ? content : content.split('\n');

  // Calculate box width
  const contentWidth = width || Math.max(...lines.map(line => stripAnsi(line).length));
  const innerWidth = contentWidth + padding * 2;

  // Get border characters
  const vertical = borderStyle === 'bold' ? BOX_CHARS.verticalBold : BOX_CHARS.vertical;

  // Apply colors
  const colorFn = (chalk as any)[borderColor] || chalk.cyan;
  const titleColorFn = (chalk as any)[titleColor] || chalk.cyan;

  // Build the box
  const result: string[] = [];

  // Add top margin
  for (let i = 0; i < margin; i++) {
    result.push('');
  }

  // Top border with optional title
  if (title) {
    const titleText = ` ${title} `;
    const titleWidth = stripAnsi(titleText).length;
    const leftPad = Math.floor((innerWidth - titleWidth) / 2);
    const rightPad = innerWidth - titleWidth - leftPad;

    result.push(
      colorFn(BOX_CHARS.topLeft) +
      colorFn(BOX_CHARS.horizontal.repeat(leftPad)) +
      titleColorFn.bold(titleText) +
      colorFn(BOX_CHARS.horizontal.repeat(rightPad)) +
      colorFn(BOX_CHARS.topRight)
    );
  } else {
    result.push(
      colorFn(BOX_CHARS.topLeft + BOX_CHARS.horizontal.repeat(innerWidth) + BOX_CHARS.topRight)
    );
  }

  // Add top padding
  for (let i = 0; i < padding; i++) {
    result.push(colorFn(vertical) + ' '.repeat(innerWidth) + colorFn(vertical));
  }

  // Add content lines
  for (const line of lines) {
    const lineLength = stripAnsi(line).length;
    const leftPadding = ' '.repeat(padding);
    const rightPadding = ' '.repeat(innerWidth - lineLength - padding);
    result.push(colorFn(vertical) + leftPadding + line + rightPadding + colorFn(vertical));
  }

  // Add bottom padding
  for (let i = 0; i < padding; i++) {
    result.push(colorFn(vertical) + ' '.repeat(innerWidth) + colorFn(vertical));
  }

  // Bottom border
  result.push(
    colorFn(BOX_CHARS.bottomLeft + BOX_CHARS.horizontal.repeat(innerWidth) + BOX_CHARS.bottomRight)
  );

  // Add bottom margin
  for (let i = 0; i < margin; i++) {
    result.push('');
  }

  return result.join('\n');
}

/**
 * Creates a simple divider line
 */
export function createDivider(width: number, color: string = 'cyan'): string {
  const colorFn = (chalk as any)[color] || chalk.cyan;
  return colorFn(BOX_CHARS.horizontal.repeat(width));
}

/**
 * Strips ANSI color codes from a string to get true length
 */
function stripAnsi(str: string): string {
  // eslint-disable-next-line no-control-regex
  return str.replace(/\x1b\[[0-9;]*m/g, '');
}

/**
 * Centers text within a given width
 */
export function centerText(text: string, width: number): string {
  const textLength = stripAnsi(text).length;
  const leftPad = Math.floor((width - textLength) / 2);
  const rightPad = width - textLength - leftPad;
  return ' '.repeat(leftPad) + text + ' '.repeat(rightPad);
}

/**
 * Creates a menu box with a list of options
 */
export function createMenuBox(title: string, items: string[], options: BoxOptions = {}): string {
  const content = items.map(item => `  ${item}`);
  return createBox(content, {
    ...options,
    title,
    padding: 1,
  });
}
