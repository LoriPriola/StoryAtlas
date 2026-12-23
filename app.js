'use strict';

const STORAGE_KEY = 'storyatlas.workspace.v1';
const TYPES = {
  characters: { label: 'Character', plural: 'Characters', description: 'Build a cast with goals, histories, and important dates.', fields: [
    { key: 'name', label: 'Name', required: true }, { key: 'role', label: 'Role or archetype' },
    { key: 'goals', label: 'Goals and motivations', type: 'textarea' }, { key: 'history', label: 'History and notes', type: 'textarea' },
    { key: 'birthDate', label: 'Birth date (optional)', type: 'date' }, { key: 'deathDate', label: 'Death date (optional)', type: 'date' }
  ] },
  relationships: { label: 'Relationship', plural: 'Relationships & family', description: 'Connect two characters. Use a family relationship to sketch a family tree.', fields: [
    { key: 'from', label: 'Character A', type: 'character', required: true }, { key: 'to', label: 'Character B', type: 'character', required: true },
    { key: 'kind', label: 'Relationship type', placeholder: 'e.g. sibling, mentor, rival', required: true }, { key: 'notes', label: 'Dynamic and notes', type: 'textarea' }
  ] },
  timeline: { label: 'Timeline event', plural: 'Timeline', description: 'Record dated events to keep chronology visible.', fields: [
    { key: 'date', label: 'Date', type: 'date', required: true }, { key: 'title', label: 'Event', required: true }, { key: 'description', label: 'What happened?', type: 'textarea' }
  ] },
  places: { label: 'Worldbuilding entry', plural: 'Worldbuilding', description: 'Collect locations, institutions, societies, and other setting details.', fields: [
    { key: 'name', label: 'Name', required: true }, { key: 'category', label: 'Category', placeholder: 'Location, institution, society…' }, { key: 'details', label: 'Description and notes', type: 'textarea' }
  ] },
  lore: { label: 'Lore note', plural: 'Lore & canon', description: 'Keep established facts and open questions in one place.', fields: [
    { key: 'title', label: 'Topic', required: true }, { key: 'category', label: 'Category', placeholder: 'Canon, question, rule…' }, { key: 'details', label: 'What is established?', type: 'textarea', required: true }
  ] },
  planner: { label: 'Story plan item', plural: 'Story planner', description: 'Outline chapters, arcs, and subplots without losing their status.', fields: [
    { key: 'chapter', label: 'Chapter or sequence', placeholder: 'e.g. Chapter 1' }, { key: 'title', label: 'Working title', required: true },
    { key: 'arc', label: 'Character arc or subplot' }, { key: 'status', label: 'Status', type: 'select', options: ['Idea', 'Planned', 'Drafting', 'Revised'] },
    { key: 'summary', label: 'Purpose and notes', type: 'textarea' }
  ] }
};

function emptyState() {
  return Object.fromEntries(Object.keys(TYPES).map((key) => [key, []]));
}
function validWorkspace(value) {
  return value && typeof value === 'object' && Object.keys(TYPES).every((key) => Array.isArray(value[key]) && value[key].every((item) => item && typeof item === 'object' && typeof item.id === 'string'));
}
function loadWorkspace() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyState();
    const value = JSON.parse(raw);
    return validWorkspace(value) ? value : emptyState();
  } catch (error) {
    console.error('Could not read the StoryAtlas workspace.', error);
    return emptyState();
  }
}
let data = loadWorkspace();
let activeView = 'home';
let noticeTimer;

