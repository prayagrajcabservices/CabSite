const loginPanel = document.getElementById('login-panel');
const editorPanel = document.getElementById('editor-panel');
const loginForm = document.getElementById('login-form');
const loginMessage = document.getElementById('login-message');
const editorMessage = document.getElementById('editor-message');
const logoutButton = document.getElementById('logout-button');
const statePill = document.getElementById('publish-state');
const publishTime = document.getElementById('publish-time');
let publishedContent = null;
let hasSavedDraft = false;

async function api(path, options = {}) {
  const response = await fetch(path, {
    credentials: 'same-origin', cache: 'no-store',
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }, ...options
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || `Request failed (${response.status}).`);
  return result;
}

function showMessage(node, text, kind = '') {
  node.textContent = text;
  node.className = `message${kind ? ` ${kind}` : ''}`;
}

function showEditor() {
  loginPanel.hidden = true;
  editorPanel.hidden = false;
  logoutButton.hidden = false;
}

function showLogin() {
  loginPanel.hidden = false;
  editorPanel.hidden = true;
  logoutButton.hidden = true;
}

function safeImage(url, label) {
  const img = document.createElement('img');
  img.alt = label;
  img.src = url;
  img.onerror = () => { img.hidden = true; };
  return img;
}

function field(label, value, options = {}) {
  const wrap = document.createElement('label');
  wrap.className = `field${options.wide ? ' wide' : ''}`;
  const title = document.createElement('span');
  title.textContent = label;
  const input = options.multiline ? document.createElement('textarea') : document.createElement('input');
  input.className = 'input';
  input.value = value ?? '';
  if (options.type && input instanceof HTMLInputElement) input.type = options.type;
  if (options.min !== undefined && input instanceof HTMLInputElement) input.min = options.min;
  if (options.step && input instanceof HTMLInputElement) input.step = options.step;
  if (options.placeholder) input.placeholder = options.placeholder;
  wrap.append(title, input);
  return { wrap, input };
}

function renderVehicles(items) {
  const root = document.getElementById('vehicles-editor');
  root.replaceChildren();
  items.forEach((vehicle, index) => {
    const card = document.createElement('article');
    card.className = 'edit-card vehicle-card';
    card.dataset.index = index;
    const head = document.createElement('div');
    head.className = 'vehicle-head';
    head.append(safeImage(vehicle.image, vehicle.name));
    const title = document.createElement('strong');
    title.textContent = vehicle.name;
    head.append(title);
    const row = document.createElement('div');
    row.className = 'field-row';
    row.append(
      field('Rate (₹/km)', vehicle.rate, { type: 'number', min: '0', step: '1' }).wrap,
      field('Image URL', vehicle.image, { type: 'url', placeholder: 'https://…' }).wrap
    );
    card.append(head, row);
    root.append(card);
  });
}

function renderPackages(items) {
  const root = document.getElementById('packages-editor');
  root.replaceChildren();
  items.forEach((item, index) => {
    const card = document.createElement('article');
    card.className = 'edit-card package-card';
    card.dataset.index = index;
    const title = document.createElement('strong');
    title.textContent = item.name;
    card.append(title, field('Displayed fare', item.fare).wrap);
    root.append(card);
  });
}

function renderRouteFares(routes, vehicles) {
  const root = document.getElementById('route-fares-editor');
  const table = document.createElement('table');
  table.className = 'route-table';
  const head = document.createElement('tr');
  const routeHead = document.createElement('th');
  routeHead.textContent = 'Route';
  head.append(routeHead);
  vehicles.forEach(vehicle => { const th = document.createElement('th'); th.textContent = vehicle.name; head.append(th); });
  const thead = document.createElement('thead'); thead.append(head);
  const tbody = document.createElement('tbody');
  routes.forEach(route => {
    const row = document.createElement('tr');
    const label = document.createElement('td'); label.textContent = route.name; row.append(label);
    vehicles.forEach(vehicle => {
      const cell = document.createElement('td');
      const input = document.createElement('input');
      input.className = 'input'; input.type = 'number'; input.min = '0'; input.step = '1';
      input.value = route.fares[vehicle.id] ?? '';
      input.dataset.routeId = route.id; input.dataset.vehicleId = vehicle.id;
      input.setAttribute('aria-label', `${route.name}, ${vehicle.name} fare in rupees`);
      cell.append(input); row.append(cell);
    });
    tbody.append(row);
  });
  table.append(thead, tbody);
  root.replaceChildren(table);
}

