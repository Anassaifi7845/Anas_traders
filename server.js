const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;

const MIME_TYPES = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'text/javascript',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
    // Handle POST request for quotes
    if (req.method === 'POST' && req.url === '/api/quote') {
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });
        req.on('end', () => {
            try {
                const data = JSON.parse(body);
                // Clean input for CSV (replace quotes with double quotes)
                const clean = (str) => String(str || '').replace(/"/g, '""');
                const csvLine = `"${clean(data.name)}","${clean(data.phone)}","${clean(data.product)}","${clean(data.message)}"\n`;
                const csvPath = path.join(__dirname, 'quotes.csv');
                
                // Add header if file doesn't exist
                if (!fs.existsSync(csvPath)) {
                    fs.writeFileSync(csvPath, '"Name","Phone","Material Interest","Message"\n');
                }
                fs.appendFileSync(csvPath, csvLine);
                
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: true }));
            } catch (err) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Invalid data' }));
            }
        });
        return;
    }

    // Decode URI component to handle paths with spaces or special characters
    let decodedUrl = decodeURIComponent(req.url);
    
    // Resolve file path relative to current directory
    let filePath = path.join(__dirname, decodedUrl === '/' ? 'index.html' : decodedUrl);

    // Get file extension
    const extname = String(path.extname(filePath)).toLowerCase();
    const contentType = MIME_TYPES[extname] || 'application/octet-stream';

    fs.readFile(filePath, (error, content) => {
        if (error) {
            if (error.code === 'ENOENT') {
                res.writeHead(404, { 'Content-Type': 'text/html' });
                res.end('<h1>404 Not Found</h1>', 'utf-8');
            } else {
                res.writeHead(500);
                res.end(`Server Error: ${error.code}\n`);
            }
        } else {
            res.writeHead(200, { 
                'Content-Type': contentType,
                'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
                'Pragma': 'no-cache',
                'Expires': '0'
            });
            res.end(content, 'utf-8');
        }
    });
});

server.listen(PORT, () => {
    console.log(`=========================================`);
    console.log(`ANAS TRADERS LOCAL WEB SERVER`);
    console.log(`Server is running at: http://localhost:${PORT}/`);
    console.log(`Press Ctrl+C to stop.`);
    console.log(`=========================================`);
});
