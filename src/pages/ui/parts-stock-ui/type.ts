import type { ISelectedPart, TAssemblyUnit, TUnit } from '@utils/types';

export type TAssemblyWithPartsItem = Omit<TAssemblyUnit, 'parts'> & {
	parts: ISelectedPart[];
	quantityInUnit: number;
};

export type TPartRowUI = {
	partId: string;
	name: string;
	totalPerKit: number;
	assemblies: {
		assemblyUnitId: string;
		assemblyUnitName: string;
		perAssemblyQuantity: number;
		assembliesPerKit: number;
	}[];
};

export type TAssemblyCapacityUI = {
	assemblyUnitName: string;
	maxAssemblies: number;
};

export type TPartBalanceUI = {
	partId: string;
	name: string;
	balance: number;
};

export type TPartsStockUI = {
	units: TUnit[] | [];
	unit: TUnit | null;
	onUnitSelect: (id: string) => void;
	selectedUnit: string | '';
	assemblyUnits: TAssemblyUnit[] | null;
	assemblyWithParts: TAssemblyWithPartsItem[];
	partRows: TPartRowUI[];
	partStock: Record<string, number>;
	onPartStockChange: (partId: string, value: number) => void;
	maxInstallations: number;
	assembliesCapacity: TAssemblyCapacityUI[];
	nextClosableSerial: number | null;
	partBalances: TPartBalanceUI[];
};
