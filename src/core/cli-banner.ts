import pc from 'picocolors';

/**
 * Shared Concrete Signal brand mark for CLI runtime banners.
 */
export const CONCRETE_MARK = pc.red(pc.bold('[H]'));

function stripAnsi(str: string): string {
  return str.replace(/[\u001b\u009b][[()#;?]*(?:[0-9]{1,4}(?:;[0-9]{0,4})*)?[0-9A-ORZcf-nqry=><]/g, '');
}

function getVisualWidth(str: string): number {
  const clean = stripAnsi(str);
  let width = 0;
  for (const char of clean) {
    const code = char.codePointAt(0);
    if (!code) continue;
    if (code === 0x200d || (code >= 0xfe00 && code <= 0xfe0f)) {
      continue;
    }
    if (
      code === 0x26a1 ||
      code === 0x2728 ||
      (code >= 0x1f300 && code <= 0x1faff) ||
      (code >= 0x2600 && code <= 0x27bf) ||
      (code >= 0x1100 && code <= 0x115f) ||
      (code >= 0x2e80 && code <= 0xa4cf && code !== 0x303f) ||
      (code >= 0xac00 && code <= 0xd7a3) ||
      (code >= 0xf900 && code <= 0xfaff) ||
      (code >= 0xfe10 && code <= 0xfe19) ||
      (code >= 0xfe30 && code <= 0xfe6f) ||
      (code >= 0xff00 && code <= 0xff60) ||
      (code >= 0xffe0 && code <= 0xffe6)
    ) {
      width += 2;
    } else {
      width += 1;
    }
  }
  return width;
}

/**
 * Print an architectural ledger banner framed in sharp graphite rules.
 */
export function printConcreteBanner(sections: string[][]): void {
  const allLines = sections.flat();
  const maxContentWidth = Math.max(...allLines.map((line) => getVisualWidth(line)), 68);
  const boxWidth = maxContentWidth + 2;
  const rule = '─'.repeat(boxWidth);

  console.log(pc.dim(`\n┌${rule}┐`));
  sections.forEach((section, index) => {
    if (index > 0) {
      console.log(pc.dim(`├${rule}┤`));
    }
    for (const item of section) {
      const vWidth = getVisualWidth(item);
      const pad = Math.max(0, boxWidth - vWidth);
      console.log(pc.dim('│') + item + ' '.repeat(pad) + pc.dim('│'));
    }
  });
  console.log(pc.dim(`└${rule}┘\n`));
}
