# Helpathy Companion - API接口规范
**版本**: V1.5+ (可选扩展功能)  
**用途**: 加密云同步、数据备份  
**技术栈**: Python + FastAPI  
**更新日期**: 2026-01-31  

---

## ⚠️ 重要说明

**本API规范为V1.5+可选扩展功能**,MVP(V1.0)版本**不需要**后端服务,所有数据100%本地存储。

只有当用户主动启用"加密云同步"功能时,才需要部署此后端服务。

---

## 🏗️ 架构设计

### 端到端加密(E2EE)原则

```plaintext
客户端                                服务端
┌───────────────┐                   ┌───────────────┐
│ 明文数据      │                   │ 密文数据      │
│ (SQLite)      │                   │ (无解密能力)  │
└───────────────┘                   └───────────────┘
       │                                    │
       │ 1. PBKDF2密钥派生                  │
       │    (用户密码→加密密钥)              │
       │                                    │
       │ 2. AES-256-GCM加密                │
       │    (每条记录独立加密)               │
       │                                    │
       │ 3. POST /api/v1/sync               │
       ├─────────────────────────────────>│
       │    {encryptedData, deviceId, ...} │
       │                                    │
       │ 4. GET /api/v1/sync/latest         │
       │<───────────────────────────────────│
       │    {encryptedData, ...}            │
       │                                    │
       │ 5. 客户端解密并合并                 │
       └─────────────────────────────────>│
```

**核心安全原则**:
- 服务器**永不**存储用户密码或加密密钥
- 服务器**无法**解密用户数据
- 即使服务器被攻破,数据仍然安全

---

## 🔌 API端点定义

### 1️⃣ 用户注册(可选匿名模式)

```http
POST /api/v1/auth/register
Content-Type: application/json

{
  "deviceId": "uuid-v4-string",       // 设备唯一标识
  "publicKey": "base64-encoded-key",  // 设备公钥(用于设备间同步)
  "anonymous": true                   // 是否匿名注册(默认true)
}
```

**响应示例**:
```json
{
  "userId": "anon_abc123def456",
  "accessToken": "jwt-token-here",
  "expiresAt": "2026-02-28T00:00:00Z"
}
```

### 2️⃣ 上传加密数据

```http
POST /api/v1/sync
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "deviceId": "uuid-v4-string",
  "encryptedData": "base64-encoded-encrypted-blob", // 加密后的SQLite数据
  "dataHash": "sha256-hash",                        // 数据完整性校验
  "version": 1,                                     // 数据版本号
  "timestamp": "2026-01-31T10:30:00Z"
}
```

**响应示例**:
```json
{
  "syncId": "sync_xyz789",
  "uploadedAt": "2026-01-31T10:30:05Z",
  "status": "success"
}
```

### 3️⃣ 获取最新同步数据

```http
GET /api/v1/sync/latest
Authorization: Bearer {accessToken}
```

**响应示例**:
```json
{
  "syncId": "sync_xyz789",
  "encryptedData": "base64-encoded-encrypted-blob",
  "dataHash": "sha256-hash",
  "version": 1,
  "uploadedAt": "2026-01-31T10:30:05Z",
  "deviceId": "uuid-v4-string"
}
```

### 4️⃣ 获取同步历史记录

```http
GET /api/v1/sync/history?limit=10&offset=0
Authorization: Bearer {accessToken}
```

**响应示例**:
```json
{
  "total": 25,
  "items": [
    {
      "syncId": "sync_xyz789",
      "deviceId": "uuid-v4-string",
      "version": 1,
      "uploadedAt": "2026-01-31T10:30:05Z",
      "dataSize": 102400  // 字节数
    }
  ]
}
```

### 5️⃣ 删除云端数据(用户主动删除)

```http
DELETE /api/v1/sync/all
Authorization: Bearer {accessToken}
```

**响应示例**:
```json
{
  "message": "所有云端数据已永久删除",
  "deletedAt": "2026-01-31T10:30:10Z"
}
```