function renderPosts(items) {
  const root = document.getElementById('posts-editor');
  root.replaceChildren();
  if (!items.length) {
    const empty = document.createElement('p');
    empty.className = 'message';
    empty.textContent = 'No posts yet. Add a post to create your first draft.';
    root.append(empty);
  }
  items.forEach((post, index) => {
    const card = document.createElement('article');
    card.className = 'post-card';
    card.dataset.index = index;
    const top = document.createElement('div');
    top.className = 'post-title';
    const heading = document.createElement('h3');
    heading.textContent = post.title || 'New post';
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'remove-post';
    remove.textContent = 'Remove';
    remove.addEventListener('click', () => { post._removed = true; card.remove(); if (!root.children.length) renderPosts([]); });
    top.append(heading, remove);
    const fields = document.createElement('div');
    fields.className = 'post-fields';
    const title = field('Title', post.title);
    title.input.addEventListener('input', () => { heading.textContent = title.input.value || 'New post'; });
    fields.append(title.wrap, field('Category', post.category || 'Travel Tips').wrap,
      field('Publish date', post.date || new Date().toISOString().slice(0, 10), { type: 'date' }).wrap,
      field('Image URL (optional)', post.image || '', { type: 'url', placeholder: 'https://…' }).wrap,
      field('Short summary', post.excerpt || '', { multiline: true, wide: true }).wrap,
      field('Post text', post.content || '', { multiline: true, wide: true }).wrap);
    card.append(top, fields);
    root.append(card);
  });
}

function collectContent() {
  const vehicles = [...document.querySelectorAll('.vehicle-card')].map((card, index) => {
    const original = currentContent.vehicles[index];
    const inputs = card.querySelectorAll('input');
    return { ...original, rate: Number(inputs[0].value), image: inputs[1].value.trim() };
  });
  const packages = [...document.querySelectorAll('.package-card')].map((card, index) => ({
    ...currentContent.packages[index], fare: card.querySelector('input').value.trim()
  }));
  const routeFares = currentContent.routeFares.map(route => ({ ...route, fares: { ...route.fares } }));
  document.querySelectorAll('#route-fares-editor input[data-route-id]').forEach(input => {
    const route = routeFares.find(item => item.id === input.dataset.routeId);
    if (route) route.fares[input.dataset.vehicleId] = Number(input.value);
  });
  const posts = [...document.querySelectorAll('.post-card')].map((card, index) => {
    const original = currentContent.posts[Number(card.dataset.index)];
    const inputs = card.querySelectorAll('input, textarea');
    return { ...(original || {}), title: inputs[0].value.trim(), category: inputs[1].value.trim(), date: inputs[2].value,
      image: inputs[3].value.trim(), excerpt: inputs[4].value.trim(), content: inputs[5].value.trim() };
  }).filter(post => !post._removed);
  return { vehicles, packages, routeFares, posts };
}

let currentContent = null;
async function hydrateDefaultPosts(content) {
  if (content.postsManaged || content.posts.length) return content;
  try {
    const response = await fetch('blog-posts.json', { cache: 'no-store' });
    if (response.ok) content.posts = await response.json();
  } catch { /* Posts can be added manually if the static list is unavailable. */ }
  return content;
}

