import MarkdownIt from 'markdown-it'

// Answers put one style per line, so a single line break must stay a line break.
const markdown = new MarkdownIt({ html: false, breaks: true })

// A wide table scrolls inside this box; tabindex lets keyboard users scroll it too.
markdown.renderer.rules.table_open = (_tokens, _index, _options, env) =>
  `<div class="table-scroll" role="region" tabindex="0" aria-label="${markdown.utils.escapeHtml(String(env?.tableLabel))}"><table>`
markdown.renderer.rules.table_close = () => '</table></div>'

export function renderMarkdown(text: string, tableLabel: string) {
  return markdown.render(text, { tableLabel })
}
