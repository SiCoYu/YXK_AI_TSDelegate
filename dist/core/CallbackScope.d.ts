/**
 * ============================================================================
 * PuerTS Type-Safe Delegate System - CallbackScope (回调作用域)
 * ============================================================================
 *
 * 提供自动化的回调生命周期管理，将回调的注册/注销绑定到一个作用域。
 * 当作用域销毁时，自动清理所有通过该作用域注册的回调。
 *
 * 适用于游戏对象、UI组件、系统模块等有明确生命周期的场景。
 */
import { AnyCallback } from './DelegateTypes';
import { DelegateHandle } from './DelegateHandle';
import { EventMap, ICallbackOptions } from './CallbackManager';
/**
 * 回调作用域 - 自动管理回调生命周期
 *
 * @template TEvents 事件映射类型
 *
 * @example
 * ```typescript
 * class EnemyController {
 *     private scope: CallbackScope<GameEvents>;
 *
 *     constructor() {
 *         this.scope = new CallbackScope<GameEvents>('EnemyController');
 *
 *         // 通过 scope 注册的回调会自动被追踪
 *         this.scope.on('battle:start', (enemyId) => {
 *             this.onBattleStart(enemyId);
 *         });
 *
 *         this.scope.on('player:levelUp', (level, name) => {
 *             this.adjustDifficulty(level);
 *         });
 *     }
 *
 *     dispose() {
 *         // 一键清理所有注册的回调
 *         this.scope.dispose();
 *     }
 * }
 * ```
 */
export declare class CallbackScope<TEvents extends {
    [K in keyof TEvents]: AnyCallback;
} = EventMap> {
    private _manager;
    private _handles;
    private _scopeName;
    private _isDisposed;
    /**
     * @param scopeName    作用域名称（用于调试）
     * @param managerName  关联的 CallbackManager 实例名
     */
    constructor(scopeName?: string, managerName?: string);
    /** 作用域名称 */
    get name(): string;
    /** 是否已销毁 */
    get isDisposed(): boolean;
    /** 已注册的回调总数 */
    get handleCount(): number;
    /**
     * 注册事件回调（通过作用域追踪）
     * @param event    事件名称
     * @param callback 回调函数
     * @param options  可选配置
     * @returns 委托句柄
     */
    on<K extends keyof TEvents & string>(event: K, callback: TEvents[K], options?: ICallbackOptions): DelegateHandle;
    /**
     * 注册一次性事件回调
     * @param event    事件名称
     * @param callback 回调函数
     * @param options  可选配置
     * @returns 委托句柄
     */
    once<K extends keyof TEvents & string>(event: K, callback: TEvents[K], options?: Omit<ICallbackOptions, 'once'>): DelegateHandle;
    /**
     * 注销指定事件的指定回调
     * @param event  事件名称
     * @param handle 委托句柄
     */
    off<K extends keyof TEvents & string>(event: K, handle: DelegateHandle): void;
    /**
     * 注销指定事件的所有回调（仅限此作用域注册的）
     * @param event 事件名称
     */
    offAll<K extends keyof TEvents & string>(event: K): void;
    /**
     * 触发事件（快捷方法，等同于直接调用 manager.emit）
     * @param event 事件名称
     * @param args  事件参数
     */
    emit<K extends keyof TEvents & string>(event: K, ...args: Parameters<TEvents[K]>): void;
    /**
     * 获取此作用域注册的所有事件名称
     */
    getRegisteredEvents(): string[];
    /**
     * 销毁作用域 - 自动清理所有通过此作用域注册的回调
     */
    dispose(): void;
    toString(): string;
    private _trackHandle;
    private _untrackHandle;
    private _checkDisposed;
}
