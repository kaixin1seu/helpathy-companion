# Helpathy Companion - 数据库Schema设计文档
**版本**: V1.0.2 MVP  
**数据库类型**: SQLite (Expo SQLite)  
**更新日期**: 2026-01-31  
**面向**: AI开发者(数据层开发)

---

## 📋 文档概述

本文档定义了 Helpathy Companion 应用的完整数据库架构，包括表结构、索引策略、数据迁移方案、查询优化建议和示例SQL语句。所有设计均遵循**隐私优先、离线优先**的核心原则。

---

## 🗃️ 数据库架构图

```plaintext
┌────────────────────────────────────────────────────────────────┐
│                    Helpathy Companion Database                 │
│                      (SQLite Local Storage)                    │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  ┌─────────────────┐     ┌─────────────────┐                 │
│  │  check_ins      │     │  achievements   │                 │
│  │  (打卡记录表)    │────>│  (成就记录表)    │                 │
│  │  - 每日健康数据  │     │  - 解锁状态     │                 │
│  │  - 评分记录      │     │  - 进度追踪     │                 │
│  └─────────────────┘     └─────────────────┘                 │
│         │                         │                           │
│         │                         │                           │
│  ┌─────────────────┐     ┌─────────────────┐                 │
│  │  settings       │     │ cat_interactions│                 │
│  │  (用户配置表)    │     │ (小猫交互记录)   │                 │
│  │  - 目标值       │     │ - 互动历史      │                 │
│  │  - 个性化设置   │     │ - 情绪关联      │                 │
│  └─────────────────┘     └─────────────────┘                 │
│                                                                │
└────────────────────────────────────────────────────────────────┘
```

---

## 📊 核心数据表设计

### 1️⃣ 打卡记录表 (`check_ins`)

**用途**: 存储用户每日健康打卡数据，包括四维度记录(睡眠/活动/饮食/饮水)、评分结果和趣味评语。

```sql
CREATE TABLE IF NOT EXISTS check_ins (
  -- 主键与日期
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT NOT NULL UNIQUE,                    -- 日期(格式: YYYY-MM-DD, 唯一约束确保每天只有一条记录)
  
  -- 四维度健康数据
  sleep_hours REAL,                             -- 睡眠时长(小时, 允许小数, 如7.5)
  activity_completed INTEGER,                   -- 活动完成(0=未完成, 1=完成, 30分钟有氧运动)
  healthy_eating INTEGER,                       -- 健康饮食(0=未达标, 1=达标)
  water_intake REAL,                            -- 饮水量(升, 如2.5L)
  
  -- 评分与反馈
  score INTEGER,                                -- 每日评分(0-100, 由算法计算生成)
  mood_feedback TEXT,                           -- 趣味评语(根据分数映射小猫反馈文案)
  
  -- 元数据
  is_backfilled INTEGER DEFAULT 0,              -- 是否为补录记录(0=正常打卡, 1=补录)
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,    -- 创建时间(ISO 8601格式)
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP     -- 更新时间(ISO 8601格式)
);

-- 索引策略
CREATE INDEX IF NOT EXISTS idx_check_ins_date ON check_ins(date);                        -- 加速日期查询
CREATE INDEX IF NOT EXISTS idx_check_ins_score ON check_ins(score DESC);                 -- 加速按分数排序查询
CREATE INDEX IF NOT EXISTS idx_check_ins_created_at ON check_ins(created_at DESC);       -- 加速按创建时间查询
```

#### 字段说明

| 字段名 | 数据类型 | 约束 | 说明 | 示例值 |
|--------|---------|------|------|--------|
| `id` | INTEGER | PRIMARY KEY, AUTOINCREMENT | 自增主键 | 1, 2, 3... |
| `date` | TEXT | NOT NULL, UNIQUE | 打卡日期，格式YYYY-MM-DD，唯一约束确保每天只有一条记录 | "2026-01-31" |
| `sleep_hours` | REAL | 可空 | 睡眠时长(小时)，允许小数 | 7.5 |
| `activity_completed` | INTEGER | 可空 | 活动完成状态(0/1) | 1 |
| `healthy_eating` | INTEGER | 可空 | 健康饮食达标(0/1) | 1 |
| `water_intake` | REAL | 可空 | 饮水量(升) | 2.5 |
| `score` | INTEGER | 可空 | 每日评分(0-100) | 75 |
| `mood_feedback` | TEXT | 可空 | 小猫趣味评语 | "很不错呢，继续加油！" |
| `is_backfilled` | INTEGER | DEFAULT 0 | 是否补录记录(0=正常, 1=补录) | 0 |
| `created_at` | TEXT | DEFAULT CURRENT_TIMESTAMP | 记录创建时间 | "2026-01-31T10:30:00.000Z" |
| `updated_at` | TEXT | DEFAULT CURRENT_TIMESTAMP | 记录更新时间 | "2026-01-31T10:30:00.000Z" |

