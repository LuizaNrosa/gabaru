import sanitizeHtml from 'sanitize-html';

const richTextTags = [
  'p', 'strong', 'em', 'sub', 'sup', 'table', 'caption', 'thead', 'tbody',
  'tr', 'th', 'td', 'blockquote', 'ul', 'ol', 'li', 'span', 'math',
];

export function sanitizeRichText(value: string) {
  return sanitizeHtml(value, {
    allowedTags: richTextTags,
    allowedAttributes: { '*': ['lang'], th: ['scope', 'colspan', 'rowspan'], td: ['colspan', 'rowspan'] },
  });
}

/** KaTeX generates this HTML and MathML with trust disabled. */
export function sanitizeMath(value: string) {
  return sanitizeHtml(value, {
    allowedTags: [
      'span', 'math', 'semantics', 'annotation', 'mrow', 'mi', 'mn', 'mo',
      'mtext', 'mspace', 'mfrac', 'msqrt', 'mroot', 'msub', 'msup', 'msubsup',
      'munder', 'mover', 'munderover', 'mtable', 'mtr', 'mtd', 'mpadded',
      'mphantom', 'menclose', 'mstyle', 'mmultiscripts', 'mprescripts', 'none',
    ],
    allowedAttributes: {
      span: ['class', 'style', 'aria-hidden'],
      math: ['xmlns', 'display'],
      annotation: ['encoding'],
      '*': [
        'accent', 'accentunder', 'columnalign', 'columnspacing', 'depth',
        'displaystyle', 'fence', 'height', 'lspace', 'mathsize', 'mathvariant',
        'maxsize', 'minsize', 'notation', 'rowspacing', 'rspace', 'scriptlevel',
        'separator', 'stretchy', 'symmetric', 'voffset', 'width',
      ],
    },
    allowedStyles: {
      span: {
        height: [/^-?[\d.]+em$/],
        width: [/^-?[\d.]+em$/],
        top: [/^-?[\d.]+em$/],
        bottom: [/^-?[\d.]+em$/],
        left: [/^-?[\d.]+em$/],
        'margin-left': [/^-?[\d.]+em$/],
        'margin-right': [/^-?[\d.]+em$/],
        'padding-left': [/^-?[\d.]+em$/],
        'min-width': [/^-?[\d.]+em$/],
        'vertical-align': [/^-?[\d.]+em$/],
        'border-bottom-width': [/^-?[\d.]+em$/],
        'border-right-width': [/^-?[\d.]+em$/],
        color: [/^#[\da-f]{3,8}$/i, /^[a-z]+$/i],
        'background-color': [/^#[\da-f]{3,8}$/i, /^[a-z]+$/i],
      },
    },
  });
}

/** Callers render this as a React text node. */
export function sanitizePlainText(value: string) {
  return value;
}
