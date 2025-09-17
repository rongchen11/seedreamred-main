export interface SplitResult {
  type: 'cover' | 'content';
  text: string;
  index: number;
  charCount: number;
}

export interface Template {
  id: string;
  name: string;
  coverPrompt: string;
  contentPrompt: string;
  isPreset: boolean;
}

export interface GeneratedImage {
  id: string;
  url: string;
  type: 'cover' | 'content';
  index: number;
  status: 'pending' | 'generating' | 'success' | 'error';
  error?: string;
  prompt?: string; // 保存生成时的提示词，用于重新生成
  templateId?: string; // 保存生成时使用的模板ID，用于编辑后重新生成
}

export interface AppState {
  inputText: string;
  selectedTemplateId: string | null;
  splitResults: SplitResult[];
  generatedImages: GeneratedImage[];
  isGenerating: boolean;
  apiKey: string | null;
}

// 用户相关类型
export interface User {
  id: string;
  username: string;
  email?: string;
  credits: number;
  created_at: string;
  updated_at: string;
}

export interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegisterCredentials {
  username: string;
  password: string;
  confirmPassword: string;
}