---

## 🔐 加密实现细节

### 客户端加密流程(TypeScript示例)

```typescript
import * as Crypto from 'expo-crypto';
import { encode as base64Encode, decode as base64Decode } from 'base-64';

// 1. 密钥派生(PBKDF2)
async function deriveKey(password: string, salt: string): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: enc.encode(salt),
      iterations: 100000, // 高迭代次数增强安全性
      hash: 'SHA-256'
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

// 2. 加密数据
async function encryptData(plaintext: string, password: string): Promise<string> {
  const salt = Crypto.randomBytes(16);
  const iv = Crypto.randomBytes(12); // AES-GCM推荐12字节IV
  const key = await deriveKey(password, salt.toString('base64'));

  const enc = new TextEncoder();
  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    enc.encode(plaintext)
  );

  // 返回格式: salt(16字节) + iv(12字节) + ciphertext
  const encryptedBlob = Buffer.concat([salt, iv, Buffer.from(ciphertext)]);
  return base64Encode(encryptedBlob.toString('binary'));
}

// 3. 解密数据
async function decryptData(encryptedBase64: string, password: string): Promise<string> {
  const encryptedBlob = Buffer.from(base64Decode(encryptedBase64), 'binary');
  
  const salt = encryptedBlob.slice(0, 16);
  const iv = encryptedBlob.slice(16, 28);
  const ciphertext = encryptedBlob.slice(28);

  const key = await deriveKey(password, salt.toString('base64'));

  const decrypted = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    key,
    ciphertext
  );

  const dec = new TextDecoder();
  return dec.decode(decrypted);
}
```

---

## 🛠️ FastAPI服务端实现

### 项目结构

```
backend/
├── app/
│   ├── main.py              # 应用入口
│   ├── models.py            # 数据模型
│   ├── routers/
│   │   ├── auth.py          # 认证路由
│   │   └── sync.py          # 同步路由
│   ├── services/
│   │   └── storage.py       # 存储服务(S3/MinIO)
│   └── database.py          # 数据库连接
├── Dockerfile               # Docker镜像
├── requirements.txt         # 依赖列表
└── .env.example             # 环境变量示例
```

### 核心代码示例

```python
# app/main.py
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from .routers import auth, sync

app = FastAPI(title="Helpathy Companion Sync API", version="1.5.0")

# CORS配置
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 生产环境需限制具体域名
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/v1/auth", tags=["认证"])
app.include_router(sync.router, prefix="/api/v1/sync", tags=["同步"])

@app.get("/health")
async def health_check():
    return {"status": "healthy", "version": "1.5.0"}
```

```python
# app/routers/sync.py
from fastapi import APIRouter, Depends, HTTPException
from ..models import SyncUploadRequest, SyncResponse
from ..services.storage import StorageService

router = APIRouter()

@router.post("", response_model=SyncResponse)
async def upload_sync_data(
    request: SyncUploadRequest,
    user_id: str = Depends(get_current_user)
):
    """上传加密同步数据"""
    # 1. 验证数据完整性(SHA256哈希)
    calculated_hash = hashlib.sha256(request.encryptedData.encode()).hexdigest()
    if calculated_hash != request.dataHash:
        raise HTTPException(status_code=400, detail="数据完整性校验失败")
    
    # 2. 存储到S3/MinIO
    sync_id = await StorageService.save_encrypted_data(
        user_id=user_id,
        data=request.encryptedData,
        version=request.version,
        device_id=request.deviceId
    )
    
    return SyncResponse(
        syncId=sync_id,
        uploadedAt=datetime.utcnow(),
        status="success"
    )

@router.get("/latest", response_model=SyncDataResponse)
async def get_latest_sync(user_id: str = Depends(get_current_user)):
    """获取最新同步数据"""
    data = await StorageService.get_latest_sync(user_id)
    if not data:
        raise HTTPException(status_code=404, detail="未找到同步数据")
    
    return data
```

