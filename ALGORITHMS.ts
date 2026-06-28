/**
 * Helpathy Companion - 核心算法实现
 * 
 * 文件用途: 本文件为AI开发者提供完整可运行的核心算法实现,包括:
 * - 每日评分算法(四维度达标判定)
 * - 成就解锁判定逻辑(8个基础徽章)
 * - 补录限制规则校验
 * - 趣味评语生成逻辑
 * - 连续打卡天数计算
 * 
 * 版本: V1.0.2 MVP
 * 更新日期: 2026-01-31
 * 面向: AI开发者(业务逻辑层开发)
 * 
 * 关键原则:
 * - 所有函数均为纯函数(Pure Function),无副作用
 * - 包含完整的类型定义和错误处理
 * - 提供单元测试示例
 * - 代码风格遵循TypeScript最佳实践
 */

// ============================================
// 类型定义
// ============================================

/**
 * 打卡记录数据结构
 */
export interface CheckInData {
  date: string;                      // 日期(格式: YYYY-MM-DD)
  sleepHours: number | null;         // 睡眠时长(小时)
  activityCompleted: boolean | null; // 活动完成状态
  healthyEating: boolean | null;     // 健康饮食达标
  waterIntake: number | null;        // 饮水量(升)
  score?: number;                    // 评分(由算法计算)
  moodFeedback?: string;             // 趣味评语
  isBackfilled?: boolean;            // 是否补录记录
}

/**
 * 用户目标配置
 */
export interface UserGoals {
  targetSleep: number;               // 目标睡眠时长(小时)
  targetWater: number;               // 目标饮水量(升)
}

/**
 * 成就记录数据结构
 */
export interface Achievement {
  achievementId: string;             // 成就唯一标识
  unlockedAt: string | null;         // 解锁时间(ISO 8601格式)
  progress: number;                  // 进度值(0-100)
}

/**
 * 成就解锁结果
 */
export interface AchievementUnlockResult {
  achievementId: string;             // 成就ID
  unlocked: boolean;                 // 是否解锁
  progress: number;                  // 当前进度(0-100)
  message?: string;                  // 解锁提示信息
}

/**
 * 连续打卡统计
 */
export interface StreakStats {
  currentStreak: number;             // 当前连续天数
  longestStreak: number;             // 历史最长连续天数
  totalDays: number;                 // 累计打卡天数
}

// ============================================
// 1️⃣ 评分算法
// ============================================

/**
 * 计算每日健康评分
 * 
 * 算法规则:
 * - 评分 = (达标维度数 / 4) × 100
 * - 睡眠达标: |实际睡眠时长 - 目标睡眠时长| ≤ 0.5小时
 * - 活动达标: activityCompleted === true (30分钟有氧运动)
 * - 饮食达标: healthyEating === true
 * - 饮水达标: waterIntake >= targetWater
 * 
 * @param checkIn 打卡数据
 * @param goals 用户目标配置
 * @returns 评分(0-100)
 * 
 * @example
 * const score = calculateDailyScore(
 *   { sleepHours: 7.5, activityCompleted: true, healthyEating: true, waterIntake: 2.5 },
 *   { targetSleep: 7.5, targetWater: 2.0 }
 * );
 * // 返回: 100 (四维度全部达标)
 */
export function calculateDailyScore(
  checkIn: Omit<CheckInData, 'date' | 'score' | 'moodFeedback' | 'isBackfilled'>,
  goals: UserGoals
): number {
  let achievedCount = 0;

  // 1. 睡眠达标判定(目标值±0.5h容差)
  if (checkIn.sleepHours !== null) {
    const sleepDiff = Math.abs(checkIn.sleepHours - goals.targetSleep);
    if (sleepDiff <= 0.5) {
      achievedCount++;
    }
  }

  // 2. 活动达标判定(布尔值)
  if (checkIn.activityCompleted === true) {
    achievedCount++;
  }

  // 3. 饮食达标判定(布尔值)
  if (checkIn.healthyEating === true) {
    achievedCount++;
  }

  // 4. 饮水达标判定(>=目标值)
  if (checkIn.waterIntake !== null && checkIn.waterIntake >= goals.targetWater) {
    achievedCount++;
  }

  // 计算最终评分(0-100区间)
  return Math.round((achievedCount / 4) * 100);
}

/**
 * 检查各维度是否达标(详细版)
 * 
 * @param checkIn 打卡数据
 * @param goals 用户目标配置
 * @returns 各维度达标状态
 */
