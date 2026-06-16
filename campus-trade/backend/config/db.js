/**
 * 数据库配置 - SQLite (本地免安装)
 * 使用 sql.js (WebAssembly版SQLite) 兼容原 mysql2 调用接口
 * 数据库文件存储在 backend/data/campus_trade.db
 */
const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DB_DIR = path.join(__dirname, '..', 'data');
const DB_PATH = path.join(DB_DIR, 'campus_trade.db');

// SQL.js 实例缓存
let SQL = null;
let db = null;

/**
 * 确保数据目录存在
 */
function ensureDir() {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
}

/**
 * 持久化数据库到文件
 */
function saveToFile() {
  if (!db) return;
  ensureDir();
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

/**
 * 展开数组参数（SQLite不支持 MySQL 的数组自动展开）
 * 将 WHERE id IN (?) 且 params含数组 → WHERE id IN (?,?,?) 展开占位符
 */
function expandArrayParams(sql, params) {
  if (!params || !Array.isArray(params)) return { sql, params };

  let expandedSql = sql;
  const expandedParams = [];

  let paramIdx = 0;
  // 替换每个 ? 为对应的值，如果值是数组则展开
  expandedSql = expandedSql.replace(/\?/g, () => {
    const val = params[paramIdx++];
    if (Array.isArray(val)) {
      // 展开数组为多个 ?
      const placeholders = val.map(() => '?').join(',');
      expandedParams.push(...val);
      return placeholders;
    }
    expandedParams.push(val);
    return '?';
  });

  return { sql: expandedSql, params: expandedParams };
}

/**
 * 执行SQL查询，返回兼容 mysql2 的格式 `[rows]`
 * @param {string} sql - SQL语句
 * @param {Array} params - 参数数组
 * @returns {Promise<Array>} [rows] - 兼容 mysql2 的返回格式
 */
function query(sql, params = []) {
  return new Promise((resolve, reject) => {
    try {
      if (!db) {
        return reject(new Error('数据库未初始化'));
      }

      // 展开数组参数
      const { sql: finalSql, params: finalParams } = expandArrayParams(sql, params || []);

      const trimmedSql = finalSql.trim().toUpperCase();

      // 判断是否为查询语句
      const isSelect = trimmedSql.startsWith('SELECT') ||
                       trimmedSql.startsWith('PRAGMA') ||
                       trimmedSql.startsWith('WITH');

      if (isSelect) {
        // SELECT: 用 prepared statement 逐行读取
        const stmt = db.prepare(finalSql);
        try {
          if (finalParams && finalParams.length > 0) {
            stmt.bind(finalParams);
          }

          const rows = [];
          while (stmt.step()) {
            rows.push(stmt.getAsObject());
          }
          resolve([rows]);
        } finally {
          stmt.free();
        }
      } else {
        // INSERT / UPDATE / DELETE / CREATE
        db.run(finalSql, finalParams || []);

        // 获取影响行数 / 插入ID
        const rowsAffected = db.getRowsModified();

        // 对于 INSERT，获取 last_insert_rowid
        let insertId = 0;
        if (trimmedSql.startsWith('INSERT')) {
          const result = db.exec('SELECT last_insert_rowid() as id');
          if (result.length > 0 && result[0].values.length > 0) {
            insertId = result[0].values[0][0];
          }
        }

        // 模拟 mysql2 的 result 对象
        const mockResult = {
          insertId,
          affectedRows: rowsAffected,
          changedRows: rowsAffected
        };

        resolve([mockResult]);
      }

      // 写操作后自动持久化
      if (!isSelect) {
        saveToFile();
      }
    } catch (err) {
      reject(err);
    }
  });
}

/**
 * 初始化数据库
 * 创建表结构并导入初始数据
 */
async function initDatabase() {
  ensureDir();

  // 初始化 SQL.js
  SQL = await initSqlJs();

  // 尝试从文件加载已有数据库
  if (fs.existsSync(DB_PATH)) {
    console.log('📂 加载已有数据库文件:', DB_PATH);
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    console.log('🆕 创建新数据库');
    db = new SQL.Database();
  }

  // 启用WAL模式和外键
  db.run('PRAGMA journal_mode=WAL');
  db.run('PRAGMA foreign_keys=ON');

  // 创建表结构
  const createTables = `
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
    );

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY,
      name VARCHAR(50) NOT NULL,
      icon VARCHAR(100) DEFAULT '',
      sort_order INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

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
    );

    CREATE TABLE IF NOT EXISTS favorites (
      id INTEGER PRIMARY KEY,
      user_id INTEGER NOT NULL,
      item_id INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE (user_id, item_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY,
      from_user_id INTEGER NOT NULL,
      to_user_id INTEGER NOT NULL,
      item_id INTEGER,
      content VARCHAR(500) NOT NULL,
      is_read INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (from_user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (to_user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `;

  db.run(createTables);

  // 插入默认分类（如果为空）
  const catCount = db.exec('SELECT COUNT(*) as cnt FROM categories');
  if (catCount.length > 0 && catCount[0].values[0][0] === 0) {
    const insertCats = `
      INSERT INTO categories (name, icon, sort_order) VALUES
      ('数码电子', '📱', 1),
      ('书籍教材', '📚', 2),
      ('生活用品', '🏠', 3),
      ('衣服鞋帽', '👔', 4),
      ('运动器材', '⚽', 5),
      ('其他', '📦', 6)
    `;
    db.run(insertCats);
    console.log('✅ 已插入默认分类数据');
  }

  saveToFile();
  console.log('✅ SQLite数据库初始化完成');
  console.log('📁 数据库文件:', DB_PATH);
}

// ============ 导出 ============

// 初始化数据库（异步）
const initPromise = initDatabase().catch(err => {
  console.error('❌ 数据库初始化失败:', err.message);
  process.exit(1);
});

// 导出 query 方法（兼容原 mysql2 pool.query 调用方式）
module.exports = {
  query: (sql, params) => {
    // 等待初始化完成后再执行查询
    return initPromise.then(() => query(sql, params));
  },
  // 暴露初始化Promise供外部await
  ready: initPromise,
  // 手动保存
  save: saveToFile
};
