## 1. 架构设计

```mermaid
graph TD
  A[用户浏览器] --> B[React前端应用]
  B --> C[Supabase SDK]
  C --> D[Supabase认证服务]
  C --> E[Supabase数据库]
  C --> F[Supabase存储服务]

  subgraph "前端层"
    B
  end

  subgraph "服务层(Supabase提供)"
    D
    E
    F
  end
```

## 2. 技术描述
- 前端：React@18 + tailwindcss@3 + vite
- 后端：Supabase (内置认证、PostgreSQL数据库、对象存储)
- 状态管理：React Context + useReducer
- 路由：React Router@6

## 3. 路由定义
| 路由 | 用途 |
|------|------|
| / | 首页，显示抽奖活动列表 |
| /lottery/:id | 抽奖页面，参与指定抽奖活动 |
| /admin/:id | 管理页面，管理抽奖活动和参与者 |
| /result/:id | 结果页面，显示抽奖结果 |
| /login | 登录页面，管理员身份验证 |
| /register | 注册页面，创建管理员账户 |

## 4. API定义

### 4.1 核心API

抽奖活动相关
```
GET /api/lotteries
POST /api/lotteries
GET /api/lotteries/:id
PUT /api/lotteries/:id
DELETE /api/lotteries/:id
```

参与者相关
```
GET /api/lotteries/:id/participants
POST /api/lotteries/:id/participants
DELETE /api/lotteries/:id/participants/:participantId
```

抽奖结果相关
```
POST /api/lotteries/:id/draw
GET /api/lotteries/:id/results
```

### 4.2 数据类型定义
```typescript
interface Lottery {
  id: string;
  name: string;
  description: string;
  prize_count: number;
  status: 'draft' | 'active' | 'completed';
  created_at: string;
  updated_at: string;
  created_by: string;
}

interface Participant {
  id: string;
  lottery_id: string;
  name: string;
  email?: string;
  phone?: string;
  joined_at: string;
}

interface LotteryResult {
  id: string;
  lottery_id: string;
  participant_id: string;
  prize_name: string;
  draw_order: number;
  drawn_at: string;
}
```

## 5. 数据模型

### 5.1 数据模型定义
```mermaid
erDiagram
  LOTTERY ||--o{ PARTICIPANT : contains
  LOTTERY ||--o{ LOTTERY_RESULT : has
  PARTICIPANT ||--o{ LOTTERY_RESULT : wins

  LOTTERY {
    uuid id PK
    string name
    string description
    integer prize_count
    string status
    timestamp created_at
    timestamp updated_at
    uuid created_by
  }
  
  PARTICIPANT {
    uuid id PK
    uuid lottery_id FK
    string name
    string email
    string phone
    timestamp joined_at
  }
  
  LOTTERY_RESULT {
    uuid id PK
    uuid lottery_id FK
    uuid participant_id FK
    string prize_name
    integer draw_order
    timestamp drawn_at
  }
```

### 5.2 数据定义语言

抽奖活动表 (lotteries)
```sql
-- 创建表
CREATE TABLE lotteries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    prize_count INTEGER DEFAULT 1 CHECK (prize_count > 0),
    status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'completed')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id)
);

-- 创建索引
CREATE INDEX idx_lotteries_status ON lotteries(status);
CREATE INDEX idx_lotteries_created_by ON lotteries(created_by);
```

参与者表 (participants)
```sql
-- 创建表
CREATE TABLE participants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lottery_id UUID NOT NULL REFERENCES lotteries(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(20),
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX idx_participants_lottery_id ON participants(lottery_id);
CREATE INDEX idx_participants_name ON participants(name);
```

抽奖结果表 (lottery_results)
```sql
-- 创建表
CREATE TABLE lottery_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lottery_id UUID NOT NULL REFERENCES lotteries(id) ON DELETE CASCADE,
    participant_id UUID NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
    prize_name VARCHAR(255) NOT NULL,
    draw_order INTEGER NOT NULL,
    drawn_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX idx_lottery_results_lottery_id ON lottery_results(lottery_id);
CREATE INDEX idx_lottery_results_participant_id ON lottery_results(participant_id);
CREATE INDEX idx_lottery_results_draw_order ON lottery_results(draw_order);
```

### 5.3 权限设置
```sql
-- 基本权限设置
GRANT SELECT ON lotteries TO anon;
GRANT ALL PRIVILEGES ON lotteries TO authenticated;

GRANT SELECT ON participants TO anon;
GRANT ALL PRIVILEGES ON participants TO authenticated;

GRANT SELECT ON lottery_results TO anon;
GRANT ALL PRIVILEGES ON lottery_results TO authenticated;

-- RLS策略示例
ALTER TABLE lotteries ENABLE ROW LEVEL SECURITY;
ALTER TABLE participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE lottery_results ENABLE ROW LEVEL SECURITY;

-- 创建策略
CREATE POLICY "任何人可以查看公开的抽奖活动" ON lotteries
    FOR SELECT USING (status = 'active');

CREATE POLICY "认证用户可以创建抽奖活动" ON lotteries
    FOR INSERT WITH CHECK (auth.uid() = created_by);

CREATE POLICY "参与者可以查看所属抽奖的参与者" ON participants
    FOR SELECT USING (lottery_id IN (
        SELECT id FROM lotteries WHERE status = 'active'
    ));
```