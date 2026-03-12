"use strict";
/**
 * ============================================================================
 * PuerTS Type-Safe Delegate System - CallbackManager (全局回调管理器)
 * ============================================================================
 *
 * 全局单例的回调管理器，提供类型安全的事件注册与分发。
 * 通过预定义事件接口实现编译期的类型检查。
 *
 * 核心特性：
 * - 基于 TypeScript 接口的强类型事件定义
 * - 全局单例模式，任何地方都可方便访问
 * - 支持按模块/标签批量管理回调
 * - 支持异步回调
 * - 内置调试与诊断工具
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.CallbackManager = void 0;
const MulticastDelegate_1 = require("./MulticastDelegate");
/**
 * 全局回调管理器
 *
 * @template TEvents 事件映射类型
 *
 * @example
 * ```typescript
 * // 1. 定义事件
 * interface GameEvents {
 *     'battle:start': (enemyId: number) => void;
 *     'battle:end': (result: 'win' | 'lose') => void;
 *     'player:levelUp': (newLevel: number, playerName: string) => void;
 * }
 *
 * // 2. 获取管理器实例
 * const Events = CallbackManager.getInstance<GameEvents>();
 *
 * // 3. 注册回调（完全类型安全）
 * Events.on('battle:start', (enemyId) => {
 *     // TypeScript 知道 enemyId 是 number
 *     console.log(`开始战斗，敌人ID：${enemyId}`);
 * });
 *
 * // 4. 触发事件
 * Events.emit('battle:start', 42);
 *
 * // 编译期错误示例：
 * // Events.emit('battle:start', 'not_a_number'); // TS Error!
 * // Events.emit('unknown:event');                 // TS Error!
 * ```
 */
