import React, { useState, useEffect } from 'react';
import {
  Card,
  Row,
  Col,
  Button,
  Upload,
  Space,
  Input,
  Select,
  Tag,
  Modal,
  message,
  Dropdown,
  Tooltip,
  Progress,
  Empty,
  Spin,
  Pagination
} from 'antd';
import {
  PlusOutlined,
  UploadOutlined,
  SearchOutlined,
  FilterOutlined,
  AppstoreOutlined,
  BarsOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  DownloadOutlined,
  TagOutlined,
  FileImageOutlined,
  VideoCameraOutlined,
  AudioOutlined,
  FileTextOutlined,
  MoreOutlined
} from '@ant-design/icons';
import { useResources, useTags } from '../contexts/AppContext';
import type { Resource, Tag as TagType, UploadProgress } from '../types';
import './ResourceLibrary.css';

const { Search } = Input;
const { Option } = Select;

const ResourceLibrary: React.FC = () => {
  const { resources, loading, setResources, addResource, deleteResource, setLoading } = useResources();
  const { tags } = useTags();
  
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [selectedType, setSelectedType] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'name' | 'date' | 'size'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [uploadProgress, setUploadProgress] = useState<UploadProgress[]>([]);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewResource, setPreviewResource] = useState<Resource | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  // 模拟数据加载
  useEffect(() => {
    loadResources();
  }, []);

  const loadResources = async () => {
    setLoading(true);
    // 模拟API调用
    setTimeout(() => {
      const mockResources: Resource[] = [
        {
          id: '1',
          name: '产品介绍视频.mp4',
          type: 'video',
          size: 52428800, // 50MB
          url: '/mock/video1.mp4',
          thumbnailUrl: '/mock/video1-thumb.jpg',
          uploadDate: new Date('2024-01-15'),
          tags: [
            { id: '1', name: '产品', color: '#1890ff', createdDate: new Date(), resourceCount: 5 },
            { id: '2', name: '营销', color: '#52c41a', createdDate: new Date(), resourceCount: 3 }
          ],
          description: '公司主要产品的介绍视频',
          metadata: {
            duration: 180,
            format: 'mp4',
            codec: 'H.264'
          }
        },
        {
          id: '2',
          name: '公司Logo.png',
          type: 'image',
          size: 1048576, // 1MB
          url: '/mock/logo.png',
          thumbnailUrl: '/mock/logo-thumb.png',
          uploadDate: new Date('2024-01-10'),
          tags: [
            { id: '3', name: '品牌', color: '#722ed1', createdDate: new Date(), resourceCount: 8 }
          ],
          description: '公司官方Logo文件',
          metadata: {
            dimensions: { width: 1024, height: 1024 },
            format: 'png'
          }
        },
        {
          id: '3',
          name: '年度报告.pdf',
          type: 'document',
          size: 5242880, // 5MB
          url: '/mock/report.pdf',
          uploadDate: new Date('2024-01-05'),
          tags: [
            { id: '4', name: '报告', color: '#fa541c', createdDate: new Date(), resourceCount: 2 }
          ],
          description: '2023年度业务报告',
          metadata: {
            pages: 45,
            format: 'pdf'
          }
        }
      ];
      setResources(mockResources);
      setLoading(false);
    }, 1000);
  };

  // 文件上传处理
  const handleUpload = (file: File) => {
    const uploadId = Date.now().toString();
    const newProgress: UploadProgress = {
      id: uploadId,
      fileName: file.name,
      progress: 0,
      status: 'uploading'
    };
    
    setUploadProgress(prev => [...prev, newProgress]);

    // 模拟上传进度
    const interval = setInterval(() => {
      setUploadProgress(prev => 
        prev.map(p => {
          if (p.id === uploadId && p.progress < 100) {
            const newProgress = Math.min(p.progress + Math.random() * 30, 100);
            if (newProgress === 100) {
              clearInterval(interval);
              // 模拟上传完成后添加资源
              setTimeout(() => {
                const newResource: Resource = {
                  id: Date.now().toString(),
                  name: file.name,
                  type: getFileType(file.name),
                  size: file.size,
                  url: URL.createObjectURL(file),
                  uploadDate: new Date(),
                  tags: [],
                  metadata: {
                    format: file.name.split('.').pop() || 'unknown'
                  }
                };
                addResource(newResource);
                setUploadProgress(prev => prev.filter(p => p.id !== uploadId));
                message.success(`${file.name} 上传成功`);
              }, 500);
              return { ...p, progress: 100, status: 'success' as const };
            }
            return { ...p, progress: newProgress };
          }
          return p;
        })
      );
    }, 200);

    return false; // 阻止默认上传
  };

  const getFileType = (fileName: string): Resource['type'] => {
    const ext = fileName.split('.').pop()?.toLowerCase();
    if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext || '')) return 'image';
    if (['mp4', 'avi', 'mov', 'wmv'].includes(ext || '')) return 'video';
    if (['mp3', 'wav', 'flac', 'aac'].includes(ext || '')) return 'audio';
    return 'document';
  };

  const getFileIcon = (type: Resource['type']) => {
    switch (type) {
      case 'image': return <FileImageOutlined />;
      case 'video': return <VideoCameraOutlined />;
      case 'audio': return <AudioOutlined />;
      case 'document': return <FileTextOutlined />;
      default: return <FileTextOutlined />;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handlePreview = (resource: Resource) => {
    setPreviewResource(resource);
    setPreviewVisible(true);
  };

  const handleDelete = (resourceId: string) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除这个资源吗？此操作不可恢复。',
      okText: '删除',
      okType: 'danger',
      cancelText: '取消',
      onOk: () => {
        deleteResource(resourceId);
        message.success('资源已删除');
      }
    });
  };

  // 筛选和排序逻辑
  const filteredResources = resources
    .filter(resource => {
      if (searchKeyword && !resource.name.toLowerCase().includes(searchKeyword.toLowerCase())) {
        return false;
      }
      if (selectedType !== 'all' && resource.type !== selectedType) {
        return false;
      }
      if (selectedTags.length > 0) {
        const resourceTagIds = resource.tags.map(tag => tag.id);
        if (!selectedTags.some(tagId => resourceTagIds.includes(tagId))) {
          return false;
        }
      }
      return true;
    })
    .sort((a, b) => {
      let comparison = 0;
      switch (sortBy) {
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        case 'date':
          comparison = new Date(a.uploadDate).getTime() - new Date(b.uploadDate).getTime();
          break;
        case 'size':
          comparison = a.size - b.size;
          break;
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });

  // 分页逻辑
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedResources = filteredResources.slice(startIndex, endIndex);

  const resourceActions = (resource: Resource) => [
    {
      key: 'preview',
      label: '预览',
      icon: <EyeOutlined />,
      onClick: () => handlePreview(resource)
    },
    {
      key: 'edit',
      label: '编辑',
      icon: <EditOutlined />,
      onClick: () => {
        // 处理编辑
      }
    },
    {
      key: 'download',
      label: '下载',
      icon: <DownloadOutlined />,
      onClick: () => {
        // 处理下载
        const link = document.createElement('a');
        link.href = resource.url;
        link.download = resource.name;
        link.click();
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
      onClick: () => handleDelete(resource.id)
    }
  ];

  return (
    <div className="resource-library">
      {/* 工具栏 */}
      <Card className="toolbar-card">
        <Row gutter={16} align="middle">
          <Col flex="auto">
            <Space size="middle">
              <Upload
                beforeUpload={handleUpload}
                showUploadList={false}
                multiple
              >
                <Button type="primary" icon={<UploadOutlined />}>
                  上传文件
                </Button>
              </Upload>
              
              <Search
                placeholder="搜索资源..."
                allowClear
                style={{ width: 300 }}
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
              />
              
              <Select
                placeholder="文件类型"
                style={{ width: 120 }}
                value={selectedType}
                onChange={setSelectedType}
              >
                <Option value="all">全部类型</Option>
                <Option value="image">图片</Option>
                <Option value="video">视频</Option>
                <Option value="audio">音频</Option>
                <Option value="document">文档</Option>
              </Select>
              
              <Select
                mode="multiple"
                placeholder="选择标签"
                style={{ width: 200 }}
                value={selectedTags}
                onChange={setSelectedTags}
              >
                {tags.map(tag => (
                  <Option key={tag.id} value={tag.id}>
                    <Tag color={tag.color} style={{ margin: 0 }}>
                      {tag.name}
                    </Tag>
                  </Option>
                ))}
              </Select>
            </Space>
          </Col>
          
          <Col>
            <Space>
              <Select
                value={`${sortBy}-${sortOrder}`}
                onChange={(value) => {
                  const [sort, order] = value.split('-');
                  setSortBy(sort as any);
                  setSortOrder(order as any);
                }}
                style={{ width: 120 }}
              >
                <Option value="date-desc">最新上传</Option>
                <Option value="date-asc">最早上传</Option>
                <Option value="name-asc">名称 A-Z</Option>
                <Option value="name-desc">名称 Z-A</Option>
                <Option value="size-desc">大小递减</Option>
                <Option value="size-asc">大小递增</Option>
              </Select>
              
              <Button.Group>
                <Button
                  type={viewMode === 'grid' ? 'primary' : 'default'}
                  icon={<AppstoreOutlined />}
                  onClick={() => setViewMode('grid')}
                />
                <Button
                  type={viewMode === 'list' ? 'primary' : 'default'}
                  icon={<BarsOutlined />}
                  onClick={() => setViewMode('list')}
                />
              </Button.Group>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* 上传进度 */}
      {uploadProgress.length > 0 && (
        <Card className="upload-progress-card">
          <div className="upload-progress-list">
            {uploadProgress.map(progress => (
              <div key={progress.id} className="upload-progress-item">
                <div className="progress-info">
                  <span className="file-name">{progress.fileName}</span>
                  <span className="progress-text">{progress.progress}%</span>
                </div>
                <Progress
                  percent={progress.progress}
                  status={progress.status === 'error' ? 'exception' : 'active'}
                  showInfo={false}
                />
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* 资源列表 */}
      <Card className="resource-list-card">
        {loading ? (
          <div className="loading-container">
            <Spin size="large" />
          </div>
        ) : paginatedResources.length === 0 ? (
          <Empty
            description="暂无资源"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          >
            <Upload beforeUpload={handleUpload} showUploadList={false}>
              <Button type="primary" icon={<UploadOutlined />}>
                上传第一个文件
              </Button>
            </Upload>
          </Empty>
        ) : (
          <>
            {viewMode === 'grid' ? (
              <Row gutter={[16, 16]}>
                {paginatedResources.map(resource => (
                  <Col key={resource.id} xs={24} sm={12} md={8} lg={6} xl={4}>
                    <Card
                      className="resource-card"
                      hoverable
                      cover={
                        <div className="resource-cover">
                          {resource.type === 'image' ? (
                            <img
                              src={resource.thumbnailUrl || resource.url}
                              alt={resource.name}
                              onError={(e) => {
                                (e.target as HTMLImageElement).style.display = 'none';
                                (e.target as HTMLImageElement).nextElementSibling!.style.display = 'flex';
                              }}
                            />
                          ) : null}
                          <div className="resource-icon" style={{ display: resource.type === 'image' ? 'none' : 'flex' }}>
                            {getFileIcon(resource.type)}
                          </div>
                          <div className="resource-overlay">
                            <Space>
                              <Button
                                type="primary"
                                shape="circle"
                                icon={<EyeOutlined />}
                                onClick={() => handlePreview(resource)}
                              />
                              <Dropdown
                                menu={{
                                  items: resourceActions(resource),
                                  onClick: ({ key }) => {
                                    const action = resourceActions(resource).find(a => a.key === key);
                                    action?.onClick?.();
                                  }
                                }}
                                trigger={['click']}
                              >
                                <Button
                                  shape="circle"
                                  icon={<MoreOutlined />}
                                />
                              </Dropdown>
                            </Space>
                          </div>
                        </div>
                      }
                      actions={[
                        <Tooltip title="预览">
                          <EyeOutlined onClick={() => handlePreview(resource)} />
                        </Tooltip>,
                        <Tooltip title="编辑">
                          <EditOutlined />
                        </Tooltip>,
                        <Tooltip title="删除">
                          <DeleteOutlined onClick={() => handleDelete(resource.id)} />
                        </Tooltip>
                      ]}
                    >
                      <Card.Meta
                        title={
                          <Tooltip title={resource.name}>
                            <div className="resource-name">{resource.name}</div>
                          </Tooltip>
                        }
                        description={
                          <div className="resource-info">
                            <div className="resource-size">{formatFileSize(resource.size)}</div>
                            <div className="resource-tags">
                              {resource.tags.slice(0, 2).map(tag => (
                                <Tag key={tag.id} color={tag.color} size="small">
                                  {tag.name}
                                </Tag>
                              ))}
                              {resource.tags.length > 2 && (
                                <Tag size="small">+{resource.tags.length - 2}</Tag>
                              )}
                            </div>
                          </div>
                        }
                      />
                    </Card>
                  </Col>
                ))}
              </Row>
            ) : (
              <div className="resource-list">
                {paginatedResources.map(resource => (
                  <Card key={resource.id} className="resource-list-item" size="small">
                    <Row align="middle" gutter={16}>
                      <Col flex="none">
                        <div className="resource-icon-small">
                          {getFileIcon(resource.type)}
                        </div>
                      </Col>
                      <Col flex="auto">
                        <div className="resource-list-info">
                          <div className="resource-name">{resource.name}</div>
                          <div className="resource-meta">
                            <span>{formatFileSize(resource.size)}</span>
                            <span>•</span>
                            <span>{new Date(resource.uploadDate).toLocaleDateString()}</span>
                            {resource.tags.length > 0 && (
                              <>
                                <span>•</span>
                                <Space size={4}>
                                  {resource.tags.slice(0, 3).map(tag => (
                                    <Tag key={tag.id} color={tag.color} size="small">
                                      {tag.name}
                                    </Tag>
                                  ))}
                                  {resource.tags.length > 3 && (
                                    <Tag size="small">+{resource.tags.length - 3}</Tag>
                                  )}
                                </Space>
                              </>
                            )}
                          </div>
                        </div>
                      </Col>
                      <Col flex="none">
                        <Space>
                          <Button
                            type="text"
                            icon={<EyeOutlined />}
                            onClick={() => handlePreview(resource)}
                          />
                          <Dropdown
                            menu={{
                              items: resourceActions(resource),
                              onClick: ({ key }) => {
                                const action = resourceActions(resource).find(a => a.key === key);
                                action?.onClick?.();
                              }
                            }}
                            trigger={['click']}
                          >
                            <Button type="text" icon={<MoreOutlined />} />
                          </Dropdown>
                        </Space>
                      </Col>
                    </Row>
                  </Card>
                ))}
              </div>
            )}

            {/* 分页 */}
            <div className="pagination-container">
              <Pagination
                current={currentPage}
                pageSize={pageSize}
                total={filteredResources.length}
                showSizeChanger
                showQuickJumper
                showTotal={(total, range) => 
                  `第 ${range[0]}-${range[1]} 项，共 ${total} 项`
                }
                onChange={(page, size) => {
                  setCurrentPage(page);
                  setPageSize(size);
                }}
              />
            </div>
          </>
        )}
      </Card>

      {/* 预览模态框 */}
      <Modal
        title="资源预览"
        open={previewVisible}
        onCancel={() => setPreviewVisible(false)}
        width="80%"
        style={{ top: 20 }}
        footer={null}
      >
        {previewResource && (
          <div className="resource-preview">
            <div className="preview-content">
              {previewResource.type === 'image' && (
                <img
                  src={previewResource.url}
                  alt={previewResource.name}
                  style={{ maxWidth: '100%', maxHeight: '60vh' }}
                />
              )}
              {previewResource.type === 'video' && (
                <video
                  src={previewResource.url}
                  controls
                  style={{ maxWidth: '100%', maxHeight: '60vh' }}
                />
              )}
              {previewResource.type === 'audio' && (
                <audio src={previewResource.url} controls style={{ width: '100%' }} />
              )}
              {previewResource.type === 'document' && (
                <div className="document-preview">
                  <FileTextOutlined style={{ fontSize: 64, color: '#1890ff' }} />
                  <p>文档预览功能开发中...</p>
                  <Button
                    type="primary"
                    icon={<DownloadOutlined />}
                    onClick={() => {
                      const link = document.createElement('a');
                      link.href = previewResource.url;
                      link.download = previewResource.name;
                      link.click();
                    }}
                  >
                    下载文档
                  </Button>
                </div>
              )}
            </div>
            <div className="preview-info">
              <h3>{previewResource.name}</h3>
              <p><strong>大小:</strong> {formatFileSize(previewResource.size)}</p>
              <p><strong>上传时间:</strong> {new Date(previewResource.uploadDate).toLocaleString()}</p>
              {previewResource.description && (
                <p><strong>描述:</strong> {previewResource.description}</p>
              )}
              {previewResource.tags.length > 0 && (
                <div>
                  <strong>标签:</strong>
                  <div style={{ marginTop: 8 }}>
                    {previewResource.tags.map(tag => (
                      <Tag key={tag.id} color={tag.color}>
                        {tag.name}
                      </Tag>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ResourceLibrary;