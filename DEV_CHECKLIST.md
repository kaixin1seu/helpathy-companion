# Helpathy Companion - 开发检查清单
**版本**: V1.0.2 MVP  
**用途**: 确保开发质量和完整性的验收清单  
**更新日期**: 2026-01-31

---

## 📋 使用说明

本检查清单按开发阶段划分,每完成一个阶段,请逐项勾选确认。所有P0-MVP必需项目必须100%完成才能进入下一阶段。

**优先级说明**:
- 🔴 **P0-MVP必需**: 必须完成,否则阻塞发布
- 🟡 **P1-优化项**: 建议完成,提升用户体验
- 🟢 **P2-可选项**: 时间充裕时完成

---

## 🔥 阶段1: 基础设施层(8-12小时)

### M01 - 数据库初始化 🔴 P0

- [ ] 创建DatabaseService类 (`src/services/DatabaseService.ts`)
- [ ] 实现check_ins表创建(包含所有字段)
- [ ] 实现achievements表创建(8个基础成就)
- [ ] 实现settings表创建(Key-Value结构)
- [ ] 实现cat_interactions表创建
- [ ] 创建所有必要索引(date, score, created_at等)
- [ ] 插入默认配置数据(target_sleep=7.5, target_water=2.0等)
- [ ] 初始化8个成就记录(progress=0, unlocked_at=NULL)
- [ ] 包含完整错误处理(try-catch)
- [ ] 单元测试覆盖率≥80%

**验收标准**:
```typescript
// 测试代码
await DatabaseService.init();
const checkIns = await DatabaseService.getAllCheckIns();
expect(checkIns).toEqual([]);

const settings = await DatabaseService.getSetting('target_sleep');
expect(settings).toBe('7.5');
```

---

### M02 - 评分算法实现 🔴 P0

- [ ] 创建algorithms.ts文件 (`src/utils/algorithms.ts`)
- [ ] 实现calculateDailyScore()函数
- [ ] 实现getDimensionStatus()函数(详细版)
- [ ] 睡眠达标判定正确(±0.5h容差)
- [ ] 活动达标判定正确(布尔值)
- [ ] 饮食达标判定正确(布尔值)
- [ ] 饮水达标判定正确(>=目标值)
- [ ] 处理空值情况(null视为未达标)
- [ ] 返回值范围正确(0-100整数)
- [ ] 单元测试覆盖100%(至少5个测试用例)

**验收标准**:
```typescript
// 测试用例
const score = calculateDailyScore(
  { sleepHours: 7.5, activityCompleted: true, healthyEating: true, waterIntake: 2.5 },
  { targetSleep: 7.5, targetWater: 2.0 }
);
expect(score).toBe(100);

const score2 = calculateDailyScore(
  { sleepHours: 7.0, activityCompleted: false, healthyEating: true, waterIntake: 1.5 },
  { targetSleep: 7.5, targetWater: 2.0 }
);
expect(score2).toBe(50);
```

---

### M10 - 手绘UI组件库 🔴 P0

- [ ] 创建HandDrawnButton组件
- [ ] 创建HandDrawnCard组件
- [ ] 创建HandDrawnInput组件
- [ ] 创建HandDrawnToggle组件
- [ ] 创建HandDrawnTitle组件
- [ ] 所有组件使用react-native-svg绘制手绘边框
- [ ] 支持按压动画(Animated API)
- [ ] 性能优化(React.memo包裹)
- [ ] 完整TypeScript类型定义
- [ ] Storybook文档(可选)

**验收标准**:
- 组件视觉风格统一(纸张质感、手绘线条)
- 按压动画流畅(无卡顿)
- 支持disabled状态

---

## 🔥 阶段2: 核心功能层(20-30小时)

### M03 - 成就判定系统 🔴 P0