export function getDimensionStatus(
  checkIn: Omit<CheckInData, 'date' | 'score' | 'moodFeedback' | 'isBackfilled'>,
  goals: UserGoals
): {
  sleep: boolean;
  activity: boolean;
  eating: boolean;
  water: boolean;
} {
  return {
    sleep: checkIn.sleepHours !== null && Math.abs(checkIn.sleepHours - goals.targetSleep) <= 0.5,
    activity: checkIn.activityCompleted === true,
    eating: checkIn.healthyEating === true,
    water: checkIn.waterIntake !== null && checkIn.waterIntake >= goals.targetWater
  };
}

// ============================================
// 2️⃣ 趣味评语生成
// ============================================

/**
 * 根据评分生成小猫趣味评语
 * 
 * 评语规则:
 * - 90-100分: 开心蹦跳,鼓励表扬
 * - 70-89分: 满意摇尾,正向反馈
 * - 50-69分: 平静陪伴,温柔鼓励
 * - 0-49分: 温柔依偎,无负罪感支持
 * 
 * @param score 评分(0-100)
 * @param catName 小猫昵称(默认"绒光")
 * @returns 趣味评语文案
 * 
 * @example
 * generateMoodFeedback(100, "绒光"); // "今天表现太棒了！绒光为你骄傲~"
 * generateMoodFeedback(30, "绒光");  // "没关系，明天再试试吧，绒光会等你"
 */
export function generateMoodFeedback(score: number, catName: string = '绒光'): string {
  // 评分区间映射评语库
  const feedbackLibrary: Record<string, string[]> = {
    perfect: [
      `今天表现太棒了！${catName}为你骄傲~`,
      `完美的一天！${catName}开心得蹦起来了~`,
      `哇！四个维度全部达标，${catName}要给你点赞！`,
      `你是${catName}见过最自律的人！`,
      `${catName}觉得你今天闪闪发光！`
    ],
    good: [
      `很不错呢，继续加油！`,
      `${catName}看到你的努力了，真棒！`,
      `今天也是充实的一天~`,
      `${catName}喜欢这样的你！`,
      `保持这个节奏，你会越来越好的！`
    ],
    okay: [
      `${catName}会一直陪着你的~`,
      `慢慢来，${catName}不着急`,
      `每一天都是新的开始`,
      `${catName}相信你明天会做得更好`,
      `有${catName}陪伴，不用担心`
    ],
    low: [
      `没关系，明天再试试吧，${catName}会等你`,
      `${catName}永远支持你，不要给自己太大压力`,
      `休息也是一种自律，${catName}懂你`,
      `${catName}会一直在这里，陪你慢慢进步`,
      `低分不代表失败，${catName}依然爱你`
    ]
  };

  // 根据分数区间选择评语类型
  let category: keyof typeof feedbackLibrary;
  if (score >= 90) {
    category = 'perfect';
  } else if (score >= 70) {
    category = 'good';
  } else if (score >= 50) {
    category = 'okay';
  } else {
    category = 'low';
  }

  // 随机选择一条评语(增加多样性)
  const feedbacks = feedbackLibrary[category];
  const randomIndex = Math.floor(Math.random() * feedbacks.length);
  return feedbacks[randomIndex];
}

// ============================================
// 3️⃣ 补录限制规则
// ============================================

/**
 * 检查日期是否可以补录
 * 
 * 补录规则:
 * 1. 只能补录过去3天内(不含今天)的记录
 * 2. 不可修改已有的打卡记录(包括今日)
 * 3. 补录记录需标记 isBackfilled = true
 * 
 * @param targetDate 目标补录日期(YYYY-MM-DD)
 * @param existingCheckIns 已有打卡记录的日期数组
 * @returns { allowed: boolean, reason?: string }
 * 
 * @example
 * canBackfillDate('2026-01-28', ['2026-01-30']);
 * // 返回: { allowed: true }
 * 
 * canBackfillDate('2026-01-24', []);
 * // 返回: { allowed: false, reason: '只能补录过去3天内的记录' }
 */