#### 业务规则

1. **唯一性约束**: `date` 字段必须唯一，确保每天只有一条打卡记录
2. **补录标记**: `is_backfilled = 1` 表示该记录为补录，UI需显示特殊样式
3. **评分范围**: `score` 字段值域为 [0, 100]，由评分算法自动计算
4. **可空字段**: 四维度数据字段允许为空，支持用户部分填写的场景

---

### 2️⃣ 成就记录表 (`achievements`)

**用途**: 存储用户解锁的成就徽章状态和进度追踪。

```sql
CREATE TABLE IF NOT EXISTS achievements (
  -- 主键
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  
  -- 成就标识
  achievement_id TEXT NOT NULL UNIQUE,          -- 成就唯一标识(如: first_perfect, week_streak)
  
  -- 解锁状态
  unlocked_at TEXT,                             -- 解锁时间(ISO 8601格式, 未解锁时为NULL)
  progress INTEGER DEFAULT 0,                   -- 进度值(0-100, 用于展示进度条)
  
  -- 元数据
  created_at TEXT DEFAULT CURRENT_TIMESTAMP     -- 创建时间
);

-- 索引策略
CREATE UNIQUE INDEX IF NOT EXISTS idx_achievements_id ON achievements(achievement_id);   -- 确保成就ID唯一
CREATE INDEX IF NOT EXISTS idx_achievements_unlocked ON achievements(unlocked_at);       -- 加速已解锁成就查询
```

#### 字段说明

| 字段名 | 数据类型 | 约束 | 说明 | 示例值 |
|--------|---------|------|------|--------|
| `id` | INTEGER | PRIMARY KEY, AUTOINCREMENT | 自增主键 | 1, 2, 3... |
| `achievement_id` | TEXT | NOT NULL, UNIQUE | 成就唯一标识符 | "first_perfect" |
| `unlocked_at` | TEXT | 可空 | 解锁时间，未解锁时为NULL | "2026-01-31T10:30:00.000Z" |
| `progress` | INTEGER | DEFAULT 0 | 进度值(0-100) | 60 |
| `created_at` | TEXT | DEFAULT CURRENT_TIMESTAMP | 记录创建时间 | "2026-01-31T10:30:00.000Z" |

#### MVP版本8个基础成就定义

| achievement_id | 成就名称 | 解锁条件 | progress计算规则 |
|---------------|---------|---------|-----------------|
| `first_perfect` | 完美的一天 | 首次达到100分 | 0或100(二元状态) |
| `week_streak` | 一周坚持 | 连续打卡7天 | (连续天数/7)*100 |
| `sleep_master` | 睡眠大师 | 连续7天睡眠达标 | (连续达标天数/7)*100 |
| `hydration_hero` | 饮水英雄 | 连续7天饮水达标 | (连续达标天数/7)*100 |
| `activity_champion` | 活动冠军 | 连续7天活动达标 | (连续达标天数/7)*100 |
| `healthy_eater` | 健康饮食家 | 连续7天饮食达标 | (连续达标天数/7)*100 |
| `month_legend` | 月度传奇 | 连续打卡30天 | (连续天数/30)*100 |
| `perfect_week` | 完美周 | 一周内5天100分 | (完美天数/5)*100 |

---

### 3️⃣ 用户配置表 (`settings`)

**用途**: 存储用户个性化配置，采用Key-Value结构，支持灵活扩展。

```sql
CREATE TABLE IF NOT EXISTS settings (
  -- 配置键值
  key TEXT PRIMARY KEY,                         -- 配置键(如: target_sleep, cat_name)
  value TEXT NOT NULL,                          -- 配置值(JSON字符串格式, 支持复杂数据类型)
  
  -- 元数据
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP     -- 更新时间
);

-- 无需额外索引(PRIMARY KEY 自动创建索引)
```

#### 字段说明

