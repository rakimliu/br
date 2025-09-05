import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, Progress, List, Avatar, Button, Space, Typography } from 'antd';
import {
  FileOutlined,
  CloudOutlined,
  ToolOutlined,
  PlusOutlined,
  FileImageOutlined,
  VideoCameraOutlined,
  AudioOutlined,
  FileTextOutlined,
  EditOutlined,
  FolderOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../contexts/AppContext';
import type { DashboardStats } from '../types';

const { Title, Text } = Typography;

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { state } = useAppContext();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardStats();
  }, []);

  const loadDashboardStats = async () => {
    setLoading(true);
    // 模拟API调用
    setTimeout(() => {
      const mockStats: DashboardStats = {
        totalResources: 156,
        totalSize: 2.4 * 1024 * 1024 * 1024, // 2.4GB
        resourcesByType: {
          image: 89,
          video: 23,
          audio: 15,
          document: 29
        },
        recentUploads: [],
        popularTags: [],
        storageUsage: {
          used: 2.4 * 1024 * 1024 * 1024,
          total: 10 * 1024 * 1024 * 1024,
          trend: [1.2, 1.5, 1.8, 2.1, 2.4]
        },
        recentArticles: []
      };
      setStats(mockStats);
      setLoading(false);
    }, 1000);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'image': return <FileImageOutlined style={{ color: '#52c41a' }} />;
      case 'video': return <VideoCameraOutlined style={{ color: '#1890ff' }} />;
      case 'audio': return <AudioOutlined style={{ color: '#722ed1' }} />;
      case 'document': return <FileTextOutlined style={{ color: '#fa541c' }} />;
      default: return <FileOutlined />;
    }
  };

  const quickActions = [
    {
      title: '上传文件',
      icon: <PlusOutlined />,
      description: '添加新的资源文件',
      action: () => navigate('/resources')
    },
    {
      title: '新建文章',
      icon: <EditOutlined />,
      description: '创建新的文章内容',
      action: () => navigate('/editor')
    },
    {
      title: '管理标签',
      icon: <FolderOutlined />,
      description: '组织和管理标签',
      action: () => navigate('/tags')
    }
  ];

  return (
    <div className="dashboard">
      <div style={{ marginBottom: 24 }}>
        <Title level={2} style={{ margin: 0, color: '#1890ff' }}>
          📊 仪表盘
        </Title>
        <Text type="secondary">欢迎回到资源管理系统</Text>
      </div>

      {/* 统计卡片 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="总资源数"
              value={stats?.totalResources || 0}
              prefix={<FileOutlined />}
              loading={loading}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="存储使用"
              value={stats ? formatFileSize(stats.storageUsage.used) : '0 B'}
              suffix={`/ ${stats ? formatFileSize(stats.storageUsage.total) : '0 B'}`}
              prefix={<CloudOutlined />}
              loading={loading}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="文章数量"
              value={state.articles.length}
              prefix={<EditOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="标签数量"
              value={state.tags.length}
              prefix={<FolderOutlined />}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        {/* 存储使用情况 */}
        <Col xs={24} lg={8}>
          <Card title="存储使用情况" loading={loading}>
            {stats && (
              <>
                <Progress
                  type="circle"
                  percent={Math.round((stats.storageUsage.used / stats.storageUsage.total) * 100)}
                  format={() => `${Math.round((stats.storageUsage.used / stats.storageUsage.total) * 100)}%`}
                  style={{ textAlign: 'center', marginBottom: 16 }}
                />
                <div style={{ textAlign: 'center' }}>
                  <Text type="secondary">
                    已使用 {formatFileSize(stats.storageUsage.used)} / {formatFileSize(stats.storageUsage.total)}
                  </Text>
                </div>
              </>
            )}
          </Card>
        </Col>

        {/* 文件类型分布 */}
        <Col xs={24} lg={8}>
          <Card title="文件类型分布" loading={loading}>
            {stats && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {Object.entries(stats.resourcesByType).map(([type, count]) => (
                  <div key={type} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {getTypeIcon(type)}
                      <span style={{ textTransform: 'capitalize' }}>
                        {type === 'image' ? '图片' : 
                         type === 'video' ? '视频' : 
                         type === 'audio' ? '音频' : '文档'}
                      </span>
                    </div>
                    <Text strong>{count}</Text>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </Col>

        {/* 快捷操作 */}
        <Col xs={24} lg={8}>
          <Card title="快捷操作">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {quickActions.map((action, index) => (
                <Card
                  key={index}
                  size="small"
                  hoverable
                  onClick={action.action}
                  style={{ cursor: 'pointer' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <Avatar icon={action.icon} style={{ backgroundColor: '#1890ff' }} />
                    <div>
                      <div style={{ fontWeight: 500 }}>{action.title}</div>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        {action.description}
                      </Text>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </Card>
        </Col>
      </Row>

      {/* 最近活动 */}
      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={24} lg={12}>
          <Card title="最近上传的资源">
            {state.resources.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 40 }}>
                <FileOutlined style={{ fontSize: 48, color: '#d9d9d9', marginBottom: 16 }} />
                <div>
                  <Text type="secondary">暂无资源</Text>
                </div>
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  style={{ marginTop: 16 }}
                  onClick={() => navigate('/resources')}
                >
                  上传第一个文件
                </Button>
              </div>
            ) : (
              <List
                dataSource={state.resources.slice(0, 5)}
                renderItem={(resource) => (
                  <List.Item>
                    <List.Item.Meta
                      avatar={<Avatar icon={getTypeIcon(resource.type)} />}
                      title={resource.name}
                      description={`${formatFileSize(resource.size)} • ${new Date(resource.uploadDate).toLocaleDateString()}`}
                    />
                  </List.Item>
                )}
              />
            )}
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card title="最近的文章">
            {state.articles.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 40 }}>
                <EditOutlined style={{ fontSize: 48, color: '#d9d9d9', marginBottom: 16 }} />
                <div>
                  <Text type="secondary">暂无文章</Text>
                </div>
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  style={{ marginTop: 16 }}
                  onClick={() => navigate('/editor')}
                >
                  创建第一篇文章
                </Button>
              </div>
            ) : (
              <List
                dataSource={state.articles.slice(0, 5)}
                renderItem={(article) => (
                  <List.Item>
                    <List.Item.Meta
                      avatar={
                        <Avatar
                          icon={<EditOutlined />}
                          style={{
                            backgroundColor: article.status === 'published' ? '#52c41a' : '#faad14'
                          }}
                        />
                      }
                      title={article.title}
                      description={`${article.status === 'published' ? '已发布' : '草稿'} • ${new Date(article.updatedDate).toLocaleDateString()}`}
                    />
                  </List.Item>
                )}
              />
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;