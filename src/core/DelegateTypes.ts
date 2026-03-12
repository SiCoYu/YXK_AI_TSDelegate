/**
 * ============================================================================
 * PuerTS Type-Safe Delegate System - Core Type Definitions
 * ============================================================================
 * 
 * 提供完整的类型安全委托签名定义，支持 0~9 个参数的 Action/Func 类型。
 * 设计参考 C# Delegate 体系，结合 TypeScript 泛型实现编译期类型检查。
 */

// ======================== 基础回调类型 ========================

/** 无参无返回值回调 */
export type Action = () => void;

/** 单参数无返回值回调 */
export type Action1<T1> = (arg1: T1) => void;

/** 双参数无返回值回调 */
export type Action2<T1, T2> = (arg1: T1, arg2: T2) => void;

/** 三参数无返回值回调 */
export type Action3<T1, T2, T3> = (arg1: T1, arg2: T2, arg3: T3) => void;

/** 四参数无返回值回调 */
export type Action4<T1, T2, T3, T4> = (arg1: T1, arg2: T2, arg3: T3, arg4: T4) => void;

/** 五参数无返回值回调 */
export type Action5<T1, T2, T3, T4, T5> = (arg1: T1, arg2: T2, arg3: T3, arg4: T4, arg5: T5) => void;

/** 六参数无返回值回调 */
export type Action6<T1, T2, T3, T4, T5, T6> = (arg1: T1, arg2: T2, arg3: T3, arg4: T4, arg5: T5, arg6: T6) => void;

/** 七参数无返回值回调 */
export type Action7<T1, T2, T3, T4, T5, T6, T7> = (arg1: T1, arg2: T2, arg3: T3, arg4: T4, arg5: T5, arg6: T6, arg7: T7) => void;

/** 八参数无返回值回调 */
export type Action8<T1, T2, T3, T4, T5, T6, T7, T8> = (arg1: T1, arg2: T2, arg3: T3, arg4: T4, arg5: T5, arg6: T6, arg7: T7, arg8: T8) => void;

/** 九参数无返回值回调 */
export type Action9<T1, T2, T3, T4, T5, T6, T7, T8, T9> = (arg1: T1, arg2: T2, arg3: T3, arg4: T4, arg5: T5, arg6: T6, arg7: T7, arg8: T8, arg9: T9) => void;

// ======================== 带返回值回调类型 ========================

/** 无参带返回值回调 */
export type Func<TResult> = () => TResult;

/** 单参数带返回值回调 */
export type Func1<T1, TResult> = (arg1: T1) => TResult;

/** 双参数带返回值回调 */
export type Func2<T1, T2, TResult> = (arg1: T1, arg2: T2) => TResult;

/** 三参数带返回值回调 */
export type Func3<T1, T2, T3, TResult> = (arg1: T1, arg2: T2, arg3: T3) => TResult;

/** 四参数带返回值回调 */
export type Func4<T1, T2, T3, T4, TResult> = (arg1: T1, arg2: T2, arg3: T3, arg4: T4) => TResult;

/** 五参数带返回值回调 */
export type Func5<T1, T2, T3, T4, T5, TResult> = (arg1: T1, arg2: T2, arg3: T3, arg4: T4, arg5: T5) => TResult;

/** 六参数带返回值回调 */
export type Func6<T1, T2, T3, T4, T5, T6, TResult> = (arg1: T1, arg2: T2, arg3: T3, arg4: T4, arg5: T5, arg6: T6) => TResult;

// ======================== 通用回调类型 ========================

/** 任意回调函数签名 */
export type AnyCallback = (...args: any[]) => any;

/** 提取回调函数的参数类型 */
export type CallbackParams<T extends AnyCallback> = Parameters<T>;

/** 提取回调函数的返回值类型 */
export type CallbackReturn<T extends AnyCallback> = ReturnType<T>;

// ======================== 谓词与条件类型 ========================

/** 谓词 - 返回布尔值的单参数回调 */
export type Predicate<T> = (value: T) => boolean;

/** 比较器 - 返回数字的双参数回调 */
export type Comparer<T> = (a: T, b: T) => number;

/** 转换器 - 将 TInput 转为 TOutput */
export type Converter<TInput, TOutput> = (input: TInput) => TOutput;
