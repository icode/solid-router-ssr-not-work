import {createServer} from 'http';
import {readFileSync} from 'fs';
import {fileURLToPath} from 'url';
import {dirname, join} from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// SSR导入期最小polyfill：仅 self 与存储，避免定义 window/document 影响 isServer 判断
if (typeof globalThis.self === 'undefined') globalThis.self = globalThis;
if (typeof globalThis.localStorage === 'undefined') {
  const store = new Map();
  globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? String(store.get(k)) : null),
    setItem: (k, v) => { store.set(k, String(v)); },
    removeItem: (k) => { store.delete(k); },
    clear: () => { store.clear(); },
    key: (i) => Array.from(store.keys())[i] ?? null,
    get length() { return store.size; }
  };
}
if (typeof globalThis.sessionStorage === 'undefined') {
  const store = new Map();
  globalThis.sessionStorage = {
    getItem: (k) => (store.has(k) ? String(store.get(k)) : null),
    setItem: (k, v) => { store.set(k, String(v)); },
    removeItem: (k) => { store.delete(k); },
    clear: () => { store.clear(); },
    key: (i) => Array.from(store.keys())[i] ?? null,
    get length() { return store.size; }
  };
}

// 读取构建产物中的资源信息
let cssAssets = [];
let jsAssets = [];

try {
    const indexHtml = readFileSync(join(__dirname, 'build/web/index.html'), 'utf-8');

    // 提取CSS链接
    const cssMatches = indexHtml.match(/<link[^>]*rel=\"stylesheet\"[^>]*href=\"([^\"]*)\"[^>]*>/g);
    if (cssMatches) {
        cssAssets = cssMatches.map(match => {
            const href = match.match(/href=\"([^\"]*)\"/)?.[1];
            return `<link rel=\"stylesheet\" crossorigin href=\"${href}\">`;
        });
    }

    // 提取JS脚本
    const jsMatches = indexHtml.match(/<script[^>]*src=\"([^\"]*)\"[^>]*>/g);
    if (jsMatches) {
        jsAssets = jsMatches.map(match => {
            const src = match.match(/src=\"([^\"]*)\"/)?.[1];
            const type = match.match(/type=\"([^\"]*)\"/)?.[1] || 'text/javascript';
            const crossorigin = match.includes('crossorigin') ? ' crossorigin' : '';
            return `<script type=\"${type}\"${crossorigin} src=\"${src}\"></script>`;
        });
    }

    console.log('[Node.js SSR] 资源加载成功:', {cssAssets, jsAssets});
} catch (error) {
    console.warn('[Node.js SSR] 资源加载失败，使用空资源:', error.message);
}

let ssrRenderer;
try {
    // 导入SSR渲染器
    const ssrModule = await import('./build/ssr/entry-server.js');
    ssrRenderer = ssrModule.default;
    console.log('[Node.js SSR] SSR渲染器加载成功');
} catch (error) {
    console.error('[Node.js SSR] SSR渲染器加载失败:', error);
    process.exit(1);
}

const server = createServer(async (req, res) => {
    try {
        const url = req.url || '/';

        console.log(`[Node.js SSR] 请求: ${url}`);

        // 处理静态资源
        if (url.startsWith('/assets/')) {
            const filePath = join(__dirname, 'build/web', url);
            try {
                const content = readFileSync(filePath);
                const ext = url.split('.').pop();
                const contentType = ext === 'js' ? 'application/javascript' :
                    ext === 'css' ? 'text/css' : 'text/plain';

                res.writeHead(200, {
                    'Content-Type': contentType,
                    'Content-Length': content.length
                });
                res.end(content);
                return;
            } catch (error) {
                console.error(`[Node.js SSR] 静态资源不存在: ${filePath}`);
                res.writeHead(404, {'Content-Type': 'text/plain'});
                res.end('Not Found');
                return;
            }
        }

        // 设置HTML响应类型
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });

        // 创建模拟的上下文对象
        const ctx = {
            url: () => url,
            assets: () => cssAssets,
            scripts: () => jsAssets,
            write: (chunk) => {
                res.write(chunk);
            },
            end: () => {
                res.end();
            },
        };

        // 调用SSR渲染器
        await ssrRenderer(ctx);

    } catch (error) {
        console.error('[Node.js SSR] 渲染错误:', error);
        res.writeHead(500, {'Content-Type': 'text/plain'});
        res.end('Internal Server Error: ' + error.message);
    }
});

const PORT = 3000;
server.listen(PORT, () => {
    console.log(`[Node.js SSR] 服务器启动在 http://localhost:${PORT}`);
});
