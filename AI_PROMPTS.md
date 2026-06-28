# Helpathy Companion - AI提示词模板库
**版本**: V1.0.2 MVP  
**用途**: 为非专业人士提供可直接复制的AI开发提示词  
**更新日期**: 2026-01-31

---

## 📋 使用说明

本文档包含12个核心模块的AI开发提示词模板,每个模板可直接复制粘贴给AI助手使用。

**使用步骤**:
1. 从下方选择对应模块的提示词模板
2. 复制完整模板(包括项目上下文部分)
3. 粘贴给AI助手(如ChatGPT/Claude/CodeBuddy)
4. AI会根据模板生成完整可运行的代码

---

## 模块1: 数据库初始化

```
# AI开发提示词

你是一名React Native + Expo开发专家,需要实现Helpathy Companion应用的SQLite数据库初始化功能。

## 任务目标
创建DatabaseService服务类,实现数据库的初始化、表创建、索引创建和默认数据插入。

## 技术栈
- React Native + Expo
- Expo SQLite
- TypeScript

## 数据库Schema
请参考项目中的DATABASE_SCHEMA.md文档,需创建以下表:
1. check_ins: 打卡记录表
2. achievements: 成就记录表
3. settings: 用户配置表
4. cat_interactions: 小猫交互记录表

## 代码要求
1. 使用TypeScript编写
2. 包含完整的错误处理(try-catch)
3. 使用事务(transaction)确保数据一致性
4. 创建必要的索引优化查询性能
5. 插入默认配置数据(target_sleep=7.5, target_water=2.0等)
6. 初始化8个基础成就记录(progress=0, unlocked_at=NULL)

## 文件路径
src/services/DatabaseService.ts

## 参考代码结构
```typescript
export class DatabaseService {
  static async init(): Promise<void> {
    // 实现数据库初始化逻辑
  }
  
  static async getAllCheckIns(): Promise<CheckInData[]> {
    // 实现查询所有打卡记录
  }
  
  static async saveCheckIn(data: CheckInData): Promise<void> {
    // 实现保存打卡记录
  }
}
```

请生成完整可运行的代码,包含所有必要的导入语句和类型定义。
```

---

## 模块2: 评分算法实现

```
# AI开发提示词

你是一名算法工程师,需要实现Helpathy Companion应用的健康评分算法。

## 任务目标
根据项目中的ALGORITHMS.ts文档,实现每日健康评分算法。

## 算法规则
评分 = (达标维度数 / 4) × 100

达标判定规则:
- 睡眠达标: |实际睡眠时长 - 目标睡眠时长| ≤ 0.5小时
- 活动达标: activityCompleted === true (30分钟有氧运动)
- 饮食达标: healthyEating === true
- 饮水达标: waterIntake >= targetWater

## 输入参数
```typescript
interface CheckInData {
  sleepHours: number | null;
  activityCompleted: boolean | null;
  healthyEating: boolean | null;
  waterIntake: number | null;
}

interface UserGoals {
  targetSleep: number;  // 目标睡眠时长(小时)
  targetWater: number;  // 目标饮水量(升)
}
```

## 输出
返回0-100的整数评分

## 代码要求
1. 函数必须是纯函数(Pure Function),无副作用
2. 包含完整的类型定义
3. 处理空值情况(null视为未达标)
4. 使用Math.round()确保返回整数
5. 添加详细的注释说明

## 测试用例
```typescript
// 测试1: 四维度全达标,应返回100
calculateDailyScore(
  { sleepHours: 7.5, activityCompleted: true, healthyEating: true, waterIntake: 2.5 },
  { targetSleep: 7.5, targetWater: 2.0 }
); // 期望输出: 100

// 测试2: 两维度达标,应返回50
calculateDailyScore(
  { sleepHours: 7.0, activityCompleted: false, healthyEating: true, waterIntake: 1.5 },
  { targetSleep: 7.5, targetWater: 2.0 }
); // 期望输出: 50
```

请生成完整函数实现,包含单元测试代码。
```

