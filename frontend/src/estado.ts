import type { TabState } from "./interfaces";

export const tabs = new Map<string, TabState>();
export let activeTabId: string | null = null;
export let lastLineCount = 0;

export const editor = document.getElementById("editor") as HTMLTextAreaElement | null;
export const line_numbers = document.getElementById("line-numbers") as HTMLDivElement | null;
export const file_info = document.getElementById("file-info") as HTMLDivElement | null;
export const highlighting = document.getElementById("highlighting") as HTMLPreElement | null;
export const btn_new = document.getElementById("btn-new") as HTMLButtonElement | null;
export const btn_open = document.getElementById("btn-open") as HTMLButtonElement | null;
export const cursor_pos = document.getElementById("cursor-pos") as HTMLSpanElement | null;
export const doc_stats = document.getElementById("doc-stats") as HTMLSpanElement | null;

export function setActiveTabId(id: string | null): void {
	activeTabId = id;
}

export function setLastLineCount(count: number): void {
	lastLineCount = count;
}
