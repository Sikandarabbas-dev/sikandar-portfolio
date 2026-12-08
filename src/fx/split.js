// Tiny text splitters for masked reveals. They keep inline markup (e.g. the admin's [[gold]] <em>)
// and expose the original text to assistive tech via aria-label.

export function splitChars(el) {
  if (!el || el.dataset.split) return [];
  const text = el.textContent;
  el.dataset.split = 'c';
  el.setAttribute('aria-label', text.trim());
  el.textContent = '';
  const out = [];
  for (const ch of text) {
    const o = document.createElement('span'); o.className = 'sc'; o.setAttribute('aria-hidden', 'true');
    const i = document.createElement('span'); i.className = 'sci'; i.textContent = ch === ' ' ? ' ' : ch;
    o.appendChild(i); el.appendChild(o); out.push(i);
  }
  return out;
}

export function splitWords(el) {
  if (!el || el.dataset.split) return [];
  el.dataset.split = 'w';
  el.setAttribute('aria-label', el.textContent.trim().replace(/\s+/g, ' '));
  const out = [];
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const parts = n.textContent.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach((p) => {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
          const o = document.createElement('span'); o.className = 'sw'; o.setAttribute('aria-hidden', 'true');
          const i = document.createElement('span'); i.className = 'swi'; i.textContent = p;
          o.appendChild(i); frag.appendChild(o); out.push(i);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) { n.setAttribute('aria-hidden', 'true'); walk(n); }
    });
  };
  walk(el);
  return out;
}
