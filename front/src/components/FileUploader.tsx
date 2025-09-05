import React, { useState, useCallback } from 'react';
import { Upload, message, Progress, Card, Button, Space, Typography, Alert } from 'antd';
import {
  InboxOutlined,
  UploadOutlined,
  DeleteOutlined,
  PauseCircleOutlined,
  PlayCircleOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined
} from '@ant-design/icons';
import type { FileUploaderProps, UploadProgress } from '../types';
import { FILE_TYPES, MAX_FILE_SIZE } from '../types';
import './FileUploader.css';

const { Dragger } = Upload;
const { Text } = Typography;

const FileUploader: React.FC<FileUploaderProps> = ({
  onUpload,
  onProgress,
  accept = '*',
  maxSize = 100 * 1024 * 1024, // 100MB default
  multiple = true,
  disabled = false
}) => {
  const [uploadQueue, setUploadQueue] = useState<UploadProgress[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);

  // 获取文件类型
  const getFileType = (fileName: string): 'image' | 'video' | 'audio' | 'document' => {
    const ext = fileName.split('.').pop()?.toLowerCase() || '';
    
    if (FILE_TYPES.IMAGE.includes(ext)) return 'image';
    if (FILE_TYPES.VIDEO.includes(ext)) return 'video';
    if (FILE_TYPES.AUDIO.includes(ext)) return 'audio';
    return 'document';
  };

  // 验证文件
  const validateFile = (file: File): { valid: boolean; error?: string } => {
    // 检查文件大小
    const fileType = getFileType(file.name);
    const maxSizeForType = MAX_FILE_SIZE[fileType.toUpperCase() as keyof typeof MAX_FILE_SIZE];
    
    if (file.size > maxSizeForType) {
      return {
        valid: false,
        error: `文件大小超过限制 (${(maxSizeForType / 1024 / 1024).toFixed(0)}MB)`
      };
    }

    // 检查文件类型
    if (accept !== '*') {
      const acceptedTypes = accept.split(',').map(type => type.trim());
      const fileExt = '.' + file.name.split('.').pop()?.toLowerCase();
      const mimeType = file.type;
      
      const isAccepted = acceptedTypes.some(type => {
        if (type.startsWith('.')) {
          return type === fileExt;
        }
        if (type.includes('*')) {
          return mimeType.startsWith(type.replace('*', ''));
        }
        return type === mimeType;
      });

      if (!isAccepted) {
        return {
          valid: false,
          error: '不支持的文件类型'
        };
      }
    }

    return { valid: true };
  };

  // 模拟上传进度
  const simulateUpload = useCallback((uploadId: string, file: File) => {
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 15;
      
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        
        // 更新为成功状态
        setUploadQueue(prev => 
          prev.map(item => 
            item.id === uploadId 
              ? { ...item, progress: 100, status: 'success' }
              : item
          )
        );
        
        // 通知上传完成
        onUpload?.([file]);
        
        // 3秒后从队列中移除
        setTimeout(() => {
          setUploadQueue(prev => prev.filter(item => item.id !== uploadId));
        }, 3000);
        
      } else {
        setUploadQueue(prev => 
          prev.map(item => 
            item.id === uploadId 
              ? { ...item, progress: Math.round(progress) }
              : item
          )
        );
      }
    }, 200);

    return interval;
  }, [onUpload]);

  // 处理文件上传
  const handleUpload = useCallback((file: File) => {
    // 验证文件
    const validation = validateFile(file);
    if (!validation.valid) {
      message.error(`${file.name}: ${validation.error}`);
      return false;
    }

    // 创建上传进度项
    const uploadId = `${Date.now()}-${Math.random()}`;
    const uploadItem: UploadProgress = {
      id: uploadId,
      fileName: file.name,
      progress: 0,
      status: 'uploading'
    };

    setUploadQueue(prev => [...prev, uploadItem]);
    
    // 开始模拟上传
    simulateUpload(uploadId, file);
    
    return false; // 阻止默认上传行为
  }, [simulateUpload]);

  // 处理多文件上传
  const handleMultipleUpload = useCallback((fileList: File[]) => {
    fileList.forEach(file => handleUpload(file));
  }, [handleUpload]);

  // 取消上传
  const cancelUpload = (uploadId: string) => {
    setUploadQueue(prev => 
      prev.map(item => 
        item.id === uploadId 
          ? { ...item, status: 'error', error: '用户取消' }
          : item
      )
    );
  };

  // 重试上传
  const retryUpload = (uploadId: string) => {
    const uploadItem = uploadQueue.find(item => item.id === uploadId);
    if (uploadItem) {
      setUploadQueue(prev => 
        prev.map(item => 
          item.id === uploadId 
            ? { ...item, progress: 0, status: 'uploading', error: undefined }
            : item
        )
      );
      
      // 这里应该重新开始上传，暂时用模拟
      // simulateUpload(uploadId, file);
    }
  };

  // 清除完成的上传
  const clearCompleted = () => {
    setUploadQueue(prev => 
      prev.filter(item => item.status === 'uploading')
    );
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getStatusIcon = (status: UploadProgress['status']) => {
    switch (status) {
      case 'uploading':
        return <UploadOutlined spin />;
      case 'success':
        return <CheckCircleOutlined style={{ color: '#52c41a' }} />;
      case 'error':
        return <ExclamationCircleOutlined style={{ color: '#ff4d4f' }} />;
      default:
        return <UploadOutlined />;
    }
  };

  return (
    <div className="file-uploader">
      <Dragger
        name="file"
        multiple={multiple}
        beforeUpload={handleUpload}
        showUploadList={false}
        disabled={disabled}
        className={`upload-dragger ${isDragOver ? 'drag-over' : ''}`}
        onDragEnter={() => setIsDragOver(true)}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={() => setIsDragOver(false)}
      >
        <p className="ant-upload-drag-icon">
          <InboxOutlined style={{ fontSize: 48, color: isDragOver ? '#1890ff' : '#8c8c8c' }} />
        </p>
        <p className="ant-upload-text">
          {isDragOver ? '释放文件开始上传' : '点击或拖拽文件到此处上传'}
        </p>
        <p className="ant-upload-hint">
          支持单个或批量上传。最大文件大小: {formatFileSize(maxSize)}
        </p>
      </Dragger>

      {/* 上传队列 */}
      {uploadQueue.length > 0 && (
        <Card 
          className="upload-queue"
          title={
            <div className="queue-header">
              <span>上传队列 ({uploadQueue.length})</span>
              <Button 
                type="text" 
                size="small" 
                onClick={clearCompleted}
                disabled={!uploadQueue.some(item => item.status !== 'uploading')}
              >
                清除已完成
              </Button>
            </div>
          }
          size="small"
        >
          <div className="upload-list">
            {uploadQueue.map(item => (
              <div key={item.id} className="upload-item">
                <div className="upload-item-info">
                  <div className="upload-item-header">
                    <span className="file-name">{item.fileName}</span>
                    <div className="upload-actions">
                      {item.status === 'uploading' && (
                        <Button
                          type="text"
                          size="small"
                          icon={<PauseCircleOutlined />}
                          onClick={() => cancelUpload(item.id)}
                        />
                      )}
                      {item.status === 'error' && (
                        <Button
                          type="text"
                          size="small"
                          icon={<PlayCircleOutlined />}
                          onClick={() => retryUpload(item.id)}
                        />
                      )}
                      <Button
                        type="text"
                        size="small"
                        icon={<DeleteOutlined />}
                        onClick={() => setUploadQueue(prev => 
                          prev.filter(i => i.id !== item.id)
                        )}
                      />
                    </div>
                  </div>
                  
                  <div className="upload-progress-info">
                    <div className="progress-text">
                      {getStatusIcon(item.status)}
                      <span className="progress-percentage">
                        {item.status === 'success' ? '上传完成' : 
                         item.status === 'error' ? (item.error || '上传失败') :
                         `${item.progress}%`}
                      </span>
                    </div>
                  </div>
                  
                  {item.status === 'uploading' && (
                    <Progress
                      percent={item.progress}
                      showInfo={false}
                      strokeColor="#1890ff"
                      size="small"
                    />
                  )}
                  
                  {item.status === 'error' && (
                    <Progress
                      percent={100}
                      showInfo={false}
                      status="exception"
                      size="small"
                    />
                  )}
                  
                  {item.status === 'success' && (
                    <Progress
                      percent={100}
                      showInfo={false}
                      status="success"
                      size="small"
                    />
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* 上传提示信息 */}
      <div className="upload-tips">
        <Alert
          message="上传提示"
          description={
            <ul>
              <li>支持的图片格式: JPG, PNG, GIF, WebP (最大 {(MAX_FILE_SIZE.IMAGE / 1024 / 1024).toFixed(0)}MB)</li>
              <li>支持的视频格式: MP4, AVI, MOV, WMV (最大 {(MAX_FILE_SIZE.VIDEO / 1024 / 1024).toFixed(0)}MB)</li>
              <li>支持的音频格式: MP3, WAV, FLAC, AAC (最大 {(MAX_FILE_SIZE.AUDIO / 1024 / 1024).toFixed(0)}MB)</li>
              <li>支持的文档格式: PDF, DOC, XLS, PPT (最大 {(MAX_FILE_SIZE.DOCUMENT / 1024 / 1024).toFixed(0)}MB)</li>
            </ul>
          }
          type="info"
          showIcon
          style={{ marginTop: 16 }}
        />
      </div>
    </div>
  );
};

export default FileUploader;