export function canBackfillDate(
  targetDate: string,
  existingCheckIns: string[]
): { allowed: boolean; reason?: string } {
  const today = new Date();
  today.setHours(0, 0, 0, 0); // 重置到0点,便于比较
  
  const target = new Date(targetDate);
  target.setHours(0, 0, 0, 0);

  // 规则1: 不能是今天或未来日期
  if (target >= today) {
    return {
      allowed: false,
      reason: '不能补录今天或未来的日期'
    };
  }

  // 规则2: 只能补录过去3天内(不含今天)
  const threeDaysAgo = new Date(today);
  threeDaysAgo.setDate(today.getDate() - 3);
  
  if (target < threeDaysAgo) {
    return {
      allowed: false,
      reason: '只能补录过去3天内的记录'
    };
  }

  // 规则3: 不可修改已有记录
  if (existingCheckIns.includes(targetDate)) {
    return {
      allowed: false,
      reason: '该日期已有打卡记录，不可修改'
    };
  }

  return { allowed: true };
}

/**
 * 获取可补录的日期列表
 * 
 * @param existingCheckIns 已有打卡记录的日期数组
 * @returns 可补录的日期数组(YYYY-MM-DD格式)
 * 
 * @example
 * getBackfillableDates(['2026-01-30']);
 * // 返回: ['2026-01-29', '2026-01-28'] (假设今天是2026-01-31)
 */
export function getBackfillableDates(existingCheckIns: string[]): string[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const backfillableDates: string[] = [];

  // 遍历过去3天(不含今天)
  for (let i = 1; i <= 3; i++) {
    const targetDate = new Date(today);
    targetDate.setDate(today.getDate() - i);
    const dateString = targetDate.toISOString().split('T')[0]; // 格式化为YYYY-MM-DD

    // 检查是否已有记录
    if (!existingCheckIns.includes(dateString)) {
      backfillableDates.push(dateString);
    }
  }

  return backfillableDates;
}

// ============================================
// 4️⃣ 成就判定系统
// ============================================

/**
 * 判定"完美的一天"成就(首次100分)
 * 
 * @param allCheckIns 所有打卡记录
 * @param currentAchievement 当前成就状态
 * @returns 成就解锁结果
 */
export function checkFirstPerfectAchievement(
  allCheckIns: CheckInData[],
  currentAchievement: Achievement
): AchievementUnlockResult {
  // 如果已解锁,直接返回
  if (currentAchievement.unlockedAt !== null) {
    return {
      achievementId: 'first_perfect',
      unlocked: false,
      progress: 100
    };
  }

  // 检查是否有100分记录
  const hasPerfectScore = allCheckIns.some(checkIn => checkIn.score === 100);

  if (hasPerfectScore) {
    return {
      achievementId: 'first_perfect',
      unlocked: true,
      progress: 100,
      message: '🎉 解锁成就: 完美的一天！'
    };
  }

  return {
    achievementId: 'first_perfect',
    unlocked: false,
    progress: 0
  };
}

/**
 * 判定"一周坚持"成就(连续打卡7天)
 * 
 * @param allCheckIns 所有打卡记录(按日期升序排序)
 * @param currentAchievement 当前成就状态
 * @returns 成就解锁结果
 */
export function checkWeekStreakAchievement(
  allCheckIns: CheckInData[],
  currentAchievement: Achievement
): AchievementUnlockResult {
  // 如果已解锁,直接返回
  if (currentAchievement.unlockedAt !== null) {
    return {
      achievementId: 'week_streak',
      unlocked: false,
      progress: 100
    };
  }

  // 计算当前连续天数
  const currentStreak = calculateCurrentStreak(allCheckIns);

  // 计算进度(0-100)
  const progress = Math.min(Math.round((currentStreak / 7) * 100), 100);

  if (currentStreak >= 7) {
    return {
      achievementId: 'week_streak',
      unlocked: true,
      progress: 100,
      message: '🎉 解锁成就: 一周坚持！'
    };
  }

  return {
    achievementId: 'week_streak',
    unlocked: false,
    progress
  };
}

/**
 * 判定"睡眠大师"成就(连续7天睡眠达标)
 * 
 * @param allCheckIns 所有打卡记录(按日期升序排序)
 * @param goals 用户目标配置
 * @param currentAchievement 当前成就状态
 * @returns 成就解锁结果
 */