---

## 模块3: 今日打卡界面

```
# AI开发提示词

你是一名React Native UI开发专家,需要实现Helpathy Companion应用的今日打卡界面。

## 任务目标
创建TodayScreen组件,实现四维度健康数据输入、实时评分反馈和趣味评语展示。

## 技术栈
- React Native + Expo
- TypeScript
- React Navigation
- Context API状态管理

## UI功能需求
1. 显示小猫角色(根据评分动态变化表情)
2. 四维度数据输入:
   - 睡眠时长(数字输入框,小时)
   - 30分钟活动(Toggle开关)
   - 健康饮食(Toggle开关)
   - 饮水量(数字输入框,升)
3. 实时计算并显示评分(0-100)
4. 显示趣味评语(根据评分映射)
5. 保存按钮(提交打卡数据到数据库)

## 视觉风格
- 纸张质感背景(#FFF9E6)
- 手绘风格按钮(圆角16px)
- 温暖配色(金色#FFD700为主色调)

## 代码要求
1. 使用TypeScript + Functional Components + Hooks
2. 通过useCheckIn() Hook获取状态管理方法
3. 使用useSettings() Hook获取用户目标配置
4. 表单输入需实时更新评分预览
5. 保存成功后显示Toast提示
6. 包含完整的错误处理

## 参考代码结构
```typescript
export function TodayScreen() {
  const { todayCheckIn, saveCheckIn } = useCheckIn();
  const { targetSleep, targetWater } = useSettings();
  const [formData, setFormData] = useState({...});

  const handleSubmit = async () => {
    const score = calculateDailyScore(formData, { targetSleep, targetWater });
    const moodFeedback = generateMoodFeedback(score);
    await saveCheckIn({ ...formData, score, moodFeedback });
  };

  return (
    <ScrollView style={styles.container}>
      {/* UI组件 */}
    </ScrollView>
  );
}
```

请生成完整组件代码,包含样式定义和类型定义。
```

---

## 模块4: 健康日历界面

```
# AI开发提示词

你是一名React Native开发专家,需要实现Helpathy Companion应用的健康日历界面。

## 任务目标
创建DataScreen组件,实现月度日历展示、历史打卡查看和补录功能。

## 功能需求
1. **月度日历组件**:
   - 显示当月所有日期
   - 已打卡日期显示评分(0-100)
   - 补录记录显示虚线边框
   - 可补录日期显示提示样式(过去3天内未打卡)
   - 点击日期查看详情

2. **趋势图表**:
   - 本周/本月平均分趋势线
   - 四维度达标率饼图

3. **补录功能**:
   - 显示可补录日期列表
   - 点击进入补录表单(复用TodayScreen组件)
   - 补录限制: 只能补录过去3天内(不含今天)的记录

## 补录规则
请参考ALGORITHMS.ts中的canBackfillDate()函数:
- 不能补录今天或未来日期
- 只能补录过去3天内(不含今天)的记录
- 不可修改已有的打卡记录

## 代码要求
1. 日历组件性能优化(避免重渲染所有单元格)
2. 补录日期计算准确(时区处理正确)
3. UI响应式设计(支持不同屏幕尺寸)
4. 加载状态处理(显示Skeleton占位符)

## 参考组件结构
```typescript
export function DataScreen() {
  const { allCheckIns } = useCheckIn();
  const [selectedDate, setSelectedDate] = useState(new Date());

  const backfillableDates = getBackfillableDates(allCheckIns.map(c => c.date));

  return (
    <ScrollView>
      <CalendarView 
        checkIns={allCheckIns} 
        onDateSelect={setSelectedDate}
        backfillableDates={backfillableDates}
      />
      <TrendChart data={allCheckIns} period="week" />
      {backfillableDates.length > 0 && (
        <BackfillButton dates={backfillableDates} />
      )}
    </ScrollView>
  );
}
```

请生成完整组件代码,包含CalendarView和TrendChart子组件。
```