---

## 🗄️ 数据库设计(服务端)

### 用户表(users)

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id TEXT NOT NULL UNIQUE,
  public_key TEXT,
  anonymous BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_active_at TIMESTAMP
);
```

### 同步记录表(sync_records)

```sql
CREATE TABLE sync_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  device_id TEXT NOT NULL,
  encrypted_data_url TEXT NOT NULL,  -- S3/MinIO存储路径
  data_hash TEXT NOT NULL,           -- SHA256哈希
  data_size INTEGER,                 -- 数据大小(字节)
  version INTEGER DEFAULT 1,
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_sync_records_user_id ON sync_records(user_id);
CREATE INDEX idx_sync_records_uploaded_at ON sync_records(uploaded_at DESC);
```

---

## 🚀 部署方案

### Docker Compose配置

```yaml
# docker-compose.yml
version: '3.8'

services:
  api:
    build: .
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=postgresql://user:password@db:5432/helpathy
      - S3_BUCKET=helpathy-sync
      - S3_ENDPOINT=http://minio:9000
      - JWT_SECRET=${JWT_SECRET}
    depends_on:
      - db
      - minio

  db:
    image: postgres:15
    environment:
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=password
      - POSTGRES_DB=helpathy
    volumes:
      - postgres_data:/var/lib/postgresql/data

  minio:
    image: minio/minio:latest
    command: server /data --console-address ":9001"
    ports:
      - "9000:9000"
      - "9001:9001"
    environment:
      - MINIO_ROOT_USER=admin
      - MINIO_ROOT_PASSWORD=password
    volumes:
      - minio_data:/data

volumes:
  postgres_data:
  minio_data:
```

### 启动命令

```bash
# 构建并启动所有服务
docker-compose up -d

# 查看日志
docker-compose logs -f api

# 停止服务
docker-compose down
```

---

## 🔧 错误码定义

| HTTP状态码 | 错误码 | 说明 | 处理建议 |
|-----------|-------|------|---------|
| 400 | INVALID_DATA_HASH | 数据完整性校验失败 | 重新上传 |
| 401 | UNAUTHORIZED | 未授权访问 | 重新登录 |
| 404 | SYNC_NOT_FOUND | 未找到同步数据 | 首次同步或数据已删除 |
| 409 | VERSION_CONFLICT | 版本冲突 | 需合并冲突数据 |
| 413 | PAYLOAD_TOO_LARGE | 数据包过大(>10MB) | 分块上传 |
| 500 | INTERNAL_ERROR | 服务器内部错误 | 稍后重试 |

---

## 📊 性能指标

| 指标 | 目标值 | 测量方法 |
|------|--------|---------|
| API响应时间 | <200ms (P95) | 应用监控 |
| 上传速度 | >1MB/s | 客户端计时 |
| 并发支持 | 1000 req/s | 压力测试 |
| 数据库查询 | <50ms | 慢查询日志 |

---

## 🧪 测试策略

### API集成测试示例

```python
# tests/test_sync.py
import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_upload_sync_data():
    response = client.post(
        "/api/v1/sync",
        headers={"Authorization": "Bearer test-token"},
        json={
            "deviceId": "test-device-123",
            "encryptedData": "base64-encoded-data",
            "dataHash": "sha256-hash",
            "version": 1,
            "timestamp": "2026-01-31T10:30:00Z"
        }
    )
    assert response.status_code == 200
    assert response.json()["status"] == "success"
```

---

## 🚀 下一步

- 查看 [DEPLOYMENT.md](./DEPLOYMENT.md) 了解生产环境部署流程
- 查看 [TECHNICAL_SPEC.md](./TECHNICAL_SPEC.md) 了解整体架构设计
- 查看 [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) 了解客户端数据结构

---

**文档更新记录**:
- V1.5.0 (2026-01-31): 初始版本,定义端到端加密云同步API规范
