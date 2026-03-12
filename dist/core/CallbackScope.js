"use strict";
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.CallbackScope = void 0;
const CallbackManager_1 = require("./CallbackManager");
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
class CallbackScope {
    /**
     * @param scopeName    作用域名称（用于调试）
     * @param managerName  关联的 CallbackManager 实例名
     */
    constructor(scopeName = 'Scope', managerName = 'default') {
        this._handles = new Map();
        this._isDisposed = false;
        this._scopeName = scopeName;
        this._manager = CallbackManager_1.CallbackManager.getInstance(managerName);
    }
    /** 作用域名称 */
    get name() {
        return this._scopeName;
    }
    /** 是否已销毁 */
    get isDisposed() {
        return this._isDisposed;
    }
    /** 已注册的回调总数 */
    get handleCount() {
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
    on(event, callback, options = {}) {
        var _a;
        this._checkDisposed();
        // 自动设置 tag 为作用域名称（若未指定）
        const finalOptions = {
            ...options,
            tag: (_a = options.tag) !== null && _a !== void 0 ? _a : this._scopeName,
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
    once(event, callback, options = {}) {
        var _a;
        this._checkDisposed();
        const finalOptions = {
            ...options,
            tag: (_a = options.tag) !== null && _a !== void 0 ? _a : this._scopeName,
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
    off(event, handle) {
        this._manager.off(event, handle);
        this._untrackHandle(event, handle);
    }
    /**
     * 注销指定事件的所有回调（仅限此作用域注册的）
     * @param event 事件名称
     */
    offAll(event) {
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
    emit(event, ...args) {
        this._manager.emit(event, ...args);
    }
    /**
     * 获取此作用域注册的所有事件名称
     */
    getRegisteredEvents() {
        const events = [];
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
    dispose() {
        if (this._isDisposed)
            return;
        for (const [event, handles] of this._handles) {
            for (const handle of handles) {
                this._manager.off(event, handle);
            }
        }
        this._handles.clear();
        this._isDisposed = true;
    }
    toString() {
        return `CallbackScope[${this._scopeName}](${this.handleCount} handles, disposed=${this._isDisposed})`;
    }
    // ======================== 私有方法 ========================
    _trackHandle(event, handle) {
        if (!this._handles.has(event)) {
            this._handles.set(event, []);
        }
        this._handles.get(event).push(handle);
    }
    _untrackHandle(event, handle) {
        const handles = this._handles.get(event);
        if (handles) {
            const index = handles.findIndex(h => h.id === handle.id);
            if (index !== -1) {
                handles.splice(index, 1);
            }
        }
    }
    _checkDisposed() {
        if (this._isDisposed) {
            throw new Error(`[${this._scopeName}] 作用域已销毁，无法注册新回调。`);
        }
    }
}
exports.CallbackScope = CallbackScope;
//# sourceMappingURL=CallbackScope.js.map