---

## 模块5: 成就系统实现

```
# AI开发提示词

你是一名游戏化系统设计专家,需要实现Helpathy Companion应用的成就判定系统。

## 任务目标
实现8个基础成就徽章的解锁判定逻辑和进度追踪。

## 成就列表
1. **first_perfect**(完美的一天): 首次达到100分
2. **week_streak**(一周坚持): 连续打卡7天
3. **sleep_master**(睡眠大师): 连续7天睡眠达标
4. **hydration_hero**(饮水英雄): 连续7天饮水达标
5. **activity_champion**(活动冠军): 连续7天活动达标
6. **healthy_eater**(健康饮食家): 连续7天饮食达标
7. **month_legend**(月度传奇): 连续打卡30天
8. **perfect_week**(完美周): 一周内5天100分

## 判定逻辑
请参考ALGORITHMS.ts中的成就判定函数:
- checkFirstPerfectAchievement()
- checkWeekStreakAchievement()
- checkSleepMasterAchievement()
- 等等

## 代码要求
1. 创建AchievementService服务类
2. 实现checkAllAchievements()方法,批量检查所有成就
3. 返回AchievementUnlockResult数组
4. 包含进度计算(0-100)
5. 解锁时生成提示消息("🎉 解锁成就: XXX!")
6. 性能优化(避免重复计算)

## 触发时机
- 用户完成打卡后立即检查
- 应用启动时检查一次(更新进度)

## 参考代码结构
```typescript
export class AchievementService {
  static async checkAllAchievements(
    allCheckIns: CheckInData[],
    goals: UserGoals,
    currentAchievements: Achievement[]
  ): Promise<AchievementUnlockResult[]> {
    const results: AchievementUnlockResult[] = [];
    
    // 检查每个成就
    results.push(checkFirstPerfectAchievement(allCheckIns, currentAchievements[0]));
    results.push(checkWeekStreakAchievement(allCheckIns, currentAchievements[1]));
    // ...
    
    return results;
  }
}
```

请生成完整服务类代码,包含所有8个成就的判定逻辑。
```

---

## 模块6: 小猫角色组件

```
# AI开发提示词

你是一名动画和UI交互专家,需要实现Helpathy Companion应用的小猫角色组件。

## 任务目标
创建CatCharacter组件,根据评分动态展示不同表情和动画的小猫角色。

## 功能需求
1. **表情映射**:
   - 90-100分: 开心蹦跳(眼睛眯成月牙、尾巴竖直)
   - 70-89分: 满意摇尾(眼睛正常、尾巴摇摆)
   - 50-69分: 平静陪伴(眼睛平静、尾巴自然下垂)
   - 0-49分: 温柔依偎(眼睛关切、身体靠近)

2. **交互功能**:
   - 点击小猫触发抚摸动画
   - 记录交互到cat_interactions表

3. **动画实现**:
   - 使用Lottie动画(优先)
   - 或使用React Native Animated API
   - 平滑过渡(300ms)

## 视觉风格
- 手绘风格(简洁线条,温暖配色)
- 默认昵称"绒光"(可在设置中修改)
- 禁止使用现成emoji,需自定义手绘图形

## 代码要求
1. 组件必须性能优化(React.memo包裹)
2. 动画资源懒加载(避免影响启动速度)
3. 支持降级模式(用户可关闭动画)
4. 交互记录异步保存(不阻塞UI)

## 参考代码结构
```typescript
export const CatCharacter = React.memo(({ score, catName }: Props) => {
  const getCatMood = (score: number) => {
    if (score >= 90) return 'happy';
    if (score >= 70) return 'satisfied';
    if (score >= 50) return 'calm';
    return 'caring';
  };

  const mood = getCatMood(score);

  const handleTouch = async () => {
    // 触发抚摸动画
    // 记录交互
  };

  return (
    <TouchableOpacity onPress={handleTouch}>
      <LottieView
        source={require(`../assets/cat_${mood}.json`)}
        autoPlay
        loop
        style={{ width: 200, height: 200 }}
      />
      <Text>{catName}</Text>
    </TouchableOpacity>
  );
});
```

请生成完整组件代码,包含动画资源引用和交互逻辑。
```

