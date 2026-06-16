# 🎓 校园二手交易平台

> 移动终端程序设计结课论文项目 — 微信小程序

## 📋 项目简介

校园二手交易平台是一款基于**微信小程序**的校园二手商品交易应用。为在校大学生提供一个便捷、安全的二手商品发布和浏览平台，促进校园资源循环利用。

### 技术栈

| 层级 | 技术 |
|------|------|
| 前端 | 微信小程序 (WXML + WXSS + JavaScript) |
| 后端 | Node.js + Express |
| 数据库 | MySQL |
| 认证 | JWT Token |
| 文件上传 | Multer |

## 🚀 功能概览

### 已完成功能

- ✅ **用户登录** — 微信一键登录，JWT Token认证
- ✅ **商品浏览** — 首页商品列表，支持分类筛选
- ✅ **商品搜索** — 关键词搜索，搜索历史记录
- ✅ **商品详情** — 图片轮播、价格信息、卖家信息
- ✅ **发布商品** — 图片上传、表单填写
- ✅ **编辑商品** — 已发布商品的修改
- ✅ **下架商品** — 商品下架操作
- ✅ **收藏功能** — 收藏/取消收藏商品
- ✅ **个人中心** — 查看个人信息、我的发布
- ✅ **图片上传** — 支持最多9张图片上传
- ✅ **下拉刷新** — 首页下拉刷新数据
- ✅ **上拉加载更多** — 分页加载

## 📁 项目结构

```
campus-trade/
├── miniprogram/                    # 微信小程序前端
│   ├── app.js                      # 应用入口
│   ├── app.json                    # 应用配置
│   ├── app.wxss                    # 全局样式
│   ├── project.config.json         # 项目配置
│   ├── sitemap.json               # 站点地图
│   ├── pages/                     # 页面目录
│   │   ├── index/                 # 首页（商品列表）
│   │   ├── detail/                # 商品详情
│   │   ├── publish/               # 发布商品
│   │   ├── mine/                  # 个人中心
│   │   ├── login/                 # 登录页
│   │   └── search/                # 搜索页
│   ├── components/                # 组件目录
│   │   └── item-card/            # 商品卡片组件
│   └── utils/                    # 工具函数
│       ├── api.js                # API请求封装
│       └── util.js               # 通用工具函数
├── backend/                       # 后端服务
│   ├── server.js                 # 服务入口
│   ├── package.json              # 依赖配置
│   ├── config/
│   │   └── db.js                 # 数据库配置
│   ├── middleware/
│   │   └── auth.js               # JWT认证中间件
│   ├── routes/                   # 路由模块
│   │   ├── users.js              # 用户路由
│   │   ├── items.js              # 商品路由
│   │   ├── categories.js         # 分类路由
│   │   ├── favorites.js          # 收藏路由
│   │   └── upload.js             # 文件上传路由
│   └── uploads/                  # 上传文件存储
└── database/
    └── schema.sql                # 数据库建表脚本
```

## 🔧 环境搭建

### 1. 环境要求

- Node.js 16+
- MySQL 5.7+
- 微信开发者工具
- 微信小程序AppID（开发测试可使用测试号）

### 2. 数据库初始化

```bash
# 使用MySQL客户端执行建表脚本
mysql -u root -p < database/schema.sql
```

### 3. 后端启动

```bash
cd backend
npm install
# 修改 config/db.js 中的数据库连接信息
npm start
# 服务启动在 http://localhost:3000
```

### 4. 小程序启动

1. 打开**微信开发者工具**
2. 导入项目 → 选择 `miniprogram/` 目录
3. 填入AppID（或使用测试号）
4. 在 `app.js` 中确认 `baseUrl` 指向正确的后端地址
5. 点击"编译"即可运行

## 📡 API接口文档

### 用户模块

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| POST | /api/users/login | 微信登录 | 否 |
| GET | /api/users/profile | 获取用户信息 | 是 |
| PUT | /api/users/profile | 更新用户信息 | 是 |

### 商品模块

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| GET | /api/items | 商品列表(分页/筛选/排序) | 否 |
| GET | /api/items/my | 我的发布列表 | 是 |
| GET | /api/items/:id | 商品详情 | 否 |
| POST | /api/items | 发布商品 | 是 |
| PUT | /api/items/:id | 编辑商品 | 是 |
| DELETE | /api/items/:id | 下架商品 | 是 |

### 分类 & 收藏 & 上传

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| GET | /api/categories | 分类列表 | 否 |
| GET | /api/favorites | 收藏列表 | 是 |
| POST | /api/favorites/:id | 添加收藏 | 是 |
| DELETE | /api/favorites/:id | 取消收藏 | 是 |
| POST | /api/upload | 上传图片 | 是 |

## 🗄️ 数据库表结构

### users 用户表
| 字段 | 类型 | 说明 |
|------|------|------|
| id | INT | 主键 |
| openid | VARCHAR(100) | 微信OpenID |
| nickname | VARCHAR(50) | 昵称 |
| avatar_url | VARCHAR(500) | 头像 |
| phone | VARCHAR(20) | 手机号 |
| school | VARCHAR(50) | 学校 |
| created_at | TIMESTAMP | 注册时间 |

### items 商品表
| 字段 | 类型 | 说明 |
|------|------|------|
| id | INT | 主键 |
| title | VARCHAR(100) | 标题 |
| description | TEXT | 描述 |
| price | DECIMAL(10,2) | 售价 |
| original_price | DECIMAL(10,2) | 原价 |
| category_id | INT | 分类ID |
| user_id | INT | 发布者ID |
| images | VARCHAR(2000) | 图片JSON数组 |
| condition | TINYINT | 成色(1-3) |
| status | TINYINT | 状态(1在售/2已售/3下架) |
| view_count | INT | 浏览次数 |
| location | VARCHAR(100) | 交易地点 |

## 🎨 界面设计

- **配色方案**: 蓝白为主色调 (#4A90D9)，搭配灰白背景
- **设计风格**: 简洁现代，卡片式布局
- **交互体验**: 流畅过渡动画，友好的空状态提示

## 📝 结课论文评分对照

| 评分项 | 分值 | 实现情况 |
|--------|------|----------|
| 界面要求 | 20分 | 蓝白配色，卡片布局，现代化UI设计 |
| 功能要求 | 20分 | 登录、浏览、搜索、发布、收藏、管理等完整功能 |
| 数据持久化 | 20分 | MySQL数据库，5张数据表，完整CRUD操作 |
| 代码要求 | 20分 | 规范的MVC分层，完善注释，命名规范 |
| 文档要求 | 20分 | 详细README，API文档，数据表结构说明 |

## ⚠️ 注意事项

1. 本项目为课程演示项目，微信登录使用了简化方案（code直接作为openid），实际上线需对接微信服务端API
2. 后端API地址在 `miniprogram/app.js` 的 `globalData.baseUrl` 中配置
3. 数据库密码在 `backend/config/db.js` 中修改
4. 小程序AppID在 `project.config.json` 中配置

---

**东北大学秦皇岛分校 · 计算机与通信工程学院**
