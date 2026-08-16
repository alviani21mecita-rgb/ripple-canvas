// Minimal static file server, so `index.html` can load `src/ripple.js` as a
// module. Browsers refuse module imports over file:// URLs.

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const ROOT = import.meta.dirname;
const PORT = Number(process.env.PORT) || 8000;

const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
};

const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, `http://localhost:${PORT}`);
  const relative = normalize(pathname === '/' ? 'index.html' : pathname.slice(1));

  // normalize() collapses `..`, so anything still climbing out is a traversal.
  if (relative.startsWith('..')) {
    response.writeHead(403).end('Forbidden');
    return;
  }

  try {
    const body = await readFile(join(ROOT, relative));
    const type = CONTENT_TYPES[extname(relative)] || 'application/octet-stream';

    response.writeHead(200, { 'content-type': type }).end(body);
  } catch {
    response.writeHead(404).end('Not found');
  }
});

server.listen(PORT, () => {
  console.log(`ripple-canvas running at http://localhost:${PORT}`);
});
