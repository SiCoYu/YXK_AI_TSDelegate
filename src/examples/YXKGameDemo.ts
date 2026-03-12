import { Delegate } from "../core/Delegate";
import { Action1 } from "../core/DelegateTypes";
import { MulticastDelegate } from "../core/MulticastDelegate";

class YXKGameDemo {    
    private playerID: number = -1;
    run(): void {
        console.log('=== YXK Game Demo ===');
        this.playerID = PlayerManager.getInstance().createPlayer('勇者', 100, this.onHealthChange);        
    }

    damage(playerID: number, amount: number): void {        
        if(playerID !== this.playerID) {
            playerID = this.playerID;
        }
        const player = PlayerManager.getInstance().getPlayer(playerID);
        if (player) {
            player.health -= amount;
            player.MulticastDelegate.broadcast(player.health);
            console.log(`玩家受到 ${amount} 点伤害`);
        }else{
            console.log('玩家不存在');
        }
    }

    kill(playerID: number): void {
        console.log('玩家死亡，触发死亡事件');        
        if(playerID !== this.playerID) {
            playerID = this.playerID;
        }
        PlayerManager.getInstance().removePlayer(playerID); // 模拟玩家死亡，触发垃圾回收        
        this.damage(playerID, 20); // 直接将玩家生命值降为0，触发死亡事件
    } 

    onHealthChange(health: number): void {
        console.log(`玩家生命值变化: ${health}`);
    }
}

class PlayerManager{
    private players: Player[] = [];
    static instance: PlayerManager = new PlayerManager();
    static getInstance(): PlayerManager {
        return PlayerManager.instance;
    }
    
    createPlayer(name: string, health: number, healthChangeCallback: (health: number) => void): number {
        const player = new Player(name, health);
        player.onStart();
        if (healthChangeCallback) {
            player.MulticastDelegate.add(healthChangeCallback, undefined, undefined, 'HealthChangeListener');
        }
        this.players.push(player);
        return this.players.length - 1; // 返回玩家ID（索引）
    }

    removePlayer(playerID: number): void {
        const index = this.players.findIndex((_, i) => i === playerID);
        if (index !== -1) {
            this.players[index].onDispose();
            this.players.splice(index, 1);
        }
    }

    getPlayer(playerID: number): Player | undefined {
        return this.players.find((_, i) => i === playerID);
    }
}

class Player {
    Delegate: Delegate<Action1<number>> = new Delegate<Action1<number>>('PlayerHealthChange');
    MulticastDelegate: MulticastDelegate<Action1<number>> = new MulticastDelegate<Action1<number>>();
    constructor(public name: string, public health: number) {}
    onStart(): void {
        console.log(`${this.name} 进入游戏，初始生命值: ${this.health}`);
        // this.Delegate.bind(this.onHealthChange.bind(this));
        // this.MulticastDelegate.add(this.onHealthChange.bind(this), undefined, undefined, 'HealthChangeListener');
    }
    
    onDispose(): void {
        console.log(`${this.name} 离开游戏`);
        this.Delegate.unbind();
        this.MulticastDelegate.clear();
    }

    onHealthChange(health: number): void {
        console.log(`${this.name} 的生命值变为 ${health}`);
    }
}



// ============================================================================
// 主执行入口
// ============================================================================

export function runAllExamples(): void {
    console.log('╔══════════════════════════════════════════╗');
    console.log('║  PuerTS Type-Safe Delegate System Demo   ║');
    console.log('╚══════════════════════════════════════════╝\n');
    const demo = new YXKGameDemo();
    demo.run();
    demo.damage(0, 30);
    demo.kill(0);
    console.log('所有示例执行完毕。');
}

// 直接运行
runAllExamples();