- [ ] 实现checkFirstPerfectAchievement()函数
- [ ] 实现checkWeekStreakAchievement()函数
- [ ] 实现checkSleepMasterAchievement()函数
- [ ] 实现checkHydrationHeroAchievement()函数
- [ ] 实现checkActivityChampionAchievement()函数
- [ ] 实现checkHealthyEaterAchievement()函数
- [ ] 实现checkMonthLegendAchievement()函数
- [ ] 实现checkPerfectWeekAchievement()函数
- [ ] 创建AchievementService服务类
- [ ] 实现checkAllAchievements()批量检查方法
- [ ] 进度计算准确(0-100)
- [ ] 解锁提示消息生成
- [ ] 单元测试覆盖率≥80%

**验收标准**:
```typescript
// 模拟首次100分
const result = checkFirstPerfectAchievement(
  [{ date: '2026-01-31', score: 100 }],
  { achievementId: 'first_perfect', unlockedAt: null, progress: 0 }
);
expect(result.unlocked).toBe(true);
expect(result.progress).toBe(100);
```

---

### M04 - 今日打卡界面 🔴 P0

- [ ] 创建TodayScreen组件
- [ ] 集成CheckInContext状态管理
- [ ] 集成SettingsContext获取目标配置
- [ ] 实现睡眠时长输入(数字输入框)
- [ ] 实现活动完成Toggle开关
- [ ] 实现健康饮食Toggle开关
- [ ] 实现饮水量输入(数字输入框)
- [ ] 实时计算并显示评分
- [ ] 显示趣味评语(根据评分映射)
- [ ] 显示小猫角色(CatCharacter组件)
- [ ] 实现保存按钮(提交到数据库)
- [ ] 保存成功Toast提示
- [ ] 表单验证(数值范围检查)
- [ ] 加载状态处理
- [ ] 错误处理(数据库保存失败)

**验收标准**:
- 用户能完整输入四维度数据
- 评分实时更新显示
- 保存成功后数据正确存入数据库
- 3次点击内完成打卡(极简交互)

---

### M05 - 健康日历界面 🔴 P0

- [ ] 创建DataScreen组件
- [ ] 创建CalendarView子组件
- [ ] 月度日历正确渲染(当月所有日期)
- [ ] 已打卡日期显示评分
- [ ] 补录记录显示虚线边框
- [ ] 可补录日期显示提示样式
- [ ] 点击日期查看详情功能
- [ ] 创建TrendChart子组件
- [ ] 本周/本月趋势图表
- [ ] 实现补录功能入口
- [ ] 补录日期列表正确计算(过去3天内)
- [ ] 补录表单复用TodayScreen组件
- [ ] 补录记录标记is_backfilled=true
- [ ] 性能优化(避免重渲染所有单元格)
- [ ] 响应式布局(适配不同屏幕尺寸)

**验收标准**:
- 日历正确显示30天历史数据
- 补录日期计算准确(时区处理正确)
- 趋势图加载时间<1秒

---

### M06 - 数据统计界面 🔴 P0

- [ ] 创建DataStatsScreen组件(或集成到DataScreen)
- [ ] 本周平均分计算正确
- [ ] 本月平均分计算正确
- [ ] 四维度达标率统计
- [ ] 连续打卡天数展示
- [ ] 历史最长连续天数
- [ ] 数据可视化(图表库选择: react-native-chart-kit)
- [ ] 空状态处理(无数据时显示提示)
- [ ] 数据缓存优化(避免重复计算)

**验收标准**:
- 统计数据准确无误
- 图表渲染流畅(60fps)
- 支持切换周/月视图

---

### M11 - 底部导航系统 🔴 P0

