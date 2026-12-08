import { createServer } from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import { extname } from 'node:path';

const publicFiles = new Set(['index.html', 'styles.css', 'game.js', 'data.js', 'icons.js']);
const assets = await readdir(new URL('./assets/', import.meta.url), { withFileTypes: true });
for (const asset of assets) {
  if (asset.isFile()) publicFiles.add('assets/' + asset.name);
}
const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.webp': 'image/webp',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8'
};
const port = Number(process.env.PORT || 3000);

createServer(async (request, response) => {
  if (!['GET', 'HEAD'].includes(request.method)) {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  const pathname = new URL(request.url, 'http://localhost').pathname;
  const file = pathname === '/' ? 'index.html' : pathname.slice(1);
  if (!publicFiles.has(file)) {
    response.writeHead(404).end();
    return;
  }
  try {
    const contents = await readFile(new URL(file, import.meta.url));
    response.writeHead(200, {
      'Content-Type': contentTypes[extname(file)],
      'Content-Length': contents.byteLength,
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff'
    });
    response.end(request.method === 'HEAD' ? undefined : contents);
  } catch {
    response.writeHead(500).end();
  }
}).listen(port, '0.0.0.0', () => {
  console.log('Craft & Conflict listening on port ' + port);
});
