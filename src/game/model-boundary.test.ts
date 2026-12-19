import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

// ADR-0002: Phaser-free models under src/game/**/model/ obey the same import ban as core.
async function ruleIds(filePath: string, code: string): Promise<string[]> {
  const eslint = new ESLint();
  const [result] = await eslint.lintText(code, { filePath });
  return result.messages.map((m) => m.ruleId ?? '');
}

describe('phaser import boundary', () => {
  it('rejects phaser in a src/game/**/model/ file', async () => {
    const ids = await ruleIds('src/game/onboard/model/x.ts', "import { Scene } from 'phaser';\nexport const s = Scene;\n");
    expect(ids).toContain('no-restricted-imports');
  });

  it('rejects a literal player-facing string in a scene or view', async () => {
    const code = "export const f = (scene: { add: { text: (x: number, y: number, s: string) => void } }) => scene.add.text(0, 0, 'Hello');\n";
    expect(await ruleIds('src/game/onboard/View.ts', code)).toContain('no-restricted-syntax');
  });

  it('allows text taken from the string tables', async () => {
    const code = "export const f = (scene: { add: { text: (x: number, y: number, s: string) => void } }, s: string) => scene.add.text(0, 0, s);\n";
    expect(await ruleIds('src/game/onboard/View.ts', code)).not.toContain('no-restricted-syntax');
  });

  it('allows phaser in a view file outside model/', async () => {
    const ids = await ruleIds('src/game/onboard/View.ts', "import { Scene } from 'phaser';\nexport const s = Scene;\n");
    expect(ids).not.toContain('no-restricted-imports');
  });
});
