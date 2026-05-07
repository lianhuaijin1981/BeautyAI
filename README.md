# BeautyAI

美容美发店智能管理系统 - 前后端分离的 Monorepo 架构

## 项目简介

BeautyAI 是一套面向美容美发行业的智能管理系统，包含：
- **后端 (backend)**: NestJS + Prisma + PostgreSQL + Redis
- **前端 (frontend)**: React + Vite + TypeScript

## 项目结构

```
BeautyAI/
├── backend/          # NestJS 后端服务
│   ├── src/         # 源代码
│   ├── prisma/      # 数据库 Schema 和迁移
│   ├── docker/      # Docker 配置
│   └── package.json
├── frontend/         # React 前端应用
│   ├── src/         # 源代码
│   ├── public/      # 静态资源
│   └── package.json
├── docker-compose.yml # 根级 Docker Compose 配置
└── README.md        # 本文件
```

## 快速开始

### 1. 环境要求

- Node.js >= 18
- Docker & Docker Compose
- Git

### 2. 安装依赖

```bash
# 后端依赖
cd backend
npm install

# 前端依赖
cd ../frontend
npm install
```

### 3. 配置环境变量

```bash
# 复制后端环境变量模板
cd backend
cp .env.example .env
# 编辑 .env 文件，配置数据库、Redis、JWT 等参数
```

### 4. 启动数据库

```bash
# 在根目录执行
docker-compose up -d postgres redis
```

### 5. 数据库迁移

```bash
cd backend
npx prisma migrate dev
npx prisma db seed  # 可选：填充初始数据
```

### 6. 启动开发服务器

```bash
# 后端（端口 3001）
cd backend
npm run start:dev

# 前端（端口 5173）
cd frontend
npm run dev
```

## Docker 部署

### 完整部署（推荐生产环境）

```bash
# 在根目录执行
docker-compose up -d
```

这将启动：
- PostgreSQL 数据库 (端口 5432)
- Redis 缓存 (端口 6379)
- 后端服务 (端口 3001)

### 仅启动数据库（开发环境）

```bash
docker-compose up -d postgres redis
```

## 技术栈

### 后端
- **框架**: NestJS 10.x
- **ORM**: Prisma 5.x
- **数据库**: PostgreSQL 16
- **缓存**: Redis 7
- **认证**: JWT + Passport
- **API 文档**: Swagger

### 前端
- **框架**: React 19
- **构建工具**: Vite 7
- **语言**: TypeScript 5.9
- **样式**: Tailwind CSS 3.4
- **UI 组件**: Radix UI + shadcn/ui
- **路由**: React Router 7
- **图表**: Recharts

## 常用命令

### 后端
```bash
cd backend
npm run start:dev      # 开发模式
npm run build          # 构建
npm run start:prod     # 生产模式
npm run db:migrate     # 数据库迁移
npm run db:studio      # Prisma Studio
npm run test           # 运行测试
```

### 前端
```bash
cd frontend
npm run dev            # 开发服务器
npm run build          # 构建
npm run preview        # 预览构建结果
npm run lint           # ESLint 检查
```

## 端口说明

| 服务 | 端口 | 说明 |
|------|------|------|
| 前端开发服务器 | 5173 | Vite dev server |
| 后端 API | 3001 | NestJS API |
| PostgreSQL | 5432 | 数据库 |
| Redis | 6379 | 缓存 |

## 贡献指南

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建 Pull Request

## 许可证

[UNLICENSED](LICENSE)

## 联系方式

如有问题，请通过 GitHub Issues 联系。
