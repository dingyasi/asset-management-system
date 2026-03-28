const request = require('supertest');
const app = require('../src/app');

describe('资产API测试', () => {
  let createdAssetId;

  describe('GET /api/assets', () => {
    it('应该返回资产列表', async () => {
      const res = await request(app)
        .get('/api/assets')
        .expect(200);
      
      expect(res.body.code).toBe(200);
      expect(res.body.data).toHaveProperty('list');
      expect(res.body.data).toHaveProperty('pagination');
      expect(Array.isArray(res.body.data.list)).toBe(true);
    });

    it('应该支持分页', async () => {
      const res = await request(app)
        .get('/api/assets?page=1&pageSize=5')
        .expect(200);
      
      expect(res.body.data.pagination.page).toBe(1);
      expect(res.body.data.pagination.pageSize).toBe(5);
    });

    it('应该支持搜索', async () => {
      const res = await request(app)
        .get('/api/assets?keyword=' + encodeURIComponent('电脑'))
        .expect(200);
      
      expect(res.body.code).toBe(200);
    });

    it('应该支持按类别筛选', async () => {
      const res = await request(app)
        .get('/api/assets?category=' + encodeURIComponent('电子设备'))
        .expect(200);
      
      expect(res.body.code).toBe(200);
    });

    it('应该支持排序', async () => {
      const res = await request(app)
        .get('/api/assets?sortField=purchase_price&sortOrder=desc')
        .expect(200);
      
      expect(res.body.code).toBe(200);
    });
  });

  describe('POST /api/assets', () => {
    it('应该创建新资产', async () => {
      const newAsset = {
        name: '测试笔记本电脑',
        category: '电子设备',
        brand: '联想',
        model: 'ThinkPad X1',
        purchase_date: '2024-01-15',
        purchase_price: 8000,
        location: 'A座101',
        status: 'idle',
        remark: '测试数据'
      };

      const res = await request(app)
        .post('/api/assets')
        .send(newAsset)
        .expect(200);
      
      expect(res.body.code).toBe(200);
      expect(res.body.data).toHaveProperty('id');
      expect(res.body.data.name).toBe(newAsset.name);
      expect(res.body.data.asset_no).toMatch(/^AST-\d{8}-\d{3}$/);
      
      createdAssetId = res.body.data.id;
    });

    it('应该验证必填字段', async () => {
      const res = await request(app)
        .post('/api/assets')
        .send({})
        .expect(400);
      
      expect(res.body.code).toBe(400);
    });

    it('应该验证价格必须为正数', async () => {
      const res = await request(app)
        .post('/api/assets')
        .send({
          name: '测试资产',
          category: '电子设备',
          purchase_date: '2024-01-15',
          purchase_price: -100
        })
        .expect(400);
      
      expect(res.body.code).toBe(400);
    });

    it('应该验证购入日期不能晚于今天', async () => {
      const futureDate = new Date();
      futureDate.setFullYear(futureDate.getFullYear() + 1);
      
      const res = await request(app)
        .post('/api/assets')
        .send({
          name: '测试资产',
          category: '电子设备',
          purchase_date: futureDate.toISOString().split('T')[0],
          purchase_price: 1000
        })
        .expect(400);
      
      expect(res.body.code).toBe(400);
    });
  });

  describe('GET /api/assets/:id', () => {
    it('应该返回资产详情', async () => {
      const res = await request(app)
        .get(`/api/assets/${createdAssetId}`)
        .expect(200);
      
      expect(res.body.code).toBe(200);
      expect(res.body.data.id).toBe(createdAssetId);
    });

    it('应该返回404当资产不存在', async () => {
      const res = await request(app)
        .get('/api/assets/99999')
        .expect(404);
      
      expect(res.body.code).toBe(404);
    });
  });

  describe('PUT /api/assets/:id', () => {
    it('应该更新资产', async () => {
      const updateData = {
        name: '更新的测试资产',
        category: '电子设备',
        purchase_date: '2024-01-15',
        purchase_price: 9000,
        status: 'in_use'
      };

      const res = await request(app)
        .put(`/api/assets/${createdAssetId}`)
        .send(updateData)
        .expect(200);
      
      expect(res.body.code).toBe(200);
      expect(res.body.data.name).toBe(updateData.name);
      expect(res.body.data.purchase_price).toBe(updateData.purchase_price);
    });

    it('应该返回404当更新不存在的资产', async () => {
      const res = await request(app)
        .put('/api/assets/99999')
        .send({
          name: '测试',
          category: '电子设备',
          purchase_date: '2024-01-15',
          purchase_price: 1000
        })
        .expect(404);
      
      expect(res.body.code).toBe(404);
    });
  });

  describe('DELETE /api/assets/:id', () => {
    it('应该软删除资产', async () => {
      const res = await request(app)
        .delete(`/api/assets/${createdAssetId}`)
        .expect(200);
      
      expect(res.body.code).toBe(200);

      // 验证资产已被软删除
      const getRes = await request(app)
        .get(`/api/assets/${createdAssetId}`)
        .expect(404);
      
      expect(getRes.body.code).toBe(404);
    });

    it('应该返回404当删除不存在的资产', async () => {
      const res = await request(app)
        .delete('/api/assets/99999')
        .expect(404);
      
      expect(res.body.code).toBe(404);
    });
  });

  describe('GET /api/assets/stats/overview', () => {
    it('应该返回统计数据', async () => {
      const res = await request(app)
        .get('/api/assets/stats/overview')
        .expect(200);
      
      expect(res.body.code).toBe(200);
      expect(res.body.data).toHaveProperty('total');
      expect(res.body.data).toHaveProperty('totalValue');
      expect(res.body.data).toHaveProperty('statusCount');
      expect(res.body.data).toHaveProperty('categoryDistribution');
      expect(res.body.data).toHaveProperty('monthlyTrend');
    });
  });

  describe('GET /api/assets/meta/categories', () => {
    it('应该返回类别列表', async () => {
      const res = await request(app)
        .get('/api/assets/meta/categories')
        .expect(200);
      
      expect(res.body.code).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data).toContain('电子设备');
      expect(res.body.data).toContain('办公家具');
      expect(res.body.data).toContain('其他');
    });
  });

  describe('GET /api/assets/meta/statuses', () => {
    it('应该返回状态列表', async () => {
      const res = await request(app)
        .get('/api/assets/meta/statuses')
        .expect(200);
      
      expect(res.body.code).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBe(4);
    });
  });
});
