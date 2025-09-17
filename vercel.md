# 📦 Vercel 部署指南 - 文字转小红书 v1.4.0

## 🚀 快速部署（5分钟完成）

### 方案一：GitHub + Vercel 自动部署（推荐）

#### 第1步：准备 GitHub 仓库

```bash
# 1. 初始化 Git（如果还没有）
git init

# 2. 添加所有文件
git add .

# 3. 提交代码
git commit -m "v1.4.0: Ready for Vercel deployment"

# 4. 创建 GitHub 仓库后，添加远程地址
git remote add origin https://github.com/YOUR_USERNAME/text-to-xiaohongshu.git

# 5. 推送到 GitHub
git push -u origin main
```

#### 第2步：连接 Vercel

1. 访问 [vercel.com](https://vercel.com)
2. 点击 **"Start Deploying"** → **"Import Git Repository"**
3. 选择 GitHub，授权访问
4. 找到并选择 `text-to-xiaohongshu` 仓库

#### 第3步：配置项目

Vercel 会自动检测 Vite 项目，确认以下配置：

```
Framework Preset: Vite
Build Command: npm run build
Output Directory: dist
Install Command: npm install
```

#### 第4步：部署

点击 **"Deploy"** 按钮，等待 1-2 分钟即可完成！

部署成功后获得：
- 🌐 项目 URL：`https://your-project-name.vercel.app`
- 🔄 自动 CI/CD（每次推送自动部署）
- 🚀 全球 CDN 加速
- 🔒 自动 HTTPS

---

### 方案二：Vercel CLI 命令行部署

#### 第1步：安装 Vercel CLI

```bash
npm i -g vercel
```

#### 第2步：登录账号

```bash
vercel login
# 会自动打开浏览器进行授权
```

#### 第3步：部署项目

```bash
# 在项目根目录（text-to-xiaohongshu）执行
vercel

# 按照提示选择：
# ? Set up and deploy "~/text-to-xiaohongshu"? [Y/n] Y
# ? Which scope do you want to deploy to? 选择你的用户名
# ? Link to existing project? [y/N] N
# ? What's your project's name? text-to-xiaohongshu
# ? In which directory is your code located? ./
# ? Want to override the settings? [y/N] N
```

#### 第4步：生产部署

```bash
# 部署到生产环境
vercel --prod
```

---

## ⚠️ 重要注意事项

### 1. API 代理问题

**问题**：Vercel 生产环境不支持 Vite 开发服务器的代理配置

**当前项目的 API 调用方式**：
- 开发环境：通过 Vite 代理到豆包 API
- 生产环境：需要直接调用或使用 Vercel Functions

**解决方案**：

#### 方案 A：使用 Vercel Functions（推荐）

1. 创建 `api/doubao-chat.js`：
```javascript
export default async function handler(req, res) {
  // 启用 CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  
  try {
    const response = await fetch('https://ark.cn-beijing.volces.com/api/v3/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.DOUBAO_API_KEY}`
      },
      body: JSON.stringify(req.body)
    });
    
    const data = await response.json();
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
```

2. 创建 `api/doubao-images.js`：
```javascript
export default async function handler(req, res) {
  // 类似的图片生成 API 代理
}
```

3. 修改前端 API 调用地址：
```typescript
// 生产环境使用 /api 路径
const API_BASE = process.env.NODE_ENV === 'production' 
  ? '/api' 
  : '/api';
```

#### 方案 B：豆包 API 开启 CORS

联系豆包 API 提供方，将你的域名加入 CORS 白名单。

### 2. 环境变量配置

在 Vercel Dashboard → Settings → Environment Variables 添加：

| 变量名 | 值 | 说明 |
|--------|-----|------|
| `DOUBAO_API_KEY` | `your-api-key` | 豆包 API 密钥（服务端使用） |
| `VITE_API_BASE` | `https://your-api.com` | API 基础地址（可选） |

**注意**：
- `VITE_` 前缀的变量会暴露给客户端
- 敏感信息不要使用 `VITE_` 前缀

### 3. 构建优化

项目已包含 `vercel.json` 配置：

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

---

## 🔍 部署后检查清单

### 功能测试

- [ ] 首页加载正常
- [ ] 渐变背景和玻璃拟态效果显示正常
- [ ] 文本输入功能
- [ ] 拖拽上传 txt 文件
- [ ] AI 灵感助手折叠/展开
- [ ] 历史记录显示
- [ ] 模板选择功能
- [ ] 步骤导航功能

### 性能检查

- [ ] 首屏加载时间 < 3 秒
- [ ] 图片资源 CDN 加速
- [ ] JS/CSS 文件压缩
- [ ] 响应式布局正常

### API 测试

- [ ] AI 文本拆分（如已配置）
- [ ] 图片生成（如已配置）
- [ ] 错误处理正常

---

## 📊 Vercel 控制台功能

部署成功后，在 Vercel Dashboard 可以：

1. **Analytics** - 查看访问数据
2. **Functions** - 监控 API 函数
3. **Logs** - 实时查看日志
4. **Domains** - 添加自定义域名
5. **Environment** - 管理环境变量
6. **Deployments** - 查看部署历史

---

## 🆘 常见问题解决

### Q1: 构建失败 "Cannot find module"

**解决**：
```bash
# 清除缓存重新安装
rm -rf node_modules package-lock.json
npm install
git add package-lock.json
git commit -m "Fix dependencies"
git push
```

### Q2: 部署成功但页面空白

**解决**：
1. 检查控制台错误
2. 确认 `base` 路径配置
3. 检查资源加载路径

### Q3: API 调用失败 CORS 错误

**解决**：
1. 使用 Vercel Functions 代理
2. 或配置正确的 CORS 头

### Q4: 环境变量不生效

**解决**：
1. 确认变量名正确（注意 `VITE_` 前缀）
2. 重新部署以应用新变量

---

## 🎯 部署成功后

### 获得的服务

- ✅ 自动 HTTPS 证书
- ✅ 全球 CDN 分发
- ✅ DDoS 防护
- ✅ 自动扩缩容
- ✅ Git 集成 CI/CD
- ✅ 预览部署（PR 自动部署）

### 可选优化

1. **自定义域名**
   - Settings → Domains → Add Domain
   - 配置 DNS CNAME 记录

2. **性能监控**
   - 启用 Web Analytics
   - 配置 Speed Insights

3. **团队协作**
   - 邀请团队成员
   - 配置部署权限

---

## 📞 获取帮助

- **Vercel 文档**：[vercel.com/docs](https://vercel.com/docs)
- **社区支持**：[github.com/vercel/vercel/discussions](https://github.com/vercel/vercel/discussions)
- **项目 Issues**：在 GitHub 仓库提交 Issue

---

## 🎉 恭喜！

完成以上步骤后，你的「文字转小红书」应用就成功部署到 Vercel 了！

访问你的项目：`https://[your-project].vercel.app`

每次推送代码到 GitHub，Vercel 会自动部署最新版本。

---

*Happy Deploying! 🚀*