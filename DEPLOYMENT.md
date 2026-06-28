# Helpathy Companion - 多平台部署方案
**版本**: V1.0.2 MVP  
**支持平台**: iOS / Android  
**更新日期**: 2026-01-31

---

## 📋 部署流程概览

```plaintext
本地开发 → 构建(Build) → 测试(Test) → 发布(Release)
  ↓            ↓             ↓            ↓
Expo CLI → EAS Build →  TestFlight/  → App Store/
                        Internal Test   Google Play
```

---

## 🍎 iOS部署

### 前置要求

| 要求 | 说明 |
|------|------|
| Apple Developer账号 | $99/年 |
| macOS电脑 | 构建需要(或使用EAS Build云构建) |
| Xcode | ≥14.0(本地构建时) |

### 1️⃣ 配置app.json

```json
{
  "expo": {
    "name": "Helpathy Companion",
    "slug": "helpathy-companion",
    "version": "1.0.2",
    "ios": {
      "supportsTablet": true,
      "bundleIdentifier": "com.helpathy.companion",
      "buildNumber": "1",
      "infoPlist": {
        "NSUserTrackingUsageDescription": "我们不会追踪您的数据,此权限仅用于本地存储",
        "NSPhotoLibraryUsageDescription": "用于保存健康统计图表到相册(可选功能)"
      },
      "icon": "./assets/ios-icon.png",
      "splash": {
        "image": "./assets/ios-splash.png",
        "resizeMode": "contain",
        "backgroundColor": "#FFF9E6"
      }
    }
  }
}
```

### 2️⃣ 使用EAS Build构建(推荐)

```bash
# 安装EAS CLI
npm install -g eas-cli

# 登录Expo账号
eas login

# 配置EAS
eas build:configure

# 提交iOS构建任务
eas build --platform ios --profile production

# 等待构建完成(约15-30分钟)
# 构建完成后会生成.ipa文件
```

### 3️⃣ eas.json配置

```json
{
  "build": {
    "production": {
      "ios": {
        "resourceClass": "m-medium",
        "distribution": "store",
        "autoIncrement": true
      }
    },
    "preview": {
      "ios": {
        "distribution": "internal"
      }
    }
  },
  "submit": {
    "production": {
      "ios": {
        "appleId": "your-apple-id@example.com",
        "ascAppId": "1234567890",
        "appleTeamId": "ABCDE12345"
      }
    }
  }
}
```

### 4️⃣ 提交到App Store

```bash
# 自动提交到App Store Connect
eas submit --platform ios --profile production

# 或手动上传.ipa文件
# 使用Transporter应用上传
```

### 5️⃣ App Store Connect配置

| 配置项 | 内容 |
|-------|------|
| **应用名称** | Helpathy Companion |
| **副标题** | 温柔的健康习惯养成伙伴 |
| **关键词** | 健康,习惯养成,打卡,小猫陪伴,隐私保护 |
| **描述** | Helpathy Companion是一款隐私优先的健康习惯养成应用,通过可爱的小猫陪伴和游戏化反馈,帮助你在无压力环境中建立健康生活习惯。所有数据100%本地存储,无需注册账号。|
| **隐私政策URL** | https://yourwebsite.com/privacy |
| **分类** | 健康与健身 |
| **年龄分级** | 4+ |

### 6️⃣ 截图准备

**尺寸要求**:
- 6.5英寸(iPhone 14 Pro Max): 1290 x 2796
- 5.5英寸(iPhone 8 Plus): 1242 x 2208
- 12.9英寸(iPad Pro): 2048 x 2732

**推荐截图内容**:
1. 今日打卡界面(展示小猫和四维度输入)
2. 健康日历界面(展示30天数据)
3. 成就徽章界面(展示已解锁成就)
4. 数据趋势图表(展示本周/本月统计)
5. 设置界面(强调隐私保护特性)

---

## 🤖 Android部署

### 前置要求

| 要求 | 说明 |
|------|------|
| Google Play开发者账号 | $25一次性费用 |
| Keystore文件 | 用于签名APK |

### 1️⃣ 配置app.json

```json
{
  "expo": {
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#FFF9E6"
      },
      "package": "com.helpathy.companion",
      "versionCode": 1,
      "permissions": [
        "WRITE_EXTERNAL_STORAGE",
        "READ_EXTERNAL_STORAGE"
      ],
      "icon": "./assets/android-icon.png",
      "splash": {
        "image": "./assets/android-splash.png",
        "resizeMode": "contain",
        "backgroundColor": "#FFF9E6"
      }
    }
  }
}
```

### 2️⃣ 生成Keystore

```bash
# 使用keytool生成签名密钥
keytool -genkeypair -v -storetype PKCS12 \
  -keystore helpathy-upload-key.keystore \
  -alias helpathy-key-alias \
  -keyalg RSA -keysize 2048 -validity 10000

# 输入密码并填写信息
# 将keystore文件保存到安全位置
```

### 3️⃣ EAS Build配置

```json
// eas.json
{
  "build": {
    "production": {
      "android": {
        "buildType": "apk", // 或 "app-bundle"
        "gradleCommand": ":app:bundleRelease"
      }
    }
  }
}
```

### 4️⃣ 构建Android应用

