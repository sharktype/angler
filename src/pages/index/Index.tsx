import { useMemo, useState } from "react";
import {
	Button,
	Card,
	Container,
	Grid,
	Group,
	NumberInput,
	Progress,
	Select,
	Stack,
	Switch,
	Text,
	Title,
} from "@mantine/core";
import { AttributeRow } from "./AttributeRow";
import { AttributeLevel, getAttributeLevelInfo, getCostToIncrease } from "./attributeLevel";
import {
	ATTRIBUTE_CATEGORIES,
	DEFAULT_ATTRIBUTES,
	POINT_BUY_OPTIONS,
	STATUSES,
} from "./attributeData";

export default function Index() {
	const [level, setLevel] = useState<string | number>(1);
	const [pointBuy, setPointBuy] = useState("high");
	const [magicUser, setMagicUser] = useState(false);
	const [attributes, setAttributes] = useState<Record<string, AttributeLevel>>(
		DEFAULT_ATTRIBUTES,
	);

	const pointsAvailable = useMemo(() => {
		const option = POINT_BUY_OPTIONS.find((option) => option.value === pointBuy);
		return option?.points ?? 30;
	}, [pointBuy]);

	const pointsSpent = useMemo(
		() =>
			Object.values(attributes).reduce<number>(
				(total, level) => total + getAttributeLevelInfo(level).cumulativeCost,
				0,
			),
		[attributes],
	);

	const pointsRemaining = pointsAvailable - pointsSpent;

	const changeAttribute = (attribute: string, delta: -1 | 1) => {
		setAttributes((current) => {
			const currentLevel = current[attribute];
			const nextLevelValue = currentLevel + delta;
			if (nextLevelValue < AttributeLevel.Unskilled || nextLevelValue > AttributeLevel.Savant) {
				return current;
			}

			const nextLevel = nextLevelValue as AttributeLevel;
			if (delta === 1) {
				const cost = getCostToIncrease(currentLevel);
				if (cost === null || cost > pointsRemaining) {
					return current;
				}
			}

			return { ...current, [attribute]: nextLevel };
		});
	};

	const reset = () => {
		setLevel(1);
		setPointBuy("high");
		setMagicUser(false);
		setAttributes(DEFAULT_ATTRIBUTES);
	};

	return (
		<Container size="lg" py="xl">
			<Stack gap="lg">
				<div>
					<Title order={1}>Character Creator</Title>
					<Text c="dimmed">Point-buy your character&apos;s core attributes.</Text>
				</div>

				<Card withBorder padding="lg">
					<Stack gap="md">
						<Grid>
							<Grid.Col span={{ base: 12, sm: 6 }}>
								<NumberInput
									label="Level"
									min={1}
									max={20}
									value={level}
									onChange={setLevel}
								/>
							</Grid.Col>
							<Grid.Col span={{ base: 12, sm: 6 }}>
								<Select
									label="Point Buy"
									data={POINT_BUY_OPTIONS.map((option) => ({
										value: option.value,
										label: option.label,
									}))}
									value={pointBuy}
									onChange={(value) => setPointBuy(value ?? "high")}
									allowDeselect={false}
								/>
							</Grid.Col>
						</Grid>

						<Switch
							label="Magic user"
							description="Unlocks the Arcane attribute category."
							checked={magicUser}
							onChange={(event) => setMagicUser(event.currentTarget.checked)}
						/>

						<Group justify="space-between" align="center">
							<Text size="sm" fw={500}>
								Points remaining: {pointsRemaining} / {pointsAvailable}
							</Text>
							<Button variant="default" onClick={reset}>
								Reset
							</Button>
						</Group>
						<Progress
							value={((pointsAvailable - pointsRemaining) / pointsAvailable) * 100}
							color={pointsRemaining < 0 ? "red" : undefined}
						/>
					</Stack>
				</Card>

				<Card withBorder padding="lg">
					<Title order={3} mb="md">
						Status
					</Title>
					<Grid>
						{STATUSES.filter((status) => !status.arcaneOnly || magicUser).map(
							(status) => (
								<Grid.Col key={status.name} span={{ base: 12, sm: 6, md: 4 }}>
									<Text fw={500} size="sm">
										{status.name}
									</Text>
									<Text size="xs" c="dimmed">
										{status.description}
									</Text>
								</Grid.Col>
							),
						)}
					</Grid>
				</Card>

				<Grid>
					{ATTRIBUTE_CATEGORIES.filter(
						(category) => category.title !== "Arcane" || magicUser,
					).map((category) => (
						<Grid.Col key={category.title} span={{ base: 12, md: 6 }}>
							<Card withBorder padding="lg">
								<Title order={3} mb="md">
									{category.title}
								</Title>
								<Stack gap="xs">
									{category.attributes.map((attribute) => {
										const level = attributes[attribute.name];
										const cost = getCostToIncrease(level);
										const canIncrease = cost !== null && cost <= pointsRemaining;
										return (
											<AttributeRow
												key={attribute.name}
												name={attribute.name}
												description={attribute.description}
												level={level}
												canIncrease={canIncrease}
												canDecrease={level > AttributeLevel.Unskilled}
												onIncrease={() => changeAttribute(attribute.name, 1)}
												onDecrease={() => changeAttribute(attribute.name, -1)}
											/>
										);
									})}
								</Stack>
							</Card>
						</Grid.Col>
					))}
				</Grid>
			</Stack>
		</Container>
	);
}
