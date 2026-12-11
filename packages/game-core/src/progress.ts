/** Daraja va XP qoidalari — UI, server va kelajakdagi mobil ilova uchun bir xil. */

export interface XpState {
  xp: number;
  level: number;
}

/** keyingi darajaga kerak bo'lgan XP */
export function xpForLevel(level: number): number {
  return 100 + (level - 1) * 60;
}

export function addXp(state: XpState, amount: number): XpState & { leveledUp: boolean } {
  let xp = state.xp + Math.max(0, Math.round(amount));
  let level = state.level;
  let leveledUp = false;
  while (xp >= xpForLevel(level)) {
    xp -= xpForLevel(level);
    level += 1;
    leveledUp = true;
  }
  return { xp, level, leveledUp };
}

export function xpProgress(state: XpState): number {
  return Math.min(1, state.xp / xpForLevel(state.level));
}

export interface TaskProgress {
  visitedDistricts: string[];
  purchases: number;
  steps: number;
  interactions: number;
}

export function taskState(progress: TaskProgress) {
  return [
    {
      id: 'daily-walk',
      title: "Bozorni aylanib chiq",
      description: "3 ta bozor hududini kashf qil",
      target: 3,
      value: progress.visitedDistricts.length,
      rewardXp: 40,
      rewardCoins: 25,
    },
    {
      id: 'daily-buy',
      title: "Birinchi xarid",
      description: "Savatga 1 ta mahsulot qo'sh",
      target: 1,
      value: progress.purchases,
      rewardXp: 30,
      rewardCoins: 15,
    },
    {
      id: 'daily-interact',
      title: "Sotuvchi bilan tanishing",
      description: "2 ta rastaga yaqinlashib suhbat och",
      target: 2,
      value: progress.interactions,
      rewardXp: 35,
      rewardCoins: 20,
    },
  ];
}
