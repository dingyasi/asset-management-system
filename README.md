# 企业资产管理系统 (Asset Management System)

## 项目简介

企业资产管理系统是一个用于管理公司固定资产的Web应用，支持资产的增删改查、数据看板、Excel导出等功能。

**在线演示**：http://localhost:3000（本地启动后访问）

## 技术栈

- **前端**: React 18 + Ant Design 5 + Ant Design Charts
- **后端**: Node.js + Express
- **数据库**: SQLite3
- **测试**: Jest + Supertest

## 项目结构

```
asset-management-system/
├── backend/                    # 后端项目
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js     # 数据库配置
│   │   ├── routes/
│   │   │   └── assets.js       # 资产路由
│   │   ├── utils/
│   │   │   ├── response.js     # 响应工具
│   │   │   ├── assetNo.js      # 资产编号生成
│   │   │   └── seedData.js     # 种子数据
│   │   └── app.js              # 应用入口
│   ├── tests/
│   │   └── assets.test.js      # 单元测试
│   ├── data/                   # 数据库文件目录
│   ├── package.json
│   └── jest.config.js
│
├── frontend/                   # 前端项目
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Dashboard.jsx   # 数据看板
│   │   │   ├── AssetList.jsx   # 资产列表
│   │   │   └── AssetForm.jsx   # 资产表单
│   │   ├── services/
│   │   │   └── assetService.js # API服务
│   │   ├── utils/
│   │   │   └── api.js          # axios配置
│   │   ├── App.jsx
│   │   ├── index.js
│   │   └── index.css
│   └── package.json
│
└── README.md
```

## 功能特性

### 资产管理 (CRUD)
- ✅ 资产列表分页展示（每页10条）
- ✅ 按资产名称/编号模糊搜索
- ✅ 按类别、状态筛选
- ✅ 按任意列排序
- ✅ 新增资产（自动生成编号 `AST-YYYYMMDD-XXX`）
- ✅ 编辑资产
- ✅ 软删除资产（带二次确认）
- ✅ 表单校验（名称必填、价格正数、日期不晚于今天）

### 数据看板
- ✅ 资产总数、总价值统计
- ✅ 各状态数量统计
- ✅ 按类别分布饼图
- ✅ 近12个月新增资产趋势折线图

### 数据导出
- ✅ 支持将筛选结果导出为Excel文件

### 其他特性
- ✅ RESTful API 统一响应格式
- ✅ 参数校验
- ✅ 操作日志记录
- ✅ 种子数据自动初始化（35条）
- ✅ 单元测试覆盖核心接口

## 快速开始

### 环境要求
- Node.js >= 16.0.0
- npm >= 8.0.0

### 安装依赖

```bash
# 进入项目根目录
cd asset-management-system

# 安装后端依赖
cd backend
npm install

# 安装前端依赖
cd ../frontend
npm install
```

### 启动服务

#### 方式一：分别启动

**步骤1：启动后端服务**
```bash
# 打开第一个终端窗口
cd backend
npm start
# 看到 "服务器运行在 http://localhost:3001" 表示启动成功
```

**步骤2：启动前端服务**
```bash
# 打开第二个终端窗口（不要关闭第一个）
cd frontend
npm start
# 会自动打开浏览器访问 http://localhost:3000
```

#### 方式二：开发模式

```bash
# 后端开发模式（带热重载）
cd backend
npm run dev

# 前端开发模式
cd frontend
npm start
```

### 运行测试

```bash
cd backend
npm test
```

## 使用说明

### 1. 数据看板
- 访问首页即可查看数据看板
- 展示资产总数、总价值、各状态数量
- 包含饼图、折线图、柱状图等多种图表

### 2. 资产管理
- 点击左侧菜单"资产管理"进入列表页
- **搜索**：在搜索框输入资产名称或编号
- **筛选**：选择类别或状态进行筛选
- **排序**：点击表头进行排序
- **新增**：点击"新增资产"按钮
- **编辑**：点击操作列的编辑图标
- **删除**：点击操作列的删除图标（需确认）
- **导出**：点击"导出"按钮下载Excel

### 3. 资产编号规则
系统自动生成，格式：`AST-YYYYMMDD-XXX`
- 示例：`AST-20240326-001`

## API 文档

### 响应格式

```json
{
  "code": 200,
  "message": "success",
  "data": {}
}
```

