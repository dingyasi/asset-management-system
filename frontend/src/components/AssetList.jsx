import React, { useEffect, useState } from 'react';
import {
  Table, Button, Input, Select, Modal, message, Popconfirm,
  Form, Row, Col, Card, Space, Tag, Tooltip, Badge
} from 'antd';
import {
  PlusOutlined, SearchOutlined, ReloadOutlined,
  EditOutlined, DeleteOutlined, DownloadOutlined,
  EyeOutlined, FilterOutlined
} from '@ant-design/icons';
import { getAssets, deleteAsset, exportExcel, getCategories, getStatuses } from '../services/assetService';
import AssetForm from './AssetForm';

const { Option } = Select;

const AssetList = () => {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0
  });
  const [searchForm] = Form.useForm();
  const [categories, setCategories] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingAsset, setEditingAsset] = useState(null);
  const [sorter, setSorter] = useState({});
  const [showFilters, setShowFilters] = useState(false);
  const [exportUrl, setExportUrl] = useState('');
  const [showExportModal, setShowExportModal] = useState(false);

  useEffect(() => {
    fetchMetaData();
    fetchAssets();
  }, []);

  const fetchMetaData = async () => {
    try {
      const [catRes, statusRes] = await Promise.all([
        getCategories(),
        getStatuses()
      ]);
      setCategories(catRes.data || []);
      setStatuses(statusRes.data || []);
    } catch (error) {
      message.error('获取元数据失败');
    }
  };

  const fetchAssets = async (params = {}) => {
    setLoading(true);
    try {
      const searchValues = searchForm.getFieldsValue();
      const queryParams = {
        page: params.page || pagination.current,
        pageSize: params.pageSize || pagination.pageSize,
        ...searchValues,
        ...params
      };

      if (sorter.field && sorter.order) {
        queryParams.sortField = sorter.field;
        queryParams.sortOrder = sorter.order === 'ascend' ? 'asc' : 'desc';
      }

      const res = await getAssets(queryParams);
      setAssets(res.data.list);
      setPagination({
        ...pagination,
        current: queryParams.page,
        pageSize: queryParams.pageSize,
        total: res.data.pagination.total
      });
    } catch (error) {
      message.error('获取资产列表失败');
    } finally {
      setLoading(false);
    }
  };

  const handleTableChange = (newPagination, filters, newSorter) => {
    setSorter(newSorter);
    fetchAssets({
      page: newPagination.current,
      pageSize: newPagination.pageSize
    });
  };

  const handleSearch = () => {
    setPagination({ ...pagination, current: 1 });
    fetchAssets({ page: 1 });
  };

  const handleReset = () => {
    searchForm.resetFields();
    setPagination({ ...pagination, current: 1 });
    fetchAssets({ page: 1 });
  };

  const handleDelete = async (id) => {
    try {
      await deleteAsset(id);
      message.success('删除成功');
      fetchAssets();
    } catch (error) {
      message.error('删除失败');
    }
  };

  const handleExport = async () => {
    const searchValues = searchForm.getFieldsValue();
    // 过滤掉空值和 undefined，避免 URLSearchParams 将其转为字符串
    const filteredValues = Object.fromEntries(
      Object.entries(searchValues).filter(([_, v]) => v !== undefined && v !== '' && v !== null)
    );
    const queryString = new URLSearchParams(filteredValues).toString();
    const url = `/api/assets/export/excel?${queryString}&_t=${Date.now()}`;

    try {
      message.loading('正在导出...', 0);

      // 使用 XMLHttpRequest 下载，支持进度和更好的兼容性
      const xhr = new XMLHttpRequest();
      xhr.open('GET', url, true);
      xhr.responseType = 'blob';

      xhr.onload = function() {
        if (xhr.status === 200) {
          const blob = new Blob([xhr.response], {
            type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
          });

          // 创建下载链接
          const downloadUrl = window.URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = downloadUrl;
          link.download = `资产清单_${new Date().toLocaleDateString()}.xlsx`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.URL.revokeObjectURL(downloadUrl);

          message.destroy();
          message.success('导出成功');
        } else {
          message.destroy();
          message.error('导出失败：服务器返回错误');
        }
      };

      xhr.onerror = function() {
        message.destroy();
        message.error('导出失败：网络错误');
      };

      xhr.send();
    } catch (error) {
      message.destroy();
      message.error('导出失败：' + (error.message || '未知错误'));
    }
  };

  const copyExportUrl = () => {
    navigator.clipboard.writeText(exportUrl);
    message.success('链接已复制，请粘贴到浏览器地址栏下载');
    setShowExportModal(false);
  };

  const handleAdd = () => {
    setEditingAsset(null);
    setModalVisible(true);
  };

  const handleEdit = (record) => {
    setEditingAsset(record);
    setModalVisible(true);
  };

  const handleModalSuccess = () => {
    setModalVisible(false);
    fetchAssets();
  };

  const getStatusTag = (status) => {
    const statusMap = {
      idle: { label: '闲置', color: '#27ae60', bg: '#d4edda' },
      in_use: { label: '在用', color: '#ff6b35', bg: '#ffe5d9' },
      repair: { label: '维修', color: '#f39c12', bg: '#fef3cd' },
      scrapped: { label: '报废', color: '#e74c3c', bg: '#f8d7da' }
    };
    const config = statusMap[status] || { label: status, color: '#666', bg: '#f5f5f5' };
    return (
      <Tag 
        style={{
          borderRadius: '12px',
          padding: '2px 12px',
          fontWeight: 500,
          fontSize: '12px',
          color: config.color,
          background: config.bg,
          border: '1px solid ' + config.color + '40'
        }}
      >
        {config.label}
      </Tag>
    );
  };

  const getCategoryTag = (category) => {
    const categoryColors = {
      '电子设备': { color: '#ff6b35', bg: '#ffe5d9' },
      '办公家具': { color: '#f7931e', bg: '#fef3cd' },
      '其他': { color: '#e67e22', bg: '#fdebd0' }
    };
    const config = categoryColors[category] || { color: '#666', bg: '#f5f5f5' };
    return (
      <Tag
        style={{
          background: config.bg,
          color: config.color,
          border: '1px solid ' + config.color + '40',
          borderRadius: '12px',
          padding: '2px 10px',
          fontWeight: 500
        }}
      >
        {category}
      </Tag>
    );
  };

  const columns = [
    {
      title: '资产编号',
      dataIndex: 'asset_no',
      key: 'asset_no',
      sorter: true,
      width: 160,
      render: (text) => (
        <Tooltip title={text}>
          <span style={{
            fontFamily: 'monospace',
            fontWeight: 600,
            color: '#ff6b35',
            background: '#fff5f0',
            padding: '4px 8px',
            borderRadius: '6px',
            fontSize: '13px',
            border: '1px solid #ff6b3530'
          }}>
            {text}
          </span>
        </Tooltip>
      )
    },
    {
      title: '资产名称',
      dataIndex: 'name',
      key: 'name',
      sorter: true,
      ellipsis: true,
      render: (text) => (
        <span style={{ fontWeight: 500, color: '#d35400' }}>{text}</span>
      )
    },
    {
      title: '类别',
      dataIndex: 'category',
      key: 'category',
      sorter: true,
      width: 120,
      align: 'center',
      render: getCategoryTag
    },
    {
      title: '品牌/型号',
      key: 'brand_model',
      ellipsis: true,
      width: 150,
      render: (_, record) => (
        <div style={{ fontSize: '13px' }}>
          <div style={{ fontWeight: 500, color: '#333' }}>{record.brand || '-'}</div>
          <div style={{ color: '#999', fontSize: '12px' }}>{record.model || '-'}</div>
        </div>
      )
    },
    {
      title: '购入信息',
      key: 'purchase_info',
      width: 180,
      sorter: true,
      render: (_, record) => (
        <div style={{ fontSize: '13px' }}>
          <div style={{
            fontWeight: 600,
            color: '#ff6b35',
            fontSize: '14px'
          }}>
            ¥{record.purchase_price?.toFixed(2)}
          </div>
          <div style={{ color: '#999', fontSize: '12px' }}>
            {record.purchase_date}
          </div>
        </div>
      )
    },
    {
      title: '存放位置',
      dataIndex: 'location',
      key: 'location',
      ellipsis: true,
      width: 120,
      render: (text) => (
        <span style={{
          background: '#fff5f0',
          color: '#ff6b35',
          padding: '2px 8px',
          borderRadius: '4px',
          fontSize: '12px',
          border: '1px solid #ff6b3530'
        }}>
          {text || '-'}
        </span>
      )
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      sorter: true,
      width: 100,
      align: 'center',
      render: getStatusTag
    },
    {
      title: '操作',
      key: 'action',
      fixed: 'right',
      width: 150,
      align: 'center',
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="编辑">
            <Button
              type="primary"
              ghost
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
              style={{ borderRadius: '6px' }}
            />
          </Tooltip>
          <Popconfirm
            title="确认删除"
            description="确定要删除这个资产吗？删除后可在数据库中恢复。"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
            okButtonProps={{ danger: true }}
          >
            <Tooltip title="删除">
              <Button
                danger
                size="small"
                icon={<DeleteOutlined />}
                style={{ borderRadius: '6px' }}
              />
            </Tooltip>
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div>
      {/* 搜索区域 */}
      <Card 
        style={{ marginBottom: 20, borderRadius: '12px' }}
        bodyStyle={{ padding: showFilters ? 24 : '16px 24px' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: showFilters ? 16 : 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <h3 style={{
              margin: 0,
              fontSize: '18px',
              fontWeight: 600,
              background: 'linear-gradient(90deg, #ff6b35, #f7931e)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>
              资产列表
            </h3>
            <Badge
              count={pagination.total}
              style={{ backgroundColor: '#ff6b35' }}
              overflowCount={9999}
            />
          </div>
          <Space>
            <Button 
              icon={<FilterOutlined />}
              onClick={() => setShowFilters(!showFilters)}
              style={{ borderRadius: '8px' }}
            >
              {showFilters ? '收起筛选' : '展开筛选'}
            </Button>
            <Button 
              type="primary" 
              icon={<PlusOutlined />} 
              onClick={handleAdd}
              style={{ borderRadius: '8px' }}
            >
              新增资产
            </Button>
          </Space>
        </div>

        {showFilters && (
          <Form form={searchForm} layout="inline">
            <Row gutter={[16, 16]} style={{ width: '100%' }}>
              <Col xs={24} sm={12} lg={6}>
                <Form.Item name="keyword" style={{ marginBottom: 0 }}>
                  <Input
                    placeholder="搜索资产名称或编号"
                    prefix={<SearchOutlined style={{ color: '#667eea' }} />}
                    allowClear
                    style={{ borderRadius: '8px' }}
                    onPressEnter={handleSearch}
                  />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12} lg={6}>
                <Form.Item name="category" style={{ marginBottom: 0 }}>
                  <Select 
                    placeholder="选择类别" 
                    allowClear
                    style={{ borderRadius: '8px' }}
                  >
                    {categories.map(cat => (
                      <Option key={cat} value={cat}>{cat}</Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
              <Col xs={24} sm={12} lg={6}>
                <Form.Item name="status" style={{ marginBottom: 0 }}>
                  <Select 
                    placeholder="选择状态" 
                    allowClear
                    style={{ borderRadius: '8px' }}
                  >
                    {statuses.map(s => (
                      <Option key={s.value} value={s.value}>{s.label}</Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
              <Col xs={24} sm={12} lg={6} style={{ textAlign: 'right' }}>
                <Space>
                  <Button 
                    type="primary" 
                    onClick={handleSearch} 
                    icon={<SearchOutlined />}
                    style={{ borderRadius: '8px' }}
                  >
                    查询
                  </Button>
                  <Button 
                    onClick={handleReset} 
                    icon={<ReloadOutlined />}
                    style={{ borderRadius: '8px' }}
                  >
                    重置
                  </Button>
                  <Button 
                    onClick={handleExport} 
                    icon={<DownloadOutlined />}
                    style={{ borderRadius: '8px' }}
                  >
                    导出
                  </Button>
                </Space>
              </Col>
            </Row>
          </Form>
        )}
      </Card>

      {/* 表格区域 */}
      <Card style={{ borderRadius: '12px' }}>
        <Table
          columns={columns}
          dataSource={assets}
          rowKey="id"
          loading={loading}
          pagination={{
            ...pagination,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => (
              <span style={{ color: '#666' }}>
                显示第 <strong style={{ color: '#667eea' }}>{range[0]}</strong> 到 <strong style={{ color: '#667eea' }}>{range[1]}</strong> 条，共 <strong style={{ color: '#667eea' }}>{total}</strong> 条记录
              </span>
            ),
            pageSizeOptions: ['10', '20', '50', '100'],
            style: { marginTop: 16 }
          }}
          onChange={handleTableChange}
          scroll={{ x: 1100 }}
          rowClassName={(record, index) => index % 2 === 0 ? 'even-row' : 'odd-row'}
        />
      </Card>

      {/* 编辑/新增模态框 */}
      <Modal
        title={editingAsset ? '编辑资产' : '新增资产'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        destroyOnClose
        width={650}
        bodyStyle={{ padding: '24px' }}
      >
        <AssetForm
          asset={editingAsset}
          onSuccess={handleModalSuccess}
          onCancel={() => setModalVisible(false)}
        />
      </Modal>

      {/* 导出链接弹窗 */}
      <Modal
        title="导出Excel"
        open={showExportModal}
        onCancel={() => setShowExportModal(false)}
        footer={[
          <Button key="cancel" onClick={() => setShowExportModal(false)}>
            关闭
          </Button>,
          <Button 
            key="copy" 
            type="primary"
            onClick={() => {
              navigator.clipboard.writeText(exportUrl);
              message.success('链接已复制！请粘贴到浏览器地址栏下载');
            }}
          >
            复制下载链接
          </Button>
        ]}
      >
        <div style={{ textAlign: 'center', padding: '20px 0' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>📊</div>
          <h3 style={{ margin: '0 0 8px', color: '#333' }}>导出资产清单</h3>
          <p style={{ margin: 0, color: '#666' }}>
            共 <strong style={{ color: '#ff6b35', fontSize: 18 }}>{pagination.total}</strong> 条资产记录
          </p>
        </div>
        
        <div style={{ 
          marginTop: 20, 
          padding: 16, 
          background: '#fff5f0', 
          borderRadius: 8, 
          border: '1px solid #ff6b3530'
        }}>
          <p style={{ margin: '0 0 12px', color: '#666', fontSize: '14px', fontWeight: 500 }}>
            下载步骤：
          </p>
          <ol style={{ margin: 0, paddingLeft: 20, color: '#666', fontSize: '13px', lineHeight: 1.8 }}>
            <li>点击下方"复制下载链接"按钮</li>
            <li>打开浏览器新标签页</li>
            <li>粘贴链接到地址栏并按回车</li>
            <li>浏览器会自动下载Excel文件</li>
          </ol>
        </div>
        
        <div style={{ marginTop: 16 }}>
          <p style={{ margin: '0 0 8px', color: '#999', fontSize: '12px' }}>
            下载链接（已自动复制）：
          </p>
          <Input.TextArea
            value={exportUrl}
            readOnly
            rows={3}
            style={{ fontSize: '12px', background: '#f5f5f5' }}
          />
        </div>
      </Modal>
    </div>
  );
};

export default AssetList;
