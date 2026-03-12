# PuerTS Type-Safe Delegate System

基于 PuerTS 的类型安全回调/委托体系，提供完整的事件驱动架构支持。

## 核心特性

- **类型安全** — 基于 TypeScript 泛型，所有事件的参数和返回值在编译期强制检查
- **全局管理** — 单例 `CallbackManager` 统一管理，支持多实例隔离
- **生命周期** — `CallbackScope` 自动追踪并清理回调，防止内存泄漏
- **装饰器** — `@Listen` / `@AutoDispose` 声明式事件绑定
- **灵活** — 支持单播/多播、优先级、一次性回调、条件广播、按标签批量管理

## 架构概览

```
src/
├── core/
│   ├── DelegateTypes.ts      # Action/Func 类型定义 (0~9 参数)
│   ├── DelegateHandle.ts     # 委托句柄 (唯一标识已注册的回调)
│   ├── Delegate.ts           # 单播委托 (绑定单个回调)
│   ├── MulticastDelegate.ts  # 多播委托 (绑定多个回调)
│   ├── CallbackManager.ts    # 全局回调管理器 (事件总线)
│   └── CallbackScope.ts      # 回调作用域 (自动生命周期管理)
├── decorators/
│   └── Decorators.ts         # @Listen / @AutoDispose 装饰器
├── examples/
│   └── GameExample.ts        # 完整游戏场景使用示例
└── index.ts                  # 统一导出
```

## 快速开始

### 1. 定义事件类型

```typescript
interface GameEvents {
    'player:damage': (damage: number, source: string, isCritical: boolean) => void;
    'player:death': (playerName: string, killerName: string) => void;
    'player:levelUp': (newLevel: number, playerName: string) => void;
    'battle:start': (enemyId: number, difficulty: 'easy' | 'normal' | 'hard') => void;
    'battle:end': (result: 'win' | 'lose' | 'draw', rewards?: number) => void;
    'ui:btn:click': (btnId: string) => void;
}
```

### 2. 获取全局管理器

```typescript
import { CallbackManager } from './index';

// 全局事件总线（单例）
const Events = CallbackManager.getInstance<GameEvents>();
```

### 3. 注册与触发事件

```typescript
// 注册 — 参数类型自动推导
const handle = Events.on('player:damage', (damage, source, isCritical) => {
    console.log(`受到 ${damage} 点伤害，来源: ${source}`);
});

// 触发 — 参数类型强制检查
Events.emit('player:damage', 100, '哥布林', false);

// 注销
Events.off('player:damage', handle);
```

编译期会捕获以下错误：
```typescript
Events.emit('player:damage', 'not_a_number', '敌人', false);  // ❌ 类型错误
Events.emit('player:damage', 100);                            // ❌ 参数不足
Events.emit('unknown:event');                                   // ❌ 未知事件
```

### 4. 一次性回调

```typescript
Events.once('battle:end', (result, rewards) => {
    console.log(`战斗结束: ${result}, 奖励: ${rewards}`);
});

Events.emit('battle:end', 'win', 500);  // 执行后自动移除
Events.emit('battle:end', 'lose');       // 不会触发
```

### 5. CallbackScope — 自动生命周期管理

适用于有明确生命周期的游戏对象/UI组件：

```typescript
import { CallbackScope } from './index';

class EnemyAI {
    private scope = new CallbackScope<GameEvents>('EnemyAI');

    constructor() {
        // 通过 scope 注册的回调会自动被追踪
        this.scope.on('battle:start', (enemyId, difficulty) => {
            this.onBattleStart(enemyId, difficulty);
        });

        this.scope.on('player:levelUp', (level, name) => {
            this.adjustDifficulty(level);
        });
    }

    dispose() {
        this.scope.dispose();  // ← 一键清理所有回调
    }
}
```

### 6. 装饰器 — 声明式绑定

```typescript
import { Listen, AutoDispose, bindListeners } from './index';

@AutoDispose()
class BattleSystem {
    @Listen<GameEvents>('battle:start')
    private onBattleStart(enemyId: number, difficulty: string): void {
        console.log(`战斗开始: 敌人=${enemyId}`);
    }

    @Listen<GameEvents>('battle:end', { priority: 100 })
    private onBattleEnd(result: string): void {
        console.log(`战斗结束: ${result}`);
    }

    init() {
        bindListeners(this);  // 注册所有 @Listen 标记的方法
    }

    dispose() {
        // @AutoDispose 自动在此方法前调用 unbindListeners
    }
}
```

### 7. 按标签/模块批量管理

```typescript
// 注册时标记所属模块
Events.on('player:damage', handler1, { tag: 'BattleModule' });
Events.on('player:death', handler2, { tag: 'BattleModule' });
Events.on('ui:btn:click', handler3, { tag: 'UIModule' });

// 卸载整个模块 — 一键移除
const removed = Events.offByTag('BattleModule');  // 移除所有 BattleModule 的回调
```

