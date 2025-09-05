export interface Resource {
  id: string;
  name: string;
  type: 'image' | 'video' | 'audio' | 'document';
  size: number;
  url: string;
  thumbnailUrl?: string;
  uploadDate: Date;
  tags: Tag[];
  description?: string;
  metadata: ResourceMetadata;
}

export interface ResourceMetadata {
  duration?: number;
  dimensions?: { width: number; height: number };
  pages?: number;
  format: string;
  bitrate?: number;
  codec?: string;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
  description?: string;
  createdDate: Date;
  resourceCount: number;
}

export interface Article {
  id: string;
  title: string;
  content: string;
  resources: ResourceReference[];
  tags: Tag[];
  createdDate: Date;
  updatedDate: Date;
  status: 'draft' | 'published';
  author?: string;
  summary?: string;
}

export interface ResourceReference {
  resourceId: string;
  position: number;
  displayType: 'inline' | 'block' | 'link';
}

export interface SearchCriteria {
  keyword?: string;
  fileTypes: string[];
  tags: string[];
  dateRange?: { start: Date; end: Date };
  sizeRange?: { min: number; max: number };
  sortBy: 'name' | 'date' | 'size' | 'relevance';
  sortOrder: 'asc' | 'desc';
}

export interface DashboardStats {
  totalResources: number;
  totalSize: number;
  resourcesByType: Record<string, number>;
  recentUploads: Resource[];
  popularTags: Tag[];
  storageUsage: {
    used: number;
    total: number;
    trend: number[];
  };
  recentArticles: Article[];
}

export interface UploadProgress {
  id: string;
  fileName: string;
  progress: number;
  status: 'uploading' | 'success' | 'error';
  error?: string;
}

export interface User {
  id: string;
  username: string;
  email: string;
  avatar?: string;
  role: 'admin' | 'user';
  preferences: UserPreferences;
}

export interface UserPreferences {
  theme: 'light' | 'dark';
  language: 'zh-CN' | 'en-US';
  defaultView: 'grid' | 'list';
  pageSize: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ResourceListProps {
  resources: Resource[];
  selectedResources?: string[];
  onResourceSelect?: (resourceId: string) => void;
  onResourcePreview?: (resource: Resource) => void;
  onResourceEdit?: (resource: Resource) => void;
  onResourceDelete?: (resourceId: string) => void;
  loading?: boolean;
  viewMode?: 'grid' | 'list';
}

export interface TagSelectorProps {
  tags: Tag[];
  selectedTags?: string[];
  onTagSelect?: (tagIds: string[]) => void;
  onTagCreate?: (tag: Omit<Tag, 'id' | 'createdDate' | 'resourceCount'>) => void;
  multiple?: boolean;
  placeholder?: string;
}

export interface FileUploaderProps {
  onUpload?: (files: File[]) => void;
  onProgress?: (progress: UploadProgress[]) => void;
  accept?: string;
  maxSize?: number;
  multiple?: boolean;
  disabled?: boolean;
}

export const FILE_TYPES = {
  IMAGE: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp'],
  VIDEO: ['mp4', 'avi', 'mov', 'wmv', 'flv', 'webm', 'mkv'],
  AUDIO: ['mp3', 'wav', 'flac', 'aac', 'ogg', 'wma'],
  DOCUMENT: ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'rtf']
} as const;

export const MAX_FILE_SIZE = {
  IMAGE: 10 * 1024 * 1024,
  VIDEO: 500 * 1024 * 1024,
  AUDIO: 50 * 1024 * 1024,
  DOCUMENT: 20 * 1024 * 1024
} as const;

export const DEFAULT_COLORS = [
  '#1890ff', '#52c41a', '#faad14', '#f5222d', '#722ed1',
  '#13c2c2', '#eb2f96', '#fa541c', '#a0d911', '#2f54eb'
] as const;