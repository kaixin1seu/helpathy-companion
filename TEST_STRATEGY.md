# Helpathy Companion - 测试策略文档
**版本**: V1.0.2 MVP  
**测试框架**: Jest + React Native Testing Library  
**更新日期**: 2026-01-31

---

## 🎯 测试目标

| 测试类型 | 覆盖率目标 | 优先级 |
|---------|-----------|--------|
| **单元测试** | ≥70% | 🔴 P0 |
| **集成测试** | ≥60% | 🟡 P1 |
| **E2E测试** | 核心流程100% | 🔴 P0 |

---

## 🧪 单元测试(Unit Tests)

### 测试范围

- ✅ 算法函数(评分、成就判定、补录规则)
- ✅ 工具函数(日期计算、数据格式化)
- ✅ Context Hooks(状态管理逻辑)

### 示例: 评分算法测试

```typescript
// __tests__/algorithms.test.ts
import { calculateDailyScore, generateMoodFeedback, canBackfillDate } from '../src/utils/algorithms';

describe('calculateDailyScore', () => {
  const goals = { targetSleep: 7.5, targetWater: 2.0 };

  it('应返回100分(四维度全达标)', () => {
    const score = calculateDailyScore({
      sleepHours: 7.5,
      activityCompleted: true,
      healthyEating: true,
      waterIntake: 2.5
    }, goals);
    
    expect(score).toBe(100);
  });

  it('应返回50分(两维度达标)', () => {
    const score = calculateDailyScore({
      sleepHours: 7.0,
      activityCompleted: false,
      healthyEating: true,
      waterIntake: 1.5
    }, goals);
    
    expect(score).toBe(50);
  });

  it('应返回25分(一维度达标)', () => {
    const score = calculateDailyScore({
      sleepHours: 5.0,
      activityCompleted: false,
      healthyEating: true,
      waterIntake: 1.0
    }, goals);
    
    expect(score).toBe(25);
  });
});

describe('generateMoodFeedback', () => {
  it('100分应返回鼓励评语', () => {
    const feedback = generateMoodFeedback(100, '绒光');
    expect(feedback).toContain('绒光');
    expect(feedback.length).toBeGreaterThan(0);
  });

  it('30分应返回温柔评语(无负罪感)', () => {
    const feedback = generateMoodFeedback(30, '绒光');
    expect(feedback).toContain('绒光');
    expect(feedback).not.toMatch(/失败|糟糕|差/); // 禁止负面词汇
  });
});

describe('canBackfillDate', () => {
  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  const fiveDaysAgo = new Date(Date.now() - 5 * 86400000).toISOString().split('T')[0];

  it('不能补录今天', () => {
    const result = canBackfillDate(today, []);
    expect(result.allowed).toBe(false);
    expect(result.reason).toContain('今天');
  });

  it('可以补录昨天', () => {
    const result = canBackfillDate(yesterday, []);
    expect(result.allowed).toBe(true);
  });

  it('不能补录5天前', () => {
    const result = canBackfillDate(fiveDaysAgo, []);
    expect(result.allowed).toBe(false);
    expect(result.reason).toContain('3天');
  });

  it('不能补录已有记录的日期', () => {
    const result = canBackfillDate(yesterday, [yesterday]);
    expect(result.allowed).toBe(false);
    expect(result.reason).toContain('已有');
  });
});
```

---

## 🔗 集成测试(Integration Tests)

### 测试范围

- ✅ 数据库CRUD操作
- ✅ Context与DatabaseService交互
- ✅ 屏幕组件数据绑定

### 示例: 数据库集成测试

```typescript
// __tests__/DatabaseService.test.ts
import { DatabaseService } from '../src/services/DatabaseService';

describe('DatabaseService Integration', () => {
  beforeAll(async () => {
    await DatabaseService.init();
  });

  afterEach(async () => {
    // 清理测试数据
    await DatabaseService.clearAllData();
  });

  it('应成功保存打卡记录', async () => {
    const testData = {
      date: '2026-01-31',
      sleepHours: 7.5,
      activityCompleted: true,
      healthyEating: true,
      waterIntake: 2.5,
      score: 100,
      moodFeedback: '测试评语',
      isBackfilled: false
    };

    await DatabaseService.saveCheckIn(testData);

    const allCheckIns = await DatabaseService.getAllCheckIns();
    expect(allCheckIns).toHaveLength(1);
    expect(allCheckIns[0].date).toBe('2026-01-31');
    expect(allCheckIns[0].score).toBe(100);
  });

  it('应正确处理补录记录标记', async () => {
    const backfilledData = {
      date: '2026-01-29',
      sleepHours: 7.0,
      activityCompleted: false,
      healthyEating: true,
      waterIntake: 2.0,
      score: 50,
      moodFeedback: '补录测试',
      isBackfilled: true
    };

    await DatabaseService.saveCheckIn(backfilledData);

    const checkIns = await DatabaseService.getAllCheckIns();
    const backfilled = checkIns.find(c => c.date === '2026-01-29');
    
    expect(backfilled).toBeDefined();
    expect(backfilled!.isBackfilled).toBe(true);
  });
});
```

### 示例: Context集成测试

