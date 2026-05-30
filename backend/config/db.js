const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PWD,
  database: process.env.DB_NAME,
  connectionLimit: 10,
  connectTimeout: 5000
});

// 测试连接
pool.getConnection()
  .then(conn => {
    console.log('✅ 数据库连接成功！');
    conn.release();
  })
  .catch(err => {
    console.error('❌ 数据库连接失败：', err.message);
    process.exit(1);
  });

module.exports = pool;