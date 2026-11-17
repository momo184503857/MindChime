import { randomBytes } from 'node:crypto';

export function creationDate() {
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(new Date());
}

export function createContentId(used = new Set()) {
  const date = creationDate().replaceAll('-', '');
  let id;
  do { id = `${date}-${randomBytes(4).toString('hex')}`; } while (used.has(id));
  used.add(id);
  return id;
}
