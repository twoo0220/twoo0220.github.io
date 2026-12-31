import { existsSync, readFileSync, writeFileSync } from 'node:fs';

export function collectPosts(modules, topics) {
  const ids = new Map();
  const slugs = new Map();
  const posts = [];
  for (const [path, {frontmatter: meta, Content}] of Object.entries(modules)) {
    const match = path.match(/^\.\.\/posts\/(ko|en)\/([^/]+)\/(\d{6})_(\d{4})(\d{2})(\d{2})\.md$/);
    if (!match) throw new Error(`Invalid post path: ${path}`);
    const [, lang, topic, id, year, month, day] = match;
    const date = `${year}-${month}-${day}`;
    const stamp = Date.parse(date);
    if (!Object.hasOwn(topics, topic) || id === '000000' || !Number.isFinite(stamp)
        || new Date(stamp).toISOString().slice(0,10) !== date) {
      throw new Error(`Invalid category, ID or date: ${path}`);
    }
    const {slug, title, cover} = meta;
    if (typeof title !== 'string' || !title.trim() || typeof slug !== 'string'
        || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
      throw new Error(`Invalid title or slug: ${path}`);
    }
    if (meta.timeKst !== undefined && (typeof meta.timeKst !== 'string' ||
        !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(meta.timeKst))) {
      throw new Error(`Invalid timeKst (expected HH:mm): ${path}`);
    }
    const previous = ids.get(id);
    if (previous && (previous.lang === lang || previous.slug !== slug ||
        previous.date !== date || previous.topic !== topic)) {
      throw new Error(`Duplicate ID or inconsistent translation: ${path}`);
    }
    if (slugs.has(slug) && slugs.get(slug) !== id) throw new Error(`Duplicate slug: ${slug}`);
    const post = {...meta, id, lang, topic, date, Content};
    if (cover) {
      if (!/^[\w-]+\.[a-z0-9]+$/i.test(cover)) throw new Error(`Invalid cover filename: ${path}`);
      post.cover = `/images/posts/${id}/${cover}`;
      if (!existsSync('public' + post.cover)) throw new Error(`Missing cover: ${post.cover}`);
    }
    ids.set(id, post);
    slugs.set(slug, id);
    posts.push(post);
  }
  return posts.sort((a,b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
}

export function writePostIndex(posts, topics) {
  const rows = new Map();
  for (const post of posts) {
    if (!rows.has(post.id)) rows.set(post.id, {});
    rows.get(post.id)[post.lang] = post;
  }
  const lines = [
    '# twoo 게시글 목록', '', '자동 생성 파일입니다. 수정은 src/posts에서 해 주세요.', '',
    '| ID | 작성일 | 분류 | 제목 | KO | EN |',
    '| --- | --- | --- | --- | --- | --- |'
  ];
  for (const [id, pair] of [...rows].sort(([a],[b]) => a.localeCompare(b))) {
    const {date, topic, title} = pair.ko ?? pair.en;
    const file = id + '_' + date.replaceAll('-', '') + '.md';
    const link = lang => pair[lang] ? `[열기](src/posts/${lang}/${topic}/${file})` : '—';
    const label = title.replaceAll('|', '&#124;').replace(/\s+/g, ' ');
    lines.push(`| ${id} | ${date} | ${topics[topic].ko} | ${label} | ${link('ko')} | ${link('en')} |`);
  }
  const output = lines.join('\n') + '\n';
  const filename = 'POST_INDEX.md';
  if (!existsSync(filename) || readFileSync(filename, 'utf8') !== output) {
    writeFileSync(filename, output);
  }
}
