import chalk from 'chalk';

export function displayWelcome() {
  console.log();
  console.log(chalk.cyan.bold('  ╦ ╦┬─┐┬┌┬┐┌─┐╔╦╗┌─┐'));
  console.log(chalk.cyan.bold('  ║║║├┬┘│ │ ├┤ ║║║├┤ '));
  console.log(chalk.cyan.bold('  ╚╩╝┴└─┴ ┴ └─┘╩ ╩└─┘'));
  console.log();
  console.log(chalk.gray('  AI-Powered README Generator'));
  console.log();
}
