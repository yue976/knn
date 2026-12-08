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

// 单文件版没有任何后端 API，彻底移除 fetch 调用，只保留本地检索分支
js = js.replace(
  /    if \(serverAiAvailable && results\.length\) \{[\s\S]*?\n    \} else \{\n      appendAssistantMessage\(composeLocalAnswer\(clean, results\), '本地检索'\);\n    \}/,
  "    appendAssistantMessage(composeLocalAnswer(clean, results), '本地检索');"
);
// checkAiMode 改为纯本地检测，不发起网络请求
js = js.replace(
  /async function checkAiMode\(\) \{[\s\S]*?\n\}/,
  "async function checkAiMode() {\n  serverAiAvailable = false;\n  $('#ai-mode-label').textContent = '本地可解释检索';\n}"
);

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
