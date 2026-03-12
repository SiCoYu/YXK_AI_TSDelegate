/**
 * ============================================================================
 * PuerTS Type-Safe Delegate System - Decorators (装饰器)
 * ============================================================================
 *
 * 提供基于装饰器的回调注册/自动清理功能（需要开启 experimentalDecorators）。
 * 适用于 PuerTS 中的组件类，实现声明式的事件绑定。
 */
import { AnyCallback } from '../core/DelegateTypes';
import { EventMap, ICallbackOptions } from '../core/CallbackManager';
/**
 * @Listen 装饰器 - 声明式事件监听
 *
 * 将类方法标记为事件监听器。需配合 `bindListeners` / `unbindListeners` 使用。
 *
 * @param event       事件名称
 * @param options     可选配置
 * @param managerName CallbackManager 实例名
 *
 * @example
 * ```typescript
 * class BattleSystem {
 *     @Listen<GameEvents>('player:damage')
 *     private onPlayerDamage(damage: number, source: string): void {
 *         console.log(`Player took ${damage} damage from ${source}`);
 *     }
 *
 *     @Listen<GameEvents>('battle:end', { priority: 100 })
 *     private onBattleEnd(result: 'win' | 'lose'): void {
 *         console.log(`Battle ended: ${result}`);
 *     }
 *
 *     init() {
 *         bindListeners(this); // 注册所有 @Listen 标记的方法
 *     }
 *
 *     dispose() {
 *         unbindListeners(this); // 注销所有 @Listen 标记的方法
 *     }
 * }
 * ```
 */
export declare function Listen<TEvents extends {
    [K in keyof TEvents]: AnyCallback;
} = EventMap>(event: keyof TEvents & string, options?: ICallbackOptions, managerName?: string): MethodDecorator;
/**
 * 绑定对象上所有 @Listen 装饰器标记的方法到 CallbackManager
 *
 * @param instance 要绑定的对象实例
 */
export declare function bindListeners(instance: object): void;
/**
 * 解绑对象上所有 @Listen 装饰器注册的回调
 *
 * @param instance 要解绑的对象实例
 */
export declare function unbindListeners(instance: object): void;
/**
 * @AutoDispose 类装饰器 - 自动在 dispose/destroy/onDestroy 方法中清理回调
 *
 * 拦截类的销毁方法，在其执行前自动调用 unbindListeners。
 *
 * @param disposeMethodName 销毁方法名（默认尝试 'dispose' | 'destroy' | 'onDestroy'）
 *
 * @example
 * ```typescript
 * @AutoDispose()
 * class UIPanel {
 *     @Listen<UIEvents>('btn:click')
 *     private onBtnClick(btnId: string): void { ... }
 *
 *     dispose(): void {
 *         // unbindListeners 会在此方法之前自动调用
 *     }
 * }
 * ```
 */
export declare function AutoDispose(disposeMethodName?: string): ClassDecorator;
