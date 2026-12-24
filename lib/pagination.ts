export type Block = { text: string; paragraph: number; offset: number; kind: 'text' | 'title' | 'scene' };
export type PaperPage = { blocks: Block[] };
export type ReadingPosition = { chapter: number; paragraph: number; offset: number; percent: number; updatedAt: number };
export function blockElement(block: Block) {
  const element = document.createElement(block.kind === 'title' ? 'h2' : 'p');
  element.className = block.kind === 'title' ? 'paper-title' : block.kind === 'scene' ? 'scene-break' : 'paper-paragraph';
  element.textContent = block.text;
  return element;
}
/** Measure the exact reader typography, and split at character boundaries without dropping text. */
export function paginate(paragraphs: string[], title: string, viewport: HTMLElement): PaperPage[] {
  const width = viewport.clientWidth, height = viewport.clientHeight;
  if (width < 30 || height < 40) return [];
  const measure = document.createElement('div');
  measure.className = 'paper-content pagination-measure';
  const computed = getComputedStyle(viewport);
  Object.assign(measure.style, { position: 'fixed', left: '-20000px', top: '0', visibility: 'hidden', width: `${width}px`, height: `${height}px`, fontFamily: computed.fontFamily, fontSize: computed.fontSize, lineHeight: computed.lineHeight, letterSpacing: computed.letterSpacing, overflow: 'hidden', pointerEvents: 'none' });
  document.body.appendChild(measure);
  const result: PaperPage[] = [];
  let blocks: Block[] = [];
  const fits = () => measure.scrollHeight <= height + 1;
  const flush = () => { if (blocks.length) result.push({ blocks }); blocks = []; measure.replaceChildren(); };
  const all: Block[] = [{text: title, paragraph: -1, offset: 0, kind: 'title'}, ...paragraphs.map((text, paragraph) => ({text, paragraph, offset: 0, kind: /^\s*\*\s*\*\s*\*\s*$/.test(text) ? 'scene' as const : 'text' as const}))];
  try {
    for (const original of all) {
      let remaining = original.text, offset = 0;
      while (remaining.length) {
        const block = {...original, text: remaining, offset};
        const element = blockElement(block); measure.append(element);
        if (fits()) { blocks.push(block); break; }
        if (original.kind !== 'text' && blocks.length) { element.remove(); flush(); continue; }
        let lo = 0, hi = remaining.length;
        while (lo < hi) { const mid = Math.ceil((lo + hi) / 2); element.textContent = remaining.slice(0, mid); if (fits()) lo = mid; else hi = mid - 1; }
        if (lo < 2 && blocks.length) { element.remove(); flush(); continue; }
        const take = Math.max(1,lo);
        // Avoid putting half of a UTF-16 surrogate pair on either page.
        const end = take > 1 && /[\uD800-\uDBFF]/.test(remaining[take-1]) ? take-1 : take;
        element.textContent = remaining.slice(0,end);
        blocks.push({...block,text:remaining.slice(0,end)});
        remaining = remaining.slice(end); offset += end; flush();
      }
    }
    flush();
  } finally { measure.remove(); }
  return result;
}
export function pageForPosition(pages: PaperPage[], paragraph: number, offset: number) {
  let found = 0;
  pages.forEach((page,index) => { for (const block of page.blocks) if (block.paragraph >= 0 && (block.paragraph < paragraph || (block.paragraph === paragraph && block.offset <= offset))) found = index; });
  return found;
}
