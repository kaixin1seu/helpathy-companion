# Helpathy Companion - 前端组件规范
**版本**: V1.0.2 MVP  
**框架**: React Native + Expo  
**更新日期**: 2026-01-31  
**面向**: AI开发者(前端UI开发)

---

## 📋 文档概述

本文档定义Helpathy Companion的完整前端架构，包括导航结构、状态管理方案、屏幕组件树、手绘风格UI组件库、以及数据绑定模式。

---

## 🗺️ 导航结构

### 底部Tab导航(主导航)

```
┌──────────────────────────────────────────────────────────┐
│   🐱 今日      📊 数据      🏆 成就      ⚙️ 设置      │
│  (TodayScreen)(DataScreen)(AchievementsScreen)(SettingsScreen)
└──────────────────────────────────────────────────────────┘
```

**技术实现**: React Navigation v6 Bottom Tabs

```typescript
// navigation/MainNavigator.tsx
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

const Tab = createBottomTabNavigator();

export function MainNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarStyle: styles.capsuleTabBar, // 胶囊风格
        tabBarActiveTintColor: '#FFD700',
        tabBarInactiveTintColor: '#8E8E8E',
      }}
    >
      <Tab.Screen name="Today" component={TodayScreen} options={{ title: '今日' }} />
      <Tab.Screen name="Data" component={DataScreen} options={{ title: '数据' }} />
      <Tab.Screen name="Achievements" component={AchievementsScreen} options={{ title: '成就' }} />
      <Tab.Screen name="Settings" component={SettingsScreen} options={{ title: '设置' }} />
    </Tab.Navigator>
  );
}
```

### 首次启动流程(Stack导航)

```
初始化向导(3步) → 主导航(Tab导航)
  1. 目标设定
  2. 小猫命名
  3. 隐私声明
```

```typescript
// navigation/RootNavigator.tsx
import { createStackNavigator } from '@react-navigation/stack';

const Stack = createStackNavigator();

export function RootNavigator() {
  const { onboardingCompleted } = useSettings();

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!onboardingCompleted ? (
        <Stack.Screen name="Onboarding" component={OnboardingFlow} />
      ) : (
        <Stack.Screen name="Main" component={MainNavigator} />
      )}
    </Stack.Navigator>
  );
}
```

---

## 🎨 状态管理方案

### React Context + Hooks架构

```typescript
// contexts/CheckInContext.tsx
import React, { createContext, useContext, useState, useEffect } from 'react';

interface CheckInContextType {
  todayCheckIn: CheckInData | null;
  allCheckIns: CheckInData[];
  saveCheckIn: (data: CheckInData) => Promise<void>;
  refreshCheckIns: () => Promise<void>;
}

const CheckInContext = createContext<CheckInContextType | undefined>(undefined);

export function CheckInProvider({ children }: { children: React.ReactNode }) {
  const [todayCheckIn, setTodayCheckIn] = useState<CheckInData | null>(null);
  const [allCheckIns, setAllCheckIns] = useState<CheckInData[]>([]);

  useEffect(() => {
    refreshCheckIns();
  }, []);

  const refreshCheckIns = async () => {
    const data = await DatabaseService.getAllCheckIns();
    setAllCheckIns(data);
    
    const today = new Date().toISOString().split('T')[0];
    setTodayCheckIn(data.find(c => c.date === today) || null);
  };

  const saveCheckIn = async (data: CheckInData) => {
    await DatabaseService.saveCheckIn(data);
    await refreshCheckIns();
  };

  return (
    <CheckInContext.Provider value={{ todayCheckIn, allCheckIns, saveCheckIn, refreshCheckIns }}>
      {children}
    </CheckInContext.Provider>
  );
}

export const useCheckIn = () => {
  const context = useContext(CheckInContext);
  if (!context) throw new Error('useCheckIn must be used within CheckInProvider');
  return context;
};
```

### 三大核心Context

| Context名称 | 管理数据 | 主要方法 |
|------------|---------|---------|
| `CheckInContext` | 打卡记录、评分数据 | `saveCheckIn()`, `refreshCheckIns()` |
| `SettingsContext` | 用户配置(目标值、小猫昵称) | `updateSetting()`, `getSetting()` |
| `AchievementContext` | 成就解锁状态、进度 | `checkAchievements()`, `unlockAchievement()` |

---

## 📱 屏幕组件详解

### 1️⃣ 今日打卡屏幕(TodayScreen)

**功能**: 四维打卡输入、实时评分反馈、小猫交互、趣味评语展示

