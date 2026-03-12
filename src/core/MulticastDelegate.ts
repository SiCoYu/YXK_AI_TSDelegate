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
import { ICallbackEntry } from './Delegate';

/**
 * 优先级定义
 */
export enum DelegatePriority {
    /** 最低优先级 */
    Lowest = -1000,
    /** 低优先级 */
    Low = -100,
    /** 正常优先级（默认） */
    Normal = 0,
    /** 高优先级 */
    High = 100,
    /** 最高优先级 */
    Highest = 1000,
}

/**
 * 扩展回调条目（支持优先级）
 */
interface IMulticastEntry<T extends AnyCallback> extends ICallbackEntry<T> {
    /** 优先级（数值越大越先执行） */
    priority: number;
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
export class MulticastDelegate<T extends AnyCallback = AnyCallback> {
    private _entries: IMulticastEntry<T>[] = [];
    private _name: string;
    private _allowDuplicates: boolean;
    private _maxListeners: number;
    private _usePriority: boolean;
    private _isBroadcasting: boolean = false;
    private _pendingRemovals: DelegateHandle[] = [];

    constructor(options: IMulticastDelegateOptions = {}) {
        this._name = options.name ?? 'MulticastDelegate';
        this._allowDuplicates = options.allowDuplicates ?? false;
        this._maxListeners = options.maxListeners ?? 0;
        this._usePriority = options.usePriority ?? false;
    }

    /** 委托名称 */
    public get name(): string {
        return this._name;
    }

    /** 已注册的回调数量 */
    public get count(): number {
        return this._entries.length;
    }

    /** 是否有已注册的回调 */
    public get isBound(): boolean {
        return this._entries.length > 0;
    }

    /**
     * 添加回调
     * @param callback 回调函数
     * @param context  可选的 this 上下文
     * @param priority 优先级（默认 Normal）
     * @param tag      可选的调试标签
     * @returns 委托句柄
     */
    public add(
        callback: T,
        context?: any,
        priority: number = DelegatePriority.Normal,
        tag?: string,
    ): DelegateHandle {
        // 检查重复
        if (!this._allowDuplicates) {
            const existing = this._entries.find(
                e => e.callback === callback || (e.context === context && e.tag === tag && tag !== undefined)
            );
            if (existing) {
                console.warn(`[${this._name}] 已存在相同回调，忽略重复注册。`);
                return existing.handle;
            }
        }

        // 检查最大数量限制
        if (this._maxListeners > 0 && this._entries.length >= this._maxListeners) {
            console.warn(`[${this._name}] 已达到最大监听器数量 ${this._maxListeners}，无法添加更多。`);
            return new DelegateHandle();
        }

        const handle = new DelegateHandle();
        const entry: IMulticastEntry<T> = {
            callback: context ? callback.bind(context) as T : callback,
            context: context ?? null,
            handle,
            once: false,
            priority,
            tag,
        };

        this._entries.push(entry);

        if (this._usePriority) {
            this._sortByPriority();
        }

        return handle;
    }

    /**
     * 添加一次性回调（触发一次后自动移除）
     * @param callback 回调函数
     * @param context  可选的 this 上下文
     * @param priority 优先级（默认 Normal）
     * @param tag      可选的调试标签
     * @returns 委托句柄
     */
    public addOnce(
        callback: T,
        context?: any,
        priority: number = DelegatePriority.Normal,
        tag?: string,
    ): DelegateHandle {
        const handle = this.add(callback, context, priority, tag);
        const entry = this._entries.find(e => e.handle === handle);
        if (entry) {
            entry.once = true;
        }
        return handle;
    }

    /**
     * 通过句柄移除回调
     * @param handle 注册时返回的委托句柄
     * @returns 是否成功移除
     */
    public removeByHandle(handle: DelegateHandle): boolean {
        if (this._isBroadcasting) {
            // 在广播期间延迟移除，避免迭代中修改数组
            this._pendingRemovals.push(handle);
            return true;
        }

        const index = this._entries.findIndex(e => e.handle === handle);
        if (index !== -1) {
            this._entries[index].handle.invalidate();
            this._entries.splice(index, 1);
            return true;
        }
        return false;
    }

    /**
     * 通过回调函数引用移除
     * @param callback 要移除的回调函数
     * @returns 是否成功移除
     */
    public remove(callback: T): boolean {
        const index = this._entries.findIndex(e => e.callback === callback);
        if (index !== -1) {
            if (this._isBroadcasting) {
                this._pendingRemovals.push(this._entries[index].handle);
                return true;
            }
            this._entries[index].handle.invalidate();
            this._entries.splice(index, 1);
            return true;
        }
        return false;
    }

    /**
     * 移除指定上下文的所有回调
     * @param context 要移除的上下文对象
     * @returns 移除的回调数量
     */
    public removeByContext(context: any): number {
        const toRemove = this._entries.filter(e => e.context === context);
        toRemove.forEach(e => {
            e.handle.invalidate();
            if (this._isBroadcasting) {
                this._pendingRemovals.push(e.handle);
            }
        });

        if (!this._isBroadcasting) {
            this._entries = this._entries.filter(e => e.context !== context);
        }

        return toRemove.length;
    }

