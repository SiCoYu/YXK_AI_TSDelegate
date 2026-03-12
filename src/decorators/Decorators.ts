/**
 * ============================================================================
 * PuerTS Type-Safe Delegate System - Decorators (装饰器)
 * ============================================================================
 * 
 * 提供基于装饰器的回调注册/自动清理功能（需要开启 experimentalDecorators）。
 * 适用于 PuerTS 中的组件类，实现声明式的事件绑定。
 */

import { AnyCallback } from '../core/DelegateTypes';
import { CallbackManager, EventMap, ICallbackOptions } from '../core/CallbackManager';
import { DelegateHandle } from '../core/DelegateHandle';

// 存储装饰器元数据的 WeakMap
const LISTENER_METADATA = new WeakMap<object, IListenerMeta[]>();

interface IListenerMeta {
    event: string;
    methodName: string;
    options: ICallbackOptions;
    managerName: string;
}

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
export function Listen<TEvents extends { [K in keyof TEvents]: AnyCallback } = EventMap>(
    event: keyof TEvents & string,
    options: ICallbackOptions = {},
    managerName: string = 'default',
): MethodDecorator {
    return function (
        target: Object,
        propertyKey: string | symbol,
        _descriptor: TypedPropertyDescriptor<any>,
    ): void {
        const constructor = target.constructor;
        let metadata = LISTENER_METADATA.get(constructor);
        if (!metadata) {
            metadata = [];
            LISTENER_METADATA.set(constructor, metadata);
        }

        metadata.push({
            event: event as string,
            methodName: propertyKey as string,
            options,
            managerName,
        });
    };
}

// 存储已绑定的句柄
const BOUND_HANDLES = new WeakMap<object, Map<string, DelegateHandle>>();

/**
 * 绑定对象上所有 @Listen 装饰器标记的方法到 CallbackManager
 * 
 * @param instance 要绑定的对象实例
 */
export function bindListeners(instance: object): void {
    const constructor = instance.constructor;
    const metadata = LISTENER_METADATA.get(constructor);
    if (!metadata || metadata.length === 0) return;

    let handles = BOUND_HANDLES.get(instance);
    if (!handles) {
        handles = new Map();
        BOUND_HANDLES.set(instance, handles);
    }

    for (const meta of metadata) {
        const method = (instance as any)[meta.methodName];
        if (typeof method !== 'function') {
            console.warn(`[Listen] ${constructor.name}.${meta.methodName} 不是一个函数，跳过绑定。`);
            continue;
        }

        const manager = CallbackManager.getInstance(meta.managerName) as any;
        const handle = manager.on(meta.event, method.bind(instance), {
            ...meta.options,
            context: instance,
            tag: meta.options.tag ?? constructor.name,
        });

        const key = `${meta.event}::${meta.methodName}`;
        handles.set(key, handle);
    }
}

/**
 * 解绑对象上所有 @Listen 装饰器注册的回调
 * 
 * @param instance 要解绑的对象实例
 */
export function unbindListeners(instance: object): void {
    const handles = BOUND_HANDLES.get(instance);
    if (!handles) return;

    const constructor = instance.constructor;
    const metadata = LISTENER_METADATA.get(constructor);
    if (!metadata) return;

    for (const meta of metadata) {
        const key = `${meta.event}::${meta.methodName}`;
        const handle = handles.get(key);
        if (handle) {
            const manager = CallbackManager.getInstance(meta.managerName) as any;
            manager.off(meta.event, handle);
        }
    }

    handles.clear();
    BOUND_HANDLES.delete(instance);
}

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
export function AutoDispose(disposeMethodName?: string): ClassDecorator {
    return function <TFunction extends Function>(target: TFunction): TFunction | void {
        const possibleNames = disposeMethodName
            ? [disposeMethodName]
            : ['dispose', 'destroy', 'onDestroy'];

        for (const methodName of possibleNames) {
            const original = target.prototype[methodName];
            if (typeof original === 'function') {
                target.prototype[methodName] = function (...args: any[]) {
                    unbindListeners(this);
                    return original.apply(this, args);
                };
                break;
            }
        }

        return target;
    };
}
