# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

**Helpathy Companion** 是一款隐私优先、温柔陪伴的健康习惯养成应用，通过小猫陪伴和游戏化反馈，帮助用户在无压力环境中建立健康生活习惯。

**当前版本**: V1.0.2 (MVP基准版)
**当前状态**: 规划/设计阶段，尚未开始实际开发
**技术栈**: React Native + Expo + TypeScript

### 核心三原则（永不妥协）

1. **隐私即产品**: 默认100%本地存储，无需注册账号
2. **趣味即动力**: 游戏化反馈、荣誉感驱动、小猫陪伴
3. **简洁即友好**: 3次点击完成每日记录，功能开关实验室

### 核心聚焦

- **量化分数系统是首要目标**: 每日得分 = (达标维度数 / 4) × 100
- **健康日志记录是辅助功能**: "记录来时路"的感觉
- **小猫陪伴是核心手段**: 温柔鼓励型，从不指责

## 常用命令

### 项目初始化

```bash
# 创建 Expo 项目
npx create-expo-app helpathy-companion --template blank-typescript

cd helpathy-companion

# 创建目录结构
mkdir -p src/{screens,components,contexts,services,utils,navigation,types}
mkdir -p assets/{images,animations,sounds}
mkdir -p __tests__
```

### 依赖安装

```bash
# 核心依赖
npm install @react-navigation/native @react-navigation/bottom-tabs expo-sqlite expo-file-system
npm install react-native-screens react-native-safe-area-context

# 可选依赖（动画、矢量图形、音效）
npm install lottie-react-native react-native-svg expo-av expo-notifications
```

### 开发服务器

```bash
# 启动开发服务器
npx expo start

# 运行在特定平台
npx expo start --ios    # iOS 模拟器
npx expo start --android # Android 模拟器
```

### 测试

```bash
# 安装测试依赖
npm install --save-dev jest @testing-library/react-native @types/jest

# 运行所有测试
npm test

# 运行特定测试文件
npm test -- algorithms.test.ts

# 生成覆盖率报告
npm test -- --coverage
```

### 构建与部署

```bash
# iOS 构建
eas build --platform ios

# Android 构建
eas build --platform android
```

## 项目架构

### 分层结构

```
┌─────────────────────────────────────────┐
│  UI Screens (Today, Data, Achievements) │
├─────────────────────────────────────────┤
│  State Management (Context + Hooks)     │
├─────────────────────────────────────────┤
│  Business Logic (Services)              │
│  - ScoringService                       │
│  - AchievementService                   │
│  - NotificationService                  │
├─────────────────────────────────────────┤
│  Data Access (DatabaseService)          │
├─────────────────────────────────────────┤
│  Local Storage (Expo SQLite)            │
└─────────────────────────────────────────┘
```

### 核心数据表

1. **check_ins**: 打卡记录表（四维度数据）
2. **achievements**: 成就记录表（徽章系统）
3. **settings**: 用户配置表（个性化目标）
4. **cat_interactions**: 小猫交互记录表

### 评分算法

```typescript
// 评分规则
每日得分 = (达标维度数 / 4) × 100

// 睡眠达标判定（弹性区间）
目标值 ± 0.5小时 = 满分
目标值 ± 1.0小时 = 部分得分

// 其他维度（布尔判断）
活动：30分钟活动 = 达标
饮食：健康选择 = 达标
饮水：达到个性化目标 = 达标
```

### 补录规则

- 只能补录过去3天内（不含今天）的记录
- 每周最多2次补录机会，每周一0点重置
- 不可修改已有的打卡记录（包括今日）
- 补录记录需标记 `is_backfilled = 1`

## 重要项目规则

### 开发工作流（来自 .trae/rules/project_rules.md）

1. **对话使用中文**: 所有对话应使用中文
2. **以 PROJECT_BLUEPRINT 为最高指导**: 所有开发工作须以 PROJECT_BLUEPRINT 为最高指导和决策依据
3. **代码质量与安全**: 代码必须经过测试、可运行、功能完整且符合项目规范
4. **全局一致性**: 编写代码前须全盘扫描项目现有文件，确保命名、引用和调用正确
5. **遵循分级代码规范**:
   - **第一优先级**: 严格遵循 PROJECT_STYLE_AND_NAMING.md
   - **第二优先级**: 遵循官方风格指南（TypeScript/React Native）
