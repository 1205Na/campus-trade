/**
 * 商品路由 - 处理商品的增删改查
 */
const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { authMiddleware, optionalAuth } = require('../middleware/auth');

/**
 * GET /api/items
 * 获取商品列表（支持分页、分类筛选、搜索、排序）
 * 查询参数:
 *   page: 页码(默认1)
 *   pageSize: 每页数量(默认10)
 *   categoryId: 分类筛选
 *   keyword: 搜索关键词
 *   sort: 排序方式 (newest/price_asc/price_desc)
 */
router.get('/', optionalAuth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const pageSize = Math.min(parseInt(req.query.pageSize) || 10, 50);
    const offset = (page - 1) * pageSize;
    const { categoryId, keyword, sort } = req.query;

    // 构建查询条件
    let whereClause = 'WHERE i.status = 1'; // 只查在售商品
    const params = [];

    if (categoryId) {
      whereClause += ' AND i.category_id = ?';
      params.push(parseInt(categoryId));
    }

    if (keyword) {
      whereClause += ' AND (i.title LIKE ? OR i.description LIKE ?)';
      params.push(`%${keyword}%`, `%${keyword}%`);
    }

    // 排序方式
    let orderClause = 'ORDER BY i.created_at DESC'; // 默认最新
    switch (sort) {
      case 'price_asc':
        orderClause = 'ORDER BY i.price ASC';
        break;
      case 'price_desc':
        orderClause = 'ORDER BY i.price DESC';
        break;
      case 'popular':
        orderClause = 'ORDER BY i.view_count DESC';
        break;
    }

    // 查询商品列表（联表查用户信息和分类名）
    const [items] = await db.query(
      `SELECT i.*, u.nickname AS user_nickname, u.avatar_url AS user_avatar,
              c.name AS category_name
       FROM items i
       LEFT JOIN users u ON i.user_id = u.id
       LEFT JOIN categories c ON i.category_id = c.id
       ${whereClause}
       ${orderClause}
       LIMIT ? OFFSET ?`,
      [...params, pageSize, offset]
    );

    // 查询总数
    const [countResult] = await db.query(
      `SELECT COUNT(*) as total FROM items i ${whereClause}`,
      params
    );
    const total = countResult[0].total;

    // 格式化返回数据
    const list = items.map(item => ({
      id: item.id,
      title: item.title,
      description: item.description,
      price: parseFloat(item.price),
      originalPrice: item.original_price ? parseFloat(item.original_price) : null,
      categoryId: item.category_id,
      categoryName: item.category_name,
      images: JSON.parse(item.images || '[]'),
      condition: item.condition,
      status: item.status,
      viewCount: item.view_count,
      location: item.location,
      createdAt: item.created_at,
      user: {
        id: item.user_id,
        nickname: item.user_nickname,
        avatarUrl: item.user_avatar
      }
    }));

    // 如果用户已登录，标记已收藏的商品
    if (req.user) {
      const itemIds = list.map(i => i.id);
      if (itemIds.length > 0) {
        const [favs] = await db.query(
          'SELECT item_id FROM favorites WHERE user_id = ? AND item_id IN (?)',
          [req.user.id, itemIds]
        );
        const favIds = new Set(favs.map(f => f.item_id));
        list.forEach(item => {
          item.isFavorited = favIds.has(item.id);
        });
      }
    }

    res.json({
      code: 200,
      data: {
        list,
        pagination: {
          page,
          pageSize,
          total,
          totalPages: Math.ceil(total / pageSize)
        }
      }
    });
  } catch (err) {
    console.error('获取商品列表错误:', err);
    res.status(500).json({ code: 500, message: '获取商品列表失败' });
  }
});

/**
 * GET /api/items/my
 * 获取我的发布（需登录）
 */
