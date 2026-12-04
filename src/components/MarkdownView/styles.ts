import type {MarkdownStyle} from 'react-native-enriched-markdown';

import {Theme} from '../../utils/types';

export type MarkdownVariant = 'body' | 'reasoning';

const BLOCK_GAP = 8;
const blockSpacing = {marginTop: 0, marginBottom: BLOCK_GAP};

const heading = (fontSize: number, lineHeight: number) => ({
  fontSize,
  lineHeight,
  fontWeight: 'bold',
  marginTop: 4,
  marginBottom: 4,
});

export const createMarkdownStyle = (
  theme: Theme,
  variant: MarkdownVariant,
): MarkdownStyle => {
  const {colors} = theme;
  const isReasoning = variant === 'reasoning';
  const text = isReasoning ? colors.thinkingBubbleText : colors.text;
  // Persian-first text defaults: bundled Parastoo font, RTL flow and
  // justified multi-line prose. Code blocks retain their own direction.
  const textBlock = {
    color: text,
    fontFamily: 'Parastoo_2',
    writingDirection: 'rtl' as const,
    textAlign: 'justify' as const,
    fontSize: isReasoning ? 14 : 16,
    lineHeight: isReasoning ? 22 : 26,
    ...blockSpacing,
  };

  const markdownStyle = {
    paragraph: textBlock,
    h1: {...heading(22, 30), color: text, fontFamily: 'Parastoo_2', writingDirection: 'rtl', textAlign: 'right'},
    h2: {...heading(20, 28), color: text, fontFamily: 'Parastoo_2', writingDirection: 'rtl', textAlign: 'right'},
    h3: {...heading(18, 26), color: text, fontFamily: 'Parastoo_2', writingDirection: 'rtl', textAlign: 'right'},
    h4: {...heading(17, 24), color: text, fontFamily: 'Parastoo_2', writingDirection: 'rtl', textAlign: 'right'},
    h5: {...heading(16, 24), color: text, fontFamily: 'Parastoo_2', writingDirection: 'rtl', textAlign: 'right'},
    h6: {...heading(16, 24), color: text, fontFamily: 'Parastoo_2', writingDirection: 'rtl', textAlign: 'right'},
    list: {
      ...textBlock,
      marginLeft: 16,
      gapWidth: 6,
      itemSpacing: 0,
      bulletColor: text,
      markerColor: text,
    },
    blockquote: {
      ...textBlock,
      borderWidth: 2,
      gapWidth: 8,
      padding: 4,
      borderColor: colors.outline,
      backgroundColor: colors.surfaceContainerHigh,
    },
    codeBlock: {...blockSpacing, padding: 8},
    link: {color: colors.secondary, underline: true},
    code: {
      color: colors.onSurface,
      backgroundColor: colors.surface,
      borderColor: colors.outline,
    },
    strikethrough: {color: text},
    underline: {color: text},
    thematicBreak: {
      color: colors.outline,
      height: 1,
      marginTop: 12,
      marginBottom: 12,
    },
    table: {
      ...blockSpacing,
      color: text,
      fontFamily: 'Parastoo_2',
      writingDirection: 'rtl',
      textAlign: 'right',
      headerBackgroundColor: colors.surfaceContainerHigh,
      headerTextColor: text,
      rowEvenBackgroundColor: 'transparent',
      rowOddBackgroundColor: 'transparent',
      borderColor: colors.outline,
      cellPaddingHorizontal: 8,
      cellPaddingVertical: 6,
    },
    taskList: {
      borderColor: text,
      checkedTextColor: text,
    },
    spoiler: {color: colors.surfaceContainerHigh},
  };
  return markdownStyle as MarkdownStyle;
};
