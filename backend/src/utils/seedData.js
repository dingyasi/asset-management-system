const db = require('../config/database');
const moment = require('moment');

const categories = ['电子设备', '办公家具', '其他'];
const brands = ['联想', '戴尔', '惠普', '华为', '苹果', '小米', '宜家', 'Steelcase', 'Herman Miller'];
const locations = ['A座101', 'A座102', 'A座201', 'B座301', 'B座302', 'C座会议室', '仓库'];
const statuses = ['idle', 'in_use', 'repair', 'scrapped'];
const statusWeights = [0.3, 0.5, 0.1, 0.1];

const assetNames = {
  '电子设备': [
    '笔记本电脑', '台式电脑', '显示器', '打印机', '投影仪', '路由器', '交换机', '服务器',
    '平板电脑', '手机', '扫描仪', '复印机', '碎纸机', '电话机', '摄像头'
  ],
  '办公家具': [
    '办公桌椅', '会议桌', '文件柜', '书架', '沙发', '茶几', '隔断', '储物柜',
    '白板', '展示架', '员工椅', '访客椅', '升降桌'
  ],
  '其他': [
    '饮水机', '微波炉', '冰箱', '空调', '加湿器', '空气净化器', '考勤机', '门禁设备',
    '消防器材', '急救箱', '绿植', '地毯', '窗帘'
  ]
};

const models = {
  '联想': ['ThinkPad X1', 'ThinkPad T14', 'Yoga 7i', 'Legion 5', 'V14'],
  '戴尔': ['Latitude 7420', 'XPS 13', 'Inspiron 15', 'OptiPlex 7090', 'Precision 3560'],
  '惠普': ['EliteBook 840', 'ProBook 450', 'Spectre x360', 'Envy 13', 'Pavilion 15'],
  '华为': ['MateBook X Pro', 'MateBook 14', 'MateStation X', 'MateView', 'MatePad Pro'],
  '苹果': ['MacBook Pro 14', 'MacBook Air M2', 'iMac 24', 'Mac Studio', 'Mac mini'],
  '小米': ['RedmiBook Pro', 'Xiaomi Book Pro', 'Xiaomi Pad 6', 'Redmi G', 'Xiaomi 14'],
  '宜家': ['BEKANT', 'MALM', 'MICKE', 'ALEX', 'KALLAX', 'BILLY', 'HEMNES'],
  'Steelcase': ['Gesture', 'Leap', 'Think', 'Series 1', 'Series 2', 'Amia'],
  'Herman Miller': ['Aeron', 'Embody', 'Sayl', 'Mirra 2', 'Cosm', 'Setu']
};

const weightedRandom = (items, weights) => {
  const totalWeight = weights.reduce((a, b) => a + b, 0);
  let random = Math.random() * totalWeight;
  
  for (let i = 0; i < items.length; i++) {
    random -= weights[i];
    if (random <= 0) {
      return items[i];
    }
  }
  return items[0];
};

const generateSeedData = async () => {
  return new Promise((resolve, reject) => {
    db.get('SELECT COUNT(*) as count FROM assets WHERE is_deleted = 0', (err, row) => {
      if (err) {
        reject(err);
        return;
      }
      
      if (row.count > 0) {
        console.log('数据库已有数据，跳过种子数据初始化');
        resolve();
        return;
      }

      const assets = [];
      const now = moment();
      
      for (let i = 0; i < 35; i++) {
        const category = categories[Math.floor(Math.random() * categories.length)];
        const nameList = assetNames[category];
        const name = nameList[Math.floor(Math.random() * nameList.length)];
        
        let brand, model;
        if (category === '电子设备') {
          brand = brands.slice(0, 6)[Math.floor(Math.random() * 6)];
          model = models[brand][Math.floor(Math.random() * models[brand].length)];
        } else if (category === '办公家具') {
          brand = brands.slice(6)[Math.floor(Math.random() * 3)];
          model = models[brand][Math.floor(Math.random() * models[brand].length)];
        } else {
          brand = '';
          model = '';
        }
        
        const daysAgo = Math.floor(Math.random() * 365);
        const purchaseDate = moment(now).subtract(daysAgo, 'days').format('YYYY-MM-DD');
        
        let price;
        if (category === '电子设备') {
          price = Math.floor(Math.random() * 15000) + 2000;
        } else if (category === '办公家具') {
          price = Math.floor(Math.random() * 5000) + 500;
        } else {
          price = Math.floor(Math.random() * 3000) + 200;
        }
        
        const status = weightedRandom(statuses, statusWeights);
        const location = locations[Math.floor(Math.random() * locations.length)];
        
        assets.push({
          asset_no: `AST-${purchaseDate.replace(/-/g, '')}-${String(i + 1).padStart(3, '0')}`,
          name,
          category,
          brand,
          model,
          purchase_date: purchaseDate,
          purchase_price: price,
          location,
          status,
          remark: `初始导入数据 #${i + 1}`
        });
      }

      const stmt = db.prepare(`
        INSERT INTO assets (asset_no, name, category, brand, model, purchase_date, purchase_price, location, status, remark)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      assets.forEach(asset => {
        stmt.run([
          asset.asset_no,
          asset.name,
          asset.category,
          asset.brand,
          asset.model,
          asset.purchase_date,
          asset.purchase_price,
          asset.location,
          asset.status,
          asset.remark
        ]);
      });

      stmt.finalize();
      console.log(`成功导入 ${assets.length} 条种子数据`);
      resolve();
    });
  });
};

module.exports = {
  generateSeedData
};
