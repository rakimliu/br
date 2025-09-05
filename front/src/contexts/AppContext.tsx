import React, { createContext, useContext, useReducer } from 'react';
import type { ReactNode } from 'react';
import type { Resource, Tag, Article, User, DashboardStats, SearchCriteria } from '../types';

// 状态接口定义
interface AppState {
  // 用户状态
  user: User | null;
  isAuthenticated: boolean;
  
  // 资源状态
  resources: Resource[];
  selectedResources: string[];
  resourcesLoading: boolean;
  
  // 标签状态
  tags: Tag[];
  tagsLoading: boolean;
  
  // 文章状态
  articles: Article[];
  articlesLoading: boolean;
  
  // 搜索状态
  searchCriteria: SearchCriteria;
  searchResults: Resource[];
  searchLoading: boolean;
  
  // 仪表盘状态
  dashboardStats: DashboardStats | null;
  statsLoading: boolean;
  
  // UI状态
  sidebarCollapsed: boolean;
  theme: 'light' | 'dark';
  viewMode: 'grid' | 'list';
}

// 动作类型定义
type AppAction =
  // 用户动作
  | { type: 'SET_USER'; payload: User | null }
  | { type: 'SET_AUTHENTICATED'; payload: boolean }
  
  // 资源动作
  | { type: 'SET_RESOURCES'; payload: Resource[] }
  | { type: 'ADD_RESOURCE'; payload: Resource }
  | { type: 'UPDATE_RESOURCE'; payload: Resource }
  | { type: 'DELETE_RESOURCE'; payload: string }
  | { type: 'SET_SELECTED_RESOURCES'; payload: string[] }
  | { type: 'SET_RESOURCES_LOADING'; payload: boolean }
  
  // 标签动作
  | { type: 'SET_TAGS'; payload: Tag[] }
  | { type: 'ADD_TAG'; payload: Tag }
  | { type: 'UPDATE_TAG'; payload: Tag }
  | { type: 'DELETE_TAG'; payload: string }
  | { type: 'SET_TAGS_LOADING'; payload: boolean }
  
  // 文章动作
  | { type: 'SET_ARTICLES'; payload: Article[] }
  | { type: 'ADD_ARTICLE'; payload: Article }
  | { type: 'UPDATE_ARTICLE'; payload: Article }
  | { type: 'DELETE_ARTICLE'; payload: string }
  | { type: 'SET_ARTICLES_LOADING'; payload: boolean }
  
  // 搜索动作
  | { type: 'SET_SEARCH_CRITERIA'; payload: SearchCriteria }
  | { type: 'SET_SEARCH_RESULTS'; payload: Resource[] }
  | { type: 'SET_SEARCH_LOADING'; payload: boolean }
  
  // 仪表盘动作
  | { type: 'SET_DASHBOARD_STATS'; payload: DashboardStats }
  | { type: 'SET_STATS_LOADING'; payload: boolean }
  
  // UI动作
  | { type: 'TOGGLE_SIDEBAR' }
  | { type: 'SET_THEME'; payload: 'light' | 'dark' }
  | { type: 'SET_VIEW_MODE'; payload: 'grid' | 'list' };

// 初始状态
const initialState: AppState = {
  user: null,
  isAuthenticated: false,
  
  resources: [],
  selectedResources: [],
  resourcesLoading: false,
  
  tags: [],
  tagsLoading: false,
  
  articles: [],
  articlesLoading: false,
  
  searchCriteria: {
    keyword: '',
    fileTypes: [],
    tags: [],
    sortBy: 'date',
    sortOrder: 'desc'
  },
  searchResults: [],
  searchLoading: false,
  
  dashboardStats: null,
  statsLoading: false,
  
  sidebarCollapsed: false,
  theme: 'light',
  viewMode: 'grid'
};