function setState(hasDraft, data) {
  statePill.textContent = hasDraft ? 'Draft saved' : 'Live version';
  statePill.className = `state-pill ${hasDraft ? 'draft' : 'live'}`;
  publishTime.textContent = data.publishedAt ? `Last published ${new Date(data.publishedAt).toLocaleString()}` : 'Not published yet';
  document.getElementById('discard-draft').disabled = !hasDraft;
}

async function loadContent(usePublished = false) {
  const data = await api('/api/admin/content');
  publishedContent = data.published;
  hasSavedDraft = data.hasDraft;
  currentContent = structuredClone(usePublished ? data.published : data.draft);
  currentContent = await hydrateDefaultPosts(currentContent);
  renderVehicles(currentContent.vehicles);
  renderRouteFares(currentContent.routeFares || [], currentContent.vehicles);
  renderPackages(currentContent.packages);
  renderPosts(currentContent.posts);
  setState(data.hasDraft, data);
}

loginForm.addEventListener('submit', async event => {
  event.preventDefault();
  showMessage(loginMessage, 'Signing in…');
  try {
    await api('/api/admin/session', { method: 'POST', body: JSON.stringify({ password: document.getElementById('admin-password').value }) });
    document.getElementById('admin-password').value = '';
    showEditor();
    await loadContent();
  } catch (error) { showMessage(loginMessage, error.message, 'error'); }
});

logoutButton.addEventListener('click', async () => {
  try { await api('/api/admin/session', { method: 'DELETE' }); } catch { /* Clear the form even if the network is unavailable. */ }
  showLogin();
});

document.getElementById('save-draft').addEventListener('click', async () => {
  showMessage(editorMessage, 'Saving draft…');
  try {
    await api('/api/admin/content', { method: 'PUT', body: JSON.stringify(collectContent()) });
    await loadContent();
    showMessage(editorMessage, 'Draft saved. The public site is unchanged until you publish.', 'success');
  } catch (error) { showMessage(editorMessage, error.message, 'error'); }
});

document.getElementById('publish-draft').addEventListener('click', async () => {
  if (!window.confirm('Publish these changes to the live website now?')) return;
  showMessage(editorMessage, 'Saving and publishing…');
  try {
    await api('/api/admin/content', { method: 'PUT', body: JSON.stringify(collectContent()) });
    await api('/api/admin/publish', { method: 'POST', body: '{}' });
    await loadContent(true);
    showMessage(editorMessage, 'Published. The live website is updated.', 'success');
  } catch (error) { showMessage(editorMessage, error.message, 'error'); }
});

document.getElementById('discard-draft').addEventListener('click', async () => {
  if (!hasSavedDraft || !window.confirm('Discard the saved draft and return to the live version?')) return;
  try {
    await api('/api/admin/content', { method: 'DELETE' });
    await loadContent(true);
    showMessage(editorMessage, 'Saved draft discarded.', 'success');
  } catch (error) { showMessage(editorMessage, error.message, 'error'); }
});

document.getElementById('view-published').addEventListener('click', async () => {
  try { await loadContent(true); showMessage(editorMessage, 'Loaded the current live version into the editor.'); }
  catch (error) { showMessage(editorMessage, error.message, 'error'); }
});

document.getElementById('add-post').addEventListener('click', () => {
  const posts = collectContent().posts;
  posts.push({ id: `post-${crypto.randomUUID()}`, title: '', category: 'Travel Tips', date: new Date().toISOString().slice(0, 10), image: '', excerpt: '', content: '', tags: [] });
  currentContent.posts = posts;
  renderPosts(posts);
  document.getElementById('posts-editor').lastElementChild?.scrollIntoView({ behavior: 'smooth', block: 'center' });
});

(async () => {
  try {
    const status = await api('/api/admin/session');
    if (status.authenticated) { showEditor(); await loadContent(); }
  } catch (error) { showMessage(loginMessage, error.message, 'error'); }
})();