router.get('/my', authMiddleware, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const pageSize = Math.min(parseInt(req.query.pageSize) || 10, 50);
    const offset = (page - 1) * pageSize;
    const { status } = req.query; // 可选筛选: 1-在售 2-已售 3-已下架

    let whereClause = 'WHERE i.user_id = ?';
    const params = [req.user.id];

    if (status) {
      whereClause += ' AND i.status = ?';
      params.push(parseInt(status));
    }

    const [items] = await db.query(
      `SELECT i.*, c.name AS category_name
       FROM items i
       LEFT JOIN categories c ON i.category_id = c.id
       ${whereClause}
       ORDER BY i.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, pageSize, offset]
    );

    const [countResult] = await db.query(
      `SELECT COUNT(*) as total FROM items i ${whereClause}`,
      params
    );

    const list = items.map(item => ({
      id: item.id,
      title: item.title,
      price: parseFloat(item.price),
      categoryName: item.category_name,
      images: JSON.parse(item.images || '[]'),
      condition: item.condition,
      status: item.status,
      viewCount: item.view_count,
      createdAt: item.created_at
    }));

    res.json({
      code: 200,
      data: {
        list,
        pagination: {
          page,
          pageSize,
          total: countResult[0].total,
          totalPages: Math.ceil(countResult[0].total / pageSize)
        }
      }
    });
  } catch (err) {
    console.error('获取我的发布错误:', err);
    res.status(500).json({ code: 500, message: '获取我的发布失败' });
  }
});

/**
 * GET /api/items/:id
 * 获取商品详情
 */
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const itemId = parseInt(req.params.id);

    // 查询商品详情
    const [items] = await db.query(
      `SELECT i.*, u.nickname AS user_nickname, u.avatar_url AS user_avatar,
              u.school AS user_school, c.name AS category_name
       FROM items i
       LEFT JOIN users u ON i.user_id = u.id
       LEFT JOIN categories c ON i.category_id = c.id
       WHERE i.id = ?`,
      [itemId]
    );

    if (items.length === 0) {
      return res.status(404).json({ code: 404, message: '商品不存在或已下架' });
    }

    const item = items[0];

    // 增加浏览次数
    await db.query('UPDATE items SET view_count = view_count + 1 WHERE id = ?', [itemId]);

    // 检查是否已收藏
    let isFavorited = false;
    if (req.user) {
      const [favs] = await db.query(
        'SELECT id FROM favorites WHERE user_id = ? AND item_id = ?',
        [req.user.id, itemId]
      );
      isFavorited = favs.length > 0;
    }

    // 查询同用户的其他在售商品
    const [otherItems] = await db.query(
      `SELECT id, title, price, images FROM items
       WHERE user_id = ? AND status = 1 AND id != ?
       ORDER BY created_at DESC LIMIT 5`,
      [item.user_id, itemId]
    );

    res.json({
      code: 200,
      data: {
        id: item.id,
        title: item.title,
        description: item.description,
        price: parseFloat(item.price),
        originalPrice: item.original_price ? parseFloat(item.original_price) : null,
        categoryId: item.category_id,
        categoryName: item.category_name,
        images: JSON.parse(item.images || '[]'),
        condition: item.condition,
        status: item.status,
        viewCount: item.view_count + 1,
        location: item.location,
        contactType: item.contact_type,
        contactInfo: item.contact_info,
        createdAt: item.created_at,
        updatedAt: item.updated_at,
        isFavorited,
        user: {
          id: item.user_id,
          nickname: item.user_nickname,
          avatarUrl: item.user_avatar,
          school: item.user_school
        },
        otherItems: otherItems.map(oi => ({
          id: oi.id,
          title: oi.title,
          price: parseFloat(oi.price),
          images: JSON.parse(oi.images || '[]')
        }))
      }
    });
  } catch (err) {
    console.error('获取商品详情错误:', err);
    res.status(500).json({ code: 500, message: '获取商品详情失败' });
  }
});

/**
 * POST /api/items
 * 发布商品（需登录）
 * 请求体: { title, description, price, originalPrice, categoryId, images, condition, location, contactType, contactInfo }
 */
router.post('/', authMiddleware, async (req, res) => {
  try {
    const {
      title, description, price, originalPrice,
      categoryId, images, condition, location,
      contactType, contactInfo
    } = req.body;

    // 参数校验
    if (!title || !title.trim()) {
      return res.status(400).json({ code: 400, message: '请输入商品标题' });
    }
    if (!price || price <= 0) {
      return res.status(400).json({ code: 400, message: '请输入有效的价格' });
    }
    if (!categoryId) {
      return res.status(400).json({ code: 400, message: '请选择商品分类' });
    }

    const [result] = await db.query(
      `INSERT INTO items
       (title, description, price, original_price, category_id, user_id,
        images, \`condition\`, location, contact_type, contact_info)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        title.trim(),
        description || '',
        price,
        originalPrice || null,
        categoryId,
        req.user.id,
        JSON.stringify(images || []),
        condition || 1,
        location || '',
        contactType || 1,
        contactInfo || ''
      ]
    );

    res.json({
      code: 200,
      message: '发布成功',
      data: { id: result.insertId }
    });
  } catch (err) {
    console.error('发布商品错误:', err);
    res.status(500).json({ code: 500, message: '发布失败，请稍后重试' });
  }
});

/**
 * PUT /api/items/:id
 * 编辑商品（需登录，仅发布者可编辑）
 */
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const itemId = parseInt(req.params.id);

    // 验证所有权
    const [items] = await db.query('SELECT user_id, status FROM items WHERE id = ?', [itemId]);
    if (items.length === 0) {
      return res.status(404).json({ code: 404, message: '商品不存在' });
    }
    if (items[0].user_id !== req.user.id) {
      return res.status(403).json({ code: 403, message: '无权编辑此商品' });
    }

    const {
      title, description, price, originalPrice,
      categoryId, images, condition, status,
      location, contactType, contactInfo
    } = req.body;

    await db.query(
      `UPDATE items SET title = ?, description = ?, price = ?, original_price = ?,
       category_id = ?, images = ?, \`condition\` = ?, status = ?,
       location = ?, contact_type = ?, contact_info = ?
       WHERE id = ?`,
      [
        title || items[0].title,
        description || '',
        price || items[0].price,
        originalPrice || null,
        categoryId || items[0].category_id,
        JSON.stringify(images || []),
        condition || 1,
        status || items[0].status,
        location || '',
        contactType || 1,
        contactInfo || '',
        itemId
      ]
    );

    res.json({ code: 200, message: '更新成功' });
  } catch (err) {
    console.error('编辑商品错误:', err);
    res.status(500).json({ code: 500, message: '更新失败，请稍后重试' });
  }
});

/**
 * DELETE /api/items/:id
 * 删除商品（需登录，仅发布者可删除）
 */
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const itemId = parseInt(req.params.id);

    // 验证所有权
    const [items] = await db.query('SELECT user_id FROM items WHERE id = ?', [itemId]);
    if (items.length === 0) {
      return res.status(404).json({ code: 404, message: '商品不存在' });
    }
    if (items[0].user_id !== req.user.id) {
      return res.status(403).json({ code: 403, message: '无权删除此商品' });
    }

    // 软删除：标记为下架状态
    await db.query('UPDATE items SET status = 3 WHERE id = ?', [itemId]);

    res.json({ code: 200, message: '删除成功' });
  } catch (err) {
    console.error('删除商品错误:', err);
    res.status(500).json({ code: 500, message: '删除失败，请稍后重试' });
  }
});

module.exports = router;
