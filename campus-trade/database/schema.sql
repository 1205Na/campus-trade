-- ============================================
-- 校园二手交易平台 - 数据库初始化脚本
-- 数据库名称: campus_trade
-- ============================================

-- 创建数据库
CREATE DATABASE IF NOT EXISTS campus_trade
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE campus_trade;

-- ============================================
-- 用户表
-- ============================================
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY COMMENT '用户ID',
  openid VARCHAR(100) UNIQUE NOT NULL COMMENT '微信openid',
  nickname VARCHAR(50) DEFAULT '微信用户' COMMENT '昵称',
  avatar_url VARCHAR(500) DEFAULT '' COMMENT '头像URL',
  phone VARCHAR(20) DEFAULT '' COMMENT '手机号',
  school VARCHAR(50) DEFAULT '' COMMENT '学校',
  gender TINYINT DEFAULT 0 COMMENT '性别: 0-未知 1-男 2-女',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- ============================================
-- 商品分类表
-- ============================================
CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY COMMENT '分类ID',
  name VARCHAR(50) NOT NULL COMMENT '分类名称',
  icon VARCHAR(100) DEFAULT '' COMMENT '图标',
  sort_order INT DEFAULT 0 COMMENT '排序序号',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商品分类表';

-- 插入默认分类
INSERT INTO categories (name, icon, sort_order) VALUES
  ('数码电子', '📱', 1),
  ('书籍教材', '📚', 2),
  ('生活用品', '🏠', 3),
  ('衣服鞋帽', '👔', 4),
  ('运动器材', '⚽', 5),
  ('其他', '📦', 6);

-- ============================================
-- 商品表
-- ============================================
CREATE TABLE IF NOT EXISTS items (
  id INT AUTO_INCREMENT PRIMARY KEY COMMENT '商品ID',
  title VARCHAR(100) NOT NULL COMMENT '商品标题',
  description TEXT COMMENT '商品描述',
  price DECIMAL(10, 2) NOT NULL COMMENT '售价',
  original_price DECIMAL(10, 2) DEFAULT NULL COMMENT '原价',
  category_id INT DEFAULT NULL COMMENT '分类ID',
  user_id INT NOT NULL COMMENT '发布者ID',
  images VARCHAR(2000) DEFAULT '[]' COMMENT '图片URL列表(JSON数组)',
  `condition` TINYINT DEFAULT 1 COMMENT '成色: 1-全新 2-几乎全新 3-有使用痕迹',
  status TINYINT DEFAULT 1 COMMENT '状态: 1-在售 2-已售 3-已下架',
  view_count INT DEFAULT 0 COMMENT '浏览次数',
  location VARCHAR(100) DEFAULT '' COMMENT '交易地点',
  contact_type TINYINT DEFAULT 1 COMMENT '联系方式: 1-微信 2-电话 3-QQ',
  contact_info VARCHAR(100) DEFAULT '' COMMENT '联系方式详情',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '发布时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX idx_category (category_id),
  INDEX idx_user (user_id),
  INDEX idx_status (status),
  INDEX idx_created (created_at),
  CONSTRAINT fk_item_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
  CONSTRAINT fk_item_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商品表';

-- ============================================
-- 收藏表
-- ============================================
CREATE TABLE IF NOT EXISTS favorites (
  id INT AUTO_INCREMENT PRIMARY KEY COMMENT '收藏ID',
  user_id INT NOT NULL COMMENT '用户ID',
  item_id INT NOT NULL COMMENT '商品ID',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '收藏时间',
  UNIQUE KEY unique_favorite (user_id, item_id),
  INDEX idx_user (user_id),
  INDEX idx_item (item_id),
  CONSTRAINT fk_fav_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_fav_item FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='收藏表';

-- ============================================
-- 消息/留言表
-- ============================================
CREATE TABLE IF NOT EXISTS messages (
  id INT AUTO_INCREMENT PRIMARY KEY COMMENT '消息ID',
  from_user_id INT NOT NULL COMMENT '发送者ID',
  to_user_id INT NOT NULL COMMENT '接收者ID',
  item_id INT DEFAULT NULL COMMENT '关联商品ID',
  content VARCHAR(500) NOT NULL COMMENT '消息内容',
  is_read TINYINT DEFAULT 0 COMMENT '是否已读: 0-未读 1-已读',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '发送时间',
  INDEX idx_from (from_user_id),
  INDEX idx_to (to_user_id),
  CONSTRAINT fk_msg_from FOREIGN KEY (from_user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_msg_to FOREIGN KEY (to_user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='消息表';
