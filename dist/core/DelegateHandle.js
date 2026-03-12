"use strict";
/**
 * ============================================================================
 * PuerTS Type-Safe Delegate System - Delegate Handle
 * ============================================================================
 *
 * DelegateHandle 用于唯一标识一个已注册的回调，支持安全的注销操作。
 * 类似于 Unreal Engine 的 FDelegateHandle 概念。
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.DelegateHandle = void 0;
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
class DelegateHandle {
    constructor() {
        /** 句柄是否有效 */
        this._isValid = true;
        this.id = ++_handleCounter;
    }
    /** 句柄是否仍然有效 */
    get isValid() {
        return this._isValid;
    }
    /** 使句柄失效 */
    invalidate() {
        this._isValid = false;
    }
    /** 重置全局计数器（仅用于测试） */
    static resetCounter() {
        _handleCounter = 0;
    }
    toString() {
        return `DelegateHandle(${this.id}, valid=${this._isValid})`;
    }
}
exports.DelegateHandle = DelegateHandle;
//# sourceMappingURL=DelegateHandle.js.map