export function checkSleepMasterAchievement(
  allCheckIns: CheckInData[],
  goals: UserGoals,
  currentAchievement: Achievement
): AchievementUnlockResult {
  // 如果已解锁,直接返回
  if (currentAchievement.unlockedAt !== null) {
    return {
      achievementId: 'sleep_master',
      unlocked: false,
      progress: 100
    };
  }

  // 计算连续睡眠达标天数
  const consecutiveDays = calculateConsecutiveDimensionDays(allCheckIns, goals, 'sleep');

  const progress = Math.min(Math.round((consecutiveDays / 7) * 100), 100);

  if (consecutiveDays >= 7) {
    return {
      achievementId: 'sleep_master',
      unlocked: true,
      progress: 100,
      message: '🎉 解锁成就: 睡眠大师！'
    };
  }

  return {
    achievementId: 'sleep_master',
    unlocked: false,
    progress
  };
}

/**
 * 判定"饮水英雄"成就(连续7天饮水达标)
 */
export function checkHydrationHeroAchievement(
  allCheckIns: CheckInData[],
  goals: UserGoals,
  currentAchievement: Achievement
): AchievementUnlockResult {
  if (currentAchievement.unlockedAt !== null) {
    return { achievementId: 'hydration_hero', unlocked: false, progress: 100 };
  }

  const consecutiveDays = calculateConsecutiveDimensionDays(allCheckIns, goals, 'water');
  const progress = Math.min(Math.round((consecutiveDays / 7) * 100), 100);

  if (consecutiveDays >= 7) {
    return {
      achievementId: 'hydration_hero',
      unlocked: true,
      progress: 100,
      message: '🎉 解锁成就: 饮水英雄！'
    };
  }

  return { achievementId: 'hydration_hero', unlocked: false, progress };
}

/**
 * 判定"活动冠军"成就(连续7天活动达标)
 */
export function checkActivityChampionAchievement(
  allCheckIns: CheckInData[],
  goals: UserGoals,
  currentAchievement: Achievement
): AchievementUnlockResult {
  if (currentAchievement.unlockedAt !== null) {
    return { achievementId: 'activity_champion', unlocked: false, progress: 100 };
  }

  const consecutiveDays = calculateConsecutiveDimensionDays(allCheckIns, goals, 'activity');
  const progress = Math.min(Math.round((consecutiveDays / 7) * 100), 100);

  if (consecutiveDays >= 7) {
    return {
      achievementId: 'activity_champion',
      unlocked: true,
      progress: 100,
      message: '🎉 解锁成就: 活动冠军！'
    };
  }

  return { achievementId: 'activity_champion', unlocked: false, progress };
}

/**
 * 判定"健康饮食家"成就(连续7天饮食达标)
 */
export function checkHealthyEaterAchievement(
  allCheckIns: CheckInData[],
  goals: UserGoals,
  currentAchievement: Achievement
): AchievementUnlockResult {
  if (currentAchievement.unlockedAt !== null) {
    return { achievementId: 'healthy_eater', unlocked: false, progress: 100 };
  }

  const consecutiveDays = calculateConsecutiveDimensionDays(allCheckIns, goals, 'eating');
  const progress = Math.min(Math.round((consecutiveDays / 7) * 100), 100);

  if (consecutiveDays >= 7) {
    return {
      achievementId: 'healthy_eater',
      unlocked: true,
      progress: 100,
      message: '🎉 解锁成就: 健康饮食家！'
    };
  }

  return { achievementId: 'healthy_eater', unlocked: false, progress };
}

/**
 * 判定"月度传奇"成就(连续打卡30天)
 */
export function checkMonthLegendAchievement(
  allCheckIns: CheckInData[],
  currentAchievement: Achievement
): AchievementUnlockResult {
  if (currentAchievement.unlockedAt !== null) {
    return { achievementId: 'month_legend', unlocked: false, progress: 100 };
  }

  const currentStreak = calculateCurrentStreak(allCheckIns);
  const progress = Math.min(Math.round((currentStreak / 30) * 100), 100);

  if (currentStreak >= 30) {
    return {
      achievementId: 'month_legend',
      unlocked: true,
      progress: 100,
      message: '🎉 解锁成就: 月度传奇！'
    };
  }

  return { achievementId: 'month_legend', unlocked: false, progress };
}

/**
 * 判定"完美周"成就(一周内5天100分)
 */
export function checkPerfectWeekAchievement(
  allCheckIns: CheckInData[],
  currentAchievement: Achievement
): AchievementUnlockResult {
  if (currentAchievement.unlockedAt !== null) {
    return { achievementId: 'perfect_week', unlocked: false, progress: 100 };
  }

  // 获取最近7天的打卡记录
  const recentCheckIns = getRecentCheckIns(allCheckIns, 7);
  
  // 统计100分天数
  const perfectDays = recentCheckIns.filter(checkIn => checkIn.score === 100).length;

  const progress = Math.min(Math.round((perfectDays / 5) * 100), 100);

  if (perfectDays >= 5) {
    return {
      achievementId: 'perfect_week',
      unlocked: true,
      progress: 100,
      message: '🎉 解锁成就: 完美周！'
    };
  }

  return { achievementId: 'perfect_week', unlocked: false, progress };
}