6. **动态维护项目文档**: 完成任务后附加"【项目蓝图同步】"模块

### 代码规范（来自 PROJECT_STYLE_AND_NAMING.md）

#### 文件命名

- **组件**: `PascalCase.tsx` (如 `TodayScreen.tsx`, `HandDrawnButton.tsx`)
- **服务**: `PascalCase.ts` (如 `DatabaseService.ts`, `ScoringService.ts`)
- **工具**: `camelCase.ts` (如 `algorithms.ts`, `dateUtils.ts`)
- **测试**: `*.test.ts` (如 `algorithms.test.ts`)

#### 命名约定

- **组件**: PascalCase
- **函数**: camelCase，动词开头 (如 `calculateDailyScore`, `saveCheckIn`)
- **变量**: camelCase
- **布尔变量**: 以 `is/has/can/should` 开头 (如 `isLoading`, `canEdit`)
- **常量**: UPPER_SNAKE_CASE (如 `SLEEP_TOLERANCE_FULL`)
- **类型/接口**: PascalCase，**无 I 前缀** (如 `CheckInData`, **不使用** `ICheckInData`)

#### 数据库命名

- **表名**: snake_case，复数形式 (如 `check_ins`, `achievements`)
- **字段名**: snake_case (如 `sleep_hours`, `is_backfilled`)
- **SQL 关键字**: 大写 (如 `SELECT * FROM check_ins`)

## 核心设计原则（来自 PROJECT_BLUEPRINT）

### 隐私优先

- 默认100%本地存储（V1.0）
- 无需注册账号即可使用全部功能
- 不收集任何身份信息
- V1.5+ 可选的加密云同步（设备端加密）

### 温柔鼓励

- **小猫永不指责低分**: 即使0分，小猫也表达坚定支持
- **无负罪感设计**: 低分时说"没关系，我陪你重新开始"
- **荣誉感驱动**: 成就系统、游戏化反馈
- **避免压力话术**: 禁止"必须""应该""错误""失败"等词汇

### 简洁交互

- **3次点击完成每日记录**
- 单次交互 < 30秒
- 功能开关实验室（V1.5）：所有进阶功能默认关闭

### 手绘UI风格（重要！）

**⚠️ 禁止使用现成emoji/表情包**: UI与通知文案必须使用自研手绘情绪符号/贴纸体系

#### 视觉规范

- **纸张质感背景**: #FFF9E6（透明度建议 0.05-0.1）
- **手绘线条边框**: 不规则、略微抖动，但必须确定性（同一图标在不同设备渲染一致）
- **圆角卡片**: borderRadius: 16px 或更大，避免尖锐直角
- **主色调**: 温暖橙 #FF8A65 + 清新绿 #81C784 + 米白背景 #FAFAFA

#### 核心配色

| 颜色类型 | HEX 色值 | 用途 |
|---------|---------|------|
| 背景 | #FFF9E6 | 纸张米色背景 |
| 主色 | #FF8A65 | 温暖橙色（主要按钮、强调） |
| 主色 | #81C784 | 清新绿色（成功状态） |
| 文字 | #4A4A4A | 柔和深灰（主要文字） |
| 手绘线条 | #3D3D3D | 炭笔黑（边框、图标描边） |

#### 文案风格矩阵

- **默认（口语温暖）**: "慢慢来，不用着急。记录本身就很棒。"
- **成就/彩蛋（轻动漫节奏）**: "叮——新徽章到手！今天的你，很会照顾自己。"
- **手账日记（小说/人文短句）**: "把今天写下来，是给明天留一盏小灯。"
- **隐私声明（克制古典）**: "本应用提供的内容仅供参考，不构成医疗建议。"

## 小猫陪伴系统

### 角色设定

- **默认称呼**: "绒光"（用户可在设置中自定义，支持一键恢复默认）
- **品种风格**: 卡通治愈系，圆润柔软线条，大眼睛
- **核心性格**: 温柔、鼓励、陪伴型，**从不指责**
- **视觉特征**: 毛色温暖橙白渐变，眼睛琥珀色

### 反馈机制

根据分数给予不同反馈：