| 字段名 | 数据类型 | 约束 | 说明 | 示例值 |
|--------|---------|------|------|--------|
| `key` | TEXT | PRIMARY KEY | 配置键，唯一标识 | "target_sleep" |
| `value` | TEXT | NOT NULL | 配置值(JSON字符串) | "7.5" |
| `updated_at` | TEXT | DEFAULT CURRENT_TIMESTAMP | 最后更新时间 | "2026-01-31T10:30:00.000Z" |

#### MVP版本预设配置项

| key | 数据类型 | 默认值 | 说明 | 示例value |
|-----|---------|--------|------|----------|
| `target_sleep` | Number | `7.5` | 目标睡眠时长(小时) | `"7.5"` |
| `target_water` | Number | `2.0` | 目标饮水量(升) | `"2.0"` |
| `cat_name` | String | `"绒光"` | 小猫昵称 | `"绒光"` |
| `sound_enabled` | Boolean | `false` | 音效开关 | `"false"` |
| `animation_enabled` | Boolean | `true` | 动画开关 | `"true"` |
| `onboarding_completed` | Boolean | `false` | 是否完成新手引导 | `"true"` |
| `privacy_accepted` | Boolean | `false` | 是否接受隐私声明 | `"true"` |
| `sync_enabled` | Boolean | `false` | **预留V1.5+** 是否启用云同步 | `"false"` |
| `last_sync_at` | String | `null` | **预留V1.5+** 最后同步时间 | `"2026-01-31T10:30:00.000Z"` |

---

### 4️⃣ 小猫交互记录表 (`cat_interactions`)

**用途**: 记录用户与小猫的互动历史，用于分析用户行为和优化交互体验。

```sql
CREATE TABLE IF NOT EXISTS cat_interactions (
  -- 主键
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  
  -- 交互数据
  interaction_type TEXT NOT NULL,               -- 交互类型(pat=抚摸, feed=喂食, play=玩耍)
  triggered_at TEXT NOT NULL,                   -- 触发时间(ISO 8601格式)
  score_context INTEGER,                        -- 触发时的分数上下文(关联当日评分)
  
  -- 元数据
  created_at TEXT DEFAULT CURRENT_TIMESTAMP     -- 记录创建时间
);

-- 索引策略
CREATE INDEX IF NOT EXISTS idx_cat_interactions_triggered_at ON cat_interactions(triggered_at DESC);  -- 加速时间序列查询
CREATE INDEX IF NOT EXISTS idx_cat_interactions_type ON cat_interactions(interaction_type);           -- 加速按类型查询
```

#### 字段说明

| 字段名 | 数据类型 | 约束 | 说明 | 示例值 |
|--------|---------|------|------|--------|
| `id` | INTEGER | PRIMARY KEY, AUTOINCREMENT | 自增主键 | 1, 2, 3... |
| `interaction_type` | TEXT | NOT NULL | 交互类型 | "pat" |
| `triggered_at` | TEXT | NOT NULL | 触发时间 | "2026-01-31T10:30:00.000Z" |
| `score_context` | INTEGER | 可空 | 触发时的评分上下文 | 75 |
| `created_at` | TEXT | DEFAULT CURRENT_TIMESTAMP | 记录创建时间 | "2026-01-31T10:30:00.000Z" |

#### 交互类型定义

| interaction_type | 中文名称 | 触发场景 |
|-----------------|---------|---------|
| `pat` | 抚摸 | 用户点击小猫头部区域 |
| `feed` | 喂食 | 用户完成当日打卡(100分时) |
| `play` | 玩耍 | 用户连续7天打卡解锁 |

---

## 🚀 数据库初始化脚本

### 完整初始化SQL

