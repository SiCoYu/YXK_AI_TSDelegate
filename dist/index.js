"use strict";
/**
 * ============================================================================
 * PuerTS Type-Safe Delegate System - Index (统一导出)
 * ============================================================================
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.AutoDispose = exports.unbindListeners = exports.bindListeners = exports.Listen = exports.CallbackScope = exports.CallbackManager = exports.DelegatePriority = exports.MulticastDelegate = exports.Delegate = exports.DelegateHandle = void 0;
// Core classes
var DelegateHandle_1 = require("./core/DelegateHandle");
Object.defineProperty(exports, "DelegateHandle", { enumerable: true, get: function () { return DelegateHandle_1.DelegateHandle; } });
var Delegate_1 = require("./core/Delegate");
Object.defineProperty(exports, "Delegate", { enumerable: true, get: function () { return Delegate_1.Delegate; } });
var MulticastDelegate_1 = require("./core/MulticastDelegate");
Object.defineProperty(exports, "MulticastDelegate", { enumerable: true, get: function () { return MulticastDelegate_1.MulticastDelegate; } });
Object.defineProperty(exports, "DelegatePriority", { enumerable: true, get: function () { return MulticastDelegate_1.DelegatePriority; } });
var CallbackManager_1 = require("./core/CallbackManager");
Object.defineProperty(exports, "CallbackManager", { enumerable: true, get: function () { return CallbackManager_1.CallbackManager; } });
var CallbackScope_1 = require("./core/CallbackScope");
Object.defineProperty(exports, "CallbackScope", { enumerable: true, get: function () { return CallbackScope_1.CallbackScope; } });
// Decorators
var Decorators_1 = require("./decorators/Decorators");
Object.defineProperty(exports, "Listen", { enumerable: true, get: function () { return Decorators_1.Listen; } });
Object.defineProperty(exports, "bindListeners", { enumerable: true, get: function () { return Decorators_1.bindListeners; } });
Object.defineProperty(exports, "unbindListeners", { enumerable: true, get: function () { return Decorators_1.unbindListeners; } });
Object.defineProperty(exports, "AutoDispose", { enumerable: true, get: function () { return Decorators_1.AutoDispose; } });
//# sourceMappingURL=index.js.map