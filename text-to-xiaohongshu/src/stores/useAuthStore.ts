import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AuthState, User, LoginCredentials, RegisterCredentials } from '../types'
import { authService } from '../services/authService'

interface AuthStore extends AuthState {
  // Actions
  login: (credentials: LoginCredentials) => Promise<{ success: boolean; error: string | null }>
  register: (credentials: RegisterCredentials) => Promise<{ success: boolean; error: string | null }>
  logout: () => void
  updateCredits: (credits: number) => void
  consumeCredits: (amount: number) => Promise<{ success: boolean; error: string | null }>
  refreshUser: () => Promise<void>
  setLoading: (loading: boolean) => void
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      // Initial state
      user: null,
      isLoading: false,
      isAuthenticated: false,

      // Actions
      login: async (credentials: LoginCredentials) => {
        set({ isLoading: true })
        
        try {
          const { user, error } = await authService.login(credentials)
          
          if (error || !user) {
            set({ isLoading: false })
            return { success: false, error: error || '登录失败' }
          }

          set({ 
            user, 
            isAuthenticated: true, 
            isLoading: false 
          })
          
          return { success: true, error: null }
        } catch (error) {
          set({ isLoading: false })
          console.error('登录异常:', error)
          return { success: false, error: '登录失败，请稍后重试' }
        }
      },

      register: async (credentials: RegisterCredentials) => {
        set({ isLoading: true })
        
        try {
          const { user, error } = await authService.register(credentials)
          
          if (error || !user) {
            set({ isLoading: false })
            return { success: false, error: error || '注册失败' }
          }

          set({ 
            user, 
            isAuthenticated: true, 
            isLoading: false 
          })
          
          return { success: true, error: null }
        } catch (error) {
          set({ isLoading: false })
          console.error('注册异常:', error)
          return { success: false, error: '注册失败，请稍后重试' }
        }
      },

      logout: () => {
        set({ 
          user: null, 
          isAuthenticated: false, 
          isLoading: false 
        })
      },

      updateCredits: (credits: number) => {
        const { user } = get()
        if (user) {
          set({ 
            user: { 
              ...user, 
              credits,
              updated_at: new Date().toISOString()
            } 
          })
        }
      },

      consumeCredits: async (amount: number) => {
        const { user } = get()
        if (!user) {
          return { success: false, error: '用户未登录' }
        }

        if (user.credits < amount) {
          return { success: false, error: '积分不足' }
        }

        try {
          const { success, newCredits, error } = await authService.consumeCredits(user.id, amount)
          
          if (success) {
            get().updateCredits(newCredits)
            return { success: true, error: null }
          } else {
            return { success: false, error: error || '消费积分失败' }
          }
        } catch (error) {
          console.error('消费积分异常:', error)
          return { success: false, error: '消费积分失败' }
        }
      },

      refreshUser: async () => {
        const { user } = get()
        if (!user) return

        set({ isLoading: true })
        
        try {
          const { user: refreshedUser, error } = await authService.getUserById(user.id)
          
          if (refreshedUser && !error) {
            set({ 
              user: refreshedUser, 
              isLoading: false 
            })
          } else {
            set({ isLoading: false })
          }
        } catch (error) {
          console.error('刷新用户信息异常:', error)
          set({ isLoading: false })
        }
      },

      setLoading: (loading: boolean) => {
        set({ isLoading: loading })
      },
    }),
    {
      name: 'auth-storage',
      // 只持久化用户信息，不持久化加载状态
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)