---

## 模块7: 设置界面

```
# AI开发提示词

你是一名React Native开发专家,需要实现Helpathy Companion应用的设置界面。

## 任务目标
创建SettingsScreen组件,实现用户个性化配置功能。

## 功能需求
1. **目标值设置**:
   - 目标睡眠时长(数字输入,默认7.5小时)
   - 目标饮水量(数字输入,默认2.0升)

2. **个性化设置**:
   - 小猫昵称(文本输入,默认"绒光")
   - 音效开关(Toggle,默认关闭)
   - 动画开关(Toggle,默认开启)

3. **隐私与数据**:
   - 查看隐私声明(跳转到Modal或WebView)
   - 导出数据备份(V1.5+预留按钮)
   - 清空所有数据(危险操作,需二次确认)

## 数据持久化
所有设置项保存到settings表(Key-Value结构)

## 代码要求
1. 使用SettingsContext管理配置状态
2. 配置变更实时保存到数据库
3. 数字输入需验证范围(睡眠: 4-12小时, 饮水: 0.5-5升)
4. 清空数据需弹出确认对话框
5. UI采用分组列表样式(SectionList)

## 参考代码结构
```typescript
export function SettingsScreen() {
  const { updateSetting, targetSleep, targetWater, catName } = useSettings();

  const handleClearData = async () => {
    Alert.alert(
      '确认清空数据?',
      '此操作不可恢复',
      [
        { text: '取消', style: 'cancel' },
        { text: '确认', style: 'destructive', onPress: async () => {
          await DatabaseService.clearAllData();
        }}
      ]
    );
  };

  return (
    <ScrollView>
      <SettingRow label="目标睡眠" value={targetSleep} onChange={...} />
      <SettingRow label="目标饮水" value={targetWater} onChange={...} />
      <SettingRow label="小猫昵称" value={catName} onChange={...} />
      <Button title="查看隐私声明" onPress={...} />
      <Button title="清空所有数据" onPress={handleClearData} />
    </ScrollView>
  );
}
```

请生成完整组件代码,包含所有设置项和验证逻辑。
```

---

## 模块8: 初始化向导

```
# AI开发提示词

你是一名用户体验设计专家,需要实现Helpathy Companion应用的3步初始化向导。

## 任务目标
创建OnboardingFlow组件,引导新用户完成初始设置。

## 流程设计(3步)
1. **步骤1: 目标设定**
   - 标题: "设置你的健康目标"
   - 输入: 目标睡眠时长(默认7.5h), 目标饮水量(默认2.0L)
   - 按钮: "下一步"

2. **步骤2: 小猫命名**
   - 标题: "给小猫起个名字"
   - 展示小猫角色预览
   - 输入: 昵称(默认"绒光")
   - 按钮: "下一步"

3. **步骤3: 隐私声明**
   - 标题: "隐私承诺"
   - 内容: "你的所有健康数据都将100%存储在本地设备,我们不会收集任何个人信息。"
   - 复选框: "我已阅读并同意"
   - 按钮: "开始使用"

## 完成后操作
- 保存配置到settings表
- 设置onboarding_completed=true
- 导航到主界面(MainNavigator)

## 代码要求
1. 使用React Navigation Stack导航管理步骤
2. 支持"返回上一步"按钮(第1步除外)
3. 最后一步必须勾选隐私声明才能进入
4. 流畅的步骤切换动画
5. 响应式布局(适配不同屏幕尺寸)

## 参考代码结构
```typescript
export function OnboardingFlow() {
  const navigation = useNavigation();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    targetSleep: 7.5,
    targetWater: 2.0,
    catName: '绒光',
    privacyAccepted: false
  });

  const handleComplete = async () => {
    await DatabaseService.saveSetting('target_sleep', formData.targetSleep);
    await DatabaseService.saveSetting('target_water', formData.targetWater);
    await DatabaseService.saveSetting('cat_name', formData.catName);
    await DatabaseService.saveSetting('onboarding_completed', 'true');
    navigation.replace('Main');
  };

  return (
    <View style={styles.container}>
      {step === 1 && <GoalSettingStep />}
      {step === 2 && <CatNamingStep />}
      {step === 3 && <PrivacyStep />}
    </View>
  );
}
```

请生成完整组件代码,包含3个步骤子组件。
```

