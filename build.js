const fs = require('fs');
const path = require('path');

// 把 src/index.html 里的 font 引用换成 base64，产出一个不依赖外部文件的单文件版本
const ROOT = __dirname;
const SRC = path.join(ROOT, 'src', 'index.html');
const OUT_DIR = path.join(ROOT, 'dist');
const OUT = path.join(OUT_DIR, 'html-ppt.html');

let html = fs.readFileSync(SRC, 'utf8');
const fontDir = path.join(ROOT, 'src', 'fonts');
let embedded = 0;

if (fs.existsSync(fontDir)) {
  for (const file of fs.readdirSync(fontDir)) {
    if (!/\.woff2$/i.test(file)) continue;
    const base64 = fs.readFileSync(path.join(fontDir, file)).toString('base64');
    const before = html;
    html = html.split('fonts/' + file).join('data:font/woff2;base64,' + base64);
    if (before !== html) embedded += 1;
  }
}

if (/fonts\/[A-Za-z0-9_-]+\.woff2/.test(html)) {
  console.error('还有没内嵌的字体引用，检查 src/fonts 是否齐全');
  process.exit(1);
}

if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR);
fs.writeFileSync(OUT, html, 'utf8');
console.log('内嵌字体 ' + embedded + ' 个，写出 ' + OUT + '，' + (fs.statSync(OUT).size / 1048576).toFixed(2) + ' MB');