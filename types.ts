/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Position = [number, number];

export enum ItemType {
  StrengthElixir = "Strength Elixir",
  SpeedPotion = "Speed Potion",
  SpeedPoison = "Speed Poison",
}

export interface Item {
  type: ItemType;
  symbol: string;
}

export interface Enemy {
  id: string;
  strength: number;
}

export enum SkillType {
  CombatExpert = "Combat Expert", // +20% combat power
  Agility = "Agility", // Speed items last longer or chance to not lose speed
  IronSkin = "Iron Skin", // Reduce damage taken by 15%
  Scavenger = "Scavenger", // Elixirs give more strength
}

export interface Skill {
  type: SkillType;
  description: string;
  cost: number;
  icon: string;
}

export interface Player {
  strength: number;
  speed: number;
  position: Position;
  skillPoints: number;
  unlockedSkills: SkillType[];
}

export interface Cell {
  position: Position;
  player: Player | null;
  enemies: Enemy[];
  item: Item | null;
  isDestination: boolean;
}

export type MoveDirection = "u" | "d" | "l" | "r" | "n";
