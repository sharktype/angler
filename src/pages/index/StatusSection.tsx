import { useEffect, useMemo, useState } from "react";
import {
	Box,
	Button,
	Grid,
	Group,
	NumberInput,
	Stack,
	Switch,
	Text,
	TextInput,
} from "@mantine/core";
import { STATUSES, getCategoryAttributeNames, type StatusKey } from "./attributeData";
import type { AttributeLevel } from "./attributeLevel";

type StatusValues = Record<StatusKey, number>;

interface Spell {
	name: string;
	cost: number;
}

interface StatusSectionProps {
	attributes: Record<string, AttributeLevel>;
	magicUser: boolean;
}

function computeMaxes(attributes: Record<string, AttributeLevel>): StatusValues {
	const constitution = attributes["Constitution"];
	const recovery = attributes["Recovery"];
	const resolve = attributes["Resolve"];
	const commonSense = attributes["Common Sense"];
	const power = attributes["Power"];
	const mana = getCategoryAttributeNames("arcane").reduce(
		(total, name) => total + attributes[name],
		0,
	);

	return {
		hitPoints: (constitution + 1) * 5,
		wounds: recovery + 2,
		fatigue: 12 + (constitution + 1) * 4,
		carryWeight: 10 + power * 25,
		sanity: 7 + resolve * 5 + commonSense + 2,
		mana: mana + 1,
	};
}

interface StatusRowProps {
	name: string;
	description: string;
	value: number;
	max: number;
	onChange: (value: number) => void;
}

function StatusRow({ name, description, value, max, onChange }: StatusRowProps) {
	return (
		<Group justify="space-between" align="center" wrap="nowrap" gap="xs">
			<Box style={{ flex: 1, minWidth: 0 }}>
				<Text fw={500} size="sm">
					{name}
				</Text>
				<Text size="xs" c="dimmed">
					{description}
				</Text>
			</Box>
			<NumberInput
				size="xs"
				w={64}
				min={0}
				max={max}
				value={value}
				onChange={(value) => onChange(Number(value) || 0)}
			/>
			<Text size="xs" c="dimmed" w={24} ta="right" style={{ whiteSpace: "nowrap" }}>
				/ {max}
			</Text>
		</Group>
	);
}

export function StatusSection({ attributes, magicUser }: StatusSectionProps) {
	const maxes = useMemo(() => computeMaxes(attributes), [attributes]);
	const [current, setCurrent] = useState<StatusValues>(() => {
		const initial = computeMaxes(attributes);
		return {
			hitPoints: initial.hitPoints,
			wounds: 0,
			fatigue: initial.fatigue,
			carryWeight: 0,
			sanity: initial.sanity,
			mana: initial.mana,
		};
	});
	const [inCombat, setInCombat] = useState(false);
	const [spells, setSpells] = useState<Spell[]>([]);

	const spellSlots = Math.ceil(maxes.mana / 3);

	useEffect(() => {
		setCurrent((previous) => ({
			hitPoints: Math.min(previous.hitPoints, maxes.hitPoints),
			wounds: Math.min(previous.wounds, maxes.wounds),
			fatigue: Math.min(previous.fatigue, maxes.fatigue),
			carryWeight: Math.min(previous.carryWeight, maxes.carryWeight),
			sanity: Math.min(previous.sanity, maxes.sanity),
			mana: Math.min(previous.mana, maxes.mana),
		}));
	}, [maxes]);

	useEffect(() => {
		setSpells((previous) => {
			if (previous.length === spellSlots) {
				return previous;
			}
			if (previous.length < spellSlots) {
				const added = Array.from({ length: spellSlots - previous.length }, () => ({
					name: "",
					cost: 1,
				}));
				return [...previous, ...added];
			}
			return previous.slice(0, spellSlots);
		});
	}, [spellSlots]);

	const setCurrentField = (key: StatusKey, value: number) => {
		setCurrent((previous) => ({ ...previous, [key]: value }));
	};

	const updateSpell = (index: number, patch: Partial<Spell>) => {
		setSpells((previous) =>
			previous.map((spell, spellIndex) =>
				spellIndex === index ? { ...spell, ...patch } : spell,
			),
		);
	};

	const castSpell = (spell: Spell) => {
		const cost = spell.cost;
		if (cost <= 0) {
			return;
		}
		setCurrent((previous) => {
			if (inCombat) {
				return { ...previous, mana: Math.max(0, previous.mana - cost) };
			}
			return { ...previous, fatigue: Math.max(0, previous.fatigue - cost) };
		});
	};

	const canCast = (spell: Spell) => {
		const resource = inCombat ? current.mana : current.fatigue;
		return spell.cost > 0 && spell.cost <= resource;
	};

	return (
		<Grid columnGap="xl">
			<Grid.Col span={{ base: 12, md: magicUser ? 6 : 12 }}>
				<Stack gap="xs">
					{STATUSES.filter((status) => !status.arcaneOnly || magicUser).map(
						(status) => (
							<StatusRow
								key={status.key}
								name={status.name}
								description={status.description}
								value={current[status.key]}
								max={maxes[status.key]}
								onChange={(value) => setCurrentField(status.key, value)}
							/>
						),
					)}
				</Stack>
			</Grid.Col>

			{magicUser && (
				<Grid.Col span={{ base: 12, md: 6 }}>
					<Stack gap="md">
						<Switch
							label="In Combat"
							description="Casting spends Mana instead of Fatigue."
							checked={inCombat}
							onChange={(event) => setInCombat(event.currentTarget.checked)}
							styles={{ body: { alignItems: "center" } }}
						/>

						<Group justify="space-between" align="center">
							<Text fw={500}>Spell Slots</Text>
							<Text size="xs" c="dimmed">
								{spellSlots} slot{spellSlots === 1 ? "" : "s"}
							</Text>
						</Group>

						{spellSlots === 0 && (
							<Text size="xs" c="dimmed">
								No spell slots.
							</Text>
						)}

						<Stack gap="xs">
							{spells.map((spell, index) => (
								<Group key={index} gap="xs" align="center" wrap="nowrap">
									<TextInput
										size="xs"
										placeholder={`Spell ${index + 1}`}
										value={spell.name}
										onChange={(event) =>
											updateSpell(index, { name: event.currentTarget.value })
										}
										style={{ flex: 1, minWidth: 0 }}
									/>
									<NumberInput
										size="xs"
										w={72}
										min={0}
										placeholder="Cost"
										value={spell.cost}
										onChange={(value) =>
											updateSpell(index, { cost: Number(value) || 0 })
										}
									/>
									<Button
										size="xs"
										onClick={() => castSpell(spell)}
										disabled={!canCast(spell)}
									>
										Cast
									</Button>
								</Group>
							))}
						</Stack>
					</Stack>
				</Grid.Col>
			)}
		</Grid>
	);
}
