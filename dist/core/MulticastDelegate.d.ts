/**
 * ============================================================================
 * PuerTS Type-Safe Delegate System - MulticastDelegate (多播委托)
 * ============================================================================
 *
 * MulticastDelegate<T> 是类型安全的多播委托，支持绑定多个回调。
 * 调用时按注册顺序依次执行所有回调。
 *
 * 类似于 C# 的 multicast delegate 或 Unreal Engine 的 FMulticastDelegate。
 */
import { AnyCallback } from './DelegateTypes';
import { DelegateHandle } from './DelegateHandle';
/**
 * 优先级定义
 */
export declare enum DelegatePriority {
    /** 最低优先级 */
    Lowest = -1000,
    /** 低优先级 */
    Low = -100,
    /** 正常优先级（默认） */
    Normal = 0,
    /** 高优先级 */
    High = 100,
    /** 最高优先级 */
    Highest = 1000
}
/**
 * 多播委托配置选项
 */
export interface IMulticastDelegateOptions {
    /** 委托名称（用于调试） */
    name?: string;
    /** 是否允许重复注册同一个回调 */
    allowDuplicates?: boolean;
    /** 最大注册数量（0 表示无限制） */
    maxListeners?: number;
    /** 是否按优先级排序 */
    usePriority?: boolean;
}
/**
 * 多播委托 - 支持绑定多个回调
 *
 * @template T 回调函数签名类型
 *
 * @example
 * ```typescript
 * const onPlayerDeath = new MulticastDelegate<Action1<string>>();
 *
 * // 注册多个回调
 * const h1 = onPlayerDeath.add((playerName) => {
 *     console.log(`${playerName} 死亡，播放死亡动画`);
 * });
 *
 * const h2 = onPlayerDeath.add((playerName) => {
 *     console.log(`${playerName} 死亡，更新UI`);
 * });
 *
 * // 广播
 * onPlayerDeath.broadcast('Hero');
 *
 * // 移除特定回调
 * onPlayerDeath.removeByHandle(h1);
 * ```
 */
export declare class MulticastDelegate<T extends AnyCallback = AnyCallback> {
    private _entries;
    private _name;
    private _allowDuplicates;
    private _maxListeners;
    private _usePriority;
    private _isBroadcasting;
    private _pendingRemovals;
    constructor(options?: IMulticastDelegateOptions);
    /** 委托名称 */
    get name(): string;
    /** 已注册的回调数量 */
    get count(): number;
    /** 是否有已注册的回调 */
    get isBound(): boolean;
    /**
     * 添加回调
     * @param callback 回调函数
     * @param context  可选的 this 上下文
     * @param priority 优先级（默认 Normal）
     * @param tag      可选的调试标签
     * @returns 委托句柄
     */
    add(callback: T, context?: any, priority?: number, tag?: string): DelegateHandle;
    /**
     * 添加一次性回调（触发一次后自动移除）
     * @param callback 回调函数
     * @param context  可选的 this 上下文
     * @param priority 优先级（默认 Normal）
     * @param tag      可选的调试标签
     * @returns 委托句柄
     */
    addOnce(callback: T, context?: any, priority?: number, tag?: string): DelegateHandle;
    /**
     * 通过句柄移除回调
     * @param handle 注册时返回的委托句柄
     * @returns 是否成功移除
     */
    removeByHandle(handle: DelegateHandle): boolean;
    /**
     * 通过回调函数引用移除
     * @param callback 要移除的回调函数
     * @returns 是否成功移除
     */
    remove(callback: T): boolean;
    /**
     * 移除指定上下文的所有回调
     * @param context 要移除的上下文对象
     * @returns 移除的回调数量
     */
    removeByContext(context: any): number;
    /**
     * 移除指定标签的所有回调
     * @param tag 标签名
     * @returns 移除的回调数量
     */
    removeByTag(tag: string): number;
    /**
     * 广播 - 调用所有已注册的回调
     * @param args 传递给回调的参数
     */
    broadcast(...args: Parameters<T>): void;
    /**
     * 广播并收集返回值
     * 对于有返回值的回调场景，收集所有回调的返回值
     * @param args 传递给回调的参数
     * @returns 所有回调的返回值数组
     */
    broadcastWithResults(...args: Parameters<T>): ReturnType<T>[];
    /**
     * 条件广播 - 遇到第一个返回 false/falsy 的回调时中断
     * @param args 传递给回调的参数
     * @returns 是否所有回调都返回 truthy
     */
    broadcastUntilFalse(...args: Parameters<T>): boolean;
    /**
     * 移除所有回调
     */
    clear(): void;
    /**
     * 清理委托（释放所有资源）
     */
    dispose(): void;
    /**
     * 获取所有已注册回调的调试信息
     */
    getDebugInfo(): string[];
    toString(): string;
    private _sortByPriority;
    private _processPendingRemovals;
}
