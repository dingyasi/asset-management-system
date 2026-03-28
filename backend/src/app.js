const express = require('express');
const cors = require('cors');
const assetRoutes = require('./routes/assets');
const { generateSeedData } = require('./utils/seedData');

const app = express();
const PORT = process.env.PORT || 3001;

// 中间件 - 配置 CORS 允许所有来源
app.use(cors({
  origin: '*', // 允许所有来源
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 路由
app.use('/api/assets', assetRoutes);

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 错误处理
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    code: 500,
    message: '服务器内部错误',
    data: null
  });
});

// 初始化种子数据并启动服务器
const startServer = async () => {
  try {
    await generateSeedData();
    
    app.listen(PORT, () => {
      console.log(`服务器运行在 http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('启动失败:', err);
    process.exit(1);
  }
};

startServer();

module.exports = app;
