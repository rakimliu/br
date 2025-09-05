import React, { useState } from 'react';
import { Layout, Menu, Input, Avatar, Dropdown, Badge, Button, Space } from 'antd';
import {
  PieChartOutlined,
  FolderOutlined,
  TagOutlined,
  EditOutlined,
  FileTextOutlined,
  SearchOutlined,
  BellOutlined,
  UserOutlined,
  SettingOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from '@ant-design/icons';
import { useNavigate, Outlet, useLocation } from 'react-router-dom';
import { useAppContext } from '../contexts/AppContext';
import './Main.css';

const { Header, Content, Footer, Sider } = Layout;
const { Search } = Input;

function getItem(label: string, key: string, icon: React.ReactNode, children?: any[]) {
  return {
    key,
    icon,
    children,
    label,
  };
}

const menuItems = [
  getItem('仪表盘', '/dashboard', <PieChartOutlined />),
  getItem('资源库', '/resources', <FolderOutlined />),
  getItem('标签管理', '/tags', <TagOutlined />),
  getItem('内容编辑器', '/editor', <EditOutlined />),
  getItem('文章管理', '/articles', <FileTextOutlined />),
];

function Main() {
  const { state, dispatch } = useAppContext();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchValue, setSearchValue] = useState('');

  const handleMenuClick = (e: { key: string }) => {
    navigate(e.key);
  };

  const handleSearch = (value: string) => {
    if (value.trim()) {
      dispatch({
        type: 'SET_SEARCH_CRITERIA',
        payload: {
          ...state.searchCriteria,
          keyword: value.trim()
        }
      });
      navigate('/search');
    }
  };

  const toggleSidebar = () => {
    dispatch({ type: 'TOGGLE_SIDEBAR' });
  };

  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: '个人资料',
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: '系统设置',
    },
    {
      type: 'divider' as const,
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      danger: true,
    },
  ];

  const handleUserMenuClick = (e: { key: string }) => {
    switch (e.key) {
      case 'logout':
        dispatch({ type: 'SET_AUTHENTICATED', payload: false });
        dispatch({ type: 'SET_USER', payload: null });
        navigate('/login');
        break;
      case 'profile':
        // 处理个人资料
        break;
      case 'settings':
        // 处理系统设置
        break;
    }
  };

  // 获取当前选中的菜单项
  const getSelectedKeys = () => {
    const path = location.pathname;
    if (path.startsWith('/dashboard')) return ['/dashboard'];
    if (path.startsWith('/resources')) return ['/resources'];
    if (path.startsWith('/tags')) return ['/tags'];
    if (path.startsWith('/editor')) return ['/editor'];
    if (path.startsWith('/articles')) return ['/articles'];
    return ['/dashboard'];
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider 
        collapsible 
        collapsed={state.sidebarCollapsed} 
        onCollapse={toggleSidebar}
        style={{ 
          background: '#fff',
          boxShadow: '2px 0 8px rgba(0,0,0,0.1)'
        }}
        width={240}
        collapsedWidth={80}
      >
        <div className="logo">
          {state.sidebarCollapsed ? (
            <div className="logo-collapsed">
              <FolderOutlined style={{ fontSize: '24px', color: '#1890ff' }} />
            </div>
          ) : (
            <div className="logo-full">
              <FolderOutlined style={{ fontSize: '24px', color: '#1890ff', marginRight: '8px' }} />
              <span>资源管理系统</span>
            </div>
          )}
        </div>
        
        <Menu
          theme="light"
          selectedKeys={getSelectedKeys()}
          mode="inline"
          items={menuItems}
          onClick={handleMenuClick}
          style={{ borderRight: 'none' }}
        />
      </Sider>
      
      <Layout className="site-layout">
        <Header className="site-layout-header">
          <div className="header-left">
            <Button
              type="text"
              icon={state.sidebarCollapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={toggleSidebar}
              style={{ fontSize: '16px', width: 64, height: 64 }}
            />
          </div>
          
          <div className="header-center">
            <Search
              placeholder="搜索资源、文章..."
              allowClear
              enterButton={<SearchOutlined />}
              size="middle"
              style={{ width: 400 }}
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              onSearch={handleSearch}
            />
          </div>
          
          <div className="header-right">
            <Space size="middle">
              <Badge count={5} size="small">
                <Button type="text" icon={<BellOutlined />} size="large" />
              </Badge>
              
              <Dropdown
                menu={{
                  items: userMenuItems,
                  onClick: handleUserMenuClick,
                }}
                placement="bottomRight"
                arrow
              >
                <div className="user-info">
                  <Avatar 
                    size="small" 
                    icon={<UserOutlined />} 
                    style={{ marginRight: '8px' }}
                  />
                  {!state.sidebarCollapsed && (
                    <span className="username">
                      {state.user?.username || '用户'}
                    </span>
                  )}
                </div>
              </Dropdown>
            </Space>
          </div>
        </Header>
        
        <Content className="site-layout-content">
          <div className="content-wrapper">
            <Outlet />
          </div>
        </Content>
        
        <Footer className="site-layout-footer">
          资源管理系统 ©2024 Created by Your Team
        </Footer>
      </Layout>
    </Layout>
  );
}

export default Main;