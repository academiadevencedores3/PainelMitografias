const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3010;
const baseDir = __dirname;

const mimeTypes = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

function serveFile(filePath, res) {
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('404 Not Found');
      return;
    }
    const ext = path.extname(filePath);
    res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
    res.end(data);
  });
}

const server = http.createServer((req, res) => {
  try {
    const urlPath = req.url.split('?')[0];
    let filePath = path.join(baseDir, urlPath);

    if (urlPath === '/' || !path.extname(urlPath)) {
      filePath = path.join(baseDir, 'index.html');
      return serveFile(filePath, res);
    }

    // Previne path traversal
    const resolvedPath = path.resolve(filePath);
    if (!resolvedPath.startsWith(baseDir)) {
      res.writeHead(403, { 'Content-Type': 'text/plain' });
      return res.end('403 Forbidden');
    }

    fs.stat(resolvedPath, (err, stats) => {
      if (err || !stats.isFile()) {
        // Fallback para SPA
        return serveFile(path.join(baseDir, 'index.html'), res);
      }
      serveFile(resolvedPath, res);
    });
  } catch (e) {
    res.writeHead(500, { 'Content-Type': 'text/plain' });
    res.end('500 Internal Server Error');
  }
});

server.listen(PORT, () => {
  console.log(`Painel rodando em http://localhost:${PORT}`);
});