// Reducer函数
function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    // 用户相关
    case 'SET_USER':
      return { ...state, user: action.payload };
    case 'SET_AUTHENTICATED':
      return { ...state, isAuthenticated: action.payload };
    
    // 资源相关
    case 'SET_RESOURCES':
      return { ...state, resources: action.payload };
    case 'ADD_RESOURCE':
      return { ...state, resources: [...state.resources, action.payload] };
    case 'UPDATE_RESOURCE':
      return {
        ...state,
        resources: state.resources.map(r => 
          r.id === action.payload.id ? action.payload : r
        )
      };
    case 'DELETE_RESOURCE':
      return {
        ...state,
        resources: state.resources.filter(r => r.id !== action.payload)
      };
    case 'SET_SELECTED_RESOURCES':
      return { ...state, selectedResources: action.payload };
    case 'SET_RESOURCES_LOADING':
      return { ...state, resourcesLoading: action.payload };
    
    // 标签相关
    case 'SET_TAGS':
      return { ...state, tags: action.payload };
    case 'ADD_TAG':
      return { ...state, tags: [...state.tags, action.payload] };
    case 'UPDATE_TAG':
      return {
        ...state,
        tags: state.tags.map(t => 
          t.id === action.payload.id ? action.payload : t
        )
      };
    case 'DELETE_TAG':
      return {
        ...state,
        tags: state.tags.filter(t => t.id !== action.payload)
      };
    case 'SET_TAGS_LOADING':
      return { ...state, tagsLoading: action.payload };
    
    // 文章相关
    case 'SET_ARTICLES':
      return { ...state, articles: action.payload };
    case 'ADD_ARTICLE':
      return { ...state, articles: [...state.articles, action.payload] };
    case 'UPDATE_ARTICLE':
      return {
        ...state,
        articles: state.articles.map(a => 
          a.id === action.payload.id ? action.payload : a
        )
      };
    case 'DELETE_ARTICLE':
      return {
        ...state,
        articles: state.articles.filter(a => a.id !== action.payload)
      };
    case 'SET_ARTICLES_LOADING':
      return { ...state, articlesLoading: action.payload };
    
    // 搜索相关
    case 'SET_SEARCH_CRITERIA':
      return { ...state, searchCriteria: action.payload };
    case 'SET_SEARCH_RESULTS':
      return { ...state, searchResults: action.payload };
    case 'SET_SEARCH_LOADING':
      return { ...state, searchLoading: action.payload };
    
    // 仪表盘相关
    case 'SET_DASHBOARD_STATS':
      return { ...state, dashboardStats: action.payload };
    case 'SET_STATS_LOADING':
      return { ...state, statsLoading: action.payload };
    
    // UI相关
    case 'TOGGLE_SIDEBAR':
      return { ...state, sidebarCollapsed: !state.sidebarCollapsed };
    case 'SET_THEME':
      return { ...state, theme: action.payload };
    case 'SET_VIEW_MODE':
      return { ...state, viewMode: action.payload };
    
    default:
      return state;
  }
}

// Context创建
const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
} | null>(null);

// Provider组件
export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
};

// Hook for using context
export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};

// 便捷的Hook函数
export const useResources = () => {
  const { state, dispatch } = useAppContext();
  return {
    resources: state.resources,
    selectedResources: state.selectedResources,
    loading: state.resourcesLoading,
    setResources: (resources: Resource[]) => 
      dispatch({ type: 'SET_RESOURCES', payload: resources }),
    addResource: (resource: Resource) => 
      dispatch({ type: 'ADD_RESOURCE', payload: resource }),
    updateResource: (resource: Resource) => 
      dispatch({ type: 'UPDATE_RESOURCE', payload: resource }),
    deleteResource: (id: string) => 
      dispatch({ type: 'DELETE_RESOURCE', payload: id }),
    setSelectedResources: (ids: string[]) => 
      dispatch({ type: 'SET_SELECTED_RESOURCES', payload: ids }),
    setLoading: (loading: boolean) => 
      dispatch({ type: 'SET_RESOURCES_LOADING', payload: loading })
  };
};

export const useTags = () => {
  const { state, dispatch } = useAppContext();
  return {
    tags: state.tags,
    loading: state.tagsLoading,
    setTags: (tags: Tag[]) => 
      dispatch({ type: 'SET_TAGS', payload: tags }),
    addTag: (tag: Tag) => 
      dispatch({ type: 'ADD_TAG', payload: tag }),
    updateTag: (tag: Tag) => 
      dispatch({ type: 'UPDATE_TAG', payload: tag }),
    deleteTag: (id: string) => 
      dispatch({ type: 'DELETE_TAG', payload: id }),
    setLoading: (loading: boolean) => 
      dispatch({ type: 'SET_TAGS_LOADING', payload: loading })
  };
};

export const useArticles = () => {
  const { state, dispatch } = useAppContext();
  return {
    articles: state.articles,
    loading: state.articlesLoading,
    setArticles: (articles: Article[]) => 
      dispatch({ type: 'SET_ARTICLES', payload: articles }),
    addArticle: (article: Article) => 
      dispatch({ type: 'ADD_ARTICLE', payload: article }),
    updateArticle: (article: Article) => 
      dispatch({ type: 'UPDATE_ARTICLE', payload: article }),
    deleteArticle: (id: string) => 
      dispatch({ type: 'DELETE_ARTICLE', payload: id }),
    setLoading: (loading: boolean) => 
      dispatch({ type: 'SET_ARTICLES_LOADING', payload: loading })
  };
};