```typescript
// __tests__/CheckInContext.test.tsx
import React from 'react';
import { renderHook, act } from '@testing-library/react-hooks';
import { CheckInProvider, useCheckIn } from '../src/contexts/CheckInContext';

describe('CheckInContext Integration', () => {
  it('应正确保存并刷新打卡数据', async () => {
    const wrapper = ({ children }) => <CheckInProvider>{children}</CheckInProvider>;
    const { result, waitForNextUpdate } = renderHook(() => useCheckIn(), { wrapper });

    await waitForNextUpdate(); // 等待初始数据加载

    const testData = {
      date: '2026-01-31',
      sleepHours: 7.5,
      activityCompleted: true,
      healthyEating: true,
      waterIntake: 2.5,
      score: 100,
      moodFeedback: '测试',
      isBackfilled: false
    };

    await act(async () => {
      await result.current.saveCheckIn(testData);
    });

    expect(result.current.todayCheckIn).toMatchObject(testData);
    expect(result.current.allCheckIns).toHaveLength(1);
  });
});
```

---

## 🖥️ E2E测试(End-to-End Tests)

### 测试框架: Detox

```bash
# 安装Detox
npm install --save-dev detox jest-circus
```

### 核心流程测试

#### 1️⃣ 新用户引导流程

```typescript
// e2e/onboarding.test.ts
describe('新用户引导流程', () => {
  beforeAll(async () => {
    await device.launchApp({ newInstance: true });
  });

  it('应完成3步引导流程', async () => {
    // 步骤1: 目标设定
    await expect(element(by.text('设置你的健康目标'))).toBeVisible();
    await element(by.id('sleep-input')).typeText('7.5');
    await element(by.id('water-input')).typeText('2.0');
    await element(by.text('下一步')).tap();

    // 步骤2: 小猫命名
    await expect(element(by.text('给小猫起个名字'))).toBeVisible();
    await element(by.id('cat-name-input')).typeText('绒光');
    await element(by.text('下一步')).tap();

    // 步骤3: 隐私声明
    await expect(element(by.text('隐私声明'))).toBeVisible();
    await element(by.id('privacy-checkbox')).tap();
    await element(by.text('开始使用')).tap();

    // 验证进入主界面
    await expect(element(by.text('今日'))).toBeVisible();
  });
});
```

#### 2️⃣ 完整打卡流程

```typescript
// e2e/check-in.test.ts
describe('打卡流程', () => {
  it('应完成完整打卡并查看评分', async () => {
    // 1. 导航到今日打卡屏幕
    await element(by.text('今日')).tap();

    // 2. 填写睡眠时长
    await element(by.id('sleep-input')).typeText('7.5');

    // 3. 勾选活动完成
    await element(by.id('activity-toggle')).tap();

    // 4. 勾选健康饮食
    await element(by.id('eating-toggle')).tap();

    // 5. 填写饮水量
    await element(by.id('water-input')).typeText('2.5');

    // 6. 保存打卡
    await element(by.text('保存今日打卡')).tap();

    // 7. 验证显示100分
    await expect(element(by.text('100'))).toBeVisible();

    // 8. 验证趣味评语显示
    await expect(element(by.id('mood-feedback'))).toBeVisible();
  });
});
```

#### 3️⃣ 成就解锁流程

```typescript
// e2e/achievements.test.ts
describe('成就解锁', () => {
  it('首次100分应解锁"完美的一天"成就', async () => {
    // 1. 完成100分打卡(复用上述流程)
    // ...

    // 2. 导航到成就屏幕
    await element(by.text('成就')).tap();

    // 3. 验证成就解锁
    await expect(element(by.id('achievement-first_perfect'))).toBeVisible();
    await expect(element(by.text('完美的一天'))).toBeVisible();
    await expect(element(by.id('achievement-first_perfect-unlocked'))).toBeVisible();
  });
});
```

---

## 📊 测试覆盖率监控

### Jest配置

```json
// jest.config.js
module.exports = {
  preset: 'jest-expo',
  collectCoverage: true,
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
    '!src/**/*.test.{ts,tsx}'
  ],
  coverageThresholds: {
    global: {
      statements: 70,
      branches: 65,
      functions: 70,
      lines: 70
    }
  },
  coverageReporters: ['text', 'lcov', 'html']
};
```

### 运行覆盖率报告

```bash
# 生成HTML报告
npm test -- --coverage

# 查看报告
open coverage/lcov-report/index.html
```

---

## 🐛 调试失败测试

### 1. 启用详细日志

```typescript
// jest.setup.js
global.console = {
  ...console,
  log: jest.fn(), // 禁用普通日志
  error: console.error, // 保留错误日志
  warn: console.warn
};
```

### 2. 使用快照测试(Snapshot Tests)

```typescript
// __tests__/components/CatCharacter.test.tsx
import React from 'react';
import renderer from 'react-test-renderer';
import { CatCharacter } from '../../src/components/CatCharacter';

it('应正确渲染开心状态小猫', () => {
  const tree = renderer.create(<CatCharacter score={100} />).toJSON();
  expect(tree).toMatchSnapshot();
});
```

---

## ✅ 测试检查清单

### MVP发布前必测项目

- [ ] 单元测试覆盖率≥70%
- [ ] 所有算法函数测试通过
- [ ] 数据库CRUD测试通过
- [ ] 新用户引导E2E测试通过
- [ ] 完整打卡流程E2E测试通过
- [ ] 成就解锁E2E测试通过
- [ ] iOS真机测试通过(至少2台设备)
- [ ] Android真机测试通过(至少3台设备)
- [ ] 性能测试通过(启动时间<2秒)
- [ ] 内存泄漏检查通过

---

## 🚀 下一步

- 查看 [DEPLOYMENT.md](./DEPLOYMENT.md) 了解发布流程
- 查看 [DEV_CHECKLIST.md](./DEV_CHECKLIST.md) 了解完整验收清单

---

**文档更新记录**:
- V1.0.2 (2026-01-31): 初始版本,包含单元/集成/E2E测试策略
