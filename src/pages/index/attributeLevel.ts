export const AttributeLevel = {
	Unskilled: 0,
	Novice: 1,
	Competent: 2,
	Expert: 3,
	Savant: 4,
} as const;

export type AttributeLevel = (typeof AttributeLevel)[keyof typeof AttributeLevel];

export interface AttributeLevelInfo {
	level: AttributeLevel;
	name: string;
	modifier: number;
	cumulativeCost: number;
}

export const ATTRIBUTE_LEVELS: readonly AttributeLevelInfo[] = [
	{ level: AttributeLevel.Unskilled, name: "Unskilled", modifier: -3, cumulativeCost: 0 },
	{ level: AttributeLevel.Novice, name: "Novice", modifier: 0, cumulativeCost: 1 },
	{ level: AttributeLevel.Competent, name: "Competent", modifier: 3, cumulativeCost: 3 },
	{ level: AttributeLevel.Expert, name: "Expert", modifier: 6, cumulativeCost: 6 },
	{ level: AttributeLevel.Savant, name: "Savant", modifier: 9, cumulativeCost: 11 },
];

export const MAX_ATTRIBUTE_LEVEL = AttributeLevel.Savant;

export function getAttributeLevelInfo(level: AttributeLevel): AttributeLevelInfo {
	return ATTRIBUTE_LEVELS[level];
}

export function getCostToIncrease(level: AttributeLevel): number | null {
	if (level >= MAX_ATTRIBUTE_LEVEL) {
		return null;
	}

	return ATTRIBUTE_LEVELS[level + 1].cumulativeCost - ATTRIBUTE_LEVELS[level].cumulativeCost;
}
