/**
 * ============================================================================
 * PuerTS Type-Safe Delegate System - Delegate Handle
 * ============================================================================
 *
 * DelegateHandle 用于唯一标识一个已注册的回调，支持安全的注销操作。
 * 类似于 Unreal Engine 的 FDelegateHandle 概念。
 */
/**
 * 委托句柄 - 唯一标识一个已注册的回调
 *
 * @example
 * ```typescript
 * const handle = delegate.add(myCallback);
 * // ... 稍后注销
 * delegate.removeByHandle(handle);
 * ```
 */
export declare class DelegateHandle {
    /** 句柄唯一ID */
    readonly id: number;
    /** 句柄是否有效 */
    private _isValid;
    constructor();
    /** 句柄是否仍然有效 */
    get isValid(): boolean;
    /** 使句柄失效 */
    invalidate(): void;
    /** 重置全局计数器（仅用于测试） */
    static resetCounter(): void;
    toString(): string;
}
