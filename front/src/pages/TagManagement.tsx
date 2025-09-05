import React, { useEffect, useState } from 'react';
import {
  Card,
  Button,
  Form,
  Input,
  Modal,
  Space,
  Table,
  Typography,
  message,
  ColorPicker,
  Tag as AntTag,
  Popconfirm,
  Empty
} from 'antd';
import {
  PlusOutlined,
  TagOutlined,
  EditOutlined,
  DeleteOutlined
} from '@ant-design/icons';
import { useTags } from '../contexts/AppContext';
import type { Tag } from '../types';
import { DEFAULT_COLORS } from '../types';
import './TagManagement.css';

const { Title, Text } = Typography;

const TagManagement: React.FC = () => {
  const { tags, loading, setTags, addTag, updateTag, deleteTag, setLoading } = useTags();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingTag, setEditingTag] = useState<Tag | null>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    loadTags();
  }, []);

  const loadTags = async () => {
    setLoading(true);
    // 模拟API调用
    setTimeout(() => {
      const mockTags: Tag[] = [
        {
          id: '1',
          name: '产品',
          color: '#1890ff',
          description: '产品相关的资源和文章',
          createdDate: new Date('2024-01-15'),
          resourceCount: 15
        },
        {
          id: '2',
          name: '营销',
          color: '#52c41a',
          description: '营销活动和宣传材料',
          createdDate: new Date('2024-01-10'),
          resourceCount: 8
        },
        {
          id: '3',
          name: '技术',
          color: '#722ed1',
          description: '技术文档和开发资源',
          createdDate: new Date('2024-01-05'),
          resourceCount: 23
        }
      ];
      setTags(mockTags);
      setLoading(false);
    }, 1000);
  };

  const showModal = (tag?: Tag) => {
    if (tag) {
      setEditingTag(tag);
      form.setFieldsValue({
        name: tag.name,
        color: tag.color,
        description: tag.description
      });
    } else {
      setEditingTag(null);
      form.resetFields();
      form.setFieldsValue({
        color: DEFAULT_COLORS[0]
      });
    }
    setIsModalVisible(true);
  };

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      
      if (editingTag) {
        // 更新标签
        const updatedTag: Tag = {
          ...editingTag,
          name: values.name,
          color: values.color,
          description: values.description
        };
        updateTag(updatedTag);
        message.success('标签更新成功');
      } else {
        // 创建新标签
        const newTag: Tag = {
          id: Date.now().toString(),
          name: values.name,
          color: values.color,
          description: values.description,
          createdDate: new Date(),
          resourceCount: 0
        };
        addTag(newTag);
        message.success('标签创建成功');
      }
      
      setIsModalVisible(false);
      form.resetFields();
      setEditingTag(null);
    } catch (errorInfo) {
      console.log('验证失败:', errorInfo);
    }
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
    setEditingTag(null);
  };

  const handleDelete = (tagId: string) => {
    deleteTag(tagId);
    message.success('标签删除成功');
  };

  const columns = [
    {
      title: '标签',
      dataIndex: 'name',
      key: 'name',
      render: (name: string, record: Tag) => (
        <Space>
          <AntTag color={record.color}>{name}</AntTag>
        </Space>
      ),
    },
    {
      title: '颜色',
      dataIndex: 'color',
      key: 'color',
      width: 100,
      render: (color: string) => (
        <div
          style={{
            width: 20,
            height: 20,
            backgroundColor: color,
            borderRadius: 4,
            border: '1px solid #d9d9d9'
          }}
        />
      ),
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      render: (description: string) => (
        <Text type="secondary">{description || '暂无描述'}</Text>
      ),
    },
    {
      title: '资源数量',
      dataIndex: 'resourceCount',
      key: 'resourceCount',
      width: 100,
      render: (count: number) => (
        <Text strong>{count}</Text>
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'createdDate',
      key: 'createdDate',
      width: 120,
      render: (date: Date) => new Date(date).toLocaleDateString(),
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      render: (_: any, record: Tag) => (
        <Space size="small">
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => showModal(record)}
          />
          <Popconfirm
            title="确认删除"
            description="确定要删除这个标签吗？"
            onConfirm={() => handleDelete(record.id)}
            okText="删除"
            cancelText="取消"
          >
            <Button
              type="text"
              danger
              icon={<DeleteOutlined />}
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="tag-management">
      <div style={{ marginBottom: 24 }}>
        <Title level={2} style={{ margin: 0, color: '#1890ff' }}>
          🏷️ 标签管理
        </Title>
        <Text type="secondary">创建和管理资源标签</Text>
      </div>

      <Card className="tag-management-card">
        <div className="tag-management-header">
          <div className="header-info">
            <Title level={4} style={{ margin: 0 }}>
              标签列表
            </Title>
            <Text type="secondary">
              共 {tags.length} 个标签
            </Text>
          </div>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => showModal()}
          >
            新建标签
          </Button>
        </div>

        {tags.length === 0 && !loading ? (
          <Empty
            description="暂无标签"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          >
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => showModal()}
            >
              创建第一个标签
            </Button>
          </Empty>
        ) : (
          <Table
            columns={columns}
            dataSource={tags}
            rowKey="id"
            loading={loading}
            pagination={{
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total, range) => 
                `第 ${range[0]}-${range[1]} 项，共 ${total} 项`
            }}
          />
        )}
      </Card>

      <Modal
        title={editingTag ? '编辑标签' : '新建标签'}
        open={isModalVisible}
        onOk={handleOk}
        onCancel={handleCancel}
        okText={editingTag ? '更新' : '创建'}
        cancelText="取消"
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="name"
            label="标签名称"
            rules={[
              { required: true, message: '请输入标签名称' },
              { max: 20, message: '标签名称不能超过20个字符' }
            ]}
          >
            <Input placeholder="请输入标签名称" />
          </Form.Item>

          <Form.Item
            name="color"
            label="标签颜色"
            rules={[{ required: true, message: '请选择标签颜色' }]}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <ColorPicker
                showText
                format="hex"
                presets={[
                  {
                    label: '推荐颜色',
                    colors: DEFAULT_COLORS
                  }
                ]}
              />
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {DEFAULT_COLORS.map(color => (
                  <div
                    key={color}
                    style={{
                      width: 24,
                      height: 24,
                      backgroundColor: color,
                      borderRadius: 4,
                      cursor: 'pointer',
                      border: '2px solid transparent'
                    }}
                    onClick={() => form.setFieldsValue({ color })}
                  />
                ))}
              </div>
            </div>
          </Form.Item>

          <Form.Item
            name="description"
            label="标签描述"
            rules={[{ max: 100, message: '描述不能超过100个字符' }]}
          >
            <Input.TextArea
              rows={3}
              placeholder="请输入标签描述（可选）"
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default TagManagement;