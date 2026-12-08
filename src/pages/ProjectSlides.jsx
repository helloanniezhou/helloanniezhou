import React, { useEffect, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { getProjectDoc } from "../content/projects";
import "./ProjectSlides.css";
import { publishSlideFields } from "./slidePublishing";

export default function ProjectSlides() {
  const { slug } = useParams();
  const slides = getProjectDoc(slug)?.slides;
  const [index, setIndex] = useState(0);
  const [editing, setEditing] = useState(false);
  const draftKey = 'slide-edits/' + slug;
  const [revisions, setRevisions] = useState({});
  const [status, setStatus] = useState('');
  const [credentialOpen, setCredentialOpen] = useState(false);
  const [selected, setSelected] = useState({ index: 0, key: 'title' });
  const token = useRef('');
  const pending = useRef({});
  const timer = useRef();
  const busy = useRef(false);
  function storeDraft() {
    try {
      if (Object.keys(pending.current).length) localStorage.setItem(draftKey, JSON.stringify(pending.current));
      else localStorage.removeItem(draftKey);
    } catch { /* In-memory changes can still publish. */ }
  }
  async function save() {
    clearTimeout(timer.current);
    if (busy.current || !Object.keys(pending.current).length) return;
    busy.current = true;
    try {
      while (Object.keys(pending.current).length) {
        const batch = pending.current;
        setStatus('Saving…');
        await publishSlideFields(slug, batch, token.current);
        const remaining = {};
        for (const [id, fields] of Object.entries(pending.current)) {
          for (const [key, value] of Object.entries(fields)) {
            if (batch[id]?.[key] !== value) (remaining[id] ??= {})[key] = value;
          }
        }
        pending.current = remaining;
        storeDraft();
      }
      setStatus('Saved · deployment queued');
    } catch (error) { setStatus(error.message + ' · edits pending'); }
    finally { busy.current = false; }
  }
  function startEditing() {
    if (!token.current) { setCredentialOpen(true); return; }
    try { pending.current = JSON.parse(localStorage.getItem(draftKey)) || pending.current; } catch {}
    setRevisions(previous => ({ ...previous, ...pending.current }));
    setEditing(true);
    setCredentialOpen(false);
    save();
  }
  const count = slides?.length ?? 0;
  useEffect(() => {
    const navigate = (event) => {
      if (event.target instanceof HTMLTextAreaElement || event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement) return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const step = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[event.key];
      if (!step) return;
      event.preventDefault();
      setIndex(i => Math.max(0, Math.min(count - 1, i + step)));
    };
    window.addEventListener("keydown", navigate);
    return () => window.removeEventListener("keydown", navigate);
  }, [count]);
  if (!count) return <Navigate to={`/projects/${slug}`} replace />;
  const slide = slides[index];
  const activeKey = selected.index === index ? selected.key : 'title';
  function setting(key, fallback) {
    return revisions[slide.id]?.[key] ?? slide.appearance?.[key] ?? fallback;
  }
  function change(key, value) {
    setRevisions(prev => ({ ...prev, [slide.id]: { ...prev[slide.id], [key]: value } }));
    pending.current = { ...pending.current, [slide.id]: { ...pending.current[slide.id], [key]: value } };
    storeDraft();
    setStatus('Changes pending…');
    clearTimeout(timer.current);
    timer.current = setTimeout(save, 1500);
  }
  function field(key, original, label) {
    const value = revisions[slide.id]?.[key] ?? original;
    const style = { color: setting('color/' + key, undefined) };
    const level = setting('level/' + key, '');
    if (!editing) return <span data-level={level} style={style}>{value}</span>;
    return <textarea aria-label={label} data-level={level} style={style} value={value} rows={1}
      onFocus={() => setSelected({ index, key })} onChange={event => change(key, event.target.value)} />;
  }
  const mediaStyle = { width: setting('mediaWidth', 100) + '%', justifySelf: 'center' };
  function onSlideClick(event) {
    if (editing || event.target.closest("a, button, details") || window.getSelection()?.toString()) return;
    const step = event.clientX < window.innerWidth / 2 ? -1 : 1;
    setIndex(i => Math.max(0, Math.min(count - 1, i + step)));
  }
  return (
    <main className="project-slides" aria-label="Project presentation">
      {editing && <div className="slide-editor-bar" aria-label="Slide editor">
        <span>Editing</span>
        <select aria-label="Selected text hierarchy" value={setting('level/' + activeKey, '')} onChange={e => change('level/' + activeKey, e.target.value)}>
          <option value="">Default hierarchy</option>{['Title', 'Heading', 'Body', 'Caption'].map(level => <option key={level}>{level}</option>)}
        </select>
        <label>Color <input type="color" value={setting('color/' + activeKey, activeKey === 'label' ? '#0000ff' : '#202026')} onChange={e => change('color/' + activeKey, e.target.value)} /></label>
        {(slide.video || slide.image) && <label>Image size <input type="range" min="30" max="100" value={setting('mediaWidth', 100)} onChange={e => change('mediaWidth', Number(e.target.value))} /> {setting('mediaWidth', 100)}%</label>}
        <small role="status">{status}</small>
        <button onClick={() => { save(); setEditing(false); }}>Done</button>
      </div>}
      <header><span>Annie Zhou</span><Link to={`/projects/${slug}`}>{revisions[slides[0].id]?.title ?? slides[0].title}</Link></header>
      <section key={index} className={'slide-stage' + (index === 0 ? ' slide-cover' : '')} onClick={onSlideClick} aria-label={`Slide ${index + 1} of ${count}`}>
        <div className="slide-copy">
          <span className="slide-label">{field('label', slide.label, 'Label')}</span>
          <h1>{field('title', slide.title, 'Title')}</h1>
          {slide.body && <p>{field('body', slide.body, 'Body')}</p>}
          {slide.role && <strong>{field('role', slide.role, 'Role')}</strong>}
          {slide.links?.map((link, i) => editing ? <div key={link.url}>{field('link-' + i, link.label, 'Link text')}</div> : <a key={link.url} href={link.url} target="_blank" rel="noreferrer">{field('link-' + i, link.label, 'Link text')}</a>)}
        </div>
        {slide.video ? <video style={mediaStyle} src={slide.video} poster={slide.poster} autoPlay muted loop playsInline /> :
          slide.image && <img style={mediaStyle} src={slide.image} alt={slide.alt} />}
        {slide.choices && <div>{slide.choices.map((choice, i) => <div key={i}><h2>{field('choice-' + i + '-title', choice.title, 'Option title')}</h2><p>{field('choice-' + i + '-body', choice.body, 'Option body')}</p></div>)}</div>}
        {slide.quote && <figure><blockquote>{field('quote', slide.quote, 'Quote')}</blockquote><figcaption>{field('credit', slide.credit, 'Credit')}</figcaption></figure>}
      </section>
      <footer><Link to={`/projects/${slug}`}>Back to project</Link><div className="slide-edit-controls">{!editing && status && <small role="status">{status}</small>}
        {status.endsWith('edits pending') && <button onClick={() => setCredentialOpen(true)}>Reconnect</button>}
        {credentialOpen && <form className="slide-publish-login" onSubmit={event => {
          event.preventDefault(); token.current = event.currentTarget.elements.token.value.trim(); startEditing();
        }}><label>GitHub token for publishing<input required name="token" type="password" autoComplete="off" autoFocus /></label>
        <small>Use a fine-grained token with Contents write access to helloanniezhou/helloanniezhou. Edits publish automatically.</small>
        <button>Start editing</button><button type="button" onClick={() => setCredentialOpen(false)}>Cancel</button></form>}{!editing && <button aria-pressed={editing} onClick={() => { if (editing) { save(); setEditing(false); } else startEditing(); }}>{editing ? 'Done' : 'Edit slides'}</button>}</div><nav aria-label="Slide navigation">
        <button aria-label="Previous slide" disabled={index === 0} onClick={() => setIndex(index - 1)}>←</button>
        <span aria-live="polite">{index + 1} / {count}</span>
        <button aria-label="Next slide" disabled={index === count - 1} onClick={() => setIndex(index + 1)}>→</button>
      </nav></footer>
    </main>
  );
}
