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
import { AnyCallback } from './DelegateTypes';
import { DelegateHandle } from './DelegateHandle';
import { IMulticastDelegateOptions } from './MulticastDelegate';
/**
 * 事件映射类型 - 用户通过此接口声明所有事件及其回调签名
 *
 * @example
 * ```typescript
 * // 声明游戏事件
 * interface GameEvents {
 *     'player:damage': (damage: number, source: string) => void;
 *     'player:death': (playerName: string) => void;
 *     'item:pickup': (itemId: number, count: number) => void;
 *     'game:score:change': (newScore: number, oldScore: number) => void;
 * }
 *
 * const manager = CallbackManager.getInstance<GameEvents>();
 * ```
 */
/**
 * 事件映射基础约束 - 支持 interface 和 type 声明
 * 使用 F-bounded polymorphism 避免 interface 缺少索引签名的问题
 */
export type EventMap = {};
/**
 * 回调注册选项
 */
export interface ICallbackOptions {
    /** 回调绑定到的 this 上下文 */
    context?: any;
    /** 优先级 */
    priority?: number;
    /** 调试标签 */
    tag?: string;
    /** 是否只触发一次 */
    once?: boolean;
}
/**
 * 回调管理器统计信息
 */
export interface IManagerStats {
    /** 已注册的事件类型数量 */
    eventCount: number;
    /** 总回调数量 */
    totalListeners: number;
    /** 每个事件的回调数量 */
    listenersByEvent: Record<string, number>;
}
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
export declare class CallbackManager<TEvents extends {
    [K in keyof TEvents]: AnyCallback;
} = EventMap> {
    private static _instances;
    private _delegates;
    private _defaultOptions;
    private _instanceName;
    private constructor();
    /**
     * 获取全局单例实例
     * @param instanceName 实例名称（支持多个独立的管理器实例）
     * @param defaultOptions 默认配置
     */
    static getInstance<T extends {
        [K in keyof T]: AnyCallback;
    } = EventMap>(instanceName?: string, defaultOptions?: IMulticastDelegateOptions): CallbackManager<T>;
    /**
     * 销毁指定实例
     * @param instanceName 实例名称
     */
    static destroyInstance(instanceName?: string): void;
    /**
     * 销毁所有实例
     */
    static destroyAll(): void;
    /**
     * 注册事件回调
     * @param event    事件名称
     * @param callback 回调函数（类型自动推导）
     * @param options  可选配置
     * @returns 委托句柄
     */
    on<K extends keyof TEvents & string>(event: K, callback: TEvents[K], options?: ICallbackOptions): DelegateHandle;
    /**
     * 注册一次性事件回调（触发一次后自动移除）
     * @param event    事件名称
     * @param callback 回调函数
     * @param options  可选配置
     * @returns 委托句柄
     */
    once<K extends keyof TEvents & string>(event: K, callback: TEvents[K], options?: Omit<ICallbackOptions, 'once'>): DelegateHandle;
    /**
     * 通过句柄注销回调
     * @param event  事件名称
     * @param handle 注册时返回的句柄
     */
    off<K extends keyof TEvents & string>(event: K, handle: DelegateHandle): boolean;
    /**
     * 通过回调函数引用注销
     * @param event    事件名称
     * @param callback 要注销的回调函数
     */
    offByCallback<K extends keyof TEvents & string>(event: K, callback: TEvents[K]): boolean;
    /**
     * 移除指定事件的所有回调
     * @param event 事件名称
     */
    offAll<K extends keyof TEvents & string>(event: K): void;
    /**
     * 移除指定上下文对象注册的所有回调（跨所有事件）
     * 适用于对象销毁时批量清理
     * @param context 上下文对象
     * @returns 总共移除的回调数量
     */
    offByContext(context: any): number;
    /**
     * 移除指定标签的所有回调（跨所有事件）
     * 适用于按模块/系统批量清理
     * @param tag 标签名
     * @returns 总共移除的回调数量
     */
    offByTag(tag: string): number;
    /**
     * 触发事件（同步广播）
     * @param event 事件名称
     * @param args  事件参数（类型自动推导）
     */
    emit<K extends keyof TEvents & string>(event: K, ...args: Parameters<TEvents[K]>): void;
    /**
     * 触发事件并收集返回值
     * @param event 事件名称
     * @param args  事件参数
     * @returns 所有回调的返回值数组
     */
    emitWithResults<K extends keyof TEvents & string>(event: K, ...args: Parameters<TEvents[K]>): ReturnType<TEvents[K]>[];
    /**
     * 触发事件，遇到第一个返回 falsy 的回调时中断
     * @param event 事件名称
     * @param args  事件参数
     * @returns 是否所有回调都返回 truthy
     */
    emitUntilFalse<K extends keyof TEvents & string>(event: K, ...args: Parameters<TEvents[K]>): boolean;
    /**
     * 检查指定事件是否有已注册的回调
     * @param event 事件名称
     */
    has<K extends keyof TEvents & string>(event: K): boolean;
    /**
     * 获取指定事件的回调数量
     * @param event 事件名称
     */
    listenerCount<K extends keyof TEvents & string>(event: K): number;
    /**
     * 获取所有已注册的事件名称列表
     */
    eventNames(): string[];
    /**
     * 获取统计信息
     */
    getStats(): IManagerStats;
    /**
     * 获取详细的调试信息
     */
    getDebugInfo(): string;
    /**
     * 清除所有事件的所有回调
     */
    clear(): void;
    /**
     * 释放管理器资源
     */
    dispose(): void;
    private _getOrCreateDelegate;
}