### 接口列表

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/assets | 获取资产列表 |
| GET | /api/assets/:id | 获取资产详情 |
| POST | /api/assets | 创建资产 |
| PUT | /api/assets/:id | 更新资产 |
| DELETE | /api/assets/:id | 删除资产 |
| GET | /api/assets/export/excel | 导出Excel |
| GET | /api/assets/stats/overview | 获取统计数据 |
| GET | /api/assets/meta/categories | 获取类别列表 |
| GET | /api/assets/meta/statuses | 获取状态列表 |

### 查询参数

**GET /api/assets**

| 参数 | 类型 | 描述 |
|------|------|------|
| page | number | 页码，默认1 |
| pageSize | number | 每页数量，默认10 |
| keyword | string | 搜索关键词（名称/编号） |
| category | string | 类别筛选 |
| status | string | 状态筛选 |
| sortField | string | 排序字段 |
| sortOrder | string | 排序方式（asc/desc） |

### 请求示例

**创建资产**
```bash
POST /api/assets
Content-Type: application/json

{
  "name": "笔记本电脑",
  "category": "电子设备",
  "brand": "联想",
  "model": "ThinkPad X1",
  "purchase_date": "2024-03-26",
  "purchase_price": 8000,
  "location": "A座101",
  "status": "idle",
  "remark": "新员工配置"
}
```

**响应示例**
```json
{
  "code": 200,
  "message": "创建成功",
  "data": {
    "id": 36,
    "asset_no": "AST-20240326-001",
    "name": "笔记本电脑",
    "category": "电子设备",
    ...
  }
}
```

## 数据库设计

### assets 表

| 字段 | 类型 | 描述 |
|------|------|------|
| id | INTEGER | 主键 |
| asset_no | TEXT | 资产编号（唯一） |
| name | TEXT | 资产名称 |
| category | TEXT | 类别 |
| brand | TEXT | 品牌 |
| model | TEXT | 型号 |
| purchase_date | TEXT | 购入日期 |
| purchase_price | REAL | 购入价格 |
| location | TEXT | 存放位置 |
| status | TEXT | 状态 |
| remark | TEXT | 备注 |
| is_deleted | INTEGER | 软删除标记 |
| created_at | TEXT | 创建时间 |
| updated_at | TEXT | 更新时间 |

### operation_logs 表

| 字段 | 类型 | 描述 |
|------|------|------|
| id | INTEGER | 主键 |
| operation_type | TEXT | 操作类型（CREATE/UPDATE/DELETE） |
| asset_id | INTEGER | 资产ID |
| asset_no | TEXT | 资产编号 |
| old_data | TEXT | 旧数据（JSON） |
| new_data | TEXT | 新数据（JSON） |
| operator | TEXT | 操作人 |
| created_at | TEXT | 操作时间 |

### 索引

- `idx_assets_name` - 资产名称索引
- `idx_assets_category` - 类别索引
- `idx_assets_status` - 状态索引
- `idx_assets_is_deleted` - 软删除标记索引
- `idx_assets_purchase_date` - 购入日期索引

## 状态说明

| 状态值 | 中文 | 说明 |
|--------|------|------|
| idle | 闲置 | 资产空闲可用 |
| in_use | 在用 | 资产正在使用中 |
| repair | 维修 | 资产正在维修中 |
| scrapped | 报废 | 资产已报废 |

## 类别说明

| 类别 | 说明 |
|------|------|
| 电子设备 | 电脑、显示器、打印机等 |
| 办公家具 | 桌椅、文件柜、沙发等 |
| 其他 | 饮水机、空调、绿植等 |

## 开发规范

### Git 提交规范

- `feat`: 新功能
- `fix`: 修复bug
- `docs`: 文档更新
- `style`: 代码格式调整
- `refactor`: 重构
- `test`: 测试相关
- `chore`: 构建/工具相关

### 代码风格

- 使用 ESLint 进行代码检查
- 使用 2 空格缩进
- 使用单引号
- 末尾不加分号

## 常见问题

### Q: 启动时报错 "数据库连接失败"
A: 检查是否有写入权限，数据库文件会自动创建在 `backend/data/` 目录

### Q: 前端无法连接后端
A: 检查后端服务是否启动，默认端口3001是否被占用

### Q: 如何修改默认端口
A: 后端在 `backend/src/app.js` 修改 `PORT`，前端在 `frontend/package.json` 修改 proxy

## 更新日志

### v1.0.0 (2024-03-26)
- 初始版本发布
- 完成资产管理核心功能
- 完成数据看板
- 完成Excel导出
- 完成单元测试

## 许可证

MIT

---

**作者**：新员工入职考核项目  
**日期**：2024-03-26