function saveWorkspace() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error('Could not save the StoryAtlas workspace.', error);
    showNotice('Could not save. Your browser storage may be full; export a backup and remove unused data.', true);
    return false;
  }
}
function showNotice(message, isError = false) {
  const notice = document.getElementById('notice');
  notice.textContent = message;
  notice.classList.toggle('error', isError);
  notice.hidden = false;
  window.clearTimeout(noticeTimer);
  noticeTimer = window.setTimeout(() => { notice.hidden = true; }, 5000);
}
function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}
function text(value, fallback = '') { return value ? escapeHTML(value) : fallback; }
function id() { return globalThis.crypto?.randomUUID?.() ?? `sa-${Date.now()}-${Math.random().toString(36).slice(2)}`; }
function dateLabel(value) {
  if (!value) return '';
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.valueOf()) ? value : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(date);
}
function isValidISODate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value))) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}
function recordForm(type) {
  const config = TYPES[type];
  const fields = config.fields.map((field) => {
    const required = field.required ? ' required' : '';
    const common = `id="field-${field.key}" name="${field.key}"${required}`;
    let input;
    if (field.type === 'textarea') input = `<textarea ${common} rows="3"></textarea>`;
    else if (field.type === 'character') {
      const options = data.characters.map((character) => `<option value="${escapeHTML(character.id)}">${escapeHTML(character.name)}</option>`).join('');
      input = `<select ${common}><option value="">Choose a character</option>${options}</select>`;
    } else if (field.type === 'select') {
      input = `<select ${common}>${field.options.map((option) => `<option>${escapeHTML(option)}</option>`).join('')}</select>`;
    } else input = `<input ${common} type="${field.type === 'date' ? 'date' : 'text'}" placeholder="${escapeHTML(field.placeholder || '')}">`;
    return `<div class="field"><label for="field-${field.key}">${escapeHTML(field.label)}${field.required ? ' <span aria-hidden="true">*</span>' : ''}</label>${input}</div>`;
  }).join('');
  const disabled = type === 'relationships' && data.characters.length < 2 ? ' disabled' : '';
  return `<form class="card form-card" data-form="${type}"><h2>Add ${escapeHTML(config.label.toLowerCase())}</h2><p>${escapeHTML(config.description)}</p>${type === 'relationships' && data.characters.length < 2 ? '<p class="badge warn">Add at least two characters to link them.</p>' : ''}${fields}<button class="button button-primary form-submit" type="submit"${disabled}>Add to workspace</button></form>`;
}
function removeButton(type, record) {
  return `<button type="button" class="small-button" data-delete="${type}" data-id="${escapeHTML(record.id)}" aria-label="Delete ${escapeHTML(record.name || record.title || record.kind || 'item')}">Delete</button>`;
}
function recordCard(type, record) {
  let title = record.name || record.title || record.kind || 'Untitled';
  let meta = '';
  let body = '';
  if (type === 'characters') {
    meta = record.role || 'Character';
    body = [record.goals && `Goals: ${record.goals}`, record.history, record.birthDate && `Born: ${dateLabel(record.birthDate)}`, record.deathDate && `Died: ${dateLabel(record.deathDate)}`].filter(Boolean).join('\n');
  } else if (type === 'relationships') {
    const from = data.characters.find((item) => item.id === record.from)?.name || 'Missing character';
    const to = data.characters.find((item) => item.id === record.to)?.name || 'Missing character';
    title = `${from} · ${record.kind || 'relationship'} · ${to}`;
    meta = 'Relationship / family'; body = record.notes;
  } else if (type === 'timeline') {
    meta = `<span class="timeline-date">${text(dateLabel(record.date), 'No date')}</span>`; body = record.description;
  } else if (type === 'places') { meta = record.category || 'Worldbuilding'; body = record.details; }
  else if (type === 'lore') { meta = record.category || 'Lore note'; body = record.details; }
  else { meta = [record.chapter, record.arc].filter(Boolean).join(' · ') || 'Story plan'; body = record.summary; }
  const badge = type === 'planner' && record.status ? `<span class="badge">${escapeHTML(record.status)}</span>` : '';
  return `<article class="card record ${type === 'timeline' ? 'timeline-record' : ''}"><div class="record-top"><div><h3>${escapeHTML(title)}</h3><div class="record-meta">${meta.startsWith('<span') ? meta : escapeHTML(meta)}</div></div><div class="record-actions">${removeButton(type, record)}</div></div>${body ? `<p>${escapeHTML(body)}</p>` : ''}${badge}</article>`;
}
function renderCollection(type) {
  const config = TYPES[type];
  const records = type === 'timeline' ? [...data[type]].sort((a, b) => String(a.date || '').localeCompare(String(b.date || ''))) : data[type];
  const list = records.length ? records.map((record) => recordCard(type, record)).join('') : `<div class="empty"><strong>No ${escapeHTML(config.plural.toLowerCase())} yet</strong>Add your first entry using the form.</div>`;
  return `<div class="page-heading"><div><p class="eyebrow">YOUR WORLD</p><h1>${escapeHTML(config.plural)}</h1><p>${escapeHTML(config.description)}</p></div></div><div class="content-grid">${recordForm(type)}<div><div class="list-header"><h2>${escapeHTML(config.plural)}</h2><span class="count">${records.length} ${records.length === 1 ? 'entry' : 'entries'}</span></div><div class="record-list">${list}</div></div></div>`;
}
function runChecks() {
  const issues = [];
  const seenNames = new Map();
  data.characters.forEach((character) => {
    const name = String(character.name || '').trim().toLocaleLowerCase();
    if (name && seenNames.has(name)) issues.push(`Duplicate character name: “${character.name}”.`);
    else if (name) seenNames.set(name, character.id);
    if (character.birthDate && !isValidISODate(character.birthDate)) issues.push(`${character.name || 'A character'} has an invalid birth date.`);
    if (character.deathDate && !isValidISODate(character.deathDate)) issues.push(`${character.name || 'A character'} has an invalid death date.`);
    if (isValidISODate(character.birthDate) && isValidISODate(character.deathDate) && character.birthDate > character.deathDate) issues.push(`${character.name || 'A character'} has a birth date later than their death date.`);
  });
  data.relationships.forEach((relationship) => {
    const hasFrom = data.characters.some((character) => character.id === relationship.from);
    const hasTo = data.characters.some((character) => character.id === relationship.to);
    if (!hasFrom || !hasTo) issues.push(`Relationship “${relationship.kind || 'untitled'}” refers to a character that no longer exists.`);
    if (relationship.from && relationship.from === relationship.to) issues.push(`Relationship “${relationship.kind || 'untitled'}” links a character to themself.`);
  });
  data.timeline.forEach((event) => {
    if (!isValidISODate(event.date)) issues.push(`Timeline event “${event.title || 'untitled'}” has a missing or invalid date.`);
  });
  return issues;
}
function renderHome() {
  const counts = Object.entries(TYPES).map(([key, config]) => `<div class="card stat"><strong>${data[key].length}</strong><span>${escapeHTML(config.plural)}</span></div>`).slice(0, 4).join('');
  const checks = runChecks();
  const latest = [...data.timeline].sort((a, b) => String(a.date || '').localeCompare(String(b.date || ''))).slice(0, 3);
  const timelineSummary = latest.length ? latest.map((event) => `<div class="check-row"><span class="timeline-date">${text(dateLabel(event.date), 'Undated')}</span><span><strong>${text(event.title, 'Untitled event')}</strong>${event.description ? `<br>${escapeHTML(event.description)}` : ''}</span></div>`).join('') : '<div class="empty">Add timeline events to see your chronology here.</div>';
  return `<section class="card welcome"><p class="eyebrow">A CLEARER VIEW OF YOUR FICTIONAL UNIVERSE</p><h1>Every story world starts somewhere.</h1><p>Keep your cast, history, places, and plot threads in one calm workspace. This prototype saves locally in your browser, so your world stays yours.</p></section><div class="stats">${counts}</div><div class="home-grid"><section class="card section-card"><h2 class="section-title">Build your world</h2><p class="section-subtitle">Jump into a workspace and start adding the pieces of your universe.</p><div class="quick-links"><a class="quick-link" href="#characters" data-link="characters"><span>◉</span>Characters</a><a class="quick-link" href="#relationships" data-link="relationships"><span>⌘</span>Family &amp; relationships</a><a class="quick-link" href="#timeline" data-link="timeline"><span>◷</span>Timeline</a><a class="quick-link" href="#places" data-link="places"><span>⌖</span>Worldbuilding</a><a class="quick-link" href="#lore" data-link="lore"><span>▤</span>Lore &amp; canon</a><a class="quick-link" href="#planner" data-link="planner"><span>▦</span>Story planner</a></div></section><section class="card section-card"><h2 class="section-title">Continuity pulse</h2><p class="section-subtitle">${checks.length ? `${checks.length} item${checks.length === 1 ? '' : 's'} to review in your workspace.` : 'No structural issues detected in the records you have added.'}</p><div class="check-results">${checks.length ? checks.slice(0, 3).map((issue) => `<div class="check-row issue"><span class="check-icon">!</span>${escapeHTML(issue)}</div>`).join('') : '<div class="check-row"><span class="check-icon">✓</span>Relationships and dates look structurally consistent.</div>'}</div><p><a class="quick-link" href="#checks" data-link="checks">Review continuity checks →</a></p></section><section class="card section-card" style="grid-column:1/-1"><h2 class="section-title">Timeline at a glance</h2><p class="section-subtitle">Your earliest events, in chronological order.</p><div class="check-results">${timelineSummary}</div></section></div>`;
}
function renderChecks() {
  const issues = runChecks();
  const results = issues.length ? issues.map((issue) => `<div class="check-row issue"><span class="check-icon">!</span><span>${escapeHTML(issue)}</span></div>`).join('') : '<div class="check-row"><span class="check-icon">✓</span><span>No structural issues detected. Add characters, relationships, and dates for StoryAtlas to check. This simple checker does not analyze prose.</span></div>';
  return `<div class="page-heading"><div><p class="eyebrow">REVIEW YOUR NOTES</p><h1>Continuity check</h1><p>Simple checks can catch missing references and date mistakes. They cannot read or validate narrative prose.</p></div></div><section class="card section-card"><div class="check-results">${results}</div><p class="section-subtitle" style="margin:18px 0 0">Checks include duplicate character names, missing relationship references, self-relationships, and birth/death or timeline date issues.</p></section>`;
}
function render() {
  document.querySelectorAll('.view').forEach((section) => { section.hidden = section.id !== `view-${activeView}`; });
  document.querySelectorAll('.nav-item').forEach((button) => {
    const selected = button.dataset.view === activeView;
    button.classList.toggle('active', selected);
    if (selected) button.setAttribute('aria-current', 'page'); else button.removeAttribute('aria-current');
  });
  const target = document.getElementById(`view-${activeView}`);
  target.innerHTML = activeView === 'home' ? renderHome() : activeView === 'checks' ? renderChecks() : renderCollection(activeView);
}
function addRecord(type, form) {
  const values = Object.fromEntries(new FormData(form).entries());
  const record = { id: id(), ...values };
  data[type].push(record);
  if (saveWorkspace()) {
    render();
    showNotice(`${TYPES[type].label} added.`);
  }
}
function exportWorkspace() {
  const blob = new Blob([JSON.stringify({ format: 'storyatlas', version: 1, exportedAt: new Date().toISOString(), data }, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `storyatlas-backup-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
  showNotice('Workspace backup exported. Keep the file somewhere safe.');
}
async function importWorkspace(file) {
  try {
    const parsed = JSON.parse(await file.text());
    const candidate = parsed?.data ?? parsed;
    if (!validWorkspace(candidate)) throw new Error('The file does not contain all expected StoryAtlas collections.');
    data = Object.fromEntries(Object.keys(TYPES).map((key) => [key, candidate[key]]));
    if (saveWorkspace()) {
      render();
      showNotice('Workspace imported. Your current browser workspace was replaced.');
    }
  } catch (error) {
    console.error('Could not import StoryAtlas workspace.', error);
    showNotice(`Import failed: ${error.message || 'invalid JSON file'}`, true);
  }
}
document.getElementById('navigation').addEventListener('click', (event) => {
  const button = event.target.closest('[data-view]');
  if (!button) return;
  activeView = button.dataset.view;
  render();
  document.getElementById('main-content').focus({ preventScroll: true });
});
document.getElementById('main-content').addEventListener('click', (event) => {
  const link = event.target.closest('[data-link]');
  if (link) { event.preventDefault(); activeView = link.dataset.link; render(); document.getElementById('main-content').focus({ preventScroll: true }); return; }
  const button = event.target.closest('[data-delete]');
  if (!button) return;
  const { delete: type, id: recordId } = button.dataset;
  data[type] = data[type].filter((record) => record.id !== recordId);
  if (saveWorkspace()) { render(); showNotice('Entry deleted.'); }
});
document.getElementById('main-content').addEventListener('submit', (event) => {
  const form = event.target.closest('[data-form]');
  if (!form) return;
  event.preventDefault();
  addRecord(form.dataset.form, form);
});
document.getElementById('export-button').addEventListener('click', exportWorkspace);
document.getElementById('import-button').addEventListener('click', () => document.getElementById('import-file').click());
document.getElementById('import-file').addEventListener('change', (event) => {
  const file = event.target.files?.[0];
  if (file) importWorkspace(file);
  event.target.value = '';
});
window.addEventListener('storage', (event) => {
  if (event.key === STORAGE_KEY) { data = loadWorkspace(); render(); showNotice('Workspace updated in another tab.'); }
});
render();