```typescript
// screens/TodayScreen.tsx
export function TodayScreen() {
  const { todayCheckIn, saveCheckIn } = useCheckIn();
  const { targetSleep, targetWater } = useSettings();
  const [formData, setFormData] = useState({
    sleepHours: null,
    activityCompleted: false,
    healthyEating: false,
    waterIntake: null
  });

  const handleSubmit = async () => {
    const score = calculateDailyScore(formData, { targetSleep, targetWater });
    const moodFeedback = generateMoodFeedback(score);
    
    await saveCheckIn({
      date: new Date().toISOString().split('T')[0],
      ...formData,
      score,
      moodFeedback,
      isBackfilled: false
    });
  };

  return (
    <ScrollView style={styles.container}>
      {/* 小猫展示区域 */}
      <CatCharacter score={calculateDailyScore(formData, { targetSleep, targetWater })} />
      
      {/* 四维打卡输入 */}
      <DimensionInput label="睡眠时长" value={formData.sleepHours} onChange={...} />
      <DimensionToggle label="30分钟活动" value={formData.activityCompleted} onChange={...} />
      <DimensionToggle label="健康饮食" value={formData.healthyEating} onChange={...} />
      <DimensionInput label="饮水量" value={formData.waterIntake} onChange={...} />
      
      {/* 保存按钮 */}
      <HandDrawnButton title="保存今日打卡" onPress={handleSubmit} />
    </ScrollView>
  );
}
```

### 2️⃣ 健康日历屏幕(DataScreen)

**功能**: 日历展示、历史打卡查看、补录功能、趋势图表

```typescript
// screens/DataScreen.tsx
export function DataScreen() {
  const { allCheckIns } = useCheckIn();
  const [selectedDate, setSelectedDate] = useState(new Date());

  const backfillableDates = getBackfillableDates(allCheckIns.map(c => c.date));

  return (
    <ScrollView>
      {/* 月度日历 */}
      <CalendarView 
        checkIns={allCheckIns} 
        onDateSelect={setSelectedDate}
        backfillableDates={backfillableDates}
      />
      
      {/* 本周/本月趋势图 */}
      <TrendChart data={allCheckIns} period="week" />
      
      {/* 补录入口 */}
      {backfillableDates.length > 0 && (
        <BackfillButton dates={backfillableDates} />
      )}
    </ScrollView>
  );
}
```

### 3️⃣ 成就展示屏幕(AchievementsScreen)

```typescript
// screens/AchievementsScreen.tsx
export function AchievementsScreen() {
  const { achievements } = useAchievements();

  return (
    <ScrollView>
      <HandDrawnTitle>你的荣誉墙</HandDrawnTitle>
      <FlatList
        data={achievements}
        renderItem={({ item }) => (
          <AchievementCard 
            achievement={item}
            unlocked={item.unlockedAt !== null}
            progress={item.progress}
          />
        )}
      />
    </ScrollView>
  );
}
```

### 4️⃣ 设置屏幕(SettingsScreen)

```typescript
// screens/SettingsScreen.tsx
export function SettingsScreen() {
  const { updateSetting, targetSleep, targetWater, catName } = useSettings();

  return (
    <ScrollView>
      <SettingRow label="目标睡眠" value={targetSleep} onChange={...} />
      <SettingRow label="目标饮水" value={targetWater} onChange={...} />
      <SettingRow label="小猫昵称" value={catName} onChange={...} />
      <SettingToggle label="音效开关" value={soundEnabled} onChange={...} />
      <SettingToggle label="动画开关" value={animationEnabled} onChange={...} />
      <Button title="查看隐私声明" onPress={...} />
    </ScrollView>
  );
}
```

---

## 🎨 手绘风格UI组件库

### 核心视觉原则

```
1. 纸张质感背景(#FFF9E6)
2. 手绘线条边框(不规则、略微抖动)
3. 手绘情绪符号(禁用现成emoji)
4. 圆角卡片(borderRadius: 16px)
```

### 通用组件实现

#### 手绘按钮组件

```typescript
// components/HandDrawnButton.tsx
export function HandDrawnButton({ title, onPress }: { title: string; onPress: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.container}>
      <Svg width="200" height="50">
        <Path
          d="M10,10 Q200,8 190,40 Q0,42 10,10" // 手绘不规则边框
          stroke="#3D3D3D"
          strokeWidth="2"
          fill="#FFD700"
        />
      </Svg>
      <Text style={styles.text}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    width: 200,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center'
  },
  text: {
    position: 'absolute',
    fontSize: 16,
    fontWeight: '600',
    color: '#4A4A4A'
  }
});
```

#### 小猫角色组件

```typescript
// components/CatCharacter.tsx
export function CatCharacter({ score }: { score: number }) {
  const getCatMood = (score: number) => {
    if (score >= 90) return 'happy'; // 眼睛眯成月牙
    if (score >= 70) return 'satisfied'; // 眼睛正常
    if (score >= 50) return 'calm'; // 眼睛平静
    return 'caring'; // 眼睛关切
  };

  const mood = getCatMood(score);

  return (
    <View style={styles.container}>
      {/* 使用Lottie动画或SVG绘制小猫 */}
      <LottieView
        source={require(`../assets/cat_${mood}.json`)}
        autoPlay
        loop
        style={{ width: 200, height: 200 }}
      />
    </View>
  );
}
```

