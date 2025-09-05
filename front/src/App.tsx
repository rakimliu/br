import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { AppProvider } from './contexts/AppContext';
import Login from './pages/Login';
import Main from './pages/Main';
import Dashboard from './pages/Dashboard';
import ResourceLibrary from './pages/ResourceLibrary';
import TagManagement from './pages/TagManagement';
import ContentEditor from './pages/ContentEditor';
import ArticleList from './pages/ArticleList';
import SearchResults from './pages/SearchResults';
import './App.css';

function App() {
  return (
    <ConfigProvider locale={zhCN}>
      <AppProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/main" element={<Main />}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="resources" element={<ResourceLibrary />} />
              <Route path="tags" element={<TagManagement />} />
              <Route path="editor" element={<ContentEditor />} />
              <Route path="editor/:id" element={<ContentEditor />} />
              <Route path="articles" element={<ArticleList />} />
              <Route path="search" element={<SearchResults />} />
            </Route>
            {/* 直接访问路径的重定向 */}
            <Route path="/dashboard" element={<Main />}>
              <Route index element={<Dashboard />} />
            </Route>
            <Route path="/resources" element={<Main />}>
              <Route index element={<ResourceLibrary />} />
            </Route>
            <Route path="/tags" element={<Main />}>
              <Route index element={<TagManagement />} />
            </Route>
            <Route path="/editor" element={<Main />}>
              <Route index element={<ContentEditor />} />
            </Route>
            <Route path="/articles" element={<Main />}>
              <Route index element={<ArticleList />} />
            </Route>
            <Route path="/search" element={<Main />}>
              <Route index element={<SearchResults />} />
            </Route>
          </Routes>
        </Router>
      </AppProvider>
    </ConfigProvider>
  );
}

export default App;