```sql
-- ===============================================
-- Helpathy Companion 数据库初始化脚本
-- 版本: V1.0.2 MVP
-- 用途: 首次启动应用时创建数据库结构
-- ===============================================

-- 1. 创建打卡记录表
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

-- 2. 创建成就记录表
CREATE TABLE IF NOT EXISTS achievements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  achievement_id TEXT NOT NULL UNIQUE,
  unlocked_at TEXT,
  progress INTEGER DEFAULT 0,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- 3. 创建用户配置表
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- 4. 创建小猫交互记录表
CREATE TABLE IF NOT EXISTS cat_interactions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  interaction_type TEXT NOT NULL,
  triggered_at TEXT NOT NULL,
  score_context INTEGER,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- ===============================================
-- 索引创建
-- ===============================================

-- check_ins 表索引
CREATE INDEX IF NOT EXISTS idx_check_ins_date ON check_ins(date);
CREATE INDEX IF NOT EXISTS idx_check_ins_score ON check_ins(score DESC);
CREATE INDEX IF NOT EXISTS idx_check_ins_created_at ON check_ins(created_at DESC);

-- achievements 表索引
CREATE UNIQUE INDEX IF NOT EXISTS idx_achievements_id ON achievements(achievement_id);
CREATE INDEX IF NOT EXISTS idx_achievements_unlocked ON achievements(unlocked_at);

-- cat_interactions 表索引
CREATE INDEX IF NOT EXISTS idx_cat_interactions_triggered_at ON cat_interactions(triggered_at DESC);
CREATE INDEX IF NOT EXISTS idx_cat_interactions_type ON cat_interactions(interaction_type);

-- ===============================================
-- 默认配置数据初始化
-- ===============================================

-- 插入默认配置(使用 INSERT OR IGNORE 避免重复插入)
INSERT OR IGNORE INTO settings (key, value) VALUES ('target_sleep', '7.5');
INSERT OR IGNORE INTO settings (key, value) VALUES ('target_water', '2.0');
INSERT OR IGNORE INTO settings (key, value) VALUES ('cat_name', '绒光');
INSERT OR IGNORE INTO settings (key, value) VALUES ('sound_enabled', 'false');
INSERT OR IGNORE INTO settings (key, value) VALUES ('animation_enabled', 'true');
INSERT OR IGNORE INTO settings (key, value) VALUES ('onboarding_completed', 'false');
INSERT OR IGNORE INTO settings (key, value) VALUES ('privacy_accepted', 'false');
INSERT OR IGNORE INTO settings (key, value) VALUES ('sync_enabled', 'false');
INSERT OR IGNORE INTO settings (key, value) VALUES ('last_sync_at', 'null');

-- 初始化8个基础成就(progress=0, unlocked_at=NULL)
INSERT OR IGNORE INTO achievements (achievement_id, progress) VALUES ('first_perfect', 0);
INSERT OR IGNORE INTO achievements (achievement_id, progress) VALUES ('week_streak', 0);
INSERT OR IGNORE INTO achievements (achievement_id, progress) VALUES ('sleep_master', 0);
INSERT OR IGNORE INTO achievements (achievement_id, progress) VALUES ('hydration_hero', 0);
INSERT OR IGNORE INTO achievements (achievement_id, progress) VALUES ('activity_champion', 0);
INSERT OR IGNORE INTO achievements (achievement_id, progress) VALUES ('healthy_eater', 0);
INSERT OR IGNORE INTO achievements (achievement_id, progress) VALUES ('month_legend', 0);
INSERT OR IGNORE INTO achievements (achievement_id, progress) VALUES ('perfect_week', 0);
```

---

## 🔄 数据库迁移策略

### 迁移版本管理

采用**增量迁移**策略，每个版本对应一个迁移脚本文件。

```plaintext
migrations/
├── v1.0.0_initial.sql       (初始版本)
├── v1.0.1_add_backfill.sql  (添加补录功能)
├── v1.0.2_optimize_index.sql(优化索引)
└── v1.5.0_add_sync.sql      (添加云同步字段, 预留)
```

### 迁移脚本示例: V1.0.1 → V1.0.2

```sql
-- ===============================================
-- 迁移脚本: V1.0.1 → V1.0.2
-- 变更说明: 优化索引性能, 添加updated_at触发器
-- ===============================================

-- 1. 添加 check_ins 表的 updated_at 自动更新触发器
CREATE TRIGGER IF NOT EXISTS trigger_check_ins_updated_at
AFTER UPDATE ON check_ins
FOR EACH ROW
BEGIN
  UPDATE check_ins SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

-- 2. 优化成就表查询性能(添加复合索引)
CREATE INDEX IF NOT EXISTS idx_achievements_unlocked_progress 
ON achievements(unlocked_at, progress);

-- 3. 清理冗余数据(示例: 删除超过1年的交互记录)
DELETE FROM cat_interactions 
WHERE created_at < datetime('now', '-1 year');

-- 4. 更新数据库版本标记
INSERT OR REPLACE INTO settings (key, value) VALUES ('db_version', '1.0.2');
```

