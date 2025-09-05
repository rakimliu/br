import React, { useState, useEffect } from 'react';
import {
  Card,
  List,
  Button,
  Space,
  Tag,
  Avatar,
  Dropdown,
  Modal,
  message,
  Input,
  Select,
  Empty,
  Spin
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  MoreOutlined,
  SearchOutlined,
  FileTextOutlined,
  CalendarOutlined,
  UserOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useArticles } from '../contexts/AppContext';
import type { Article } from '../types';
import './ArticleList.css';

const { Search } = Input;
const { Option } = Select;

const ArticleList: React.FC = () => {
  const navigate = useNavigate();
  const { articles, loading, setArticles, deleteArticle, setLoading } = useArticles();
  
  const [searchKeyword, setSearchKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'draft' | 'published'>('all');
  const [sortBy, setSortBy] = useState<'updated' | 'created' | 'title'>('updated');

  useEffect(() => {
    loadArticles();
  }, []);

  const loadArticles = async () => {
    setLoading(true);
    // 模拟API调用
    setTimeout(() => {
      const mockArticles: Article[] = [
        {
          id: '1',
          title: '公司产品介绍文章',
          content: '<p>这是一篇关于公司产品的详细介绍...</p>',
          resources: [],
          tags: [
            { id: '1', name: '产品', color: '#1890ff', createdDate: new Date(), resourceCount: 5 }
          ],
          createdDate: new Date('2024-01-15'),
          updatedDate: new Date('2024-01-16'),
          status: 'published',
          author: '张三',
          summary: '详细介绍了公司的主要产品特性和优势'
        },
        {
          id: '2',
          title: '年度总结报告',
          content: '<p>2023年度工作总结和2024年规划...</p>',
          resources: [],
          tags: [
            { id: '2', name: '报告', color: '#52c41a', createdDate: new Date(), resourceCount: 3 }
          ],
          createdDate: new Date('2024-01-10'),
          updatedDate: new Date('2024-01-12'),
          status: 'draft',
          author: '李四',
          summary: '全面回顾2023年的工作成果和未来规划'
        }
      ];
      setArticles(mockArticles);
      setLoading(false);
    }, 1000);
  };

  const handleDelete = (articleId: string) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除这篇文章吗？此操作不可恢复。',
      okText: '删除',
      okType: 'danger',
      cancelText: '取消',
      onOk: () => {
        deleteArticle(articleId);
        message.success('文章已删除');
      }
    });
  };

  const filteredArticles = articles
    .filter(article => {
      if (searchKeyword && !article.title.toLowerCase().includes(searchKeyword.toLowerCase())) {
        return false;
      }
      if (statusFilter !== 'all' && article.status !== statusFilter) {
        return false;
      }
      return true;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'title':
          return a.title.localeCompare(b.title);
        case 'created':
          return new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime();
        case 'updated':
        default:
          return new Date(b.updatedDate).getTime() - new Date(a.updatedDate).getTime();
      }
    });

  const articleActions = (article: Article) => [
    {
      key: 'edit',
      label: '编辑',
      icon: <EditOutlined />,
      onClick: () => navigate(`/editor/${article.id}`)
    },
    {
      key: 'preview',
      label: '预览',
      icon: <EyeOutlined />,
      onClick: () => {
        // 处理预览
      }
    },
    {
      type: 'divider' as const
    },
    {
      key: 'delete',
      label: '删除',
      icon: <DeleteOutlined />,
      danger: true,
      onClick: () => handleDelete(article.id)
    }
  ];

  return (
    <div className="article-list">
      <Card className="toolbar-card">
        <div className="toolbar-content">
          <div className="toolbar-left">
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => navigate('/editor')}
            >
              新建文章
            </Button>
          </div>
          
          <div className="toolbar-right">
            <Space size="middle">
              <Search
                placeholder="搜索文章..."
                allowClear
                style={{ width: 300 }}
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
              />
              
              <Select
                value={statusFilter}
                onChange={setStatusFilter}
                style={{ width: 120 }}
              >
                <Option value="all">全部状态</Option>
                <Option value="draft">草稿</Option>
                <Option value="published">已发布</Option>
              </Select>
              
              <Select
                value={sortBy}
                onChange={setSortBy}
                style={{ width: 120 }}
              >
                <Option value="updated">最近更新</Option>
                <Option value="created">创建时间</Option>
                <Option value="title">标题</Option>
              </Select>
            </Space>
          </div>
        </div>
      </Card>

      <Card className="article-list-card">
        {loading ? (
          <div className="loading-container">
            <Spin size="large" />
          </div>
        ) : filteredArticles.length === 0 ? (
          <Empty
            description="暂无文章"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          >
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => navigate('/editor')}
            >
              创建第一篇文章
            </Button>
          </Empty>
        ) : (
          <List
            itemLayout="vertical"
            dataSource={filteredArticles}
            renderItem={(article) => (
              <List.Item
                key={article.id}
                className="article-item"
                actions={[
                  <Button
                    type="text"
                    icon={<EditOutlined />}
                    onClick={() => navigate(`/editor/${article.id}`)}
                  >
                    编辑
                  </Button>,
                  <Button
                    type="text"
                    icon={<EyeOutlined />}
                  >
                    预览
                  </Button>,
                  <Dropdown
                    menu={{
                      items: articleActions(article),
                      onClick: ({ key }) => {
                        const action = articleActions(article).find(a => a.key === key);
                        action?.onClick?.();
                      }
                    }}
                    trigger={['click']}
                  >
                    <Button type="text" icon={<MoreOutlined />} />
                  </Dropdown>
                ]}
              >
                <List.Item.Meta
                  avatar={
                    <Avatar
                      size={48}
                      icon={<FileTextOutlined />}
                      style={{
                        backgroundColor: article.status === 'published' ? '#52c41a' : '#faad14'
                      }}
                    />
                  }
                  title={
                    <div className="article-title-row">
                      <span
                        className="article-title"
                        onClick={() => navigate(`/editor/${article.id}`)}
                      >
                        {article.title}
                      </span>
                      <Tag
                        color={article.status === 'published' ? 'green' : 'orange'}
                      >
                        {article.status === 'published' ? '已发布' : '草稿'}
                      </Tag>
                    </div>
                  }
                  description={
                    <div className="article-meta">
                      <div className="article-summary">
                        {article.summary || '暂无摘要'}
                      </div>
                      <div className="article-info">
                        <Space size="middle">
                          <span>
                            <UserOutlined /> {article.author || '未知作者'}
                          </span>
                          <span>
                            <CalendarOutlined /> 更新于 {new Date(article.updatedDate).toLocaleDateString()}
                          </span>
                          {article.tags.length > 0 && (
                            <div className="article-tags">
                              {article.tags.map(tag => (
                                <Tag key={tag.id} color={tag.color} size="small">
                                  {tag.name}
                                </Tag>
                              ))}
                            </div>
                          )}
                        </Space>
                      </div>
                    </div>
                  }
                />
              </List.Item>
            )}
          />
        )}
      </Card>
    </div>
  );
};

export default ArticleList;