class CallbackManager {
    constructor(instanceName = 'default', defaultOptions = {}) {
        this._delegates = new Map();
        this._instanceName = instanceName;
        this._defaultOptions = defaultOptions;
    }
    /**
     * 获取全局单例实例
     * @param instanceName 实例名称（支持多个独立的管理器实例）
     * @param defaultOptions 默认配置
     */
    static getInstance(instanceName = 'default', defaultOptions = {}) {
        if (!this._instances.has(instanceName)) {
            this._instances.set(instanceName, new CallbackManager(instanceName, defaultOptions));
        }
        return this._instances.get(instanceName);
    }
    /**
     * 销毁指定实例
     * @param instanceName 实例名称
     */
    static destroyInstance(instanceName = 'default') {
        const instance = this._instances.get(instanceName);
        if (instance) {
            instance.dispose();
            this._instances.delete(instanceName);
        }
    }
    /**
     * 销毁所有实例
     */
    static destroyAll() {
        for (const [name, instance] of this._instances) {
            instance.dispose();
        }
        this._instances.clear();
    }
    // ======================== 事件注册 ========================
    /**
     * 注册事件回调
     * @param event    事件名称
     * @param callback 回调函数（类型自动推导）
     * @param options  可选配置
     * @returns 委托句柄
     */
    on(event, callback, options = {}) {
        const delegate = this._getOrCreateDelegate(event);
        if (options.once) {
            return delegate.addOnce(callback, options.context, options.priority, options.tag);
        }
        return delegate.add(callback, options.context, options.priority, options.tag);
    }
    /**
     * 注册一次性事件回调（触发一次后自动移除）
     * @param event    事件名称
     * @param callback 回调函数
     * @param options  可选配置
     * @returns 委托句柄
     */
    once(event, callback, options = {}) {
        return this.on(event, callback, { ...options, once: true });
    }
    // ======================== 事件注销 ========================
    /**
     * 通过句柄注销回调
     * @param event  事件名称
     * @param handle 注册时返回的句柄
     */
    off(event, handle) {
        const delegate = this._delegates.get(event);
        if (!delegate)
            return false;
        return delegate.removeByHandle(handle);
    }
    /**
     * 通过回调函数引用注销
     * @param event    事件名称
     * @param callback 要注销的回调函数
     */
    offByCallback(event, callback) {
        const delegate = this._delegates.get(event);
        if (!delegate)
            return false;
        return delegate.remove(callback);
    }
    /**
     * 移除指定事件的所有回调
     * @param event 事件名称
     */
    offAll(event) {
        const delegate = this._delegates.get(event);
        if (delegate) {
            delegate.clear();
        }
    }
    /**
     * 移除指定上下文对象注册的所有回调（跨所有事件）
     * 适用于对象销毁时批量清理
     * @param context 上下文对象
     * @returns 总共移除的回调数量
     */
    offByContext(context) {
        let totalRemoved = 0;
        for (const delegate of this._delegates.values()) {
            totalRemoved += delegate.removeByContext(context);
        }
        return totalRemoved;
    }
    /**
     * 移除指定标签的所有回调（跨所有事件）
     * 适用于按模块/系统批量清理
     * @param tag 标签名
     * @returns 总共移除的回调数量
     */
    offByTag(tag) {
        let totalRemoved = 0;
        for (const delegate of this._delegates.values()) {
            totalRemoved += delegate.removeByTag(tag);
        }
        return totalRemoved;
    }
    // ======================== 事件触发 ========================
    /**
     * 触发事件（同步广播）
     * @param event 事件名称
     * @param args  事件参数（类型自动推导）
     */
    emit(event, ...args) {
        const delegate = this._delegates.get(event);
        if (!delegate)
            return;
        delegate.broadcast(...args);
    }
    /**
     * 触发事件并收集返回值
     * @param event 事件名称
     * @param args  事件参数
     * @returns 所有回调的返回值数组
     */
    emitWithResults(event, ...args) {
        const delegate = this._delegates.get(event);
        if (!delegate)
            return [];
        return delegate.broadcastWithResults(...args);
    }
    /**
     * 触发事件，遇到第一个返回 falsy 的回调时中断
     * @param event 事件名称
     * @param args  事件参数
     * @returns 是否所有回调都返回 truthy
     */
    emitUntilFalse(event, ...args) {
        const delegate = this._delegates.get(event);
        if (!delegate)
            return true;
        return delegate.broadcastUntilFalse(...args);
    }
    // ======================== 查询与诊断 ========================
    /**
     * 检查指定事件是否有已注册的回调
     * @param event 事件名称
     */
    has(event) {
        const delegate = this._delegates.get(event);
        return delegate ? delegate.isBound : false;
    }
    /**
     * 获取指定事件的回调数量
     * @param event 事件名称
     */
    listenerCount(event) {
        const delegate = this._delegates.get(event);
        return delegate ? delegate.count : 0;
    }
    /**
     * 获取所有已注册的事件名称列表
     */
    eventNames() {
        const names = [];
        for (const [name, delegate] of this._delegates) {
            if (delegate.isBound) {
                names.push(name);
            }
        }
        return names;
    }
    /**
     * 获取统计信息
     */
    getStats() {
        const listenersByEvent = {};
        let totalListeners = 0;
        let eventCount = 0;
        for (const [name, delegate] of this._delegates) {
            if (delegate.count > 0) {
                listenersByEvent[name] = delegate.count;
                totalListeners += delegate.count;
                eventCount++;
            }
        }
        return { eventCount, totalListeners, listenersByEvent };
    }
    /**
     * 获取详细的调试信息
     */
    getDebugInfo() {
        const lines = [
            `=== CallbackManager[${this._instanceName}] ===`,
        ];
        for (const [name, delegate] of this._delegates) {
            if (delegate.count > 0) {
                lines.push(`  Event: "${name}" (${delegate.count} listeners)`);
                for (const info of delegate.getDebugInfo()) {
                    lines.push(`    - ${info}`);
                }
            }
        }
        const stats = this.getStats();
        lines.push(`  Total: ${stats.eventCount} events, ${stats.totalListeners} listeners`);
        lines.push('='.repeat(40));
        return lines.join('\n');
    }
    // ======================== 生命周期 ========================
    /**
     * 清除所有事件的所有回调
     */
    clear() {
        for (const delegate of this._delegates.values()) {
            delegate.dispose();
        }
        this._delegates.clear();
    }
    /**
     * 释放管理器资源
     */
    dispose() {
        this.clear();
    }
    // ======================== 私有方法 ========================
    _getOrCreateDelegate(event) {
        let delegate = this._delegates.get(event);
        if (!delegate) {
            delegate = new MulticastDelegate_1.MulticastDelegate({
                ...this._defaultOptions,
                name: `${this._instanceName}::${event}`,
            });
            this._delegates.set(event, delegate);
        }
        return delegate;
    }
}
exports.CallbackManager = CallbackManager;
CallbackManager._instances = new Map();
//# sourceMappingURL=CallbackManager.js.map