---

## 模块9: 手绘UI组件库

```
# AI开发提示词

你是一名UI/UX设计专家,需要为Helpathy Companion应用创建手绘风格的通用UI组件库。

## 任务目标
创建一套手绘风格的基础组件,确保整个应用视觉风格一致。

## 组件清单
1. **HandDrawnButton**: 手绘风格按钮
2. **HandDrawnCard**: 手绘风格卡片容器
3. **HandDrawnInput**: 手绘风格输入框
4. **HandDrawnToggle**: 手绘风格开关
5. **HandDrawnTitle**: 手绘风格标题文字

## 视觉风格规范
- 背景色: #FFF9E6(纸张米色)
- 主色调: #FFD700(温暖金色)
- 文字色: #4A4A4A(柔和深灰)
- 边框: 手绘不规则线条(使用SVG Path)
- 圆角: 16px
- 阴影: 轻微纸张质感阴影

## 代码要求
1. 使用react-native-svg绘制手绘边框
2. 组件支持常见Props(onPress, style, disabled等)
3. 包含按压动画(Animated API)
4. 性能优化(React.memo)
5. 完整TypeScript类型定义

## 参考实现: HandDrawnButton

```typescript
import React from 'react';
import { TouchableOpacity, Text, StyleSheet, Animated } from 'react-native';
import Svg, { Path } from 'react-native-svg';

interface Props {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  style?: any;
}

export const HandDrawnButton = React.memo(({ title, onPress, disabled, style }: Props) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, { toValue: 0.95, useNativeDriver: true }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }).start();
  };

  return (
    <Animated.View style={[{ transform: [{ scale: scaleAnim }] }, style]}>
      <TouchableOpacity 
        onPress={onPress} 
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
        style={styles.container}
      >
        <Svg width="200" height="50" style={styles.svg}>
          <Path
            d="M10,10 Q200,8 190,40 Q0,42 10,10" 
            stroke="#3D3D3D"
            strokeWidth="2"
            fill={disabled ? '#CCCCCC' : '#FFD700'}
          />
        </Svg>
        <Text style={styles.text}>{title}</Text>
      </TouchableOpacity>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  container: {
    width: 200,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative'
  },
  svg: {
    position: 'absolute'
  },
  text: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4A4A4A'
  }
});
```

请生成所有5个组件的完整代码。
```

---

## 模块10: 状态管理Context

```
# AI开发提示词

你是一名React状态管理专家,需要为Helpathy Companion应用实现三大核心Context。

## 任务目标
创建CheckInContext、SettingsContext和AchievementContext,管理应用全局状态。

## Context功能划分
1. **CheckInContext**:
   - 管理: 打卡记录、评分数据
   - 方法: saveCheckIn(), refreshCheckIns(), getCheckInByDate()

2. **SettingsContext**:
   - 管理: 用户配置(目标值、小猫昵称、开关设置)
   - 方法: updateSetting(), getSetting()

3. **AchievementContext**:
   - 管理: 成就解锁状态、进度
   - 方法: checkAchievements(), unlockAchievement()

## 代码要求
1. 每个Context包含Provider和自定义Hook
2. Provider在App.tsx中嵌套使用
3. 数据变更自动同步到SQLite数据库
4. 包含加载状态(isLoading)和错误处理(error)
5. 性能优化(useCallback包裹方法, useMemo缓存计算值)

## 参考实现: CheckInContext

```typescript
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { DatabaseService } from '../services/DatabaseService';