- [ ] 创建MainNavigator组件
- [ ] 配置4个Tab(今日/数据/成就/设置)
- [ ] 自定义Tab图标(手绘风格)
- [ ] 胶囊形状Tab栏样式
- [ ] 激活状态颜色正确(#FFD700)
- [ ] Tab切换动画流畅
- [ ] 支持Badge显示(成就数量)
- [ ] 深色模式适配(可选)

**验收标准**:
- Tab切换无延迟(<100ms)
- 视觉风格符合设计规范

---

## 🔥 阶段3: 增强体验层(10-15小时)

### M07 - 成就展示界面 🔴 P0

- [ ] 创建AchievementsScreen组件
- [ ] 创建AchievementCard子组件
- [ ] 已解锁成就显示完整徽章
- [ ] 未解锁成就显示灰色剪影
- [ ] 进度条显示(0-100%)
- [ ] 解锁条件说明文案
- [ ] 解锁时间显示(已解锁成就)
- [ ] 成就列表按解锁时间排序
- [ ] 新解锁成就高亮显示
- [ ] 成就详情弹窗(点击查看)

**验收标准**:
- 8个基础成就全部展示
- 解锁状态正确同步数据库
- 新解锁成就有动画效果

---

### M08 - 设置界面 🔴 P0

- [ ] 创建SettingsScreen组件
- [ ] 目标睡眠设置(数字输入,4-12h范围)
- [ ] 目标饮水设置(数字输入,0.5-5L范围)
- [ ] 小猫昵称设置(文本输入)
- [ ] 音效开关(Toggle)
- [ ] 动画开关(Toggle)
- [ ] 查看隐私声明按钮
- [ ] 导出数据备份按钮(V1.5+预留,禁用状态)
- [ ] 清空所有数据按钮(危险操作)
- [ ] 清空数据二次确认对话框
- [ ] 配置变更实时保存到数据库
- [ ] 输入验证(范围检查)

**验收标准**:
- 所有配置项正常工作
- 清空数据功能测试通过(测试环境)
- 隐私声明正确显示

---

### M09 - 初始化向导 🔴 P0

- [ ] 创建OnboardingFlow组件
- [ ] 步骤1: 目标设定界面
- [ ] 步骤2: 小猫命名界面
- [ ] 步骤3: 隐私声明界面
- [ ] 支持"返回上一步"按钮
- [ ] 隐私声明必须勾选才能进入
- [ ] 完成后保存配置到settings表
- [ ] 设置onboarding_completed=true
- [ ] 导航到主界面(MainNavigator)
- [ ] 步骤切换动画流畅
- [ ] 响应式布局(适配不同屏幕)

**验收标准**:
- 首次启动自动显示向导
- 完成后不再显示
- 用户体验流畅(无卡顿)

---

### M12 - 补录限制逻辑 🔴 P0

- [ ] 实现canBackfillDate()函数
- [ ] 实现getBackfillableDates()函数
- [ ] 规则1: 不能补录今天或未来日期
- [ ] 规则2: 只能补录过去3天内(不含今天)
- [ ] 规则3: 不可修改已有记录
- [ ] 规则4: 补录记录标记is_backfilled=true
- [ ] 时区处理正确(重置到00:00:00)
- [ ] 日历界面补录记录显示虚线边框
- [ ] 单元测试覆盖100%

**验收标准**:
```typescript
// 测试用例
const today = '2026-01-31';
const yesterday = '2026-01-30';
const fiveDaysAgo = '2026-01-26';

canBackfillDate(today, []) → { allowed: false }
canBackfillDate(yesterday, []) → { allowed: true }
canBackfillDate(fiveDaysAgo, []) → { allowed: false }
```

---

## 🔥 阶段4: 测试与优化(12-18小时)

### 单元测试 🔴 P0

- [ ] 算法函数测试覆盖率≥100%
- [ ] 工具函数测试覆盖率≥80%
- [ ] Context Hooks测试覆盖率≥70%
- [ ] 所有P0模块测试通过
- [ ] 边界条件测试完整
- [ ] 错误场景测试完整

---

### 集成测试 🔴 P0

- [ ] 数据库CRUD测试通过
- [ ] Context与DatabaseService交互测试
- [ ] 屏幕组件数据绑定测试
- [ ] 导航流程测试通过
- [ ] 成就解锁流程测试通过

---

### E2E测试 🔴 P0

- [ ] 新用户引导流程测试通过
- [ ] 完整打卡流程测试通过
- [ ] 成就解锁流程测试通过
- [ ] 补录功能测试通过
- [ ] 设置修改测试通过
- [ ] iOS真机测试通过(至少2台设备)
- [ ] Android真机测试通过(至少3台设备)

---

### 性能优化 🔴 P0

- [ ] 应用启动时间<2秒(冷启动)
- [ ] 打卡保存速度<500ms
- [ ] 日历渲染速度<1秒(30天数据)
- [ ] 数据库查询<100ms
- [ ] 内存泄漏检查通过(无泄漏)
- [ ] 长列表性能优化(FlatList)
- [ ] 图片资源优化(压缩)
- [ ] 动画帧率稳定(60fps)

---

### Bug修复 🔴 P0

- [ ] 无P0级别崩溃Bug
- [ ] 无P0级别功能Bug
- [ ] 无P1级别阻塞Bug
- [ ] Crashlytics崩溃率<0.5%

---

## 🚀 发布前检查清单

### iOS发布 🔴 P0

- [ ] 应用图标准备完成(1024x1024)
- [ ] 启动屏配置完成
- [ ] 隐私权限描述填写完整
- [ ] App Store截图准备完成(至少5张)
- [ ] 应用描述文案优化
- [ ] 关键词优化(10个以内)
- [ ] TestFlight内测通过(至少5名测试用户)
- [ ] 无崩溃记录(Crashlytics)
- [ ] 隐私政策页面上线
- [ ] App Store审核说明准备

---

### Android发布 🔴 P0

- [ ] 应用图标准备完成(自适应图标)
- [ ] 启动屏配置完成(Android 12+)
- [ ] 隐私权限描述填写完整
- [ ] Google Play截图准备完成(至少2张)
- [ ] 应用描述文案优化
- [ ] 内部测试通过(至少3台设备)
- [ ] 无崩溃记录(Firebase Crashlytics)
- [ ] Keystore文件安全备份
- [ ] 隐私政策页面上线

---

### 文档完整性 🟡 P1

- [ ] README.md包含项目介绍和安装步骤
- [ ] API文档生成(TypeDoc)
- [ ] 组件文档生成(Storybook)
- [ ] 数据库Schema文档更新
- [ ] 更新日志(CHANGELOG.md)
- [ ] 贡献指南(CONTRIBUTING.md,可选)

---

## 🎯 可选优化项(P1/P2)

### 用户体验优化 🟡 P1

- [ ] 骨架屏加载动画
- [ ] 下拉刷新功能
- [ ] 触觉反馈(Haptic Feedback)
- [ ] 暗色模式支持
- [ ] 国际化支持(i18n)
- [ ] 无障碍功能(Accessibility)

---

### 技术优化 🟢 P2

- [ ] 代码分割(Code Splitting)
- [ ] 图片懒加载
- [ ] 离线缓存策略
- [ ] Sentry错误监控
- [ ] Firebase Analytics集成
- [ ] CI/CD自动化部署

---

## 📊 验收标准汇总

| 类别 | 指标 | 目标值 | 实际值 | 状态 |
|------|------|--------|--------|------|
| **测试覆盖率** | 单元测试 | ≥70% | ___ % | ⬜️ |
| **测试覆盖率** | 集成测试 | ≥60% | ___ % | ⬜️ |
| **测试覆盖率** | E2E测试 | 100% | ___ % | ⬜️ |
| **性能指标** | 启动时间 | <2秒 | ___ 秒 | ⬜️ |
| **性能指标** | 打卡保存 | <500ms | ___ ms | ⬜️ |
| **性能指标** | 日历渲染 | <1秒 | ___ 秒 | ⬜️ |
| **质量指标** | 崩溃率 | <0.5% | ___ % | ⬜️ |
| **质量指标** | P0 Bug数 | 0 | ___ 个 | ⬜️ |

---

## 🎉 发布清单总结

### MVP发布最低要求

✅ 所有P0-MVP必需项目已完成  
✅ 单元测试覆盖率≥70%  
✅ E2E测试核心流程100%通过  
✅ iOS真机测试通过(至少2台)  
✅ Android真机测试通过(至少3台)  
✅ 性能指标全部达标  
✅ 无P0/P1级别Bug  
✅ 应用商店资料准备完成  

**签字确认**:
- [ ] 开发负责人: ____________  日期: ______
- [ ] 测试负责人: ____________  日期: ______
- [ ] 产品负责人: ____________  日期: ______

---

**文档更新记录**:
- V1.0.2 (2026-01-31): 初始版本,包含MVP完整验收清单
