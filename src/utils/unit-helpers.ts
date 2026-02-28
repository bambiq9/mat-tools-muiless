// @features/unit/selectors.ts

import { createSelector } from '@reduxjs/toolkit';
// import type { RootState } from '@store';
import type {
	// TUnit,
	// TAssemblyUnit,
	// TAssemblyUnitPart,
	TUnit,
	TAssemblyUnit,
	TAssemblyUnitPart,
	TUnitWithAssemblyData,
	TUnitAssemblyUnitWithParts,
	TUnitPartWithQuantity,
} from '@utils/types';

import { selectUnit, selectUnits } from '@services/unitsSlice';

import { selectUnitsList, selectUnitPartsList } from '@services/assemblySlice';

/**
 * Вспомогательная функция: находит элемент по ID
 */
function findById<T extends { id: string }>(items: T[], id: string): T | null {
	return items.find((item) => item.id === id) ?? null;
}

/**
 * Pure function: Retrieves a TUnit with its related TAssemblyUnits and all parts with quantities.
 * Works with any data source (API, Redux, etc.) — no duplication; all entities accessed via IDs.
 *
 * @param unitId - ID of the unit to retrieve
 * @param units - All units
 * @param assemblyUnits - All assembly units (stored separately)
 * @param parts - All assembly unit parts (stored separately)
 * @returns TUnitWithAssemblyData or null if unit not found
 */
export function getUnitWithAssemblyData(
	unitId: string,
	units: TUnit[],
	assemblyUnits: TAssemblyUnit[],
	parts: TAssemblyUnitPart[]
): TUnitWithAssemblyData | null {
	const unit = findById(units, unitId);
	if (!unit) return null;

	const missingAssemblyUnitIds: string[] = [];
	const missingPartIds: string[] = [];
	const assemblyUnitsWithParts: TUnitAssemblyUnitWithParts[] = [];
	const allParts: TUnitPartWithQuantity[] = [];

	const unitAssemblyRefs = unit.assemblyUnits ?? [];

	for (const ref of unitAssemblyRefs) {
		const assemblyUnit = findById(assemblyUnits, ref.assemblyUnitId);

		if (!assemblyUnit) {
			missingAssemblyUnitIds.push(ref.assemblyUnitId);
			continue;
		}

		const assemblyUnitParts: TUnitPartWithQuantity[] = [];

		for (const partRef of assemblyUnit.parts) {
			const part = findById(parts, partRef.partId);

			if (!part) {
				missingPartIds.push(partRef.partId);
				continue;
			}

			const totalQuantity = partRef.quantity * ref.quantity;

			const partWithQuantity: TUnitPartWithQuantity = {
				part,
				partQuantityInUnit: partRef.quantity,
				assemblyUnitQuantity: ref.quantity,
				totalQuantity,
				assemblyUnitName: assemblyUnit.name,
				assemblyUnitId: assemblyUnit.id,
				assemblyUnitActive: assemblyUnit.active ?? false,
			};

			assemblyUnitParts.push(partWithQuantity);
			allParts.push(partWithQuantity);
		}

		assemblyUnitsWithParts.push({
			assemblyUnit,
			quantity: ref.quantity,
			parts: assemblyUnitParts,
		});
	}

	return {
		unit,
		assemblyUnits: assemblyUnitsWithParts,
		allParts,
		missingReferences: {
			assemblyUnitIds: missingAssemblyUnitIds,
			partIds: missingPartIds,
		},
	};
}

/**
 * Selector: Получает полную информацию о TUnit с денормализованными
 * сборочными узлами и деталями
 */
export const selectUnitWithAssemblyData = createSelector(
	[selectUnit, selectUnitsList, selectUnitPartsList],
	(
		unit,
		assemblyUnitsList,
		assemblyUnitPartsList
	): TUnitWithAssemblyData | null => {
		if (!unit) return null;

		const missingAssemblyUnitIds: string[] = [];
		const missingPartIds: string[] = [];
		const assemblyUnitsWithParts: TUnitAssemblyUnitWithParts[] = [];
		const allParts: TUnitPartWithQuantity[] = [];

		// Обрабатываем ссылки на сборочные узлы
		const unitAssemblyRefs = unit.assemblyUnits ?? [];

		for (const ref of unitAssemblyRefs) {
			const assemblyUnit = findById(assemblyUnitsList, ref.assemblyUnitId);

			if (!assemblyUnit) {
				missingAssemblyUnitIds.push(ref.assemblyUnitId);
				continue;
			}

			const parts: TUnitPartWithQuantity[] = [];

			for (const partRef of assemblyUnit.parts) {
				const part = findById(assemblyUnitPartsList, partRef.partId);

				if (!part) {
					missingPartIds.push(partRef.partId);
					continue;
				}

				const totalQuantity = partRef.quantity * ref.quantity;

				const partWithQuantity: TUnitPartWithQuantity = {
					part,
					partQuantityInUnit: partRef.quantity,
					assemblyUnitQuantity: ref.quantity,
					totalQuantity,
					assemblyUnitName: assemblyUnit.name,
					assemblyUnitId: assemblyUnit.id,
					assemblyUnitActive: assemblyUnit.active ?? false,
				};

				parts.push(partWithQuantity);
				allParts.push(partWithQuantity);
			}

			assemblyUnitsWithParts.push({
				assemblyUnit,
				quantity: ref.quantity,
				parts,
			});
		}

		return {
			unit,
			assemblyUnits: assemblyUnitsWithParts,
			allParts,
			missingReferences: {
				assemblyUnitIds: missingAssemblyUnitIds,
				partIds: missingPartIds,
			},
		};
	}
);

/**
 * Selector: Получает все TUnit с денормализованными данными
 * (для списков, таблиц)
 */
export const selectUnitsWithAssemblyData = createSelector(
	[selectUnits, selectUnitsList, selectUnitPartsList],
	(units, assemblyUnitsList, assemblyUnitPartsList) => {
		return units.map((unit) => {
			// Дублируем логику из selectUnitWithAssemblyData
			// Можно вынести в отдельную функцию для DRY
			const assemblyUnitsWithParts: TUnitAssemblyUnitWithParts[] = [];
			const allParts: TUnitPartWithQuantity[] = [];
			const missingAssemblyUnitIds: string[] = [];
			const missingPartIds: string[] = [];

			const unitAssemblyRefs = unit.assemblyUnits ?? [];

			for (const ref of unitAssemblyRefs) {
				const assemblyUnit = findById(assemblyUnitsList, ref.assemblyUnitId);
				if (!assemblyUnit) {
					missingAssemblyUnitIds.push(ref.assemblyUnitId);
					continue;
				}

				const parts: TUnitPartWithQuantity[] = [];

				for (const partRef of assemblyUnit.parts) {
					const part = findById(assemblyUnitPartsList, partRef.partId);
					if (!part) {
						missingPartIds.push(partRef.partId);
						continue;
					}

					parts.push({
						part,
						partQuantityInUnit: partRef.quantity,
						assemblyUnitQuantity: ref.quantity,
						totalQuantity: partRef.quantity * ref.quantity,
						assemblyUnitName: assemblyUnit.name,
						assemblyUnitId: assemblyUnit.id,
						assemblyUnitActive: assemblyUnit.active ?? false,
					});
				}

				assemblyUnitsWithParts.push({
					assemblyUnit,
					quantity: ref.quantity,
					parts,
				});
			}

			return {
				unit,
				assemblyUnits: assemblyUnitsWithParts,
				allParts,
				missingReferences: {
					assemblyUnitIds: missingAssemblyUnitIds,
					partIds: missingPartIds,
				},
			};
		});
	}
);
