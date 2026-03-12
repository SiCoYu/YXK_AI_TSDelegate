/**
 * ============================================================================
 * PuerTS Type-Safe Delegate System - Delegate Handle
 * ============================================================================
 * 
 * DelegateHandle 用于唯一标识一个已注册的回调，支持安全的注销操作。
 * 类似于 Unreal Engine 的 FDelegateHandle 概念。
 */

let _handleCounter = 0;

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
export class DelegateHandle {
    /** 句柄唯一ID */
    public readonly id: number;
    /** 句柄是否有效 */
    private _isValid: boolean = true;

    constructor() {
        this.id = ++_handleCounter;
    }

    /** 句柄是否仍然有效 */
    public get isValid(): boolean {
        return this._isValid;
    }

    /** 使句柄失效 */
    public invalidate(): void {
        this._isValid = false;
    }

    /** 重置全局计数器（仅用于测试） */
    public static resetCounter(): void {
        _handleCounter = 0;
    }

    public toString(): string {
        return `DelegateHandle(${this.id}, valid=${this._isValid})`;
    }
}
