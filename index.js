const http = require('http');
const port = process.env.PORT || 3000;

const server = http.createServer((req, res) => {
  res.setHeader('Content-Type', 'application/json');

  if (req.url === '/' && req.method === 'GET') {
    res.statusCode = 200;
    res.end(JSON.stringify({ message: 'Welcome to Node.js!' }));
  } else if (req.url === '/about' && req.method === 'GET') {
    res.statusCode = 200;
    res.end(JSON.stringify({ message: 'This is the about page.' }));
  } else if (req.url === '/time' && req.method === 'GET') {
    res.statusCode = 200;
    res.end(JSON.stringify({ serverTime: new Date().toISOString() }));
  } else {
    res.statusCode = 404;
    res.end(JSON.stringify({ error: 'Page not found' }));
  }
});

server.listen(port, () => {
  console.log(`Server running at http://localhost:${port}/`);
});
