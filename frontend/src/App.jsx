import React, { useState } from 'react';
import { Layout, Menu, Badge } from 'antd';
import {
  DashboardOutlined,
  DesktopOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined
} from '@ant-design/icons';
import { BrowserRouter as Router, Routes, Route, Link, Navigate, useLocation } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import AssetList from './components/AssetList';

const { Header, Content, Sider } = Layout;

const AppContent = () => {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  
  const selectedKey = location.pathname === '/assets' ? 'assets' : 'dashboard';

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{
        padding: '0 24px',
        background: 'linear-gradient(90deg, #d35400 0%, #e67e22 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        boxShadow: '0 4px 20px rgba(230, 126, 34, 0.4)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div className="logo">资产管理系统</div>
        </div>
        <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: '14px' }}>
          企业固定资产管理平台
        </div>
      </Header>
      <Layout>
        <Sider 
          width={220} 
          collapsed={collapsed}
          onCollapse={setCollapsed}
          style={{ 
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(10px)',
            boxShadow: '4px 0 20px rgba(0, 0, 0, 0.1)'
          }}
          trigger={
            <div style={{
              padding: '12px',
              textAlign: 'center',
              color: '#ff6b35',
              fontSize: '18px',
              cursor: 'pointer'
            }}>
              {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            </div>
          }
        >
          <Menu
            mode="inline"
            selectedKeys={[selectedKey]}
            style={{ height: '100%', borderRight: 0, padding: '16px 0' }}
          >
            <Menu.Item 
              key="dashboard" 
              icon={<DashboardOutlined style={{ fontSize: '18px' }} />}
              style={{ margin: '8px 16px', borderRadius: '8px' }}
            >
              <Link to="/dashboard">数据看板</Link>
            </Menu.Item>
            <Menu.Item 
              key="assets" 
              icon={<DesktopOutlined style={{ fontSize: '18px' }} />}
              style={{ margin: '8px 16px', borderRadius: '8px' }}
            >
              <Link to="/assets">资产管理</Link>
            </Menu.Item>
          </Menu>
        </Sider>
        <Layout style={{ padding: '24px', background: 'transparent' }}>
          <Content style={{ 
            background: 'rgba(255, 255, 255, 0.95)', 
            padding: 24, 
            margin: 0, 
            minHeight: 280,
            borderRadius: '16px',
            boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)',
            backdropFilter: 'blur(10px)'
          }}>
            <Routes>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/assets" element={<AssetList />} />
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </Content>
        </Layout>
      </Layout>
    </Layout>
  );
};

const App = () => {
  return (
    <Router>
      <AppContent />
    </Router>
  );
};

export default App;
