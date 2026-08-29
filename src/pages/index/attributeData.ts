import { AttributeLevel } from "./attributeLevel";

export interface Attribute {
	name: string;
	description: string;
}

export type AttributeCategoryId = "mental" | "social" | "physical" | "arcane";

export interface AttributeCategory {
	id: AttributeCategoryId;
	title: string;
	color: string;
	attributes: Attribute[];
}

export interface PointBuyOption {
	value: string;
	label: string;
	points: number;
}

export const POINT_BUY_OPTIONS: readonly PointBuyOption[] = [
	{ value: "low", label: "Low Fantasy", points: 20 },
	{ value: "high", label: "High Fantasy (recommended)", points: 30 },
	{ value: "epic", label: "Epic Fantasy", points: 40 },
	{ value: "power", label: "Power Fantasy", points: 50 },
];

export const ATTRIBUTE_CATEGORIES: readonly AttributeCategory[] = [
	{
		id: "mental",
		title: "Mental",
		color: "blue",
		attributes: [
			{ name: "Logic", description: "Pure mental power, reasoning, intellect." },
			{ name: "Retention", description: "Ability to retain and recall information." },
			{ name: "Sensing", description: "Perception, attention to detail." },
			{ name: "Creativity", description: "Artistry, innovation, engineering." },
			{ name: "Common Sense", description: "Intuitive knowledge, practicality." },
		],
	},
	{
		id: "social",
		title: "Social",
		color: "pink",
		attributes: [
			{ name: "Charm", description: "Attractiveness, wit, charisma, magnetism." },
			{ name: "Guile", description: "Manipulation, intimidation, lies." },
			{ name: "Intuition", description: "Resisting lies, reading others." },
			{ name: "Empathy", description: "Compassion, emotional understanding." },
			{ name: "Resolve", description: "Bravery, force of will, leadership." },
		],
	},
	{
		id: "physical",
		title: "Physical",
		color: "green",
		attributes: [
			{ name: "Power", description: "Physical strength, carry-weight." },
			{ name: "Precision", description: "Finesse, hand-eye coordination." },
			{ name: "Speed", description: "Movement speed, speed during combat." },
			{ name: "Constitution", description: "Endurance, stamina, hit-points." },
			{ name: "Recovery", description: "Vitality, immunity, healing." },
		],
	},
	{
		id: "arcane",
		title: "Arcane",
		color: "violet",
		attributes: [
			{ name: "Elements", description: "Elemental magic (fire, water, air, earth)." },
			{ name: "Psyche", description: "Mental magic (telekinesis, telepathy, illusions)." },
			{ name: "Celestial", description: "Space, void, and extra-planar magic." },
			{ name: "Blood", description: "Life magic (healing, necromancy)." },
			{ name: "Word", description: "Magic of history, language, runes, knowledge." },
		],
	},
];

export function getCategoryAttributeNames(id: AttributeCategoryId): readonly string[] {
	return (
		ATTRIBUTE_CATEGORIES.find((category) => category.id === id)?.attributes.map(
			(attribute) => attribute.name,
		) ?? []
	);
}

export const DEFAULT_ATTRIBUTES: Record<string, AttributeLevel> = Object.fromEntries(
	ATTRIBUTE_CATEGORIES.flatMap((category) =>
		category.attributes.map((attribute) => [attribute.name, AttributeLevel.Unskilled]),
	),
);

export type StatusKey =
	| "hitPoints"
	| "wounds"
	| "fatigue"
	| "carryWeight"
	| "sanity"
	| "mana";

export interface Status {
	key: StatusKey;
	name: string;
	description: string;
	arcaneOnly?: boolean;
	/** Reverses the colour direction: higher value is more dangerous (e.g. carry-weight). */
	reversed?: boolean;
}

export const STATUSES: readonly Status[] = [
	{
		key: "hitPoints",
		name: "Hit Points",
		description: "Zero means incapacitated; further hits add wounds.",
	},
	{
		key: "wounds",
		name: "Wounds",
		description: "Zero means dead; wounds reduce maximum HP, fatigue, carry-weight, and mana.",
	},
	{
		key: "fatigue",
		name: "Fatigue",
		description: "Fuel for strenuous actions like attacks.",
	},
	{
		key: "carryWeight",
		name: "Carry-weight",
		description: "Maximum weight you can carry, in kilograms.",
		reversed: true,
	},
	{
		key: "sanity",
		name: "Sanity",
		description: "Zero means completely insane; higher is more stable.",
	},
	{
		key: "mana",
		name: "Mana",
		description: "Replenishes after every combat.",
		arcaneOnly: true,
	},
];