### 8. 优先级控制

```typescript
import { MulticastDelegate, DelegatePriority } from './index';

const onDeath = new MulticastDelegate<(name: string) => void>({
    name: 'onPlayerDeath',
    usePriority: true,
});

onDeath.add(uiHandler, undefined, DelegatePriority.Low, 'UI');
onDeath.add(logicHandler, undefined, DelegatePriority.High, 'Logic');
onDeath.add(audioHandler, undefined, DelegatePriority.Normal, 'Audio');

onDeath.broadcast('Hero');  // 执行顺序: Logic → Audio → UI
```

### 9. 单播委托 Delegate

```typescript
import { Delegate, Action2 } from './index';

const onScoreChange = new Delegate<Action2<number, number>>('onScoreChange');

onScoreChange.bind((newScore, oldScore) => {
    console.log(`分数: ${oldScore} → ${newScore}`);
});

onScoreChange.execute(1000, 500);
onScoreChange.unbind();
```

### 10. 诊断工具

```typescript
// 查看已注册的事件
console.log(Events.eventNames());

// 获取统计信息
const stats = Events.getStats();
// → { eventCount: 3, totalListeners: 7, listenersByEvent: {...} }

// 输出详细调试信息
console.log(Events.getDebugInfo());
```

## API 一览

### CallbackManager\<TEvents\>

| 方法 | 说明 |
|------|------|
| `getInstance<T>(name?)` | 获取全局单例实例 |
| `on(event, callback, options?)` | 注册事件回调 |
| `once(event, callback, options?)` | 注册一次性回调 |
| `off(event, handle)` | 通过句柄注销 |
| `offByCallback(event, callback)` | 通过函数引用注销 |
| `offAll(event)` | 移除指定事件的所有回调 |
| `offByContext(context)` | 按上下文批量移除 |
| `offByTag(tag)` | 按标签批量移除 |
| `emit(event, ...args)` | 触发事件 |
| `emitWithResults(event, ...args)` | 触发并收集返回值 |
| `emitUntilFalse(event, ...args)` | 触发直到返回 false |
| `has(event)` | 检查事件是否有回调 |
| `listenerCount(event)` | 获取回调数量 |
| `eventNames()` | 获取所有事件名 |
| `getStats()` | 获取统计信息 |
| `getDebugInfo()` | 获取调试详情 |
| `clear()` | 清除所有回调 |
| `dispose()` | 释放资源 |

### MulticastDelegate\<T\>

| 方法 | 说明 |
|------|------|
| `add(callback, context?, priority?, tag?)` | 添加回调 |
| `addOnce(callback, context?, priority?, tag?)` | 添加一次性回调 |
| `removeByHandle(handle)` | 通过句柄移除 |
| `remove(callback)` | 通过函数引用移除 |
| `removeByContext(context)` | 按上下文移除 |
| `removeByTag(tag)` | 按标签移除 |
| `broadcast(...args)` | 广播所有回调 |
| `broadcastWithResults(...args)` | 广播并收集返回值 |
| `broadcastUntilFalse(...args)` | 广播直到返回 false |
| `clear()` | 清除所有回调 |
| `dispose()` | 释放资源 |

### Delegate\<T\>

| 方法 | 说明 |
|------|------|
| `bind(callback, context?, tag?)` | 绑定回调 |
| `bindOnce(callback, context?, tag?)` | 绑定一次性回调 |
| `unbind()` | 解绑 |
| `execute(...args)` | 执行 |
| `executeIfBound(...args)` | 仅在已绑定时执行 |
| `dispose()` | 释放资源 |

### CallbackScope\<TEvents\>

| 方法 | 说明 |
|------|------|
| `on(event, callback, options?)` | 注册并追踪回调 |
| `once(event, callback, options?)` | 注册一次性回调 |
| `off(event, handle)` | 注销回调 |
| `offAll(event)` | 注销此作用域的所有回调 |
| `emit(event, ...args)` | 触发事件 |
| `dispose()` | 销毁并清理所有回调 |

### 装饰器

| 装饰器 | 说明 |
|--------|------|
| `@Listen<Events>(event, options?)` | 标记方法为事件监听器 |
| `@AutoDispose(methodName?)` | 自动在销毁方法前清理回调 |
| `bindListeners(instance)` | 绑定对象的所有 @Listen 方法 |
| `unbindListeners(instance)` | 解绑对象的所有 @Listen 方法 |

## 设计原则

1. **类型安全第一** — 通过 TypeScript 泛型和条件类型，所有事件的参数/返回值都在编译期检查
2. **防止内存泄漏** — `CallbackScope` 和 `@AutoDispose` 确保回调随对象生命周期自动清理
3. **广播安全** — 广播期间的移除操作会延迟处理，避免迭代中修改集合
4. **错误隔离** — 单个回调抛出异常不会影响其他回调的执行
5. **调试友好** — 内置 tag、调试信息、统计工具，方便排查问题
