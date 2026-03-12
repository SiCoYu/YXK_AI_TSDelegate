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
import { CallbackManager, EventMap, ICallbackOptions } from './CallbackManager';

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
export class CallbackScope<TEvents extends { [K in keyof TEvents]: AnyCallback } = EventMap> {
    private _manager: CallbackManager<TEvents>;
    private _handles: Map<string, DelegateHandle[]> = new Map();
    private _scopeName: string;
    private _isDisposed: boolean = false;

    /**
     * @param scopeName    作用域名称（用于调试）
     * @param managerName  关联的 CallbackManager 实例名
     */
    constructor(scopeName: string = 'Scope', managerName: string = 'default') {
        this._scopeName = scopeName;
        this._manager = CallbackManager.getInstance<TEvents>(managerName);
    }

    /** 作用域名称 */
    public get name(): string {
        return this._scopeName;
    }

    /** 是否已销毁 */
    public get isDisposed(): boolean {
        return this._isDisposed;
    }

    /** 已注册的回调总数 */
    public get handleCount(): number {
        let count = 0;
        for (const handles of this._handles.values()) {
            count += handles.length;
        }
        return count;
    }

    /**
     * 注册事件回调（通过作用域追踪）
     * @param event    事件名称
     * @param callback 回调函数
     * @param options  可选配置
     * @returns 委托句柄
     */
    public on<K extends keyof TEvents & string>(
        event: K,
        callback: TEvents[K],
        options: ICallbackOptions = {},
    ): DelegateHandle {
        this._checkDisposed();

        // 自动设置 tag 为作用域名称（若未指定）
        const finalOptions: ICallbackOptions = {
            ...options,
            tag: options.tag ?? this._scopeName,
        };

        const handle = this._manager.on(event, callback, finalOptions);
        this._trackHandle(event, handle);
        return handle;
    }

    /**
     * 注册一次性事件回调
     * @param event    事件名称
     * @param callback 回调函数
     * @param options  可选配置
     * @returns 委托句柄
     */
    public once<K extends keyof TEvents & string>(
        event: K,
        callback: TEvents[K],
        options: Omit<ICallbackOptions, 'once'> = {},
    ): DelegateHandle {
        this._checkDisposed();
        const finalOptions: ICallbackOptions = {
            ...options,
            tag: options.tag ?? this._scopeName,
            once: true,
        };
        const handle = this._manager.on(event, callback, finalOptions);
        this._trackHandle(event, handle);
        return handle;
    }

    /**
     * 注销指定事件的指定回调
     * @param event  事件名称
     * @param handle 委托句柄
     */
    public off<K extends keyof TEvents & string>(
        event: K,
        handle: DelegateHandle,
    ): void {
        this._manager.off(event, handle);
        this._untrackHandle(event, handle);
    }

    /**
     * 注销指定事件的所有回调（仅限此作用域注册的）
     * @param event 事件名称
     */
    public offAll<K extends keyof TEvents & string>(event: K): void {
        const handles = this._handles.get(event);
        if (handles) {
            for (const handle of handles) {
                this._manager.off(event, handle);
            }
            this._handles.delete(event);
        }
    }

    /**
     * 触发事件（快捷方法，等同于直接调用 manager.emit）
     * @param event 事件名称
     * @param args  事件参数
     */
    public emit<K extends keyof TEvents & string>(
        event: K,
        ...args: Parameters<TEvents[K]>
    ): void {
        this._manager.emit(event, ...args);
    }

    /**
     * 获取此作用域注册的所有事件名称
     */
    public getRegisteredEvents(): string[] {
        const events: string[] = [];
        for (const [event, handles] of this._handles) {
            if (handles.length > 0) {
                events.push(event);
            }
        }
        return events;
    }

    /**
     * 销毁作用域 - 自动清理所有通过此作用域注册的回调
     */
    public dispose(): void {
        if (this._isDisposed) return;

        for (const [event, handles] of this._handles) {
            for (const handle of handles) {
                this._manager.off(event as any, handle);
            }
        }

        this._handles.clear();
        this._isDisposed = true;
    }

    public toString(): string {
        return `CallbackScope[${this._scopeName}](${this.handleCount} handles, disposed=${this._isDisposed})`;
    }

    // ======================== 私有方法 ========================

    private _trackHandle(event: string, handle: DelegateHandle): void {
        if (!this._handles.has(event)) {
            this._handles.set(event, []);
        }
        this._handles.get(event)!.push(handle);
    }

    private _untrackHandle(event: string, handle: DelegateHandle): void {
        const handles = this._handles.get(event);
        if (handles) {
            const index = handles.findIndex(h => h.id === handle.id);
            if (index !== -1) {
                handles.splice(index, 1);
            }
        }
    }

    private _checkDisposed(): void {
        if (this._isDisposed) {
            throw new Error(`[${this._scopeName}] 作用域已销毁，无法注册新回调。`);
        }
    }
}
