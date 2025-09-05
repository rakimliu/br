import React, { useState, useEffect } from 'react';
import {
  Card,
  Tabs,
  List,
  Tag,
  Avatar,
  Button,
  Space,
  Empty,
  Spin,
  Input,
  Select,
  Row,
  Col
} from 'antd';
import {
  FileOutlined,
  FileTextOutlined,
  SearchOutlined,
  FilterOutlined,
  FileImageOutlined,
  VideoCameraOutlined,
  AudioOutlined
} from '@ant-design/icons';
import { useAppContext } from '../contexts/AppContext';
import type { Resource, Article } from '../types';
import './SearchResults.css';

const { Search } = Input;
const { Option } = Select;

const SearchResults: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const [activeTab, setActiveTab] = useState('resources');
  const [loading, setLoading] = useState(false);
  const [resourceResults, setResourceResults] = useState<Resource[]>([]);
  const [articleResults, setArticleResults] = useState<Article[]>([]);

  useEffect(() => {
    if (state.searchCriteria.keyword) {
      performSearch();
    }
  }, [state.searchCriteria]);

  const performSearch = async () => {
    setLoading(true);
    
    // 模拟搜索API调用
    setTimeout(() => {
      // 搜索资源
      const filteredResources = state.resources.filter(resource => 
        resource.name.toLowerCase().includes(state.searchCriteria.keyword?.toLowerCase() || '') ||
        resource.description?.toLowerCase().includes(state.searchCriteria.keyword?.toLowerCase() || '')
      );
      
      // 搜索文章
      const filteredArticles = state.articles.filter(article =>
        article.title.toLowerCase().includes(state.searchCriteria.keyword?.toLowerCase() || '') ||
        article.summary?.toLowerCase().includes(state.searchCriteria.keyword?.toLowerCase() || '')
      );
      
      setResourceResults(filteredResources);
      setArticleResults(filteredArticles);
      setLoading(false);
    }, 800);
  };

  const handleSearch = (value: string) => {
    dispatch({
      type: 'SET_SEARCH_CRITERIA',
      payload: {
        ...state.searchCriteria,
        keyword: value
      }
    });
  };

  const getFileIcon = (type: Resource['type']) => {
    switch (type) {
      case 'image': return <FileImageOutlined />;
      case 'video': return <VideoCameraOutlined />;
      case 'audio': return <AudioOutlined />;
      case 'document': return <FileTextOutlined />;
      default: return <FileOutlined />;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const highlightKeyword = (text: string, keyword: string) => {
    if (!keyword) return text;
    const regex = new RegExp(`(${keyword})`, 'gi');
    return text.replace(regex, '<mark>$1</mark>');
  };

  const tabItems = [
    {
      key: 'resources',
      label: `资源 (${resourceResults.length})`,
      children: (
        <div className="search-results-content">
          {loading ? (
            <div className="loading-container">
              <Spin size="large" />
            </div>
          ) : resourceResults.length === 0 ? (
            <Empty
              description="未找到相关资源"
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            />
          ) : (
            <List
              itemLayout="horizontal"
              dataSource={resourceResults}
              renderItem={(resource) => (
                <List.Item
                  className="search-result-item"
                  actions={[
                    <Button type="text">预览</Button>,
                    <Button type="text">下载</Button>
                  ]}
                >
                  <List.Item.Meta
                    avatar={
                      <Avatar
                        size={48}
                        icon={getFileIcon(resource.type)}
                        style={{ backgroundColor: '#1890ff' }}
                      />
                    }
                    title={
                      <div className="result-title">
                        <span
                          dangerouslySetInnerHTML={{
                            __html: highlightKeyword(resource.name, state.searchCriteria.keyword || '')
                          }}
                        />
                        <Tag color="blue">{resource.type}</Tag>
                      </div>
                    }
                    description={
                      <div className="result-description">
                        <div className="result-summary">
                          {resource.description ? (
                            <span
                              dangerouslySetInnerHTML={{
                                __html: highlightKeyword(resource.description, state.searchCriteria.keyword || '')
                              }}
                            />
                          ) : (
                            <span className="no-description">暂无描述</span>
                          )}
                        </div>
                        <div className="result-meta">
                          <Space size="middle">
                            <span>{formatFileSize(resource.size)}</span>
                            <span>{new Date(resource.uploadDate).toLocaleDateString()}</span>
                            {resource.tags.length > 0 && (
                              <div className="result-tags">
                                {resource.tags.slice(0, 3).map(tag => (
                                  <Tag key={tag.id} color={tag.color} size="small">
                                    {tag.name}
                                  </Tag>
                                ))}
                                {resource.tags.length > 3 && (
                                  <Tag size="small">+{resource.tags.length - 3}</Tag>
                                )}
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
        </div>
      )
    },
    {
      key: 'articles',
      label: `文章 (${articleResults.length})`,
      children: (
        <div className="search-results-content">
          {loading ? (
            <div className="loading-container">
              <Spin size="large" />
            </div>
          ) : articleResults.length === 0 ? (
            <Empty
              description="未找到相关文章"
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            />
          ) : (
            <List
              itemLayout="horizontal"
              dataSource={articleResults}
              renderItem={(article) => (
                <List.Item
                  className="search-result-item"
                  actions={[
                    <Button type="text">编辑</Button>,
                    <Button type="text">预览</Button>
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
                      <div className="result-title">
                        <span
                          dangerouslySetInnerHTML={{
                            __html: highlightKeyword(article.title, state.searchCriteria.keyword || '')
                          }}
                        />
                        <Tag color={article.status === 'published' ? 'green' : 'orange'}>
                          {article.status === 'published' ? '已发布' : '草稿'}
                        </Tag>
                      </div>
                    }
                    description={
                      <div className="result-description">
                        <div className="result-summary">
                          {article.summary ? (
                            <span
                              dangerouslySetInnerHTML={{
                                __html: highlightKeyword(article.summary, state.searchCriteria.keyword || '')
                              }}
                            />
                          ) : (
                            <span className="no-description">暂无摘要</span>
                          )}
                        </div>
                        <div className="result-meta">
                          <Space size="middle">
                            <span>作者: {article.author || '未知'}</span>
                            <span>更新: {new Date(article.updatedDate).toLocaleDateString()}</span>
                            {article.tags.length > 0 && (
                              <div className="result-tags">
                                {article.tags.slice(0, 3).map(tag => (
                                  <Tag key={tag.id} color={tag.color} size="small">
                                    {tag.name}
                                  </Tag>
                                ))}
                                {article.tags.length > 3 && (
                                  <Tag size="small">+{article.tags.length - 3}</Tag>
                                )}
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
        </div>
      )
    }
  ];

  return (
    <div className="search-results">
      <Card className="search-header-card">
        <Row gutter={16} align="middle">
          <Col flex="auto">
            <Search
              placeholder="搜索资源、文章..."
              allowClear
              enterButton={<SearchOutlined />}
              size="large"
              value={state.searchCriteria.keyword}
              onChange={(e) => handleSearch(e.target.value)}
              onSearch={handleSearch}
            />
          </Col>
          <Col>
            <Button icon={<FilterOutlined />} size="large">
              高级筛选
            </Button>
          </Col>
        </Row>
        
        {state.searchCriteria.keyword && (
          <div className="search-info">
            搜索 "<strong>{state.searchCriteria.keyword}</strong>" 的结果，
            共找到 {resourceResults.length + articleResults.length} 项
          </div>
        )}
      </Card>

      <Card className="search-results-card">
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={tabItems}
          size="large"
        />
      </Card>
    </div>
  );
};

export default SearchResults;