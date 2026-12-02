export interface TabState {
	id: string;
	filePath: string | null;
	content: string;
	nameEl: HTMLSpanElement;
	tabEl: HTMLDivElement;
}

export type SupportedPrismLang =
	| "javascript"
	| "typescript"
	| "jsx"
	| "tsx"
	| "go"
	| "css"
	| "markup";
