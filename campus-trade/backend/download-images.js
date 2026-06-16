/**
 * 从 Wikimedia Commons 下载商品配图
 * 运行: node download-images.js
 */
const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');

const IMAGES_DIR = path.join(__dirname, '..', 'miniprogram', 'images', 'products');

// 15件商品对应的搜索词
const PRODUCTS = [
  { id: 1,  search: 'iPhone 15 Pro smartphone', filename: 'iphone15.jpg' },
  { id: 2,  search: 'iPad Air M2 tablet', filename: 'ipad-air.jpg' },
  { id: 3,  search: 'Sony WH-1000XM5 headphones', filename: 'sony-headphones.jpg' },
  { id: 4,  search: 'data structure textbook C language', filename: 'data-structure-book.jpg' },
  { id: 5,  search: 'advanced mathematics textbook', filename: 'math-book.jpg' },
  { id: 6,  search: 'graduate exam mathematics book', filename: 'exam-book.jpg' },
  { id: 7,  search: 'LED desk lamp student', filename: 'desk-lamp.jpg' },
  { id: 8,  search: 'humidifier home appliance', filename: 'humidifier.jpg' },
  { id: 9,  search: 'electric cooking pot mini', filename: 'cooking-pot.jpg' },
  { id: 10, search: 'Nike Air Force 1 white sneakers', filename: 'nike-shoes.jpg' },
  { id: 11, search: 'black down jacket winter coat', filename: 'down-jacket.jpg' },
  { id: 12, search: 'badminton racket Yonex', filename: 'badminton.jpg' },
  { id: 13, search: 'adjustable dumbbell fitness', filename: 'dumbbell.jpg' },
  { id: 14, search: 'acoustic guitar Kama', filename: 'guitar.jpg' },
  { id: 15, search: 'mechanical keyboard IKBC', filename: 'keyboard.jpg' },
];

// Fallback: 使用 picsum 生成基于种子的固定图片
function fallbackUrl(filename, seed) {
  return `https://picsum.photos/seed/${seed}/400/400`;
}

// 搜索 Wikimedia Commons
function searchCommons(query) {
  return new Promise((resolve, reject) => {
    const url = `https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&srnamespace=6&format=json&srlimit=3`;
    https.get(url, { headers: { 'User-Agent': 'CampusTrade/1.0' } }, (res) => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        try {
          const r = JSON.parse(data);
          resolve((r.query?.search || []).map(s => s.title));
        } catch (e) { reject(e); }
      });
    }).on('error', reject);
  });
}

// 获取文件URL (500px缩略图)
function getFileUrl(title) {
  return new Promise((resolve, reject) => {
    const url = `https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent(title)}&prop=imageinfo&iiprop=url&iiurlwidth=500&format=json`;
    https.get(url, { headers: { 'User-Agent': 'CampusTrade/1.0' } }, (res) => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        try {
          const r = JSON.parse(data);
          const pages = r.query?.pages || {};
          for (const p of Object.values(pages)) {
            const info = p.imageinfo?.[0];
            if (info?.thumburl) {
              resolve(info.thumburl);
              return;
            }
          }
          resolve(null);
        } catch (e) { reject(e); }
      });
    }).on('error', reject);
  });
}

// 下载文件
function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith('https') ? https : http;
    protocol.get(url, { headers: { 'User-Agent': 'CampusTrade/1.0' } }, (res) => {
      // 处理重定向
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        downloadFile(res.headers.location, dest).then(resolve).catch(reject);
        return;
      }
      if (res.statusCode !== 200) {
        reject(new Error(`HTTP ${res.statusCode}`));
        return;
      }
      const file = fs.createWriteStream(dest);
      res.pipe(file);
      file.on('finish', () => { file.close(); resolve(true); });
      file.on('error', reject);
    }).on('error', reject);
  });
}

async function main() {
  // 确保目录存在
  if (!fs.existsSync(IMAGES_DIR)) {
    fs.mkdirSync(IMAGES_DIR, { recursive: true });
  }

  let success = 0, failed = 0;

  for (const product of PRODUCTS) {
    const dest = path.join(IMAGES_DIR, product.filename);

    // 跳过已存在的
    if (fs.existsSync(dest) && fs.statSync(dest).size > 1000) {
      console.log(`⏭️  [${product.id}] ${product.filename} (已存在)`);
      success++;
      continue;
    }

    console.log(`🔍 [${product.id}] 搜索: ${product.search}`);

    try {
      // 1. 搜索
      const titles = await searchCommons(product.search);
      if (titles.length === 0) {
        console.log(`  ⚠️  未找到匹配图片，使用 fallback`);
        await downloadFile(fallbackUrl(product.filename, product.search), dest);
        success++;
        continue;
      }

      // 2. 获取URL
      let url = null;
      for (const title of titles) {
        // 跳过 SVG（可能不是照片）
        if (title.toLowerCase().endsWith('.svg')) continue;
        url = await getFileUrl(title);
        if (url) break;
      }

      if (!url) {
        console.log(`  ⚠️  无法获取URL，使用 fallback`);
        await downloadFile(fallbackUrl(product.filename, product.search), dest);
        success++;
        continue;
      }

      // 3. 下载
      console.log(`  📥 下载: ${url.substring(0, 60)}...`);
      await downloadFile(url, dest);
      const size = (fs.statSync(dest).size / 1024).toFixed(1);
      console.log(`  ✅ [${product.id}] ${product.filename} (${size} KB)`);
      success++;

    } catch (err) {
      console.log(`  ❌ 失败: ${err.message}，使用 fallback`);
      try {
        await downloadFile(fallbackUrl(product.filename, product.search), dest);
        success++;
      } catch (e) {
        console.log(`  💀 彻底失败: ${e.message}`);
        failed++;
      }
    }

    // API限速：每次请求间隔200ms
    await new Promise(r => setTimeout(r, 200));
  }

  console.log('\n========================================');
  console.log(`  📸 下载完成: ${success} 成功 / ${failed} 失败`);
  console.log(`  📁 ${IMAGES_DIR}`);
  console.log('========================================');
}

main().catch(err => { console.error(err); process.exit(1); });
