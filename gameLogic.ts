/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Cell, Enemy, Item, ItemType, MoveDirection, Player, Position, SkillType } from "./types";

export class GameLogic {
  size: number;
  grid: Cell[][];
  player: Player;
  destination: Position;
  enemiesCount: number;
  logs: string[] = [];

  constructor(size: number = 11, enemiesCount: number = 200) {
    this.size = size;
    this.enemiesCount = enemiesCount;
    this.destination = [Math.floor(size / 2), Math.floor(size / 2)];
    
    // Initialize Player
    this.player = {
      strength: 50,
      speed: 1,
      position: [0, 0],
      skillPoints: 2, // Start with some points for demo
      unlockedSkills: [],
    };

    // Initialize Grid
    this.grid = Array.from({ length: size }, (_, r) =>
      Array.from({ length: size }, (_, c) => ({
        position: [r, c],
        player: null,
        enemies: [],
        item: null,
        isDestination: r === this.destination[0] && c === this.destination[1],
      }))
    );

    this.grid[0][0].player = this.player;

    this.setupGame();
  }

  private setupGame() {
    this.createEnemies(this.enemiesCount);
    this.createItems();
  }

  private createEnemies(count: number) {
    for (let i = 0; i < count; i++) {
      const r = Math.floor(Math.random() * this.size);
      const c = Math.floor(Math.random() * this.size);
      const enemy: Enemy = {
        id: Math.random().toString(36).substr(2, 9),
        strength: Math.floor(Math.random() * 10) + 1,
      };
      this.grid[r][c].enemies.push(enemy);
    }
  }

  private createItems() {
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        if (r === 0 && c === 0) continue; // Skip start
        if (r === this.destination[0] && c === this.destination[1]) continue; // Skip end

        const rand = Math.random();
        if (rand < 0.1) {
          this.grid[r][c].item = { type: ItemType.StrengthElixir, symbol: "e" };
        } else if (rand < 0.2) {
          this.grid[r][c].item = { type: ItemType.SpeedPotion, symbol: "p" };
        } else if (rand < 0.3) {
          this.grid[r][c].item = { type: ItemType.SpeedPoison, symbol: "p" };
        }
      }
    }
  }

  addLog(msg: string) {
    this.logs.push(msg);
    if (this.logs.length > 50) this.logs.shift();
  }

  movePlayer(direction: MoveDirection): boolean {
    if (this.player.speed === 0) {
      if (direction !== "n") {
        this.addLog("Speed is 0! You cannot move.");
        this.player.speed = 1; // Reset for next turn as per logic "sets speed to 1 at end of move"
        return true;
      }
    }

    const [r, c] = this.player.position;
    let nr = r;
    let nc = c;
    const delta = this.player.speed;

    if (direction === "u") nr = (this.size + r - delta) % this.size;
    if (direction === "d") nr = (r + delta) % this.size;
    if (direction === "l") nc = (this.size + c - delta) % this.size;
    if (direction === "r") nc = (c + delta) % this.size;

    // Execution order from PDF:
    // 1. Move player to new cell
    this.grid[r][c].player = null;
    this.player.position = [nr, nc];
    this.grid[nr][nc].player = this.player;
    this.player.speed = 1; // Always reset to 1 after move attempt

    // 2. Play the cell (Items then Fights)
    this.playCell(nr, nc);

    return true;
  }

  private playCell(r: number, c: number) {
    const cell = this.grid[r][c];
    this.addLog(`Entered cell [${r}, ${c}]`);

    // Use items
    if (cell.item) {
      this.addLog(`Applying item: ${cell.item.type}`);
      if (cell.item.type === ItemType.StrengthElixir) {
        let boost = Math.floor(Math.random() * 10) + 1;
        if (this.player.unlockedSkills.includes(SkillType.Scavenger)) {
          boost = Math.floor(boost * 1.5);
          this.addLog(`Scavenger skill active: +50% boost!`);
        }
        this.player.strength += boost;
        this.addLog(`Strength increased by ${boost}. Total: ${this.player.strength}`);
      } else if (cell.item.type === ItemType.SpeedPotion) {
        this.player.speed = 2;
        this.addLog(`Speed set to 2 for next turn.`);
      } else if (cell.item.type === ItemType.SpeedPoison) {
        if (this.player.unlockedSkills.includes(SkillType.Agility) && Math.random() < 0.4) {
          this.addLog(`Agility skill active: Poison resisted!`);
        } else {
          this.player.speed = 0;
          this.addLog(`Speed poisoned! Set to 0 for next turn.`);
        }
      }
      cell.item = null;
    }

    // Fight enemies
    if (cell.enemies.length > 0) {
      const totalEnemyStr = cell.enemies.reduce((sum, e) => sum + e.strength, 0);
      this.addLog(`Fighting ${cell.enemies.length} enemies (Total Strength: ${totalEnemyStr})`);
      
      // Fight them one by one
      for (const enemy of [...cell.enemies]) {
        let damage = enemy.strength;
        if (this.player.unlockedSkills.includes(SkillType.IronSkin)) {
          damage = Math.floor(damage * 0.8);
        }
        this.player.strength -= damage;
        
        // Earning skill points
        if (Math.random() < 0.05) { // 5% chance per kill
          this.player.skillPoints += 1;
          this.addLog(`GAINED 1 SKILL POINT FROM COMBAT!`);
        }
      }
      cell.enemies = []; // All enemies defeated in this cell
      
      if (this.player.strength < 0) {
        this.addLog("PLAYER DEFEATED!");
      } else {
         this.addLog(`Victory! Remaining strength: ${this.player.strength}`);
      }
    }
    
    // Move enemies
    this.moveEnemies();
  }

  private moveEnemies() {
    const allEnemies: { enemy: Enemy; pos: Position }[] = [];
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        for (const e of this.grid[r][c].enemies) {
          allEnemies.push({ enemy: e, pos: [r, c] });
        }
        this.grid[r][c].enemies = [];
      }
    }

    for (const { enemy, pos } of allEnemies) {
      const [r, c] = pos;
      const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
      const [dr, dc] = dirs[Math.floor(Math.random() * 4)];
      const nr = (this.size + r + dr) % this.size;
      const nc = (this.size + c + dc) % this.size;
      this.grid[nr][nc].enemies.push(enemy);
    }
  }

  isWin(): boolean {
    return this.player.position[0] === this.destination[0] && this.player.position[1] === this.destination[1];
  }

  isGameOver(): boolean {
    return this.player.strength < 0;
  }

  unlockSkill(skillType: SkillType, cost: number): boolean {
    if (this.player.skillPoints >= cost && !this.player.unlockedSkills.includes(skillType)) {
      this.player.skillPoints -= cost;
      this.player.unlockedSkills.push(skillType);
      this.addLog(`UNLOCKED SKILL: ${skillType}`);
      return true;
    }
    return false;
  }
}
