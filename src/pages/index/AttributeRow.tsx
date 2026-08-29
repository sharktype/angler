import { Badge, Button, Group, Stack, Text } from "@mantine/core";
import {
	AttributeLevel,
	type AttributeLevel as AttributeLevelType,
	getAttributeLevelInfo,
	getCostToIncrease,
} from "./attributeLevel";

const BADGE_COLORS: Record<AttributeLevelType, string> = {
	[AttributeLevel.Unskilled]: "gray",
	[AttributeLevel.Novice]: "green",
	[AttributeLevel.Competent]: "blue",
	[AttributeLevel.Expert]: "violet",
	[AttributeLevel.Savant]: "orange",
};

interface AttributeRowProps {
	name: string;
	description: string;
	level: AttributeLevelType;
	onIncrease: () => void;
	onDecrease: () => void;
	canIncrease: boolean;
	canDecrease: boolean;
}

export function AttributeRow({
	name,
	description,
	level,
	onIncrease,
	onDecrease,
	canIncrease,
	canDecrease,
}: AttributeRowProps) {
	const info = getAttributeLevelInfo(level);
	const modifierLabel = `${info.modifier >= 0 ? "+" : ""}${info.modifier}`;
	const nextCost = getCostToIncrease(level);

	return (
		<Group justify="space-between" align="center" wrap="nowrap" gap="xs">
			<Stack gap={0} style={{ flex: 1, minWidth: 0 }}>
				<Text fw={500} size="sm">
					{name}
				</Text>
				<Text size="xs" c="dimmed">
					{description}
				</Text>
			</Stack>
			<Badge variant="light" color={BADGE_COLORS[level]} radius="sm">
				{info.name} {modifierLabel}
			</Badge>
			<Group gap={4} wrap="nowrap">
				<Button
					size="compact-xs"
					variant="subtle"
					disabled={!canDecrease}
					onClick={onDecrease}
				>
					−
				</Button>
				<Button
					size="compact-xs"
					variant="subtle"
					disabled={!canIncrease}
					onClick={onIncrease}
					title={nextCost !== null ? `Cost: ${nextCost}` : undefined}
				>
					+
				</Button>
			</Group>
		</Group>
	);
}