| 分数区间 | 小猫状态 | 语言反馈示例 |
|---------|---------|------------|
| 100分 | 极度兴奋 | "完美！你是今天的健康超人！" |
| 80-99分 | 非常开心 | "太棒了！继续保持，你真的很厉害！" |
| 60-79分 | 满意鼓励 | "不错的开始！明天会更好，我陪你！" |
| 40-59分 | 温柔陪伴 | "一小步也是进步，明天继续加油～" |
| 20-39分 | 关切安慰 | "今天辛苦了，好好休息，明天又是新的一天" |
| 0-19分 | 坚定支持 | "没关系，我陪你重新开始。我们一起慢慢来。" |

**关键原则**: 小猫永不指责低分，始终保持陪伴和鼓励姿态。

### 小猫动画规范

- **基础常驻（必须）**: 呼吸起伏、眨眼、尾巴轻摆
- **关键时刻（可选）**: 打卡完成（0.8-1.2s短庆祝）、成就解锁（1.0-1.6s揭示）
- **可延迟项（V1.5+）**: 复杂形变、粒子特效、剧情式长动画
- **降级策略**: 遵循系统"减少动态效果/低电量模式"，低端机自动降级

## MVP 模块拆解

### 阶段1：基础设施层（8-12小时，可并行）

- **M01**: 数据库初始化
- **M02**: 评分算法实现
- **M10**: 手绘UI组件库

### 阶段2：核心功能层（20-30小时）

- **M03**: 成就判定系统
- **M04**: 今日打卡界面
- **M05**: 健康日历界面
- **M06**: 数据统计界面
- **M11**: 底部导航系统

### 阶段3：增强体验层（10-15小时）

- **M07**: 成就展示界面
- **M08**: 设置界面
- **M09**: 初始化向导
- **M12**: 补录限制逻辑

### 阶段4：测试与优化（12-18小时）

详细模块规格见 [TECHNICAL_SPEC.md](./TECHNICAL_SPEC.md)。

## 重要文档导航

| 文档名称 | 用途 | 何时阅读 |
|---------|------|---------|
| **[PROJECT_BLUEPRINT](./PROJECT_BLUEPRINT)** | **项目目标与战略蓝图（最高指导）** | **开发前必读** |
| [TECHNICAL_SPEC.md](./TECHNICAL_SPEC.md) | 技术实施规格、模块拆解 | 开始开发前 |
| [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) | SQLite 数据库设计 | 数据层开发前 |
| [ALGORITHMS.ts](./ALGORITHMS.ts) | 核心算法实现（TypeScript） | 业务逻辑开发前 |
| [COMPONENT_SPEC.md](./COMPONENT_SPEC.md) | 前端组件规范 | UI/UX 开发前 |
| [DEV_SETUP.md](./DEV_SETUP.md) | 开发环境搭建指南 | 初始化项目时 |
| [API_SPEC.md](./API_SPEC.md) | 可选后端 API 设计 | V1.5+ 云同步功能 |
| [TEST_STRATEGY.md](./TEST_STRATEGY.md) | 测试策略与覆盖计划 | 编写测试时 |
| [DEPLOYMENT.md](./DEPLOYMENT.md) | 多平台部署方案 | 构建发布时 |
| [AI_PROMPTS.md](./AI_PROMPTS.md) | AI 提示词模板库 | 快速生成开发任务 |
| [DEV_CHECKLIST.md](./DEV_CHECKLIST.md) | 开发检查清单 | 提交代码前 |
| [.sisyphus/drafts/PROJECT_STYLE_AND_NAMING.md](./.sisyphus/drafts/PROJECT_STYLE_AND_NAMING.md) | 代码规范与命名约定 | 编写代码时 |

## 质量要求

### 测试覆盖率目标

| 测试类型 | 覆盖率目标 | 重点测试场景 |
|---------|-----------|-------------|
| 单元测试 | ≥70% | 评分算法、成就判定逻辑、日期计算函数 |
| 集成测试 | ≥60% | 打卡流程、数据库 CRUD、状态管理 |
| E2E 测试 | 核心流程 100% | 新用户引导、完整打卡流程、成就解锁 |

### 性能指标

