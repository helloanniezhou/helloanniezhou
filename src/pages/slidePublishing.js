// GitHub's Contents API uses the file SHA to reject writes to an outdated revision.
export async function publishSlideFields(slug, changes, token) {
  const url = 'https://api.github.com/repos/helloanniezhou/helloanniezhou/contents/src/content/projects/' + encodeURIComponent(slug) + '.json';
  const headers = { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json' };
  for (let attempt = 0; attempt < 3; attempt++) {
    const read = await fetch(url + '?ref=main', { headers, cache: 'no-store' });
    if (!read.ok) throw new Error('GitHub read failed (' + read.status + ')');
    const { content, sha } = await read.json();
    const bytes = Uint8Array.from(atob(content), char => char.charCodeAt(0));
    const doc = JSON.parse(new TextDecoder().decode(bytes));
    for (const [id, fields] of Object.entries(changes)) {
      const slide = doc.slides?.find(item => item.id === id);
      if (!slide) throw new Error('Slide is missing from the published source');
      for (const [key, value] of Object.entries(fields)) {
        const choice = /^choice-(\d+)-(title|body)$/.exec(key);
        const link = /^link-(\d+)$/.exec(key);
        if (key === 'mediaWidth' || key.startsWith('color/') || key.startsWith('level/')) {
          (slide.appearance ??= {})[key] = value;
        } else if (choice) slide.choices[Number(choice[1])][choice[2]] = value;
        else if (link) slide.links[Number(link[1])].label = value;
        else if (['title','body','role','label','quote','credit'].includes(key)) slide[key] = value;
      }
    }
    const updated = new TextEncoder().encode(JSON.stringify(doc, null, 2) + '\n');
    const encoded = btoa(Array.from(updated, byte => String.fromCharCode(byte)).join(''));
    if (encoded === content.replace(/\s/g, '')) return;
    const write = await fetch(url, { method: 'PUT', headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ branch: 'main', sha, content: encoded, message: 'Update ' + slug + ' slide copy' }) });
    if (write.ok) return;
    if (write.status !== 409) throw new Error('GitHub save failed (' + write.status + ')');
  }
  throw new Error('The source changed during saving. Retry to publish.');
}