    /**
     * 移除指定标签的所有回调
     * @param tag 标签名
     * @returns 移除的回调数量
     */
    public removeByTag(tag: string): number {
        const toRemove = this._entries.filter(e => e.tag === tag);
        toRemove.forEach(e => {
            e.handle.invalidate();
            if (this._isBroadcasting) {
                this._pendingRemovals.push(e.handle);
            }
        });

        if (!this._isBroadcasting) {
            this._entries = this._entries.filter(e => e.tag !== tag);
        }

        return toRemove.length;
    }

    /**
     * 广播 - 调用所有已注册的回调
     * @param args 传递给回调的参数
     */
    public broadcast(...args: Parameters<T>): void {
        if (this._entries.length === 0) return;

        this._isBroadcasting = true;
        const onceHandles: DelegateHandle[] = [];

        try {
            for (const entry of this._entries) {
                if (!entry.handle.isValid) continue;

                try {
                    entry.callback(...args);
                } catch (error) {
                    console.error(
                        `[${this._name}] 回调执行错误${entry.tag ? '(' + entry.tag + ')' : ''}:`,
                        error,
                    );
                }

                if (entry.once) {
                    onceHandles.push(entry.handle);
                }
            }
        } finally {
            this._isBroadcasting = false;

            // 处理一次性回调的移除
            for (const handle of onceHandles) {
                this.removeByHandle(handle);
            }

            // 处理延迟的移除操作
            this._processPendingRemovals();
        }
    }

    /**
     * 广播并收集返回值
     * 对于有返回值的回调场景，收集所有回调的返回值
     * @param args 传递给回调的参数
     * @returns 所有回调的返回值数组
     */
    public broadcastWithResults(...args: Parameters<T>): ReturnType<T>[] {
        if (this._entries.length === 0) return [];

        const results: ReturnType<T>[] = [];
        this._isBroadcasting = true;
        const onceHandles: DelegateHandle[] = [];

        try {
            for (const entry of this._entries) {
                if (!entry.handle.isValid) continue;

                try {
                    const result = entry.callback(...args) as ReturnType<T>;
                    results.push(result);
                } catch (error) {
                    console.error(
                        `[${this._name}] 回调执行错误${entry.tag ? '(' + entry.tag + ')' : ''}:`,
                        error,
                    );
                }

                if (entry.once) {
                    onceHandles.push(entry.handle);
                }
            }
        } finally {
            this._isBroadcasting = false;
            for (const handle of onceHandles) {
                this.removeByHandle(handle);
            }
            this._processPendingRemovals();
        }

        return results;
    }

    /**
     * 条件广播 - 遇到第一个返回 false/falsy 的回调时中断
     * @param args 传递给回调的参数
     * @returns 是否所有回调都返回 truthy
     */
    public broadcastUntilFalse(...args: Parameters<T>): boolean {
        if (this._entries.length === 0) return true;

        this._isBroadcasting = true;
        let allPassed = true;

        try {
            for (const entry of this._entries) {
                if (!entry.handle.isValid) continue;

                try {
                    const result = entry.callback(...args);
                    if (!result) {
                        allPassed = false;
                        break;
                    }
                } catch (error) {
                    console.error(
                        `[${this._name}] 回调执行错误${entry.tag ? '(' + entry.tag + ')' : ''}:`,
                        error,
                    );
                    allPassed = false;
                    break;
                }
            }
        } finally {
            this._isBroadcasting = false;
            this._processPendingRemovals();
        }

        return allPassed;
    }

    /**
     * 移除所有回调
     */
    public clear(): void {
        for (const entry of this._entries) {
            entry.handle.invalidate();
        }
        this._entries = [];
        this._pendingRemovals = [];
    }

    /**
     * 清理委托（释放所有资源）
     */
    public dispose(): void {
        this.clear();
    }

    /**
     * 获取所有已注册回调的调试信息
     */
    public getDebugInfo(): string[] {
        return this._entries.map(e => {
            const parts = [
                `handle=${e.handle.id}`,
                `valid=${e.handle.isValid}`,
                `once=${e.once}`,
                `priority=${e.priority}`,
            ];
            if (e.tag) parts.push(`tag="${e.tag}"`);
            return parts.join(', ');
        });
    }

    public toString(): string {
        return `MulticastDelegate[${this._name}](${this._entries.length} listeners)`;
    }

    // ======================== 私有方法 ========================

    private _sortByPriority(): void {
        this._entries.sort((a, b) => b.priority - a.priority);
    }

    private _processPendingRemovals(): void {
        if (this._pendingRemovals.length === 0) return;

        for (const handle of this._pendingRemovals) {
            const index = this._entries.findIndex(e => e.handle === handle);
            if (index !== -1) {
                this._entries[index].handle.invalidate();
                this._entries.splice(index, 1);
            }
        }

        this._pendingRemovals = [];
    }
}