### TypeScript 迁移管理代码

```typescript
// services/DatabaseMigrationService.ts
import * as SQLite from 'expo-sqlite';

interface Migration {
  version: string;
  sql: string;
  description: string;
}

const migrations: Migration[] = [
  {
    version: '1.0.0',
    sql: `/* 初始化SQL见上文 */`,
    description: '初始数据库创建'
  },
  {
    version: '1.0.2',
    sql: `/* V1.0.2迁移SQL见上文 */`,
    description: '优化索引性能'
  }
];

export async function runMigrations(db: SQLite.WebSQLDatabase): Promise<void> {
  // 1. 获取当前数据库版本
  const currentVersion = await getCurrentVersion(db);
  
  // 2. 筛选需要执行的迁移
  const pendingMigrations = migrations.filter(m => m.version > currentVersion);
  
  // 3. 依次执行迁移
  for (const migration of pendingMigrations) {
    try {
      await db.execAsync(migration.sql);
      console.log(`✅ 迁移成功: ${migration.version} - ${migration.description}`);
    } catch (error) {
      console.error(`❌ 迁移失败: ${migration.version}`, error);
      throw error; // 迁移失败则中断
    }
  }
}

async function getCurrentVersion(db: SQLite.WebSQLDatabase): Promise<string> {
  const result = await db.executeSqlAsync(
    'SELECT value FROM settings WHERE key = ?',
    ['db_version']
  );
  return result.rows[0]?.value || '0.0.0';
}
```

---

## 📈 常用查询示例

### 1️⃣ 查询最近7天的打卡记录

```sql
SELECT 
  date,
  sleep_hours,
  activity_completed,
  healthy_eating,
  water_intake,
  score,
  is_backfilled
FROM check_ins
WHERE date >= date('now', '-7 days')
ORDER BY date DESC;
```

### 2️⃣ 计算本月平均分

```sql
SELECT 
  AVG(score) as avg_score,
  COUNT(*) as total_days,
  SUM(CASE WHEN score = 100 THEN 1 ELSE 0 END) as perfect_days
FROM check_ins
WHERE date >= date('now', 'start of month');
```

### 3️⃣ 查询连续打卡天数(使用窗口函数模拟)

```sql
WITH numbered_dates AS (
  SELECT 
    date,
    ROW_NUMBER() OVER (ORDER BY date) - 
    julianday(date) + julianday('2000-01-01') as grp
  FROM check_ins
  WHERE score IS NOT NULL
  ORDER BY date DESC
)
SELECT 
  COUNT(*) as streak_days,
  MIN(date) as streak_start,
  MAX(date) as streak_end
FROM numbered_dates
GROUP BY grp
ORDER BY streak_days DESC
LIMIT 1;
```

### 4️⃣ 查询已解锁的成就列表

```sql
SELECT 
  achievement_id,
  unlocked_at,
  progress
FROM achievements
WHERE unlocked_at IS NOT NULL
ORDER BY unlocked_at DESC;
```

### 5️⃣ 查询用户配置

```sql
SELECT key, value
FROM settings
WHERE key IN ('target_sleep', 'target_water', 'cat_name');
```

### 6️⃣ 查询今日是否已打卡

```sql
SELECT COUNT(*) as has_checked_in
FROM check_ins
WHERE date = date('now');
-- 结果: 1=已打卡, 0=未打卡
```

---

## ⚡ 性能优化建议

### 1️⃣ 索引使用原则

| 场景 | 建议 |
|------|------|
| **频繁按日期查询** | 使用 `idx_check_ins_date` 索引 |
| **排行榜查询(按分数排序)** | 使用 `idx_check_ins_score` 索引 |
| **时间序列查询** | 使用 `created_at` 或 `triggered_at` 索引 |
| **成就状态查询** | 使用 `idx_achievements_unlocked` 索引 |

### 2️⃣ 批量操作优化

```typescript
// ❌ 不推荐: 多次单独插入
for (const record of records) {
  await db.executeSqlAsync('INSERT INTO check_ins ...', [record]);
}

// ✅ 推荐: 使用事务批量插入
await db.transactionAsync(async (tx) => {
  for (const record of records) {
    await tx.executeSqlAsync('INSERT INTO check_ins ...', [record]);
  }
});
```

### 3️⃣ 定期清理历史数据

