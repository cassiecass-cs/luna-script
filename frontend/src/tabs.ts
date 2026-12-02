import {
	activeTabId,
	cursor_pos,
	doc_stats,
	editor,
	file_info,
	setActiveTabId,
	setLastLineCount,
	tabs,
} from "./estado";
import type { TabState } from "./interfaces";
import { syncScroll, updateLines } from "./numeracion";
import { paint } from "./pintar";

/* Actualiza línea, columna y estadísticas en el pie */
export function updateFooter(): void {
	if (!editor || !cursor_pos || !doc_stats) return;

	const text = editor.value;
	const position = editor.selectionStart ?? 0;

	const textBeforeCursor = text.slice(0, position);
	const linesBeforeCursor = textBeforeCursor.split("\n");

	const currentLine = linesBeforeCursor.length;
	const currentColumn = linesBeforeCursor[linesBeforeCursor.length - 1].length + 1;

	const totalLines = text.split("\n").length;
	const totalCharacters = text.length;

	cursor_pos.textContent = `Linea ${currentLine}, Columna ${currentColumn}`;
	doc_stats.textContent = `Lineas ${totalLines} | Caracteres: ${totalCharacters}`;
}

/* Cambia la pestaña activa y carga su contenido en el editor */
export function selectTab(tabId: string): void {
	const tab = tabs.get(tabId);
	if (!tab || !editor) return;

	setActiveTabId(tabId);
	editor.value = tab.content;

	tabs.forEach((t, id) => {
		t.tabEl.classList.toggle("active", id === tabId);
	});

	setLastLineCount(0);
	updateLines();
	updateFooter();
	paint();
	syncScroll();
	editor.focus();
}

/* Crea una pestaña nueva con título y contenido iniciales */
export function createTab(
	title = "sin titulo",
	filePath: string | null = null,
	content = ""
): TabState | null {
	if (!file_info) return null;

	const id = crypto.randomUUID();

	const file_content: HTMLDivElement = document.createElement("div");
	file_content.className = "file-content";

	const close_file: HTMLButtonElement = document.createElement("button");
	close_file.textContent = "x";
	close_file.className = "close-file";

	const file_name: HTMLSpanElement = document.createElement("span");
	file_name.id = `file-${id}`;
	file_name.className = "file-name";
	file_name.textContent = title;

	file_content.appendChild(file_name);
	file_content.appendChild(close_file);
	file_info.appendChild(file_content);

	const tabState: TabState = {
		id,
		filePath,
		content,
		nameEl: file_name,
		tabEl: file_content,
	};

	tabs.set(id, tabState);

	file_content.addEventListener("click", () => selectTab(id));
	close_file.addEventListener("click", (e) => {
		e.stopPropagation();
		closeTab(id);
	});

	selectTab(id);
	return tabState;
}

/* Cierra una pestaña y selecciona otra o crea una vacía */
export function closeTab(tabId: string): void {
	const tab = tabs.get(tabId);
	if (!tab) return;

	tab.tabEl.remove();
	tabs.delete(tabId);

	if (activeTabId === tabId) {
		const nextId = tabs.keys().next().value ?? null;
		setActiveTabId(null);

		if (nextId) {
			selectTab(nextId);
		} else if (editor) {
			editor.value = "";
			setLastLineCount(0);
			updateLines();
			updateFooter();
			paint();
			createTab("sin titulo", null, "");
		}
	}
}
