import fs from 'node:fs';

const files = [
  'src/poems/grade7a.js', 'src/poems/grade7b.js',
  'src/poems/grade8a.js', 'src/poems/grade8b.js',
  'src/poems/grade9a.js', 'src/poems/grade9b.js',
  'src/poems/index.js', 'src/data.js', 'src/engine.js', 'src/app.js'
];

let js = '';
for (const file of files) {
  let src = fs.readFileSync(file, 'utf8');
  src = src.replace(/^import [^\n]*?;\s*$/gm, '');
  src = src.replace(/^export default /gm, '');
  src = src.replace(/^export /gm, '');
  js += `\n/* ==== ${file} ==== */\n${src}`;
}

// 单文件版在 file:// 下没有后端 API，直接走本地检索，避免无谓等待
js = js.replace('async function checkAiMode() {', 'async function checkAiMode() {\n  return; // 单文件离线模式');

let html = fs.readFileSync('index.html', 'utf8');
const css = fs.readFileSync('styles.css', 'utf8');

const analyticsTag = html.match(/<script async src="https:\/\/cdn\.jsdelivr\.net[^"]*"><\/script>/);
if (analyticsTag) html = html.replace(analyticsTag[0], '');

html = html.replace('<link rel="stylesheet" href="./styles.css">', () => `<style>\n${css}\n</style>`);
html = html.replace('<script type="module" src="./src/app.js"></script>', () => `<script>\n${js}\n</script>`);

fs.writeFileSync('文枢-单文件版.html', html);
console.log('生成：文枢-单文件版.html');
console.log('字节数：', Buffer.byteLength(html));
console.log('残留 module script：', html.includes('type="module"'));
console.log('残留外链：', (html.match(/(?:src|href)="https?:\/\/[^"]+/g) || []));
