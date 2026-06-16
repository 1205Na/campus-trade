/**
 * JWT认证中间件
 * 验证请求头中的 token，解析用户信息并注入到 req.user
 */
const jwt = require('jsonwebtoken');

// JWT密钥（生产环境应使用环境变量）
const JWT_SECRET = process.env.JWT_SECRET || 'campus_trade_secret_key_2024';

/**
 * 生成JWT Token
 * @param {Object} user - 用户对象 { id, openid, nickname }
 * @returns {string} JWT token (有效期7天)
 */
function generateToken(user) {
  return jwt.sign(
    { id: user.id, openid: user.openid, nickname: user.nickname },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

/**
 * 验证JWT Token中间件
 * 将解析后的用户信息注入 req.user
 */
function authMiddleware(req, res, next) {
  // 从请求头获取token
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      code: 401,
      message: '未登录或登录已过期，请重新登录'
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;  // { id, openid, nickname, iat, exp }
    next();
  } catch (err) {
    return res.status(401).json({
      code: 401,
      message: 'Token无效或已过期，请重新登录'
    });
  }
}

/**
 * 可选认证中间件
 * 如果携带token则解析，不携带也放行
 */
function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    try {
      const token = authHeader.split(' ')[1];
      req.user = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      // token无效也放行，只是不注入user
    }
  }
  next();
}

module.exports = { generateToken, authMiddleware, optionalAuth };