```sql
-- 清理超过1年的小猫交互记录(降低数据库体积)
DELETE FROM cat_interactions 
WHERE created_at < datetime('now', '-1 year');

-- 清理超过2年的打卡记录(可选, 根据需求调整)
DELETE FROM check_ins 
WHERE date < date('now', '-2 years');
```

---

## 🔒 数据隐私与安全

### 1️⃣ 本地存储安全

- **加密存储**: SQLite数据库文件存储在应用沙盒目录，iOS/Android系统自动加密
- **无云端传输**: MVP版本默认不上传任何数据到云端
- **用户控制**: 所有数据由用户完全掌控，可随时删除

### 2️⃣ 云同步安全设计(V1.5+预留)

```plaintext
客户端加密流程:
1. 用户设置同步密码 → PBKDF2派生加密密钥
2. 导出SQLite数据 → AES-256-GCM加密
3. 上传加密数据包到服务器
4. 服务器无法解密(无密钥存储)

客户端解密流程:
1. 用户输入同步密码 → 派生密钥
2. 下载加密数据包
3. 客户端解密 → 合并到本地数据库
```

---

## 🧪 测试数据生成

### 测试数据插入脚本

```sql
-- ===============================================
-- 测试数据生成(仅用于开发环境)
-- ===============================================

-- 插入最近30天的模拟打卡数据
INSERT INTO check_ins (date, sleep_hours, activity_completed, healthy_eating, water_intake, score, mood_feedback, is_backfilled)
VALUES 
  (date('now', '-1 days'), 7.5, 1, 1, 2.5, 100, '今天表现太棒了！绒光为你骄傲~', 0),
  (date('now', '-2 days'), 6.8, 1, 0, 2.0, 50, '绒光会一直陪着你的~', 0),
  (date('now', '-3 days'), 8.0, 0, 1, 2.2, 50, '绒光会一直陪着你的~', 0),
  (date('now', '-4 days'), 7.2, 1, 1, 2.8, 100, '今天表现太棒了！绒光为你骄傲~', 0),
  (date('now', '-5 days'), 7.0, 1, 1, 2.0, 75, '很不错呢，继续加油！', 1); -- 补录记录

-- 模拟成就解锁
UPDATE achievements SET unlocked_at = datetime('now', '-5 days'), progress = 100 WHERE achievement_id = 'first_perfect';
UPDATE achievements SET progress = 60 WHERE achievement_id = 'week_streak'; -- 进度60%

-- 模拟小猫交互记录
INSERT INTO cat_interactions (interaction_type, triggered_at, score_context)
VALUES 
  ('pat', datetime('now', '-1 hours'), 100),
  ('feed', datetime('now', '-2 hours'), 100),
  ('play', datetime('now', '-3 hours'), 75);
```

---

## 📞 常见问题与排查

### Q1: 如何重置数据库(开发调试)?

```typescript
// 删除数据库文件(仅开发环境)
import * as FileSystem from 'expo-file-system';

const dbPath = `${FileSystem.documentDirectory}SQLite/helpathy.db`;
await FileSystem.deleteAsync(dbPath, { idempotent: true });
// 重启应用后会自动重新创建数据库
```

### Q2: 如何备份数据库到本地文件?

```typescript
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

const dbPath = `${FileSystem.documentDirectory}SQLite/helpathy.db`;
const backupPath = `${FileSystem.documentDirectory}helpathy_backup_${Date.now()}.db`;

await FileSystem.copyAsync({ from: dbPath, to: backupPath });
await Sharing.shareAsync(backupPath); // 分享备份文件
```

### Q3: 如何监控数据库性能?

```typescript
// 使用SQLite的 EXPLAIN QUERY PLAN 分析查询性能
const result = await db.executeSqlAsync(
  'EXPLAIN QUERY PLAN SELECT * FROM check_ins WHERE date >= ?',
  [date('now', '-7 days')]
);
console.log('查询计划:', result.rows);
```

---

## 🚀 下一步

- 查看 [ALGORITHMS.ts](./ALGORITHMS.ts) 了解评分和成就判定算法实现
- 查看 [COMPONENT_SPEC.md](./COMPONENT_SPEC.md) 了解前端数据绑定方式
- 查看 [DEV_SETUP.md](./DEV_SETUP.md) 了解如何在Expo项目中配置SQLite

---

**文档更新记录**:
- V1.0.2 (2026-01-31): 初始版本，包含MVP核心表结构和迁移策略
