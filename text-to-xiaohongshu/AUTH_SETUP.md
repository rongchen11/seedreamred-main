# Supabase 认证功能集成说明

本项目已集成基于 Supabase 的用户认证系统，包括注册、登录和积分管理功能。

## 功能特性

- ✅ 用户注册（用户名 + 密码）
- ✅ 用户登录验证
- ✅ 积分系统（注册赠送10积分，登录赠送1积分）
- ✅ 用户状态持久化
- ✅ 响应式UI设计

## 快速开始

### 1. 设置 Supabase 项目

1. 访问 [Supabase](https://supabase.com) 创建新项目
2. 在项目仪表板中找到 API 设置
3. 复制 `Project URL` 和 `anon/public` key

### 2. 配置环境变量

1. 复制 `env.example` 文件并重命名为 `.env`
2. 填入你的 Supabase 配置：

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. 创建数据库表

在 Supabase SQL 编辑器中执行 `supabase-schema.sql` 文件中的 SQL 语句，创建用户表和相关策略。

### 4. 启动应用

```bash
npm run dev
```

## 使用方式

### 用户注册
- 点击右上角"登录"按钮
- 切换到"注册"标签页
- 输入用户名和密码（两次确认）
- 注册成功后自动登录，获得10积分奖励

### 用户登录
- 点击右上角"登录"按钮
- 输入用户名和密码
- 登录成功后获得1积分奖励

### 积分管理
- 登录后可在用户菜单中查看当前积分
- 积分可用于后续功能扩展（如生成图片消费积分）

## 技术实现

### 核心文件结构

```
src/
├── lib/
│   └── supabase.ts              # Supabase 客户端配置
├── services/
│   └── authService.ts           # 认证服务
├── stores/
│   └── useAuthStore.ts          # 用户状态管理
├── components/
│   └── Auth/
│       ├── LoginModal.tsx       # 登录注册弹窗
│       └── UserInfo.tsx         # 用户信息组件
└── types/
    └── index.ts                 # 类型定义
```

### 主要功能

#### 1. 认证服务 (authService.ts)
- `register()` - 用户注册
- `login()` - 用户登录
- `getUserById()` - 获取用户信息
- `updateUserCredits()` - 更新积分
- `consumeCredits()` - 消费积分

#### 2. 状态管理 (useAuthStore.ts)
- 基于 Zustand 的状态管理
- 支持数据持久化
- 提供登录、注册、登出等操作

#### 3. 用户界面
- 响应式登录注册弹窗
- 用户信息显示和下拉菜单
- 积分显示和管理

## 数据库设计

### users 表结构

| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键，自动生成 |
| username | VARCHAR(50) | 用户名，唯一 |
| password_hash | TEXT | 密码哈希 |
| credits | INTEGER | 用户积分，默认10 |
| created_at | TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 更新时间 |

### 安全策略
- 启用行级安全策略 (RLS)
- 密码使用 SHA-256 哈希存储
- 支持用户数据的安全访问控制

## 扩展功能

### 积分消费示例

```typescript
import { useAuthStore } from './stores/useAuthStore'

const { user, consumeCredits } = useAuthStore()

// 消费积分示例
const handleGenerateImage = async () => {
  if (!user) {
    // 提示用户登录
    return
  }

  const { success, error } = await consumeCredits(1)
  if (success) {
    // 执行生成图片操作
    console.log('积分消费成功，开始生成图片')
  } else {
    console.error('积分不足:', error)
  }
}
```

### 自定义积分规则

可以在 `authService.ts` 中修改积分逻辑：
- 注册奖励积分数量
- 登录奖励积分数量
- 添加其他积分获取方式

## 注意事项

1. **环境变量安全**: 确保 `.env` 文件不被提交到版本控制
2. **密码安全**: 当前使用简单哈希，生产环境建议使用 bcrypt
3. **数据验证**: 前端验证已实现，后端可添加额外验证
4. **错误处理**: 已实现基础错误处理，可根据需求扩展

## 常见问题

### Q: 如何重置用户密码？
A: 当前版本未实现密码重置功能，可以通过 Supabase 控制台手动重置。

### Q: 如何修改积分奖励规则？
A: 在 `authService.ts` 文件中修改 `register()` 和 `login()` 方法中的积分数量。

### Q: 如何添加邮箱注册？
A: 在 `RegisterCredentials` 类型中添加 email 字段，并修改注册逻辑。

## 技术支持

如有问题，请检查：
1. Supabase 配置是否正确
2. 数据库表是否已创建
3. 环境变量是否正确设置
4. 网络连接是否正常