| 性能指标 | 目标值 | 测量方法 |
|---------|--------|---------|
| 应用启动时间 | <2秒 | 冷启动到首屏可交互 |
| 打卡保存速度 | <500ms | 点击保存到反馈展示 |
| 日历渲染速度 | <1秒 | 包含 30 天历史数据 |
| 数据库查询 | <100ms | 单次查询响应时间 |

## 关键约束

### 不可更改的核心技术栈

- **React Native + Expo**: 跨平台移动端框架
- **Expo SQLite**: 本地关系型数据库
- **Expo Notifications**: 推送通知系统
- **Docker**: 容器化部署

### 禁止事项

1. **❌ 不要使用现成emoji/表情包**: 必须使用自研手绘情绪符号/贴纸体系
2. **❌ 不要跳过数据库迁移脚本**: 所有表结构变更必须编写迁移脚本
3. **❌ 不要硬编码敏感信息**: API 密钥、加密密钥必须通过环境变量注入
4. **❌ 不要在 MVP 阶段实现 V1.5+ 功能**: 严格遵循优先级标注
5. **❌ 不要修改今日的打卡记录**: 一旦保存，今日记录不可修改
6. **❌ 不要使用 npm 包中的 emoji**: 必须自己绘制或使用 SVG

### 设计红线

1. **隐私保护**: 默认本地存储，不收集身份信息
2. **无负罪感设计**: 小猫永不指责低分
3. **简洁交互**: 3次点击完成记录
4. **手绘风格统一**: 所有图标、符号必须遵循手绘风格规范

## 调试技巧

### 查看 SQLite 数据库内容

```typescript
import { enableDebug } from 'expo-sqlite-debug';
enableDebug();
```

### 开发环境日志封装

```typescript
export const logger = {
  info: (message: string, data?: any) => {
    if (__DEV__) {
      console.log(`[INFO] ${message}`, data);
    }
  },
  error: (message: string, error?: any) => {
    console.error(`[ERROR] ${message}`, error);
  }
};
```

### 常见问题

**Q: Expo SQLite 找不到数据库文件?**

```typescript
import * as FileSystem from 'expo-file-system';
console.log('数据库路径:', FileSystem.documentDirectory + 'SQLite/');
```

**Q: 模拟器运行慢?**

```bash
# 增加 Android 模拟器内存
# Android Studio → AVD Manager → Edit → Advanced Settings → RAM: 2048MB
```

**Q: 依赖安装失败?**

```bash
# 清理缓存重新安装
rm -rf node_modules package-lock.json
npm cache clean --force
npm install
```

## V1.0 MVP 功能清单

### 四维打卡系统

- **睡眠**: 数字输入，目标±0.5h满分
- **活动**: 布尔开关（30分钟活动）
- **饮食**: 布尔开关（健康选择）
- **饮水**: 滑块/数字输入

### 8个初级成就

1. 早起鸟（连续3天8点前打卡）
2. 续航王（连续7天打卡）
3. 全能战士（单日100分）
4. 饮水冠军（连续3天饮水达标）
5. 活力满满（连续5天活动达标）
6. 睡个好觉（连续3天睡眠达标）
7. 饮食掌控者（连续3天饮食达标）
8. 昨日重现（使用补录功能）

### 核心界面

- **今日打卡**: 主屏，四维打卡输入
- **数据统计**: 周/月趋势图、平均分计算
- **成就徽章**: 徽章展示墙、进度追踪
- **设置**: 目标值配置、小猫昵称、隐私声明

## 项目规则遵循清单

在开始任何开发工作前，请确认：

- [ ] 已阅读 PROJECT_BLUEPRINT（最高指导文档）
- [ ] 已阅读相关技术文档（TECHNICAL_SPEC.md 等）
- [ ] 已扫描现有代码，确保命名和引用一致
- [ ] 代码遵循 PROJECT_STYLE_AND_NAMING.md 规范
- [ ] 代码经过测试，可运行且功能完整
- [ ] 完成后将附加"【项目蓝图同步】"模块

---

**下一步**: 阅读 [PROJECT_BLUEPRINT](./PROJECT_BLUEPRINT) 了解完整的项目战略，然后查看 [TECHNICAL_SPEC.md](./TECHNICAL_SPEC.md) 开始技术实施。
