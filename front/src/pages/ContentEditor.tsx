import React, { useState, useRef } from 'react';
import {
  Layout,
  Card,
  Button,
  Input,
  Upload,
  Space,
  Divider,
  Row,
  Col,
  Typography,
  message,
  Modal,
  Tooltip,
  Select
} from 'antd';
import {
  PlusOutlined,
  VideoCameraOutlined,
  AudioOutlined,
  BoldOutlined,
  ItalicOutlined,
  UnderlineOutlined,
  FontColorsOutlined,
  AlignLeftOutlined,
  AlignCenterOutlined,
  AlignRightOutlined,
  EyeOutlined,
  DownloadOutlined,
  SaveOutlined,
  CopyOutlined,
  DeleteOutlined,
  FileImageOutlined,
  OrderedListOutlined,
  UnorderedListOutlined,
  LinkOutlined,
  SearchOutlined
} from '@ant-design/icons';
import type { UploadProps } from 'antd';
import './ContentEditor.css';

const { Content } = Layout;
const { Title, Text } = Typography;

interface MediaItem {
  id: string;
  type: 'image' | 'video' | 'audio';
  url: string;
  name: string;
  size?: number;
}

const ContentEditor: React.FC = () => {
  const [title, setTitle] = useState('');
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [mediaPreviewVisible, setMediaPreviewVisible] = useState(false);
  const [currentPreviewMedia, setCurrentPreviewMedia] = useState<MediaItem | null>(null);
  const editorRef = useRef<HTMLDivElement>(null);

  // 执行富文本命令
  const execCommand = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    if (editorRef.current) {
      editorRef.current.focus();
    }
  };

  // 插入HTML内容
  const insertHTML = (html: string) => {
    if (editorRef.current) {
      editorRef.current.focus();
      document.execCommand('insertHTML', false, html);
    }
  };

  // 文件上传处理
  const uploadProps: UploadProps = {
    name: 'file',
    multiple: true,
    showUploadList: false,
    beforeUpload: (file) => {
      const isValidType = file.type.startsWith('image/') || 
                         file.type.startsWith('video/') || 
                         file.type.startsWith('audio/');
      if (!isValidType) {
        message.error('只支持图片、视频和音频文件！');
        return false;
      }
      const isLt50M = file.size / 1024 / 1024 < 50;
      if (!isLt50M) {
        message.error('文件大小不能超过 50MB！');
        return false;
      }

      // 创建文件URL
      const url = URL.createObjectURL(file);
      const fileType = file.type.startsWith('image/') ? 'image' :
                      file.type.startsWith('video/') ? 'video' : 'audio';
      
      const newMediaItem: MediaItem = {
        id: Date.now().toString(),
        type: fileType,
        url: url,
        name: file.name,
        size: file.size
      };
      
      setMediaItems(prev => [...prev, newMediaItem]);
      message.success(`${file.name} 添加成功`);
      
      return false; // 阻止自动上传
    }
  };

  // 插入媒体到编辑器
  const insertMedia = (mediaItem: MediaItem) => {
    let mediaHtml = '';
    const mediaId = `media-${mediaItem.id}`;
    
    switch (mediaItem.type) {
      case 'image':
        mediaHtml = `<div class="media-wrapper" contenteditable="false">
          <img id="${mediaId}" src="${mediaItem.url}" alt="${mediaItem.name}" 
               style="max-width: 100%; height: auto; border-radius: 8px; margin: 16px 0; display: block;" />
          <p style="text-align: center; color: #666; font-size: 12px; margin: 4px 0;">${mediaItem.name}</p>
        </div><p><br></p>`;
        break;
      case 'video':
        mediaHtml = `<div class="media-wrapper" contenteditable="false">
          <video id="${mediaId}" controls style="max-width: 100%; height: auto; border-radius: 8px; margin: 16px 0; display: block;">
            <source src="${mediaItem.url}" type="video/mp4">
            您的浏览器不支持视频播放。
          </video>
          <p style="text-align: center; color: #666; font-size: 12px; margin: 4px 0;">${mediaItem.name}</p>
        </div><p><br></p>`;
        break;
      case 'audio':
        mediaHtml = `<div class="media-wrapper" contenteditable="false">
          <audio id="${mediaId}" controls style="width: 100%; margin: 16px 0; display: block;">
            <source src="${mediaItem.url}" type="audio/mpeg">
            您的浏览器不支持音频播放。
          </audio>
          <p style="text-align: center; color: #666; font-size: 12px; margin: 4px 0;">${mediaItem.name}</p>
        </div><p><br></p>`;
        break;
    }
    
    insertHTML(mediaHtml);
  };

  // 插入链接
  const insertLink = () => {
    const url = prompt('请输入链接地址:');
    if (url) {
      const selection = window.getSelection();
      const text = selection?.toString() || url;
      insertHTML(`<a href="${url}" target="_blank" style="color: #1890ff; text-decoration: none;">${text}</a>`);
    }
  };

  // 生成HTML
  const generateHTML = () => {
    const content = editorRef.current?.innerHTML || '';
    
    const htmlContent = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title || '未命名文章'}</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
            line-height: 1.6;
            color: #333;
            background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
            min-height: 100vh;
            padding: 40px 20px;
        }
        
        .container {
            max-width: 800px;
            margin: 0 auto;
            background: white;
            border-radius: 16px;
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
            overflow: hidden;
        }
        
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 40px;
            text-align: center;
        }
        
        .header h1 {
            font-size: 2.5em;
            margin-bottom: 10px;
            font-weight: 700;
        }
        
        .header .date {
            opacity: 0.9;
            font-size: 1.1em;
        }
        
        .content {
            padding: 40px;
            font-size: 16px;
            line-height: 1.8;
        }
        
        .content img {
            max-width: 100%;
            height: auto;
            border-radius: 12px;
            margin: 20px 0;
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
        }
        
        .content video, .content audio {
            max-width: 100%;
            border-radius: 12px;
            margin: 20px 0;
        }
        
        .content p {
            margin-bottom: 16px;
        }
        
        .content a {
            color: #1890ff;
            text-decoration: none;
        }
        
        .content a:hover {
            text-decoration: underline;
        }
        
        .content ul, .content ol {
            margin: 16px 0;
            padding-left: 32px;
        }
        
        .content li {
            margin-bottom: 8px;
        }
        
        .footer {
            background: #f8f9fa;
            padding: 30px 40px;
            text-align: center;
            color: #666;
            border-top: 1px solid #eee;
        }
        
        @media (max-width: 768px) {
            .container {
                margin: 20px;
                border-radius: 12px;
            }
            
            .header, .content, .footer {
                padding: 20px;
            }
            
            .header h1 {
                font-size: 2em;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>${title || '未命名文章'}</h1>
            <div class="date">${new Date().toLocaleDateString('zh-CN', { 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}</div>
        </div>
        <div class="content">
            ${content}
        </div>
        <div class="footer">
            <p>© ${new Date().getFullYear()} 内容编辑器生成</p>
        </div>
    </div>
</body>
</html>`;
    
    return htmlContent;
  };

  // 下载HTML文件
  const downloadHTML = () => {
    const htmlContent = generateHTML();
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title || '文章'}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    message.success('HTML文件下载成功！');
  };

  // 预览媒体文件
  const previewMedia = (mediaItem: MediaItem) => {
    setCurrentPreviewMedia(mediaItem);
    setMediaPreviewVisible(true);
  };

  return (
    <div className="content-editor-layout">
      <Content style={{ padding: 24 }}>
        <div className="editor-header">
          <Title level={2} style={{ margin: 0, color: '#1890ff' }}>📝 内容编辑器</Title>
          <Space>
            <Button icon={<SaveOutlined />} type="primary">保存</Button>
            <Button icon={<EyeOutlined />} onClick={() => setPreviewVisible(true)}>预览</Button>
            <Button icon={<DownloadOutlined />} type="primary" onClick={downloadHTML}>
              导出HTML
            </Button>
          </Space>
        </div>
        
        <Row gutter={24}>
          <Col span={18}>
            <Card className="editor-card">
              {/* 工具栏 */}
              <div className="editor-toolbar">
                <Space wrap size="small">
                  <Button 
                    icon={<BoldOutlined />} 
                    onClick={() => execCommand('bold')}
                    title="粗体"
                  />
                  <Button 
                    icon={<ItalicOutlined />} 
                    onClick={() => execCommand('italic')}
                    title="斜体"
                  />
                  <Button 
                    icon={<UnderlineOutlined />} 
                    onClick={() => execCommand('underline')}
                    title="下划线"
                  />
                  
                  <Divider type="vertical" />
                  
                  <Button 
                    icon={<AlignLeftOutlined />} 
                    onClick={() => execCommand('justifyLeft')}
                    title="左对齐"
                  />
                  <Button 
                    icon={<AlignCenterOutlined />} 
                    onClick={() => execCommand('justifyCenter')}
                    title="居中"
                  />
                  <Button 
                    icon={<AlignRightOutlined />} 
                    onClick={() => execCommand('justifyRight')}
                    title="右对齐"
                  />
                  
                  <Divider type="vertical" />
                  
                  <Button 
                    icon={<UnorderedListOutlined />} 
                    onClick={() => execCommand('insertUnorderedList')}
                    title="无序列表"
                  />
                  <Button 
                    icon={<OrderedListOutlined />} 
                    onClick={() => execCommand('insertOrderedList')}
                    title="有序列表"
                  />
                  
                  <Divider type="vertical" />
                  
                  <Button 
                    icon={<LinkOutlined />} 
                    onClick={insertLink}
                    title="插入链接"
                  />
                  
                  <Select
                    defaultValue="16px"
                    style={{ width: 80 }}
                    onChange={(value) => execCommand('fontSize', value)}
                    options={[
                      { label: '12px', value: '1' },
                      { label: '14px', value: '2' },
                      { label: '16px', value: '3' },
                      { label: '18px', value: '4' },
                      { label: '24px', value: '5' },
                      { label: '32px', value: '6' },
                      { label: '48px', value: '7' }
                    ]}
                  />
                  
                  <input
                    type="color"
                    onChange={(e) => execCommand('foreColor', e.target.value)}
                    title="文字颜色"
                    style={{ 
                      width: 32, 
                      height: 32, 
                      border: 'none', 
                      borderRadius: 4, 
                      cursor: 'pointer' 
                    }}
                  />
                </Space>
              </div>
              
              <Divider />
              
              {/* 标题输入 */}
              <Input
                placeholder="请输入文章标题..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                style={{ 
                  marginBottom: 16, 
                  fontSize: 24, 
                  fontWeight: 'bold',
                  border: 'none',
                  boxShadow: 'none'
                }}
                variant="borderless"
              />
              
              {/* 富文本编辑器 */}
              <div
                ref={editorRef}
                contentEditable
                className="rich-editor"
                style={{
                  minHeight: 500,
                  padding: 20,
                  border: '1px solid #d9d9d9',
                  borderRadius: 8,
                  fontSize: 16,
                  lineHeight: 1.6,
                  outline: 'none'
                }}
                suppressContentEditableWarning={true}
                onPaste={(e) => {
                  // 允许粘贴，但清理格式
                  e.preventDefault();
                  const text = e.clipboardData.getData('text/plain');
                  document.execCommand('insertText', false, text);
                }}
              />
            </Card>
          </Col>
          
          <Col span={6}>
            <Card title="📁 媒体库" className="media-card">
              <Upload.Dragger {...uploadProps} className="upload-area">
                <p className="ant-upload-drag-icon">
                  <PlusOutlined style={{ fontSize: 48, color: '#1890ff' }} />
                </p>
                <p className="ant-upload-text">点击或拖拽上传</p>
                <p className="ant-upload-hint">支持图片、视频、音频</p>
              </Upload.Dragger>
              
              <Divider />
              
              <div className="media-list">
                {mediaItems.map((item) => (
                  <Card
                    key={item.id}
                    size="small"
                    className="media-item"
                    actions={[
                      <Tooltip title="预览">
                        <Button
                          type="text"
                          icon={<SearchOutlined />}
                          onClick={() => previewMedia(item)}
                        />
                      </Tooltip>,
                      <Tooltip title="插入到文章">
                        <Button
                          type="text"
                          icon={<CopyOutlined />}
                          onClick={() => insertMedia(item)}
                        />
                      </Tooltip>,
                      <Tooltip title="删除">
                        <Button
                          type="text"
                          danger
                          icon={<DeleteOutlined />}
                          onClick={() => {
                            setMediaItems(prev => prev.filter(m => m.id !== item.id));
                            URL.revokeObjectURL(item.url);
                          }}
                        />
                      </Tooltip>
                    ]}
                  >
                    <div 
                      className="media-preview" 
                      onClick={() => previewMedia(item)}
                      style={{ cursor: 'pointer' }}
                    >
                      {item.type === 'image' && (
                        <img 
                          src={item.url} 
                          alt={item.name} 
                          style={{ 
                            width: '100%', 
                            height: 60, 
                            objectFit: 'cover', 
                            borderRadius: 4,
                            transition: 'transform 0.3s ease'
                          }} 
                          onMouseEnter={(e) => {
                            e.currentTarget.style.transform = 'scale(1.05)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.transform = 'scale(1)';
                          }}
                        />
                      )}
                      {item.type === 'video' && (
                        <div style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'center', 
                          height: 60, 
                          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 
                          borderRadius: 4,
                          color: 'white',
                          position: 'relative',
                          overflow: 'hidden'
                        }}>
                          <VideoCameraOutlined style={{ fontSize: 24 }} />
                          <div style={{
                            position: 'absolute',
                            bottom: 4,
                            right: 4,
                            fontSize: 10,
                            background: 'rgba(0,0,0,0.5)',
                            padding: '2px 4px',
                            borderRadius: 2
                          }}>
                            视频
                          </div>
                        </div>
                      )}
                      {item.type === 'audio' && (
                        <div style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'center', 
                          height: 60, 
                          background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', 
                          borderRadius: 4,
                          color: 'white',
                          position: 'relative'
                        }}>
                          <AudioOutlined style={{ fontSize: 24 }} />
                          <div style={{
                            position: 'absolute',
                            bottom: 4,
                            right: 4,
                            fontSize: 10,
                            background: 'rgba(0,0,0,0.5)',
                            padding: '2px 4px',
                            borderRadius: 2
                          }}>
                            音频
                          </div>
                        </div>
                      )}
                    </div>
                    <Text ellipsis title={item.name} style={{ fontSize: 12 }}>
                      {item.name}
                    </Text>
                  </Card>
                ))}
              </div>
            </Card>
          </Col>
        </Row>
        
        {/* 文章预览模态框 */}
        <Modal
          title="📖 预览效果"
          open={previewVisible}
          onCancel={() => setPreviewVisible(false)}
          width="90%"
          style={{ top: 20 }}
          footer={[
            <Button key="download" type="primary" icon={<DownloadOutlined />} onClick={downloadHTML}>
              导出HTML
            </Button>,
            <Button key="close" onClick={() => setPreviewVisible(false)}>
              关闭
            </Button>
          ]}
        >
          <div 
            className="preview-modal-content"
            dangerouslySetInnerHTML={{ __html: generateHTML() }}
            style={{ maxHeight: '70vh', overflow: 'auto' }}
          />
        </Modal>

        {/* 媒体预览模态框 */}
        <Modal
          title={`🎬 ${currentPreviewMedia?.name || '媒体预览'}`}
          open={mediaPreviewVisible}
          onCancel={() => {
            setMediaPreviewVisible(false);
            setCurrentPreviewMedia(null);
          }}
          width="80%"
          style={{ top: 50 }}
          footer={[
            <Button 
              key="insert" 
              type="primary" 
              icon={<CopyOutlined />} 
              onClick={() => {
                if (currentPreviewMedia) {
                  insertMedia(currentPreviewMedia);
                  setMediaPreviewVisible(false);
                  message.success('媒体已插入到文章中');
                }
              }}
            >
              插入到文章
            </Button>,
            <Button key="close" onClick={() => {
              setMediaPreviewVisible(false);
              setCurrentPreviewMedia(null);
            }}>
              关闭
            </Button>
          ]}
        >
          {currentPreviewMedia && (
            <div className="media-preview-container">
              {currentPreviewMedia.type === 'image' && (
                <div style={{ textAlign: 'center' }}>
                  <img 
                    src={currentPreviewMedia.url} 
                    alt={currentPreviewMedia.name}
                    style={{ 
                      maxWidth: '100%', 
                      maxHeight: '60vh', 
                      borderRadius: 8,
                      boxShadow: '0 8px 24px rgba(0, 0, 0, 0.1)'
                    }}
                  />
                  <div className="media-info">
                    <p><strong>文件名:</strong> <span>{currentPreviewMedia.name}</span></p>
                    <p><strong>文件大小:</strong> <span>{currentPreviewMedia.size ? (currentPreviewMedia.size / 1024 / 1024).toFixed(2) + ' MB' : '未知'}</span></p>
                    <p><strong>文件类型:</strong> <span>图片文件</span></p>
                    <p><strong>上传时间:</strong> <span>{new Date().toLocaleString('zh-CN')}</span></p>
                  </div>
                </div>
              )}
              
              {currentPreviewMedia.type === 'video' && (
                <div style={{ textAlign: 'center' }}>
                  <video 
                    controls 
                    style={{ 
                      maxWidth: '100%', 
                      maxHeight: '60vh',
                      borderRadius: 8,
                      boxShadow: '0 8px 24px rgba(0, 0, 0, 0.1)'
                    }}
                  >
                    <source src={currentPreviewMedia.url} type="video/mp4" />
                    您的浏览器不支持视频播放。
                  </video>
                  <div className="media-info">
                    <p><strong>文件名:</strong> <span>{currentPreviewMedia.name}</span></p>
                    <p><strong>文件大小:</strong> <span>{currentPreviewMedia.size ? (currentPreviewMedia.size / 1024 / 1024).toFixed(2) + ' MB' : '未知'}</span></p>
                    <p><strong>文件类型:</strong> <span>视频文件</span></p>
                    <p><strong>上传时间:</strong> <span>{new Date().toLocaleString('zh-CN')}</span></p>
                  </div>
                </div>
              )}
              
              {currentPreviewMedia.type === 'audio' && (
                <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                  <div style={{
                    background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                    borderRadius: 16,
                    padding: 40,
                    marginBottom: 24,
                    color: 'white'
                  }}>
                    <AudioOutlined style={{ fontSize: 64, marginBottom: 16 }} />
                    <h3 style={{ color: 'white', margin: 0 }}>{currentPreviewMedia.name}</h3>
                  </div>
                  
                  <audio 
                    controls 
                    style={{ 
                      width: '100%',
                      maxWidth: 500,
                      height: 54,
                      borderRadius: 8
                    }}
                  >
                    <source src={currentPreviewMedia.url} type="audio/mpeg" />
                    您的浏览器不支持音频播放。
                  </audio>
                  
                  <div className="media-info">
                    <p><strong>文件名:</strong> <span>{currentPreviewMedia.name}</span></p>
                    <p><strong>文件大小:</strong> <span>{currentPreviewMedia.size ? (currentPreviewMedia.size / 1024 / 1024).toFixed(2) + ' MB' : '未知'}</span></p>
                    <p><strong>文件类型:</strong> <span>音频文件</span></p>
                    <p><strong>上传时间:</strong> <span>{new Date().toLocaleString('zh-CN')}</span></p>
                  </div>
                </div>
              )}
            </div>
          )}
        </Modal>
      </Content>
    </div>
  );
};

export default ContentEditor;