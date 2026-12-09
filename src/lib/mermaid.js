// Mermaid diagram support.
//
// The rendered HTML string is re-applied to the DOM on every re-render (font size,
// TOC toggle, theme), so diagrams cannot be drawn into the DOM after the fact.
// Like local images, they are rendered asynchronously into a cache and then baked
// into the HTML string by applyMermaid().

let mermaidPromise = null;
let queue = Promise.resolve();
let counter = 0;

const CONTENT_WIDTH = 720;

const FONT_FAMILY =
  "'DM Sans', 'Microsoft YaHei', 'PingFang SC', 'Noto Sans CJK SC', sans-serif";

function loadMermaid() {
  if (!mermaidPromise) {
    mermaidPromise = import('mermaid').then((m) => m.default);
  }
  return mermaidPromise;
}

export function mermaidKey(theme, source) {
  return `${theme}\n${source}`;
}

function keyParts(key) {
  const i = key.indexOf('\n');
  return { theme: key.slice(0, i), source: key.slice(i + 1) };
}

/**
 * Render one diagram. Calls are serialized: mermaid keeps global state
 * (config, temporary DOM nodes) and is not safe to run concurrently.
 * @returns {Promise<{ svg?: string, error?: string }>}
 */
export function renderMermaid(key) {
  const run = async () => {
    const { theme, source } = keyParts(key);
    const id = `mermaid-${++counter}`;
    try {
      const mermaid = await loadMermaid();
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: 'strict',
        suppressErrorRendering: true,
        theme: theme === 'dark' ? 'dark' : 'default',
        fontFamily: FONT_FAMILY,
        // Gantt charts otherwise size to the window, then get scaled down
        // to the content column (max-width 720px in global.css) and look tiny
        gantt: { useWidth: CONTENT_WIDTH },
      });
      const { svg } = await mermaid.render(id, source);
      return { svg };
    } catch (err) {
      return { error: String(err?.message || err).split('\n')[0] };
    } finally {
      // Mermaid can leave its temporary container behind after a failure
      document.getElementById(id)?.remove();
      document.getElementById(`d${id}`)?.remove();
    }
  };
  const result = queue.then(run);
  queue = result.catch(() => {});
  return result;
}

/**
 * Replace mermaid code blocks with cached SVGs.
 * Blocks not yet rendered stay as code and are reported in `missing`.
 * @returns {{ html: string, missing: string[] }} missing = cache keys to render
 */
export function applyMermaid(html, theme, cache) {
  if (!html || !html.includes('mermaid-src') || typeof document === 'undefined') {
    return { html, missing: [] };
  }
  const tpl = document.createElement('template');
  tpl.innerHTML = html;
  const missing = new Set();
  for (const pre of tpl.content.querySelectorAll('pre.mermaid-src')) {
    const source = pre.textContent;
    const key = mermaidKey(theme, source);
    const entry = cache[key];
    if (!entry) {
      missing.add(key);
      continue;
    }
    if (entry.svg) {
      const div = document.createElement('div');
      div.className = 'mermaid-diagram';
      div.innerHTML = entry.svg;
      pre.replaceWith(div);
    } else {
      const err = document.createElement('div');
      err.className = 'mermaid-error';
      err.textContent = `Mermaid 语法错误 / syntax error: ${entry.error}`;
      pre.after(err);
    }
  }
  return { html: tpl.innerHTML, missing: [...missing] };
}
