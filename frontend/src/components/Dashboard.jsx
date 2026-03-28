import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Statistic, message, Badge } from 'antd';
import { Pie, Line, Column } from '@ant-design/plots';
import {
  DatabaseOutlined,
  DollarCircleOutlined,
  CheckCircleOutlined,
  DesktopOutlined,
  ToolOutlined,
  CloseCircleOutlined
} from '@ant-design/icons';
import { getStats } from '../services/assetService';

const Dashboard = () => {
  const [stats, setStats] = useState({
    total: 0,
    totalValue: 0,
    statusCount: {},
    categoryDistribution: [],
    monthlyTrend: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await getStats();
      setStats(res.data);
    } catch (error) {
      message.error('获取统计数据失败');
    } finally {
      setLoading(false);
    }
  };

  const statusLabels = {
    idle: '闲置',
    in_use: '在用',
    repair: '维修',
    scrapped: '报废'
  };

  const statusColors = {
    idle: '#27ae60',
    in_use: '#ff6b35',
    repair: '#f39c12',
    scrapped: '#e74c3c'
  };

  const statusIcons = {
    idle: <CheckCircleOutlined />,
    in_use: <DesktopOutlined />,
    repair: <ToolOutlined />,
    scrapped: <CloseCircleOutlined />
  };

  // 饼图数据
  const pieData = Object.entries(stats.statusCount).map(([key, value]) => ({
    type: statusLabels[key] || key,
    value
  }));

  const pieConfig = {
    data: pieData,
    angleField: 'value',
    colorField: 'type',
    radius: 0.8,
    innerRadius: 0.5,
    color: ['#ff6b35', '#f7931e', '#f39c12', '#e74c3c'],
    label: false,
    interactions: [{ type: 'element-active' }],
    legend: {
      position: 'bottom'
    }
  };

  // 折线图数据
  const lineData = stats.monthlyTrend.map(item => ({
    month: item.month,
    count: item.count
  }));

  const lineConfig = {
    data: lineData,
    xField: 'month',
    yField: 'count',
    smooth: true,
    point: {
      size: 4,
      shape: 'circle',
      style: {
        fill: '#ff6b35',
        stroke: '#fff',
        lineWidth: 2
      }
    },
    lineStyle: {
      stroke: '#ff6b35',
      lineWidth: 3
    },
    area: {
      style: {
        fill: 'l(90) 0:#ff6b3520 1:#ff6b3505'
      }
    },
    yAxis: {
      title: {
        text: '新增数量'
      }
    },
    xAxis: {
      title: {
        text: '月份'
      },
      label: {
        rotate: 45
      }
    }
  };

  // 柱状图数据
  const columnData = stats.categoryDistribution.map(item => ({
    category: item.category,
    count: item.count
  }));

  const columnConfig = {
    data: columnData,
    xField: 'category',
    yField: 'count',
    color: '#ff6b35',
    columnStyle: {
      radius: [8, 8, 0, 0]
    },
    yAxis: {
      title: {
        text: '资产数量'
      }
    },
    xAxis: {
      title: {
        text: '资产类别'
      }
    }
  };

  // 统计卡片配置 - 橙色调
  const statCards = [
    {
      title: '资产总数',
      value: stats.total,
      suffix: '件',
      icon: <DatabaseOutlined />,
      color: '#ff6b35'
    },
    {
      title: '资产总价值',
      value: stats.totalValue,
      prefix: '¥',
      precision: 2,
      icon: <DollarCircleOutlined />,
      color: '#f7931e'
    },
    {
      title: '闲置资产',
      value: stats.statusCount.idle || 0,
      suffix: '件',
      icon: <CheckCircleOutlined />,
      color: '#27ae60'
    },
    {
      title: '在用资产',
      value: stats.statusCount.in_use || 0,
      suffix: '件',
      icon: <DesktopOutlined />,
      color: '#ff6b35'
    }
  ];

  return (
    <div>
      {/* 统计卡片区域 */}
      <Row gutter={[16, 16]}>
        {statCards.map((card, index) => (
          <Col xs={24} sm={12} lg={6} key={index}>
            <Card 
              loading={loading} 
              className="stat-card" 
              bordered={false}
              style={{
                background: 'linear-gradient(135deg, ' + card.color + ' 0%, ' + adjustColor(card.color, -20) + ' 100%) !important'
              }}
            >
              <div className="stat-icon">
                {card.icon}
              </div>
              <Statistic
                title={card.title}
                value={card.value}
                prefix={card.prefix}
                suffix={card.suffix}
                precision={card.precision}
              />
            </Card>
          </Col>
        ))}
      </Row>

      {/* 状态分布和趋势图 */}
      <Row gutter={[16, 16]} className="chart-container">
        <Col xs={24} lg={12}>
          <Card 
            title="资产状态分布" 
            loading={loading}
            extra={<Badge count={stats.total} style={{ backgroundColor: '#ff6b35' }} />}
          >
            {pieData.length > 0 ? (
              <Pie {...pieConfig} height={350} />
            ) : (
              <div style={{ textAlign: 'center', padding: '100px 0', color: '#999' }}>
                <DatabaseOutlined style={{ fontSize: 48, marginBottom: 16, color: '#ff6b35' }} />
                <p>暂无数据</p>
              </div>
            )}
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card 
            title="近12个月新增资产趋势" 
            loading={loading}
            extra={<Badge count={lineData.reduce((sum, item) => sum + item.count, 0)} style={{ backgroundColor: '#f7931e' }} />}
          >
            {lineData.length > 0 ? (
              <Line {...lineConfig} height={350} />
            ) : (
              <div style={{ textAlign: 'center', padding: '100px 0', color: '#999' }}>
                <DesktopOutlined style={{ fontSize: 48, marginBottom: 16, color: '#f7931e' }} />
                <p>暂无数据</p>
              </div>
            )}
          </Card>
        </Col>
      </Row>

      {/* 类别分布 */}
      <Row gutter={[16, 16]} className="chart-container">
        <Col xs={24} lg={12}>
          <Card 
            title="资产类别分布" 
            loading={loading}
          >
            {columnData.length > 0 ? (
              <Column {...columnConfig} height={300} />
            ) : (
              <div style={{ textAlign: 'center', padding: '100px 0', color: '#999' }}>
                <DatabaseOutlined style={{ fontSize: 48, marginBottom: 16, color: '#ff6b35' }} />
                <p>暂无数据</p>
              </div>
            )}
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card 
            title="状态概览" 
            loading={loading}
          >
            <Row gutter={[16, 16]}>
              {Object.entries(statusLabels).map(([key, label]) => (
                <Col span={12} key={key}>
                  <Card 
                    size="small" 
                    className="status-overview-card"
                    style={{ 
                      borderLeft: '4px solid ' + statusColors[key],
                      background: 'linear-gradient(135deg, ' + statusColors[key] + '10, ' + statusColors[key] + '05)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div 
                        style={{ 
                          fontSize: 24, 
                          color: statusColors[key],
                          background: 'white',
                          width: 48,
                          height: 48,
                          borderRadius: 12,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: '0 4px 12px ' + statusColors[key] + '40'
                        }}
                      >
                        {statusIcons[key]}
                      </div>
                      <div>
                        <div style={{ fontSize: 12, color: '#666', marginBottom: 4 }}>{label}</div>
                        <div style={{ fontSize: 24, fontWeight: 'bold', color: statusColors[key] }}>
                          {stats.statusCount[key] || 0}
                        </div>
                      </div>
                    </div>
                  </Card>
                </Col>
              ))}
            </Row>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

// 辅助函数：调整颜色亮度
function adjustColor(color, amount) {
  return color;
}

export default Dashboard;
