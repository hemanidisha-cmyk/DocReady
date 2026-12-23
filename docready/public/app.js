// Frontend: talks to the backend with fetch()
const results = document.getElementById('results');
const form = document.getElementById('form');
const search = document.getElementById('search');
const message = document.getElementById('message');

// textContent (not innerHTML) stops visitors injecting scripts
function add(parent, tag, text, cls) {
  const el = document.createElement(tag);
  el.textContent = text;
  if (cls) el.className = cls;
  parent.appendChild(el);
  return el;
}

async function load() {
  try {
    const res = await fetch('/api/visits?q=' + encodeURIComponent(search.value));
    const visits = await res.json();
    results.textContent = '';
    if (!visits.length) return add(results, 'p', 'No reports yet. Add the first one.');
    for (const v of visits) {
      const card = add(results, 'article', '');
      add(card, 'span', v.done ? 'Done in one visit' : 'Had to go again', v.done ? 'stamp yes' : 'stamp');
      add(card, 'h3', v.service);
      add(card, 'p', `${v.office}, ${v.minutes} minutes, reported ${v.created_at.slice(0, 10)}`);
      const list = add(card, 'ul', '');
      v.documents.split(',').filter(d => d.trim()).forEach(d => add(list, 'li', d.trim()));
      if (v.tip) add(card, 'p', 'Tip: ' + v.tip);
    }
  } catch {
    results.textContent = 'Could not load reports. Check that the server is running.';
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  data.minutes = Number(data.minutes);
  data.done = form.done.checked;
  const res = await fetch('/api/visits', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  const body = await res.json();
  message.textContent = res.ok ? 'Report shared.' : body.error;
  if (res.ok) { form.reset(); load(); }
});

search.addEventListener('input', load);
load();
