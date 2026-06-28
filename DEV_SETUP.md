# Helpathy Companion - 开发环境搭建指南
**版本**: V1.0.2 MVP  
**面向**: AI开发者及人类开发者  
**更新日期**: 2026-01-31

---

## 📋 前置要求

### 必需软件

| 软件 | 版本要求 | 用途 | 安装链接 |
|------|---------|------|---------|
| Node.js | ≥18.0.0 | JavaScript运行环境 | https://nodejs.org |
| npm/yarn | ≥8.0.0 | 包管理器 | 随Node.js安装 |
| Expo CLI | ≥6.0.0 | React Native开发工具 | `npm install -g expo-cli` |
| Git | ≥2.30.0 | 版本控制 | https://git-scm.com |

### 可选软件(提升开发体验)

| 软件 | 用途 |
|------|------|
| VS Code | 推荐编辑器 |
| Expo Go App | 真机调试(iOS/Android) |
| Android Studio | Android模拟器 |
| Xcode | iOS模拟器(仅macOS) |

---

## 🚀 快速启动(5分钟)

### 1. 创建Expo项目

```bash
# 使用Expo CLI创建项目
npx create-expo-app helpathy-companion --template blank-typescript

cd helpathy-companion
```

### 2. 安装核心依赖

```bash
# 必需依赖
npm install @react-navigation/native @react-navigation/bottom-tabs @react-navigation/stack
npm install expo-sqlite expo-file-system
npm install react-native-screens react-native-safe-area-context

# 推荐依赖(可选)
npm install lottie-react-native react-native-svg expo-av expo-notifications
```

### 3. 启动开发服务器

```bash
# 启动Expo开发服务器
npx expo start

# 扫描二维码在手机上打开(需安装Expo Go App)
# 或按'i'打开iOS模拟器, 按'a'打开Android模拟器
```

---

## 📁 项目结构创建

```bash
mkdir -p src/{screens,components,contexts,services,utils,navigation}
mkdir -p assets/{images,animations,sounds}
mkdir -p __tests__
```

**推荐目录结构**:

```
helpathy-companion/
├── src/
│   ├── screens/              # 屏幕组件
│   │   ├── TodayScreen.tsx
│   │   ├── DataScreen.tsx
│   │   ├── AchievementsScreen.tsx
│   │   └── SettingsScreen.tsx
│   ├── components/           # 通用组件
│   │   ├── CatCharacter.tsx
│   │   ├── HandDrawnButton.tsx
│   │   └── CalendarView.tsx
│   ├── contexts/             # React Context
│   │   ├── CheckInContext.tsx
│   │   ├── SettingsContext.tsx
│   │   └── AchievementContext.tsx
│   ├── services/             # 业务逻辑层
│   │   ├── DatabaseService.ts
│   │   ├── ScoringService.ts
│   │   └── AchievementService.ts
│   ├── utils/                # 工具函数
│   │   ├── algorithms.ts     # 从ALGORITHMS.ts复制
│   │   ├── dateUtils.ts
│   │   └── responsive.ts
│   ├── navigation/           # 导航配置
│   │   ├── RootNavigator.tsx
│   │   └── MainNavigator.tsx
│   └── types/                # TypeScript类型定义
│       └── index.ts
├── assets/                   # 静态资源
│   ├── images/               # 图片资源
│   ├── animations/           # Lottie动画
│   └── sounds/               # 音效文件
├── __tests__/                # 测试文件
│   ├── algorithms.test.ts
│   └── screens/
├── App.tsx                   # 应用入口
├── app.json                  # Expo配置
├── package.json              # 依赖配置
└── tsconfig.json             # TypeScript配置
```

---

## 🛠️ 配置文件设置

### app.json配置

```json
{
  "expo": {
    "name": "Helpathy Companion",
    "slug": "helpathy-companion",
    "version": "1.0.2",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#FFF9E6"
    },
    "ios": {
      "supportsTablet": true,
      "bundleIdentifier": "com.helpathy.companion"
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#FFF9E6"
      },
      "package": "com.helpathy.companion"
    },
    "plugins": [
      "expo-sqlite",
      "expo-notifications"
    ]
  }
}
```

### tsconfig.json配置

```json
{
  "compilerOptions": {
    "strict": true,
    "target": "ES2020",
    "module": "ESNext",
    "jsx": "react-native",
    "moduleResolution": "node",
    "allowSyntheticDefaultImports": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  },
  "exclude": ["node_modules"]
}
```

---

## 🗄️ 数据库初始化

### DatabaseService实现

