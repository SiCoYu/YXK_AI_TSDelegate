/**
 * ============================================================================
 * PuerTS Type-Safe Delegate System - Delegate (单播委托)
 * ============================================================================
 * 
 * Delegate<T> 是类型安全的单播委托，绑定单个回调函数。
 * 支持绑定、解绑、调用，以及绑定到对象方法（自动绑定 this）。
 * 
 * 类似于 C# 的 delegate 或 Unreal Engine 的 FDelegate。
 */

import { AnyCallback } from './DelegateTypes';
import { DelegateHandle } from './DelegateHandle';

/**
 * 回调条目 - 内部使用，存储回调及其上下文
 */
export interface ICallbackEntry<T extends AnyCallback> {
    /** 回调函数 */
    callback: T;
    /** 回调绑定的this上下文 */
    context: any;
    /** 委托句柄 */
    handle: DelegateHandle;
    /** 是否为一次性回调（调用后自动移除） */
    once: boolean;
    /** 调试标签 */
    tag?: string;
}

/**
 * 单播委托 - 仅绑定一个回调
 * 
 * @template T 回调函数签名类型
 * 
 * @example
 * ```typescript
 * // 定义委托
 * const onDamage = new Delegate<Action2<number, string>>();
 * 
 * // 绑定回调
 * onDamage.bind((damage, source) => {
 *     console.log(`Received ${damage} damage from ${source}`);
 * });
 * 
 * // 调用
 * onDamage.execute(100, 'enemy');
 * 
 * // 解绑
 * onDamage.unbind();
 * ```
 */
export class Delegate<T extends AnyCallback = AnyCallback> {
    private _entry: ICallbackEntry<T> | null = null;
    private _name: string;

    /**
     * @param name 委托名称（用于调试）
     */
    constructor(name: string = 'Delegate') {
        this._name = name;
    }

    /** 委托名称 */
    public get name(): string {
        return this._name;
    }

    /** 是否已绑定回调 */
    public get isBound(): boolean {
        return this._entry !== null;
    }

    /**
     * 绑定回调函数
     * @param callback 回调函数
     * @param context  可选的 this 上下文
     * @param tag      可选的调试标签
     * @returns 委托句柄，用于后续解绑
     */
    public bind(callback: T, context?: any, tag?: string): DelegateHandle {
        if (this._entry) {
            console.warn(`[${this._name}] 覆盖已有绑定。如需多播请使用 MulticastDelegate。`);
            this._entry.handle.invalidate();
        }

        const handle = new DelegateHandle();
        this._entry = {
            callback: context ? callback.bind(context) as T : callback,
            context: context ?? null,
            handle,
            once: false,
            tag,
        };

        return handle;
    }

    /**
     * 绑定一次性回调（执行一次后自动解绑）
     * @param callback 回调函数
     * @param context  可选的 this 上下文
     * @param tag      可选的调试标签
     * @returns 委托句柄
     */
    public bindOnce(callback: T, context?: any, tag?: string): DelegateHandle {
        const handle = this.bind(callback, context, tag);
        if (this._entry) {
            this._entry.once = true;
        }
        return handle;
    }

    /**
     * 解绑当前回调
     */
    public unbind(): void {
        if (this._entry) {
            this._entry.handle.invalidate();
            this._entry = null;
        }
    }

    /**
     * 执行委托（调用绑定的回调）
     * @param args 传递给回调的参数
     * @returns 回调的返回值，若未绑定则返回 undefined
     */
    public execute(...args: Parameters<T>): ReturnType<T> | undefined {
        if (!this._entry) {
            return undefined;
        }

        const entry = this._entry;
        if (entry.once) {
            this._entry = null;
            entry.handle.invalidate();
        }

        try {
            return entry.callback(...args) as ReturnType<T>;
        } catch (error) {
            console.error(`[${this._name}] 执行回调时发生错误:`, error);
            return undefined;
        }
    }

    /**
     * 安全执行 - 仅在已绑定时执行
     * @param args 传递给回调的参数
     * @returns 回调的返回值，若未绑定则返回 undefined
     */
    public executeIfBound(...args: Parameters<T>): ReturnType<T> | undefined {
        if (this.isBound) {
            return this.execute(...args);
        }
        return undefined;
    }

    /**
     * 清理委托
     */
    public dispose(): void {
        this.unbind();
    }

    public toString(): string {
        const boundInfo = this._entry
            ? `bound${this._entry.tag ? '(' + this._entry.tag + ')' : ''}`
            : 'unbound';
        return `Delegate[${this._name}](${boundInfo})`;
    }
}
