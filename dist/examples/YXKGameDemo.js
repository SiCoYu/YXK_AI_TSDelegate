"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.runAllExamples = void 0;
const Delegate_1 = require("../core/Delegate");
const MulticastDelegate_1 = require("../core/MulticastDelegate");
class YXKGameDemo {
    constructor() {
        this.playerID = -1;
    }
    run() {
        console.log('=== YXK Game Demo ===');
        this.playerID = PlayerManager.getInstance().createPlayer('勇者', 100, this.onHealthChange);
    }
    damage(playerID, amount) {
        if (playerID !== this.playerID) {
            playerID = this.playerID;
        }
        const player = PlayerManager.getInstance().getPlayer(playerID);
        if (player) {
            player.health -= amount;
            player.MulticastDelegate.broadcast(player.health);
            console.log(`玩家受到 ${amount} 点伤害`);
        }
        else {
            console.log('玩家不存在');
        }
    }
    kill(playerID) {
        console.log('玩家死亡，触发死亡事件');
        if (playerID !== this.playerID) {
            playerID = this.playerID;
        }
        PlayerManager.getInstance().removePlayer(playerID); // 模拟玩家死亡，触发垃圾回收        
        this.damage(playerID, 20); // 直接将玩家生命值降为0，触发死亡事件
    }
    onHealthChange(health) {
        console.log(`玩家生命值变化: ${health}`);
    }
}
class PlayerManager {
    constructor() {
        this.players = [];
    }
    static getInstance() {
        return PlayerManager.instance;
    }
    createPlayer(name, health, healthChangeCallback) {
        const player = new Player(name, health);
        player.onStart();
        if (healthChangeCallback) {
            player.MulticastDelegate.add(healthChangeCallback, undefined, undefined, 'HealthChangeListener');
        }
        this.players.push(player);
        return this.players.length - 1; // 返回玩家ID（索引）
    }
    removePlayer(playerID) {
        const index = this.players.findIndex((_, i) => i === playerID);
        if (index !== -1) {
            this.players[index].onDispose();
            this.players.splice(index, 1);
        }
    }
    getPlayer(playerID) {
        return this.players.find((_, i) => i === playerID);
    }
}
PlayerManager.instance = new PlayerManager();
class Player {
    constructor(name, health) {
        this.name = name;
        this.health = health;
        this.Delegate = new Delegate_1.Delegate('PlayerHealthChange');
        this.MulticastDelegate = new MulticastDelegate_1.MulticastDelegate();
    }
    onStart() {
        console.log(`${this.name} 进入游戏，初始生命值: ${this.health}`);
        // this.Delegate.bind(this.onHealthChange.bind(this));
        // this.MulticastDelegate.add(this.onHealthChange.bind(this), undefined, undefined, 'HealthChangeListener');
    }
    onDispose() {
        console.log(`${this.name} 离开游戏`);
        this.Delegate.unbind();
        this.MulticastDelegate.clear();
    }
    onHealthChange(health) {
        console.log(`${this.name} 的生命值变为 ${health}`);
    }
}
// ============================================================================
// 主执行入口
// ============================================================================
function runAllExamples() {
    console.log('╔══════════════════════════════════════════╗');
    console.log('║  PuerTS Type-Safe Delegate System Demo   ║');
    console.log('╚══════════════════════════════════════════╝\n');
    const demo = new YXKGameDemo();
    demo.run();
    demo.damage(0, 30);
    demo.kill(0);
    console.log('所有示例执行完毕。');
}
exports.runAllExamples = runAllExamples;
// 直接运行
runAllExamples();
//# sourceMappingURL=YXKGameDemo.js.map