```bash
# 提交Android构建任务
eas build --platform android --profile production

# 等待构建完成(约15-30分钟)
# 构建完成后生成.aab或.apk文件
```

### 5️⃣ 提交到Google Play

```bash
# 自动提交
eas submit --platform android --profile production

# 或手动上传.aab文件到Google Play Console
```

### 6️⃣ Google Play Console配置

| 配置项 | 内容 |
|-------|------|
| **应用名称** | Helpathy Companion |
| **简短描述** | 温柔的健康习惯养成伙伴，隐私优先 |
| **完整描述** | Helpathy Companion是一款专注隐私保护的健康习惯养成应用。通过可爱的小猫陪伴系统和游戏化反馈机制，帮助您在无压力环境中建立睡眠、活动、饮食、饮水等健康习惯。所有数据100%本地存储，无需注册账号，完全由您掌控。|
| **分类** | 健康与健身 |
| **内容分级** | ESRB: Everyone |
| **目标受众** | 18岁以上 |

### 7️⃣ 截图准备

**尺寸要求**:
- 手机: 1080 x 1920 (最少2张,最多8张)
- 7英寸平板: 1024 x 600
- 10英寸平板: 2048 x 1536

---

## 🚀 自动化发布流程(CI/CD)

### GitHub Actions配置

```yaml
# .github/workflows/deploy.yml
name: Deploy to Stores

on:
  push:
    tags:
      - 'v*'

jobs:
  build-ios:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      - run: npm install
      - run: npm install -g eas-cli
      - run: eas build --platform ios --profile production --non-interactive
        env:
          EXPO_TOKEN: ${{ secrets.EXPO_TOKEN }}

  build-android:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      - run: npm install
      - run: npm install -g eas-cli
      - run: eas build --platform android --profile production --non-interactive
        env:
          EXPO_TOKEN: ${{ secrets.EXPO_TOKEN }}
```

---

## 📦 版本管理策略

### 版本号规范(语义化版本)

```
主版本号.次版本号.修订号 (例: 1.0.2)

- 主版本号: 重大功能变更或架构重构
- 次版本号: 新功能添加(向后兼容)
- 修订号: Bug修复或小优化
```

### 发布周期建议

| 版本类型 | 周期 | 内容 |
|---------|------|------|
| **补丁版本** | 1-2周 | Bug修复、性能优化 |
| **次版本** | 1-2个月 | 新功能添加 |
| **主版本** | 6-12个月 | 重大功能变更 |

---

## 🔒 发布前检查清单

### iOS发布清单

- [ ] 应用图标准备完成(1024x1024, 无圆角, 无透明度)
- [ ] 启动屏配置完成(支持不同尺寸设备)
- [ ] 隐私权限描述文案填写完整
- [ ] App Store截图准备完成(至少5张)
- [ ] 应用描述文案和关键词优化
- [ ] TestFlight内测通过(至少5名测试用户)
- [ ] 无崩溃记录(Crashlytics报告)
- [ ] 性能测试通过(启动时间<2秒)
- [ ] 隐私政策页面上线
- [ ] App Store审核准备(演示账号、审核说明)

### Android发布清单

- [ ] 应用图标准备完成(自适应图标)
- [ ] 启动屏配置完成(Android 12+ Splash Screen API)
- [ ] 隐私权限描述文案填写完整
- [ ] Google Play截图准备完成(至少2张)
- [ ] 应用描述文案和关键词优化
- [ ] 内部测试通过(至少3台不同设备)
- [ ] 无崩溃记录(Firebase Crashlytics)
- [ ] 性能测试通过(启动时间<2秒)
- [ ] 隐私政策页面上线
- [ ] Keystore文件安全备份

---

## 🐛 常见发布问题

### Q1: iOS审核被拒怎么办?

**常见拒绝原因**:
1. 隐私政策缺失或不完整
2. 应用描述与实际功能不符
3. 缺少演示账号(如果需要登录)
4. 应用崩溃或性能问题

**解决方案**: 根据审核反馈修改后重新提交

### Q2: Android构建失败?

```bash
# 检查Gradle版本
./gradlew --version

# 清理构建缓存
./gradlew clean

# 重新构建
eas build --platform android --clear-cache
```

### Q3: 版本号冲突?

```json
// 确保app.json中的版本号递增
{
  "expo": {
    "version": "1.0.3", // 必须大于上一版本
    "ios": {
      "buildNumber": "2" // iOS构建号
    },
    "android": {
      "versionCode": 2 // Android版本码
    }
  }
}
```

---

## 📊 发布后监控

### 关键指标

| 指标 | 监控工具 | 目标值 |
|------|---------|--------|
| **崩溃率** | Firebase Crashlytics | <0.5% |
| **启动时间** | Firebase Performance | <2秒 |
| **日活跃用户** | Firebase Analytics | 增长趋势 |
| **留存率(次日)** | Firebase Analytics | >40% |
| **评分** | App Store/Google Play | ≥4.5星 |

---

## 🚀 下一步

- 查看 [DEV_CHECKLIST.md](./DEV_CHECKLIST.md) 了解完整验收清单
- 查看 [TEST_STRATEGY.md](./TEST_STRATEGY.md) 了解测试流程

---

**文档更新记录**:
- V1.0.2 (2026-01-31): 初始版本,包含iOS/Android完整部署流程
