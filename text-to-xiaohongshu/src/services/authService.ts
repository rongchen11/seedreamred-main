import { supabase } from '../lib/supabase'
import type { User, LoginCredentials, RegisterCredentials } from '../types'

export class AuthService {
  /**
   * 注册新用户
   * @param credentials 注册凭据
   * @returns 注册结果
   */
  async register(credentials: RegisterCredentials): Promise<{ user: User | null; error: string | null }> {
    try {
      const { username, password, confirmPassword } = credentials

      // 验证密码确认
      if (password !== confirmPassword) {
        return { user: null, error: '两次输入的密码不一致' }
      }

      // 验证用户名长度
      if (username.length < 3) {
        return { user: null, error: '用户名至少需要3个字符' }
      }

      // 验证密码长度
      if (password.length < 6) {
        return { user: null, error: '密码至少需要6个字符' }
      }

      // 检查用户名是否已存在
      const { data: existingUser, error: checkError } = await supabase
        .from('users')
        .select('username')
        .eq('username', username)
        .single()

      if (checkError && checkError.code !== 'PGRST116') { // PGRST116 表示未找到记录
        return { user: null, error: '检查用户名时发生错误' }
      }

      if (existingUser) {
        return { user: null, error: '用户名已存在' }
      }

      // 创建用户记录
      const { data: newUser, error: insertError } = await supabase
        .from('users')
        .insert({
          username,
          password_hash: await this.hashPassword(password),
          credits: 10, // 首次注册赠送10积分
        })
        .select()
        .single()

      if (insertError) {
        console.error('注册错误:', insertError)
        return { user: null, error: '注册失败，请稍后重试' }
      }

      // 转换为前端用户类型
      const user: User = {
        id: newUser.id,
        username: newUser.username,
        credits: newUser.credits,
        created_at: newUser.created_at,
        updated_at: newUser.updated_at,
      }

      return { user, error: null }
    } catch (error) {
      console.error('注册异常:', error)
      return { user: null, error: '注册失败，请稍后重试' }
    }
  }

  /**
   * 用户登录
   * @param credentials 登录凭据
   * @returns 登录结果
   */
  async login(credentials: LoginCredentials): Promise<{ user: User | null; error: string | null }> {
    try {
      const { username, password } = credentials

      // 查找用户
      const { data: userData, error: selectError } = await supabase
        .from('users')
        .select('*')
        .eq('username', username)
        .single()

      if (selectError || !userData) {
        return { user: null, error: '用户名或密码错误' }
      }

      // 验证密码
      const isValidPassword = await this.verifyPassword(password, userData.password_hash)
      if (!isValidPassword) {
        return { user: null, error: '用户名或密码错误' }
      }

      // 更新积分（每次登录赠送1积分）
      const newCredits = userData.credits + 1
      const { error: updateError } = await supabase
        .from('users')
        .update({ 
          credits: newCredits,
          updated_at: new Date().toISOString()
        })
        .eq('id', userData.id)

      if (updateError) {
        console.error('更新积分失败:', updateError)
        // 即使积分更新失败，也允许登录成功
      }

      // 转换为前端用户类型
      const user: User = {
        id: userData.id,
        username: userData.username,
        credits: newCredits,
        created_at: userData.created_at,
        updated_at: userData.updated_at,
      }

      return { user, error: null }
    } catch (error) {
      console.error('登录异常:', error)
      return { user: null, error: '登录失败，请稍后重试' }
    }
  }

  /**
   * 获取用户信息
   * @param userId 用户ID
   * @returns 用户信息
   */
  async getUserById(userId: string): Promise<{ user: User | null; error: string | null }> {
    try {
      const { data: userData, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single()

      if (error || !userData) {
        return { user: null, error: '获取用户信息失败' }
      }

      const user: User = {
        id: userData.id,
        username: userData.username,
        credits: userData.credits,
        created_at: userData.created_at,
        updated_at: userData.updated_at,
      }

      return { user, error: null }
    } catch (error) {
      console.error('获取用户信息异常:', error)
      return { user: null, error: '获取用户信息失败' }
    }
  }

  /**
   * 更新用户积分
   * @param userId 用户ID
   * @param credits 新的积分值
   * @returns 更新结果
   */
  async updateUserCredits(userId: string, credits: number): Promise<{ success: boolean; error: string | null }> {
    try {
      const { error } = await supabase
        .from('users')
        .update({ 
          credits,
          updated_at: new Date().toISOString()
        })
        .eq('id', userId)

      if (error) {
        console.error('更新积分失败:', error)
        return { success: false, error: '更新积分失败' }
      }

      return { success: true, error: null }
    } catch (error) {
      console.error('更新积分异常:', error)
      return { success: false, error: '更新积分失败' }
    }
  }

  /**
   * 消费积分
   * @param userId 用户ID
   * @param amount 消费数量
   * @returns 消费结果
   */
  async consumeCredits(userId: string, amount: number): Promise<{ success: boolean; newCredits: number; error: string | null }> {
    try {
      // 先获取当前积分
      const { user, error: getUserError } = await this.getUserById(userId)
      if (getUserError || !user) {
        return { success: false, newCredits: 0, error: '获取用户信息失败' }
      }

      // 检查积分是否足够
      if (user.credits < amount) {
        return { success: false, newCredits: user.credits, error: '积分不足' }
      }

      // 扣除积分
      const newCredits = user.credits - amount
      const { success, error } = await this.updateUserCredits(userId, newCredits)

      if (!success) {
        return { success: false, newCredits: user.credits, error }
      }

      return { success: true, newCredits, error: null }
    } catch (error) {
      console.error('消费积分异常:', error)
      return { success: false, newCredits: 0, error: '消费积分失败' }
    }
  }

  /**
   * 密码哈希
   * @param password 原始密码
   * @returns 哈希后的密码
   */
  private async hashPassword(password: string): Promise<string> {
    // 简单的哈希实现，生产环境建议使用更安全的哈希算法如 bcrypt
    const encoder = new TextEncoder()
    const data = encoder.encode(password + 'salt_key_2024') // 添加盐值
    const hashBuffer = await crypto.subtle.digest('SHA-256', data)
    const hashArray = Array.from(new Uint8Array(hashBuffer))
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
  }

  /**
   * 验证密码
   * @param password 原始密码
   * @param hash 哈希值
   * @returns 是否匹配
   */
  private async verifyPassword(password: string, hash: string): Promise<boolean> {
    const hashedPassword = await this.hashPassword(password)
    return hashedPassword === hash
  }
}

export const authService = new AuthService()