```typescript
// src/services/DatabaseService.ts
import * as SQLite from 'expo-sqlite';

const db = SQLite.openDatabase('helpathy.db');

export class DatabaseService {
  static async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      db.transaction(tx => {
        // 创建表(见DATABASE_SCHEMA.md)
        tx.executeSql(`
          CREATE TABLE IF NOT EXISTS check_ins (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            date TEXT NOT NULL UNIQUE,
            sleep_hours REAL,
            activity_completed INTEGER,
            healthy_eating INTEGER,
            water_intake REAL,
            score INTEGER,
            mood_feedback TEXT,
            is_backfilled INTEGER DEFAULT 0,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
          );
        `);
        
        // 创建索引
        tx.executeSql(`CREATE INDEX IF NOT EXISTS idx_check_ins_date ON check_ins(date);`);
        
        // 初始化默认配置(见DATABASE_SCHEMA.md完整SQL)
        tx.executeSql(`INSERT OR IGNORE INTO settings (key, value) VALUES ('target_sleep', '7.5');`);
        
        resolve();
      }, reject);
    });
  }

  static async getAllCheckIns(): Promise<CheckInData[]> {
    return new Promise((resolve, reject) => {
      db.transaction(tx => {
        tx.executeSql(
          'SELECT * FROM check_ins ORDER BY date DESC',
          [],
          (_, result) => resolve(result.rows._array as CheckInData[]),
          (_, error) => { reject(error); return false; }
        );
      });
    });
  }

  static async saveCheckIn(data: CheckInData): Promise<void> {
    return new Promise((resolve, reject) => {
      db.transaction(tx => {
        tx.executeSql(
          `INSERT OR REPLACE INTO check_ins 
           (date, sleep_hours, activity_completed, healthy_eating, water_intake, score, mood_feedback, is_backfilled)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [data.date, data.sleepHours, data.activityCompleted ? 1 : 0, data.healthyEating ? 1 : 0, 
           data.waterIntake, data.score, data.moodFeedback, data.isBackfilled ? 1 : 0],
          () => resolve(),
          (_, error) => { reject(error); return false; }
        );
      });
    });
  }
}
```

### App.tsx入口初始化

```typescript
// App.tsx
import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { DatabaseService } from './src/services/DatabaseService';
import { RootNavigator } from './src/navigation/RootNavigator';

export default function App() {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    async function prepare() {
      try {
        await DatabaseService.init(); // 初始化数据库
        setIsReady(true);
      } catch (error) {
        console.error('数据库初始化失败:', error);
      }
    }
    prepare();
  }, []);

  if (!isReady) {
    return null; // 或显示加载屏幕
  }

  return (
    <NavigationContainer>
      <RootNavigator />
    </NavigationContainer>
  );
}
```

---

## 🐛 调试技巧

### 1. 查看SQLite数据库内容

```bash
# 安装Expo SQLite Debugger(开发依赖)
npm install --save-dev expo-sqlite-debug

# 在代码中启用调试
import { enableDebug } from 'expo-sqlite-debug';
enableDebug();
```

### 2. React Native Debugger

```bash
# 下载并安装
# https://github.com/jhen0409/react-native-debugger

# 启动后在Expo开发菜单中选择"Debug with Chrome"
```

### 3. 日志输出

```typescript
// 开发环境日志封装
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

---

## 🧪 运行测试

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

---

## 📱 真机调试

### iOS真机调试(需macOS)

```bash
# 1. 安装Expo Go App(App Store)
# 2. 确保手机和电脑在同一Wi-Fi网络
# 3. 启动开发服务器
npx expo start

# 4. 扫描二维码打开应用
```

### Android真机调试

```bash
# 1. 安装Expo Go App(Google Play)
# 2. 启用USB调试(开发者选项)
# 3. 连接手机到电脑
npx expo start --android

# 或扫描二维码
```

---

## 🚀 常见问题

### Q1: Expo SQLite找不到数据库文件?

```typescript
// 解决方案: 检查数据库路径
import * as FileSystem from 'expo-file-system';
console.log('数据库路径:', FileSystem.documentDirectory + 'SQLite/');
```

### Q2: 模拟器运行慢?

```bash
# 增加模拟器内存(Android)
# Android Studio → AVD Manager → Edit → Advanced Settings → RAM: 2048MB
```

### Q3: 依赖安装失败?

```bash
# 清理缓存重新安装
rm -rf node_modules package-lock.json
npm cache clean --force
npm install
```

---

## 📚 推荐学习资源

- Expo官方文档: https://docs.expo.dev
- React Navigation文档: https://reactnavigation.org
- SQLite文档: https://www.sqlite.org/docs.html
- React Native官方教程: https://reactnative.dev/docs/tutorial

---

**下一步**: 查看 [COMPONENT_SPEC.md](./COMPONENT_SPEC.md) 开始开发前端组件