interface CheckInContextType {
  todayCheckIn: CheckInData | null;
  allCheckIns: CheckInData[];
  isLoading: boolean;
  error: Error | null;
  saveCheckIn: (data: CheckInData) => Promise<void>;
  refreshCheckIns: () => Promise<void>;
}

const CheckInContext = createContext<CheckInContextType | undefined>(undefined);

export function CheckInProvider({ children }: { children: React.ReactNode }) {
  const [todayCheckIn, setTodayCheckIn] = useState<CheckInData | null>(null);
  const [allCheckIns, setAllCheckIns] = useState<CheckInData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const refreshCheckIns = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await DatabaseService.getAllCheckIns();
      setAllCheckIns(data);
      
      const today = new Date().toISOString().split('T')[0];
      setTodayCheckIn(data.find(c => c.date === today) || null);
      
      setError(null);
    } catch (err) {
      setError(err as Error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCheckIns();
  }, [refreshCheckIns]);

  const saveCheckIn = useCallback(async (data: CheckInData) => {
    try {
      await DatabaseService.saveCheckIn(data);
      await refreshCheckIns();
    } catch (err) {
      setError(err as Error);
      throw err;
    }
  }, [refreshCheckIns]);

  return (
    <CheckInContext.Provider value={{ 
      todayCheckIn, 
      allCheckIns, 
      isLoading, 
      error, 
      saveCheckIn, 
      refreshCheckIns 
    }}>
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

请生成所有三个Context的完整代码(CheckInContext, SettingsContext, AchievementContext)。
```

---

## 模块11: 底部导航系统

```
# AI开发提示词

你是一名React Navigation专家,需要实现Helpathy Companion应用的底部Tab导航系统。

## 任务目标
创建MainNavigator组件,实现胶囊风格的底部Tab导航。

## 导航结构
- Tab 1: 今日打卡(TodayScreen)
- Tab 2: 数据统计(DataScreen)
- Tab 3: 成就展示(AchievementsScreen)
- Tab 4: 设置(SettingsScreen)

## 视觉风格
- 胶囊形状Tab按钮
- 激活状态: 金色#FFD700
- 未激活状态: 中性灰#8E8E8E
- 背景: 纸张米色#FFF9E6

## 代码要求
1. 使用@react-navigation/bottom-tabs
2. 自定义Tab图标(手绘风格)
3. Tab切换动画流畅
4. 支持Badge显示(如新解锁成就数量)
5. 深色模式适配(可选)

## 参考代码结构
```typescript
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { TodayScreen, DataScreen, AchievementsScreen, SettingsScreen } from '../screens';

const Tab = createBottomTabNavigator();

export function MainNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarStyle: styles.capsuleTabBar,
        tabBarActiveTintColor: '#FFD700',
        tabBarInactiveTintColor: '#8E8E8E',
        tabBarLabelStyle: styles.tabLabel,
        headerShown: false
      }}
    >
      <Tab.Screen 
        name="Today" 
        component={TodayScreen} 
        options={{ 
          title: '今日',
          tabBarIcon: ({ color }) => <CatIcon color={color} />
        }} 
      />
      <Tab.Screen 
        name="Data" 
        component={DataScreen} 
        options={{ 
          title: '数据',
          tabBarIcon: ({ color }) => <ChartIcon color={color} />
        }} 
      />
      <Tab.Screen 
        name="Achievements" 
        component={AchievementsScreen} 
        options={{ 
          title: '成就',
          tabBarIcon: ({ color }) => <TrophyIcon color={color} />,
          tabBarBadge: newAchievementsCount > 0 ? newAchievementsCount : undefined
        }} 
      />
      <Tab.Screen 
        name="Settings" 
        component={SettingsScreen} 
        options={{ 
          title: '设置',
          tabBarIcon: ({ color }) => <SettingsIcon color={color} />
        }} 
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  capsuleTabBar: {
    backgroundColor: '#FFF9E6',
    borderTopWidth: 0,
    elevation: 8,
    height: 70,
    borderRadius: 35,
    marginHorizontal: 20,
    marginBottom: 10,
    paddingBottom: 10
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: '600'
  }
});
```

请生成完整导航组件代码,包含自定义Tab图标组件(CatIcon, ChartIcon, TrophyIcon, SettingsIcon)。
```

---

## 模块12: 补录限制逻辑

```
# AI开发提示词

你是一名业务逻辑开发专家,需要实现Helpathy Companion应用的补录限制规则。

## 任务目标
实现补录日期验证逻辑,确保用户只能补录符合规则的历史记录。

## 补录规则
1. 只能补录过去3天内(不含今天)的记录
2. 不可修改已有的打卡记录(包括今日)
3. 补录记录需标记 is_backfilled = 1
4. 日历界面对补录记录显示特殊样式(虚线边框)

## 函数需求
1. **canBackfillDate()**: 检查指定日期是否可补录
   - 输入: targetDate(YYYY-MM-DD), existingCheckIns(已有记录日期数组)
   - 输出: { allowed: boolean, reason?: string }

2. **getBackfillableDates()**: 获取所有可补录的日期列表
   - 输入: existingCheckIns(已有记录日期数组)
   - 输出: 可补录日期数组(YYYY-MM-DD格式)

## 时区处理
注意: 日期比较时必须重置时间到00:00:00,避免时区问题导致判断错误。

## 代码要求
1. 函数必须是纯函数,无副作用
2. 包含完整的边界条件处理
3. 提供详细的单元测试
4. 性能优化(避免重复计算)

## 参考实现
请查阅ALGORITHMS.ts中的canBackfillDate()和getBackfillableDates()函数实现。

## 测试用例
```typescript
const today = '2026-01-31';
const yesterday = '2026-01-30';
const twoDaysAgo = '2026-01-29';
const fiveDaysAgo = '2026-01-26';

// 测试1: 不能补录今天
canBackfillDate(today, []) → { allowed: false, reason: '不能补录今天或未来的日期' }

// 测试2: 可以补录昨天
canBackfillDate(yesterday, []) → { allowed: true }

// 测试3: 不能补录5天前
canBackfillDate(fiveDaysAgo, []) → { allowed: false, reason: '只能补录过去3天内的记录' }

// 测试4: 不能修改已有记录
canBackfillDate(yesterday, [yesterday]) → { allowed: false, reason: '该日期已有打卡记录，不可修改' }

// 测试5: 获取可补录日期列表
getBackfillableDates([today]) → [yesterday, twoDaysAgo, threeDaysAgo]
```

请生成完整函数实现和单元测试代码。
```

---

## 🎯 使用技巧

### 1. 组合多个模块

如果需要同时开发多个相关模块,可以组合提示词:

```
请帮我实现以下两个模块:

【模块1: 评分算法实现】
(复制模块2的提示词内容)

【模块2: 趣味评语生成】
(复制相关提示词内容)

请确保两个模块的接口兼容,并提供集成示例。
```

### 2. 添加额外需求

可以在模板基础上添加自定义需求:

```
(复制基础模块提示词)

额外需求:
1. 添加国际化支持(i18n)
2. 增加深色模式适配
3. 提供性能分析报告
```

### 3. 请求详细解释

```
(复制基础模块提示词)

请在生成代码的同时,提供:
1. 关键算法的流程图
2. 数据流向说明
3. 潜在的性能瓶颈分析
```

---

**下一步**: 查看 [DEV_CHECKLIST.md](./DEV_CHECKLIST.md) 了解开发验收清单