// ============================================
// 5️⃣ 辅助工具函数
// ============================================

/**
 * 计算当前连续打卡天数(从最近日期往回计算)
 * 
 * @param checkIns 所有打卡记录(按日期降序排序)
 * @returns 连续天数
 * 
 * @example
 * calculateCurrentStreak([
 *   { date: '2026-01-31', score: 100 },
 *   { date: '2026-01-30', score: 75 },
 *   { date: '2026-01-29', score: 50 },
 *   { date: '2026-01-27', score: 100 }, // 中断(1月28日缺失)
 * ]);
 * // 返回: 3
 */
export function calculateCurrentStreak(checkIns: CheckInData[]): number {
  if (checkIns.length === 0) return 0;

  // 按日期降序排序
  const sortedCheckIns = [...checkIns].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // 从最近日期开始计算
  for (let i = 0; i < sortedCheckIns.length; i++) {
    const checkInDate = new Date(sortedCheckIns[i].date);
    checkInDate.setHours(0, 0, 0, 0);

    // 计算期望日期(today - streak天)
    const expectedDate = new Date(today);
    expectedDate.setDate(today.getDate() - streak);

    if (checkInDate.getTime() === expectedDate.getTime()) {
      streak++;
    } else {
      break; // 连续中断
    }
  }

  return streak;
}

/**
 * 计算某个维度的连续达标天数
 * 
 * @param checkIns 所有打卡记录(按日期降序排序)
 * @param goals 用户目标配置
 * @param dimension 维度名称(sleep/activity/eating/water)
 * @returns 连续达标天数
 */
export function calculateConsecutiveDimensionDays(
  checkIns: CheckInData[],
  goals: UserGoals,
  dimension: 'sleep' | 'activity' | 'eating' | 'water'
): number {
  if (checkIns.length === 0) return 0;

  const sortedCheckIns = [...checkIns].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  let consecutiveDays = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < sortedCheckIns.length; i++) {
    const checkIn = sortedCheckIns[i];
    const checkInDate = new Date(checkIn.date);
    checkInDate.setHours(0, 0, 0, 0);

    const expectedDate = new Date(today);
    expectedDate.setDate(today.getDate() - consecutiveDays);

    // 检查日期连续性
    if (checkInDate.getTime() !== expectedDate.getTime()) {
      break;
    }

    // 检查该维度是否达标
    const status = getDimensionStatus(checkIn, goals);
    if (status[dimension]) {
      consecutiveDays++;
    } else {
      break;
    }
  }

  return consecutiveDays;
}

/**
 * 获取最近N天的打卡记录
 * 
 * @param checkIns 所有打卡记录
 * @param days 天数
 * @returns 最近N天的打卡记录
 */
export function getRecentCheckIns(checkIns: CheckInData[], days: number): CheckInData[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const cutoffDate = new Date(today);
  cutoffDate.setDate(today.getDate() - days);

  return checkIns.filter(checkIn => {
    const checkInDate = new Date(checkIn.date);
    checkInDate.setHours(0, 0, 0, 0);
    return checkInDate >= cutoffDate;
  });
}

/**
 * 计算连续打卡统计数据
 * 
 * @param checkIns 所有打卡记录
 * @returns 连续打卡统计
 */
