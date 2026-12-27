export interface UpgradeDef {
  id: string;
  name: string;
  cost: number;
  bonus: number;
}

export const UPGRADES: UpgradeDef[] = [
  { id: "click_plus_1", name: "+1 Click", cost: 25, bonus: 1 },
  { id: "click_plus_2", name: "+2 Click", cost: 100, bonus: 2 },
  { id: "click_plus_5", name: "+5 Click", cost: 350, bonus: 5 },
];
