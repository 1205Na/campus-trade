/**
 * 数据填充脚本 - 创建数据库并写入15条示例商品
 * 运行: node seed.js
 */
const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'campus_trade.db');

async function seed() {
  // 确保目录存在
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  const SQL = await initSqlJs();
  const db = new SQL.Database();

  db.run('PRAGMA foreign_keys=ON');

  // ============ 建表 ============
  console.log('📦 创建数据库表结构...');

  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY,
      openid VARCHAR(100) UNIQUE NOT NULL,
      nickname VARCHAR(50) DEFAULT '微信用户',
      avatar_url VARCHAR(500) DEFAULT '',
      phone VARCHAR(20) DEFAULT '',
      school VARCHAR(50) DEFAULT '',
      gender INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY,
      name VARCHAR(50) NOT NULL,
      icon VARCHAR(100) DEFAULT '',
      sort_order INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS items (
      id INTEGER PRIMARY KEY,
      title VARCHAR(100) NOT NULL,
      description TEXT,
      price DECIMAL(10,2) NOT NULL,
      original_price DECIMAL(10,2),
      category_id INTEGER,
      user_id INTEGER NOT NULL,
      images VARCHAR(2000) DEFAULT '[]',
      condition INTEGER DEFAULT 1,
      status INTEGER DEFAULT 1,
      view_count INTEGER DEFAULT 0,
      location VARCHAR(100) DEFAULT '',
      contact_type INTEGER DEFAULT 1,
      contact_info VARCHAR(100) DEFAULT '',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS favorites (
      id INTEGER PRIMARY KEY,
      user_id INTEGER NOT NULL,
      item_id INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE (user_id, item_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE
    )
  `);

  console.log('✅ 表结构创建完成');

  // ============ 插入分类 ============
  const cats = [
    [1, '数码电子', '📱', 1],
    [2, '书籍教材', '📚', 2],
    [3, '生活用品', '🏠', 3],
    [4, '衣服鞋帽', '👔', 4],
    [5, '运动器材', '⚽', 5],
    [6, '其他', '📦', 6],
  ];
  const catStmt = db.prepare('INSERT INTO categories (id, name, icon, sort_order) VALUES (?, ?, ?, ?)');
  for (const c of cats) {
    catStmt.run(c);
  }
  catStmt.free();
  console.log('✅ 已插入6个分类');

  // ============ 插入用户 ============
  const users = [
    [1, 'wx_openid_001', '小明', '13800001111', '计算机与通信工程学院'],
    [2, 'wx_openid_002', '小红', '13800002222', '管理学院'],
    [3, 'wx_openid_003', '大四学长', '13800003333', '控制工程学院'],
    [4, 'wx_openid_004', '图书管理员', '13800004444', '语言学院'],
  ];
  const userStmt = db.prepare('INSERT INTO users (id, openid, nickname, phone, school) VALUES (?, ?, ?, ?, ?)');
  for (const u of users) {
    userStmt.run(u);
  }
  userStmt.free();
  console.log('✅ 已插入4个用户');

  // ============ 插入15条商品 ============
  // 图片放在 miniprogram/images/products/ 目录下
  // 替换为真实商品图：把图片放入该目录，命名为对应文件名即可
  const items = [
    // 数码电子 (cat 1), user 1
    [1, 'iPhone 15 Pro 256G 原色钛金属', '去年12月购入，国行正品，无拆无修，屏幕一直贴膜无划痕，电池健康度95%。配件齐全含原装充电线和包装盒。', 5999, 8999, 1, 1,
     '["/images/iphone1.jpg","/images/products/iphone15.jpg"]', 2, 1, '工学馆一楼大厅'],
    [2, 'iPad Air M2 11寸 深空灰', '今年3月京东购入，几乎全新。主要用来看论文做笔记，后来买了MacBook就闲置了。送原装保护壳。', 3599, 4799, 1, 1,
     '["/images/products/ipad-air.jpg","/images/placeholder.png"]', 1, 1, '图书馆三楼'],
    [3, '索尼 WH-1000XM5 降噪耳机 黑色', '618刚买的仅拆封试戴，头太大戴着夹头所以出掉。音质和降噪都是顶级，适合图书馆使用。', 1899, 2499, 1, 1,
     '["/images/products/sony-headphones.jpg","/images/placeholder.png"]', 1, 1, '校内面交'],

    // 书籍教材 (cat 2), user 2
    [4, '《数据结构》C语言版 清华大学出版社', '考研复习买的，基本全新没写过字。严蔚敏经典教材，计算机考研必备用书。', 15, 39, 2, 2,
     '["/images/products/data-structure-book.jpg","/images/placeholder.png"]', 2, 1, '图书馆门口'],
    [5, '《高等数学》同济第七版 上下册', '上学期买的二手书，里面有少量笔记但不影响阅读。课后习题有勾画重点。', 25, 68, 2, 2,
     '["/images/products/math-book.jpg","/images/placeholder.png"]', 3, 1, '6号楼自习室'],
    [6, '2025考研数学一复习全书 张宇', '考研上岸了出全套资料。张宇数学一全书+660题+真题解析，有标注和笔记。', 45, 128, 2, 2,
     '["/images/products/exam-book.jpg","/images/placeholder.png"]', 3, 1, '校内面交'],

    // 生活用品 (cat 3), user 3
    [7, '九成新LED护眼台灯', '宿舍用不到了，三档色温可调，无频闪不伤眼。带USB充电口可以给手机充电，非常实用。', 35, 89, 3, 3,
     '["/images/products/desk-lamp.jpg","/images/placeholder.png"]', 2, 1, '4号宿舍楼下'],
    [8, '大容量加湿器 3L 静音款', '冬天暖气房太干燥买的，夏天用不到了。3L大水箱用一整晚，超静音不影响睡眠。', 29, 79, 3, 3,
     '["/images/products/humidifier.jpg","/images/placeholder.png"]', 2, 1, '校内面交'],
    [9, '宿舍用小功率电煮锅 1.5L', '宿舍煮面煮粥神器，功率小不跳闸，带蒸笼可以蒸包子。毕业清仓，不粘涂层完好。', 20, 49, 3, 3,
     '["/images/products/cooking-pot.jpg","/images/placeholder.png"]', 3, 1, '7号宿舍楼'],

    // 衣服鞋帽 (cat 4), user 1
    [10, 'Nike Air Force 1 白色 42码', '双十一买的穿了一次发现买小了。正品有购买记录，鞋底几乎没磨损，鞋盒吊牌都在。', 399, 799, 4, 1,
     '["/images/products/nike-shoes.jpg","/images/placeholder.png"]', 2, 1, '体育馆门口'],
    [11, '冬季羽绒服 黑色中长款 L码', '去年冬天穿了一个月非常保暖。已干洗好可以直接穿，毕业了北方用不到转给学弟。', 129, 459, 4, 1,
     '["/images/products/down-jacket.jpg","/images/placeholder.png"]', 2, 1, '校内面交'],

    // 运动器材 (cat 5), user 4
    [12, '尤尼克斯羽毛球拍 NR-700 两只装', '体育课买的用了半学期。拍子无损伤，送6个羽毛球和手胶一卷。适合新手入门练习。', 88, 199, 5, 4,
     '["/images/products/badminton.jpg","/images/placeholder.png"]', 2, 1, '体育馆羽毛球场'],
    [13, '哑铃套装 可调节重量 20kg', '宿舍锻炼用的毕业带不走。含哑铃杆+铃片+连接杆可变杠铃。有点重量建议自取。', 55, 159, 5, 4,
     '["/images/products/dumbbell.jpg","/images/placeholder.png"]', 3, 1, '8号宿舍楼自取'],

    // 其他 (cat 6), user 4 / user 1
    [14, '吉他 卡马D1C 41寸 原木色', '学了一个月放弃了几乎全新。送吉他包、调音器、变调夹和两套备用琴弦。', 299, 599, 6, 4,
     '["/images/products/guitar.jpg","/images/placeholder.png"]', 2, 1, '校内面交'],
    [15, '机械键盘 IKBC C87 樱桃红轴', '程序员必备，樱桃原厂红轴手感一流。用了半年换了新的所以出掉，键帽已清洁消毒。', 129, 349, 6, 1,
     '["/images/products/keyboard.jpg","/images/placeholder.png"]', 2, 1, '工学馆'],
  ];

  const itemStmt = db.prepare(
    `INSERT INTO items (id, title, description, price, original_price, category_id, user_id,
     images, "condition", status, location)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  for (const item of items) {
    itemStmt.run(item);
  }
  itemStmt.free();
  console.log(`✅ 已插入${items.length}件商品`);

  // ============ 收藏关系 ============
  const favs = [
    [1, 4], [1, 7], [1, 10], [1, 12],
    [2, 1], [2, 5], [2, 13], [2, 15],
    [3, 2], [3, 8], [3, 14],
  ];
  const favStmt = db.prepare('INSERT INTO favorites (user_id, item_id) VALUES (?, ?)');
  for (const f of favs) {
    favStmt.run(f);
  }
  favStmt.free();
  console.log(`✅ 已插入${favs.length}条收藏`);

  // 批量更新view_count模拟浏览数据
  db.run('UPDATE items SET view_count = 156 WHERE id = 1');
  db.run('UPDATE items SET view_count = 89 WHERE id = 2');
  db.run('UPDATE items SET view_count = 234 WHERE id = 3');
  db.run('UPDATE items SET view_count = 67 WHERE id = 4');
  db.run('UPDATE items SET view_count = 112 WHERE id = 7');

  // 保存
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
  db.close();

  console.log('========================================');
  console.log('  🎉 数据填充完成！');
  console.log('  👤 4个用户 | 📱 15件商品 | ❤️ 11条收藏');
  console.log('  📁 ' + DB_PATH);
  console.log('========================================');
}

seed().catch(err => {
  console.error('❌ 填充失败:', err.message);
  process.exit(1);
});