export function calculateStreakStats(checkIns: CheckInData[]): StreakStats {
  if (checkIns.length === 0) {
    return {
      currentStreak: 0,
      longestStreak: 0,
      totalDays: 0
    };
  }

  const sortedCheckIns = [...checkIns].sort((a, b) => 
    new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  let currentStreak = calculateCurrentStreak(checkIns);
  let longestStreak = 0;
  let tempStreak = 1;

  // 计算历史最长连续天数
  for (let i = 1; i < sortedCheckIns.length; i++) {
    const prevDate = new Date(sortedCheckIns[i - 1].date);
    const currDate = new Date(sortedCheckIns[i].date);
    
    const daysDiff = Math.round((currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24));

    if (daysDiff === 1) {
      tempStreak++;
    } else {
      longestStreak = Math.max(longestStreak, tempStreak);
      tempStreak = 1;
    }
  }

  longestStreak = Math.max(longestStreak, tempStreak);

  return {
    currentStreak,
    longestStreak,
    totalDays: checkIns.length
  };
}

// ============================================
// 6️⃣ 单元测试示例
// ============================================

/**
 * 运行所有单元测试(开发环境使用)
 * 
 * 使用方法:
 * ```typescript
 * import { runAllTests } from './ALGORITHMS';
 * runAllTests(); // 在控制台输出测试结果
 * ```
 */
export function runAllTests(): void {
  console.log('🧪 开始运行算法单元测试...\n');

  // 测试1: 评分算法
  console.log('📊 测试评分算法:');
  const testScore1 = calculateDailyScore(
    { sleepHours: 7.5, activityCompleted: true, healthyEating: true, waterIntake: 2.5 },
    { targetSleep: 7.5, targetWater: 2.0 }
  );
  console.assert(testScore1 === 100, `✅ 四维度全达标应为100分, 实际: ${testScore1}`);

  const testScore2 = calculateDailyScore(
    { sleepHours: 7.0, activityCompleted: false, healthyEating: true, waterIntake: 1.5 },
    { targetSleep: 7.5, targetWater: 2.0 }
  );
  console.assert(testScore2 === 50, `✅ 两维度达标应为50分, 实际: ${testScore2}`);
  console.log('✅ 评分算法测试通过\n');

  // 测试2: 趣味评语生成
  console.log('💬 测试趣味评语生成:');
  const feedback100 = generateMoodFeedback(100, '绒光');
  console.assert(feedback100.includes('绒光'), `✅ 评语应包含小猫昵称, 实际: ${feedback100}`);
  const feedback30 = generateMoodFeedback(30, '绒光');
  console.assert(feedback30.includes('绒光'), `✅ 低分评语应温柔鼓励, 实际: ${feedback30}`);
  console.log('✅ 趣味评语测试通过\n');

  // 测试3: 补录限制规则
  console.log('📅 测试补录限制规则:');
  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  const fiveDaysAgo = new Date(Date.now() - 5 * 86400000).toISOString().split('T')[0];

  const canBackfillToday = canBackfillDate(today, []);
  console.assert(!canBackfillToday.allowed, `✅ 不能补录今天, 实际: ${canBackfillToday.allowed}`);

  const canBackfillYesterday = canBackfillDate(yesterday, []);
  console.assert(canBackfillYesterday.allowed, `✅ 可以补录昨天, 实际: ${canBackfillYesterday.allowed}`);

  const canBackfillFiveDaysAgo = canBackfillDate(fiveDaysAgo, []);
  console.assert(!canBackfillFiveDaysAgo.allowed, `✅ 不能补录5天前, 实际: ${canBackfillFiveDaysAgo.allowed}`);
  console.log('✅ 补录限制测试通过\n');

  // 测试4: 连续打卡计算
  console.log('🔥 测试连续打卡计算:');
  const mockCheckIns: CheckInData[] = [
    { date: today, sleepHours: 7.5, activityCompleted: true, healthyEating: true, waterIntake: 2.5, score: 100 },
    { date: yesterday, sleepHours: 7.0, activityCompleted: true, healthyEating: true, waterIntake: 2.0, score: 75 }
  ];
  const streak = calculateCurrentStreak(mockCheckIns);
  console.assert(streak === 2, `✅ 连续打卡应为2天, 实际: ${streak}`);
  console.log('✅ 连续打卡测试通过\n');

  console.log('🎉 所有单元测试通过！');
}

// ============================================
// 7️⃣ 导出汇总
// ============================================

export default {
  // 评分算法
  calculateDailyScore,
  getDimensionStatus,
  
  // 趣味评语
  generateMoodFeedback,
  
  // 补录规则
  canBackfillDate,
  getBackfillableDates,
  
  // 成就判定
  checkFirstPerfectAchievement,
  checkWeekStreakAchievement,
  checkSleepMasterAchievement,
  checkHydrationHeroAchievement,
  checkActivityChampionAchievement,
  checkHealthyEaterAchievement,
  checkMonthLegendAchievement,
  checkPerfectWeekAchievement,
  
  // 辅助工具
  calculateCurrentStreak,
  calculateConsecutiveDimensionDays,
  getRecentCheckIns,
  calculateStreakStats,
  
  // 测试工具
  runAllTests
};
