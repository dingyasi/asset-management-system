import React, { useEffect, useState } from 'react';
import { Form, Input, Select, DatePicker, InputNumber, Button, message, Row, Col, Divider } from 'antd';
import {
  SaveOutlined,
  CloseOutlined,
  TagOutlined,
  DesktopOutlined,
  TrademarkOutlined,
  BarcodeOutlined,
  CalendarOutlined,
  DollarOutlined,
  EnvironmentOutlined,
  InfoCircleOutlined,
  FileTextOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { getCategories, getStatuses, createAsset, updateAsset } from '../services/assetService';

const { Option } = Select;
const { TextArea } = Input;

const AssetForm = ({ asset, onSuccess, onCancel }) => {
  const [form] = Form.useForm();
  const [categories, setCategories] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchMetaData();
  }, []);

  useEffect(() => {
    if (asset) {
      form.setFieldsValue({
        ...asset,
        purchase_date: asset.purchase_date ? dayjs(asset.purchase_date) : null
      });
    } else {
      form.resetFields();
      form.setFieldsValue({ status: 'idle' });
    }
  }, [asset, form]);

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

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      const data = {
        ...values,
        purchase_date: values.purchase_date.format('YYYY-MM-DD')
      };

      if (asset) {
        await updateAsset(asset.id, data);
        message.success('资产更新成功');
      } else {
        await createAsset(data);
        message.success('资产创建成功');
      }
      onSuccess();
    } catch (error) {
      message.error(error.message || '操作失败');
    } finally {
      setLoading(false);
    }
  };

  const formItemLayout = {
    labelCol: { span: 24 },
    wrapperCol: { span: 24 }
  };

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={handleSubmit}
      initialValues={{ status: 'idle' }}
    >
      {/* 基本信息 */}
      <Divider orientation="left" style={{ borderColor: '#667eea', color: '#667eea', fontWeight: 600 }}>
        <TagOutlined /> 基本信息
      </Divider>
      
      <Row gutter={16}>
        <Col span={24}>
          <Form.Item
            name="name"
            label={<span><DesktopOutlined /> 资产名称</span>}
            rules={[{ required: true, message: '请输入资产名称' }]}
            {...formItemLayout}
          >
            <Input 
              placeholder="请输入资产名称" 
              size="large"
              style={{ borderRadius: '8px' }}
            />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col xs={24} sm={12}>
          <Form.Item
            name="category"
            label={<span><TagOutlined /> 资产类别</span>}
            rules={[{ required: true, message: '请选择资产类别' }]}
            {...formItemLayout}
          >
            <Select 
              placeholder="请选择资产类别" 
              size="large"
              style={{ borderRadius: '8px' }}
            >
              {categories.map(cat => (
                <Option key={cat} value={cat}>{cat}</Option>
              ))}
            </Select>
          </Form.Item>
        </Col>
        <Col xs={24} sm={12}>
          <Form.Item
            name="status"
            label={<span><InfoCircleOutlined /> 资产状态</span>}
            rules={[{ required: true, message: '请选择状态' }]}
            {...formItemLayout}
          >
            <Select 
              placeholder="请选择状态" 
              size="large"
              style={{ borderRadius: '8px' }}
            >
              {statuses.map(s => (
                <Option key={s.value} value={s.value}>{s.label}</Option>
              ))}
            </Select>
          </Form.Item>
        </Col>
      </Row>

      {/* 品牌型号 */}
      <Divider orientation="left" style={{ borderColor: '#667eea', color: '#667eea', fontWeight: 600 }}>
        <TrademarkOutlined /> 品牌型号
      </Divider>

      <Row gutter={16}>
        <Col xs={24} sm={12}>
          <Form.Item
            name="brand"
            label={<span><TrademarkOutlined /> 品牌</span>}
            {...formItemLayout}
          >
            <Input 
              placeholder="请输入品牌" 
              size="large"
              style={{ borderRadius: '8px' }}
            />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12}>
          <Form.Item
            name="model"
            label={<span><BarcodeOutlined /> 型号</span>}
            {...formItemLayout}
          >
            <Input 
              placeholder="请输入型号" 
              size="large"
              style={{ borderRadius: '8px' }}
            />
          </Form.Item>
        </Col>
      </Row>

      {/* 购入信息 */}
      <Divider orientation="left" style={{ borderColor: '#667eea', color: '#667eea', fontWeight: 600 }}>
        <DollarOutlined /> 购入信息
      </Divider>

      <Row gutter={16}>
        <Col xs={24} sm={12}>
          <Form.Item
            name="purchase_date"
            label={<span><CalendarOutlined /> 购入日期</span>}
            rules={[{ required: true, message: '请选择购入日期' }]}
            {...formItemLayout}
          >
            <DatePicker 
              style={{ width: '100%', borderRadius: '8px' }} 
              placeholder="请选择购入日期" 
              size="large"
            />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12}>
          <Form.Item
            name="purchase_price"
            label={<span><DollarOutlined /> 购入价格</span>}
            rules={[
              { required: true, message: '请输入购入价格' },
              { type: 'number', min: 0, message: '价格必须为正数' }
            ]}
            {...formItemLayout}
          >
            <InputNumber
              style={{ width: '100%', borderRadius: '8px' }}
              placeholder="请输入购入价格"
              prefix="¥"
              precision={2}
              size="large"
            />
          </Form.Item>
        </Col>
      </Row>

      {/* 其他信息 */}
      <Divider orientation="left" style={{ borderColor: '#667eea', color: '#667eea', fontWeight: 600 }}>
        <EnvironmentOutlined /> 其他信息
      </Divider>

      <Row gutter={16}>
        <Col span={24}>
          <Form.Item
            name="location"
            label={<span><EnvironmentOutlined /> 存放位置</span>}
            {...formItemLayout}
          >
            <Input 
              placeholder="请输入存放位置" 
              size="large"
              style={{ borderRadius: '8px' }}
            />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={24}>
          <Form.Item
            name="remark"
            label={<span><FileTextOutlined /> 备注</span>}
            {...formItemLayout}
          >
            <TextArea 
              rows={3} 
              placeholder="请输入备注信息" 
              style={{ borderRadius: '8px', resize: 'none' }}
            />
          </Form.Item>
        </Col>
      </Row>

      {/* 按钮区域 */}
      <Divider style={{ margin: '24px 0' }} />
      
      <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
        <Button 
          onClick={onCancel} 
          style={{ marginRight: 12, borderRadius: '8px', height: '40px' }}
          size="large"
          icon={<CloseOutlined />}
        >
          取消
        </Button>
        <Button 
          type="primary" 
          htmlType="submit" 
          loading={loading}
          size="large"
          icon={<SaveOutlined />}
          style={{ 
            borderRadius: '8px', 
            height: '40px',
            padding: '0 32px',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            border: 'none'
          }}
        >
          {asset ? '保存修改' : '创建资产'}
        </Button>
      </Form.Item>
    </Form>
  );
};

export default AssetForm;
