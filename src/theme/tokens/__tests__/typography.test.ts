import {FONT_FAMILIES, resolveTokens, typography, typographyForLocale} from '../index';

describe('Sarvayel typography', () => {
  it('uses Parastoo for every design-token text style', () => {
    for (const style of Object.values(typography)) {
      expect(style.fontFamily).toBe('Parastoo_2');
      expect(style.fontFamily).toBe(FONT_FAMILIES.INTER_REGULAR);
      expect(typeof style.lineHeight).toBe('number');
    }
  });

  it('does not switch fonts for Persian', () => {
    for (const key of Object.keys(typography) as Array<keyof typeof typography>) {
      expect(typographyForLocale(key, 'fa').fontFamily).toBe('Parastoo_2');
    }
  });

  it('keeps light and dark theme typography consistent', () => {
    expect(resolveTokens('light').typography).toBe(resolveTokens('dark').typography);
  });
});
