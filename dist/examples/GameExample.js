"use strict";
/**
 * ============================================================================
 * PuerTS Type-Safe Delegate System - 完整使用示例
 * ============================================================================
 *
 * 本文件演示了在 PuerTS 环境中如何使用这套类型安全的 Callback 体系。
 */
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.runAllExamples = void 0;
const index_1 = require("../index");
// ============================================================================
// 二、获取全局事件管理器实例
// ============================================================================
/**
 * 全局事件总线 - 在整个项目中使用同一个实例
 * 可以在一个全局模块中导出此实例，供所有模块引用
 */
const Events = index_1.CallbackManager.getInstance();
// ============================================================================
// 三、基础用法 - 注册与触发事件
// ============================================================================
function example_BasicUsage() {
    console.log('=== 基础用法 ===');
    // 注册事件回调（参数类型自动推导）
    const handle = Events.on('player:damage', (damage, source, isCritical) => {
        // TypeScript 自动知道:
        //   damage: number
        //   source: string
        //   isCritical: boolean
        const critText = isCritical ? '暴击!' : '';
        console.log(`  玩家受到 ${damage} 点伤害，来源: ${source} ${critText}`);
    });
    // 触发事件（参数类型强制检查）
    Events.emit('player:damage', 100, '哥布林', false);
    Events.emit('player:damage', 250, '龙', true);
    // ❌ 以下代码会在编译期报错：
    // Events.emit('player:damage', 'not_a_number', '敌人', false);  // 类型错误
    // Events.emit('player:damage', 100);                            // 参数数量不足
    // Events.emit('unknown:event');                                   // 未知事件
    // 通过句柄注销
    Events.off('player:damage', handle);
    console.log('  已注销 player:damage 回调\n');
}
// ============================================================================
// 四、一次性回调
// ============================================================================
function example_OnceCallback() {
    console.log('=== 一次性回调 ===');
    Events.once('battle:end', (result, rewards) => {
        console.log(`  战斗结束: ${result}，奖励: ${rewards !== null && rewards !== void 0 ? rewards : 0}`);
    });
    Events.emit('battle:end', 'win', 500); // 触发，回调执行并自动移除
    Events.emit('battle:end', 'lose'); // 不会触发（已移除）
    console.log('  第二次 emit 不会有输出\n');
}
// ============================================================================
// 五、使用 CallbackScope 管理生命周期
// ============================================================================
class EnemyAI {
    constructor(name) {
        this.name = name;
        this.scope = new index_1.CallbackScope(`EnemyAI:${name}`);
        // 通过 scope 注册的回调会自动被追踪
        this.scope.on('battle:start', (enemyId, difficulty) => {
            console.log(`  [${this.name}] 战斗开始! 敌人ID=${enemyId}, 难度=${difficulty}`);
        });
        this.scope.on('player:levelUp', (newLevel, playerName) => {
            console.log(`  [${this.name}] 玩家 ${playerName} 升级到 ${newLevel}，调整AI难度`);
        });
        console.log(`  [${this.name}] 初始化完成，注册了 ${this.scope.handleCount} 个回调`);
    }
    dispose() {
        // 一键清理所有此对象注册的回调
        this.scope.dispose();
        console.log(`  [${this.name}] 已销毁，所有回调已清理`);
    }
}
function example_CallbackScope() {
    console.log('=== CallbackScope 生命周期管理 ===');
    const enemy1 = new EnemyAI('哥布林');
    const enemy2 = new EnemyAI('龙');
    Events.emit('battle:start', 1, 'normal');
    Events.emit('player:levelUp', 10, '勇者');
    // 销毁 enemy1，其回调自动被移除
    enemy1.dispose();
    console.log('  --- 哥布林已销毁，以下事件只有龙会响应 ---');
    Events.emit('battle:start', 2, 'hard');
    enemy2.dispose();
    console.log('');
}
// ============================================================================
// 六、使用装饰器
// ============================================================================
let BattleSystem = class BattleSystem {
    onBattleStart(enemyId, difficulty) {
        console.log(`  [BattleSystem] 战斗开始: 敌人=${enemyId}, 难度=${difficulty}`);
    }
    onBattleEnd(result, rewards) {
        console.log(`  [BattleSystem] 战斗结束: ${result}, 奖励=${rewards !== null && rewards !== void 0 ? rewards : 0}`);
    }
    onSkillUsed(skillId, targetId, damage) {
        console.log(`  [BattleSystem] 技能 ${skillId} -> 目标 ${targetId}, 伤害 ${damage}`);
    }
    init() {
        (0, index_1.bindListeners)(this);
        console.log('  [BattleSystem] 初始化完成');
    }
    dispose() {
        // @AutoDispose 装饰器会在此方法执行前自动调用 unbindListeners
        console.log('  [BattleSystem] 已销毁');
    }
};
__decorate([
    (0, index_1.Listen)('battle:start'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, String]),
    __metadata("design:returntype", void 0)
], BattleSystem.prototype, "onBattleStart", null);
__decorate([
    (0, index_1.Listen)('battle:end', { priority: index_1.DelegatePriority.High }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number]),
    __metadata("design:returntype", void 0)
], BattleSystem.prototype, "onBattleEnd", null);
__decorate([
    (0, index_1.Listen)('battle:skillUsed'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number, Number]),
    __metadata("design:returntype", void 0)
], BattleSystem.prototype, "onSkillUsed", null);
BattleSystem = __decorate([
    (0, index_1.AutoDispose)()
], BattleSystem);
function example_Decorators() {
    console.log('=== 装饰器用法 ===');
    const battleSystem = new BattleSystem();
    battleSystem.init();
    Events.emit('battle:start', 42, 'hard');
    Events.emit('battle:skillUsed', 1001, 42, 350);
    Events.emit('battle:end', 'win', 1000);
    battleSystem.dispose();
    // 销毁后不再响应
    Events.emit('battle:start', 99, 'easy');
    console.log('  销毁后 emit 不会有输出\n');
}
// ============================================================================
// 七、单播委托（Delegate）
// ============================================================================
function example_Delegate() {
    console.log('=== 单播委托 Delegate ===');
    // 创建一个类型安全的单播委托
    const onScoreChange = new index_1.Delegate('onScoreChange');
    onScoreChange.bind((newScore, oldScore) => {
        console.log(`  分数变化: ${oldScore} -> ${newScore}`);
    });
    onScoreChange.execute(1000, 500); // 输出: 分数变化: 500 -> 1000
    // 安全执行 - 不会报错
    onScoreChange.unbind();
    const result = onScoreChange.executeIfBound(2000, 1000); // 不执行，返回 undefined
    console.log(`  解绑后执行结果: ${result}\n`);
}
// ============================================================================
// 八、多播委托（MulticastDelegate）直接使用
// ============================================================================
function example_MulticastDelegate() {
    console.log('=== 多播委托 MulticastDelegate ===');
    const onDeath = new index_1.MulticastDelegate({
        name: 'onPlayerDeath',
        usePriority: true,
    });
    // 添加多个回调，带优先级
    onDeath.add((name) => console.log(`  [UI] ${name} 死亡，显示死亡界面`), undefined, index_1.DelegatePriority.Low, 'UI');
    onDeath.add((name) => console.log(`  [Audio] ${name} 死亡，播放音效`), undefined, index_1.DelegatePriority.Normal, 'Audio');
    onDeath.add((name) => console.log(`  [Logic] ${name} 死亡，处理游戏逻辑`), undefined, index_1.DelegatePriority.High, 'Logic');
    // 广播（按优先级顺序执行：Logic > Audio > UI）
    console.log('  按优先级广播:');
    onDeath.broadcast('英雄');
    // 按标签移除
    onDeath.removeByTag('Audio');
    console.log('\n  移除 Audio 后广播:');
    onDeath.broadcast('英雄');
    onDeath.dispose();
    console.log('');
}
// ============================================================================
// 九、Action8 — 多参数回调（战斗结算日志）
// ============================================================================
function example_Action8() {
    console.log('=== Action8 多参数回调 ===');
    // Action8: 记录一次完整的战斗伤害日志，需要8个参数
    const onDamageLog = new index_1.Delegate('onDamageLog');
    onDamageLog.bind((attackerId, defenderId, baseDamage, finalDamage, damageType, isCritical, isBlocked, timestamp) => {
        const critMark = isCritical ? ' [暴击]' : '';
        const blockMark = isBlocked ? ' [格挡]' : '';
        console.log(`  [${timestamp}] 攻击者#${attackerId} → 防御者#${defenderId} ` +
            `| 基础伤害=${baseDamage}, 最终伤害=${finalDamage} ` +
            `| 类型=${damageType}${critMark}${blockMark}`);
    });
    // 类型安全：所有8个参数都有严格的类型检查
    onDamageLog.execute(1001, 2001, 200, 350, 'physical', true, false, Date.now());
    onDamageLog.execute(1001, 2002, 150, 80, 'magical', false, true, Date.now());
    onDamageLog.dispose();
    console.log('');
}
// ============================================================================
// 十、Func6 — 带返回值的多参数回调（伤害计算公式）
// ============================================================================
function example_Func6() {
    console.log('=== Func6 带返回值的多参数回调 ===');
    // Func6: 伤害计算公式，接收6个参数，返回最终伤害值
    const calcDamage = new index_1.Delegate('calcDamage');
    calcDamage.bind((baseDamage, attackPower, defensePower, critMultiplier, isCritical, element) => {
        var _a;
        // 基础公式: (基础伤害 + 攻击力 - 防御力) × 暴击倍率 × 元素加成
        const elementBonus = {
            'fire': 1.2, 'ice': 1.1, 'lightning': 1.3, 'normal': 1.0,
        };
        const raw = Math.max(0, baseDamage + attackPower - defensePower);
        const crit = isCritical ? critMultiplier : 1.0;
        const elemMult = (_a = elementBonus[element]) !== null && _a !== void 0 ? _a : 1.0;
        return Math.round(raw * crit * elemMult);
    });
    // 类型安全的调用，返回值自动推导为 number | undefined
    const dmg1 = calcDamage.execute(100, 80, 50, 2.0, true, 'fire');
    console.log(`  暴击火焰攻击伤害: ${dmg1}`);
    //  (100 + 80 - 50) × 2.0 × 1.2 = 312
    const dmg2 = calcDamage.execute(100, 80, 50, 2.0, false, 'normal');
    console.log(`  普通攻击伤害: ${dmg2}`);
    //  (100 + 80 - 50) × 1.0 × 1.0 = 130
    const dmg3 = calcDamage.execute(100, 80, 200, 1.5, true, 'lightning');
    console.log(`  防御超过攻击: ${dmg3}`);
    //  max(0, 100 + 80 - 200) × 1.5 × 1.3 = 0
    calcDamage.dispose();
    console.log('');
}
// ============================================================================
// 十一、按标签/模块批量管理
// ============================================================================
function example_TagManagement() {
    console.log('=== 按标签批量管理 ===');
    // 注册时标记所属模块
    Events.on('player:damage', () => console.log('  [Battle] 伤害处理'), { tag: 'BattleModule' });
    Events.on('player:death', () => console.log('  [Battle] 死亡处理'), { tag: 'BattleModule' });
    Events.on('player:respawn', () => console.log('  [Battle] 重生处理'), { tag: 'BattleModule' });
    Events.on('ui:panel:open', () => console.log('  [UI] 打开面板'), { tag: 'UIModule' });
    Events.on('ui:panel:close', () => console.log('  [UI] 关闭面板'), { tag: 'UIModule' });
    console.log(`  统计: ${JSON.stringify(Events.getStats())}`);
    // 卸载战斗模块 - 一键移除该模块所有回调
    const removed = Events.offByTag('BattleModule');
    console.log(`  卸载 BattleModule，移除 ${removed} 个回调`);
    console.log(`  剩余统计: ${JSON.stringify(Events.getStats())}`);
    Events.clear();
    console.log('');
}
// ============================================================================
// 十二、调试与诊断
// ============================================================================
function example_Diagnostics() {
    console.log('=== 诊断信息 ===');
    Events.on('player:damage', () => { }, { tag: 'HealthSystem' });
    Events.on('player:damage', () => { }, { tag: 'VFXSystem' });
    Events.on('battle:start', () => { }, { tag: 'BattleSystem' });
    Events.on('ui:btn:click', () => { }, { tag: 'UISystem' });
    // 查看已注册的事件名
    console.log('  已注册事件:', Events.eventNames());
    // 查看统计信息
    const stats = Events.getStats();
    console.log(`  事件类型数: ${stats.eventCount}`);
    console.log(`  总回调数: ${stats.totalListeners}`);
    console.log(`  详细: ${JSON.stringify(stats.listenersByEvent)}`);
    // 查看详细调试信息
    console.log(Events.getDebugInfo());
    Events.clear();
    console.log('');
}
// ============================================================================
// 主执行入口
// ============================================================================
function runAllExamples() {
    console.log('╔══════════════════════════════════════════╗');
    console.log('║  PuerTS Type-Safe Delegate System Demo   ║');
    console.log('╚══════════════════════════════════════════╝\n');
    example_BasicUsage();
    example_OnceCallback();
    example_CallbackScope();
    example_Decorators();
    example_Delegate();
    example_MulticastDelegate();
    example_Action8();
    example_Func6();
    example_TagManagement();
    example_Diagnostics();
    // 清理全局实例
    index_1.CallbackManager.destroyAll();
    console.log('所有示例执行完毕。');
}
exports.runAllExamples = runAllExamples;
// 直接运行
runAllExamples();
//# sourceMappingURL=GameExample.js.map