#### 日历组件

```typescript
// components/CalendarView.tsx
export function CalendarView({ checkIns, onDateSelect, backfillableDates }) {
  const renderDay = (date: string) => {
    const checkIn = checkIns.find(c => c.date === date);
    const isBackfillable = backfillableDates.includes(date);

    return (
      <TouchableOpacity onPress={() => onDateSelect(date)}>
        <View style={[
          styles.dayCell,
          checkIn && styles.hasCheckIn,
          checkIn?.isBackfilled && styles.backfilledCheckIn,
          isBackfillable && styles.canBackfill
        ]}>
          <Text>{new Date(date).getDate()}</Text>
          {checkIn && <Text style={styles.score}>{checkIn.score}</Text>}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.calendar}>
      {/* 渲染月度日历网格 */}
      {generateMonthDays(new Date()).map(renderDay)}
    </View>
  );
}

const styles = StyleSheet.create({
  hasCheckIn: {
    backgroundColor: '#4ECDC4', // 成功色
    borderColor: '#3D3D3D',
    borderWidth: 2
  },
  backfilledCheckIn: {
    borderStyle: 'dashed' // 补录记录显示虚线边框
  },
  canBackfill: {
    backgroundColor: '#FFE5B4', // 提示可补录
    borderWidth: 1,
    borderStyle: 'dashed'
  }
});
```

---

## 🔗 数据绑定示例

### 从数据库到UI的完整流程

```
1. DatabaseService.getAllCheckIns() → SQLite查询
2. CheckInContext 更新 allCheckIns 状态
3. DataScreen 通过 useCheckIn() 获取数据
4. CalendarView 渲染日历单元格
5. 用户点击 → saveCheckIn() → 数据库更新 → Context刷新 → UI重渲染
```

### 示例代码

```typescript
// 完整数据流
const TodayScreen = () => {
  const { saveCheckIn } = useCheckIn(); // 1. 从Context获取方法
  const { targetSleep, targetWater } = useSettings(); // 2. 获取用户配置

  const handleSubmit = async (formData) => {
    const score = calculateDailyScore(formData, { targetSleep, targetWater }); // 3. 算法计算
    const moodFeedback = generateMoodFeedback(score); // 4. 生成评语

    await saveCheckIn({ ...formData, score, moodFeedback }); // 5. 保存数据库
    // 6. Context自动刷新 → UI重渲染
  };

  return <>{/* UI代码 */}</>;
};
```

---

## 📐 响应式布局

### 屏幕尺寸适配

```typescript
// utils/responsive.ts
import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

export const scale = (size: number) => (width / 375) * size; // 基于iPhone SE宽度
export const verticalScale = (size: number) => (height / 667) * size;
export const moderateScale = (size: number, factor = 0.5) => 
  size + (scale(size) - size) * factor;
```

### 使用示例

```typescript
const styles = StyleSheet.create({
  container: {
    padding: scale(16), // 自适应padding
    fontSize: moderateScale(14) // 自适应字体
  }
});
```

---

## 🧪 组件测试建议

### 关键测试场景

```typescript
// __tests__/TodayScreen.test.tsx
import { render, fireEvent } from '@testing-library/react-native';

describe('TodayScreen', () => {
  it('should calculate score correctly', () => {
    const { getByText } = render(<TodayScreen />);
    
    // 模拟填写四维度数据
    fireEvent.changeText(getByText('睡眠时长'), '7.5');
    fireEvent.press(getByText('30分钟活动'));
    
    // 验证评分显示
    expect(getByText('50')).toBeTruthy(); // 两维度达标=50分
  });
});
```

---

## 🚀 性能优化

### 1. 使用React.memo避免不必要的重渲染

```typescript
export const CatCharacter = React.memo(({ score }: { score: number }) => {
  // 组件实现
});
```

### 2. FlatList优化(日历/成就列表)

```typescript
<FlatList
  data={checkIns}
  renderItem={renderItem}
  keyExtractor={(item) => item.date}
  initialNumToRender={10} // 初始渲染数量
  maxToRenderPerBatch={10} // 每批渲染数量
  windowSize={5} // 视口窗口大小
  removeClippedSubviews={true} // 移除屏幕外视图
/>
```

---

## 🎯 下一步

- 查看 [DEV_SETUP.md](./DEV_SETUP.md) 了解如何搭建React Native开发环境
- 查看 [AI_PROMPTS.md](./AI_PROMPTS.md) 获取前端组件开发的AI提示词模板
- 查看 [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) 了解数据模型结构

---

**文档更新记录**:
- V1.0.2 (2026-01-31): 初始版本,包含MVP核心组件架构和手绘风格UI规范
