/**
 * ============================================================================
 * PuerTS Type-Safe Delegate System - Index (统一导出)
 * ============================================================================
 */

// Core types
export {
    Action,
    Action1,
    Action2,
    Action3,
    Action4,
    Action5,
    Action6,
    Action7,
    Action8,
    Action9,
    Func,
    Func1,
    Func2,
    Func3,
    Func4,
    Func5,
    Func6,
    AnyCallback,
    CallbackParams,
    CallbackReturn,
    Predicate,
    Comparer,
    Converter,
} from './core/DelegateTypes';

// Core classes
export { DelegateHandle } from './core/DelegateHandle';
export { Delegate, ICallbackEntry } from './core/Delegate';
export {
    MulticastDelegate,
    DelegatePriority,
    IMulticastDelegateOptions,
} from './core/MulticastDelegate';
export {
    CallbackManager,
    EventMap,
    ICallbackOptions,
    IManagerStats,
} from './core/CallbackManager';
export { CallbackScope } from './core/CallbackScope';

// Decorators
export {
    Listen,
    bindListeners,
    unbindListeners,
    AutoDispose,
} from './decorators/Decorators';
