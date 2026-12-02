import { OpenFileDialog, SaveFile, SaveFileAs } from "../bindings/changeme/fileservice";
import { activeTabId, btn_new, btn_open, editor, setLastLineCount, tabs } from "./estado";
import type { TabState } from "./interfaces";
import { syncScroll, updateLines } from "./numeracion";
import { paint } from "./pintar";
import { createTab, selectTab, updateFooter } from "./tabs";
import { getBaseName } from "./utilidades";

/* Función para crear un nuevo archivo sin nombre */
function createFile(): void {
	createTab("sin titulo", null, "");
}

/* Busca si una ruta ya está abierta en alguna pestaña */
function findTabByPath(filePath: string): TabState | undefined {
	for (const tab of tabs.values()) {
		if (tab.filePath === filePath) return tab;
	}
	return undefined;
}

/* Función para abrir un archivo desde el diálogo nativo */
async function openFile(): Promise<void> {
	try {
		const opened = await OpenFileDialog("Abrir archivo");

		// Usuario canceló el diálogo
		if (!opened || !opened.path) return;

		// Si ya está abierto, solo cambiamos a esa pestaña
		const existingTab = findTabByPath(opened.path);
		if (existingTab) {
			existingTab.content = opened.content;
			selectTab(existingTab.id);
			return;
		}

		const fileName = getBaseName(opened.path);

		// Si la pestaña activa está vacía y sin ruta, la reutilizamos
		const currentTab = activeTabId ? tabs.get(activeTabId) : undefined;
		if (currentTab && !currentTab.filePath && currentTab.content === "") {
			currentTab.filePath = opened.path;
			currentTab.content = opened.content;
			currentTab.nameEl.textContent = fileName;
			selectTab(currentTab.id);
			return;
		}

		createTab(fileName, opened.path, opened.content);
	} catch (err) {
		console.error("Error al abrir el archivo:", err);
	}
}

/* Función para guardar un archivo (1ª vez con diálogo, siguientes directo) */
async function saveFile(): Promise<void> {
	if (!activeTabId || !editor) return;

	const tab = tabs.get(activeTabId);
	if (!tab) return;

	tab.content = editor.value;

	try {
		if (!tab.filePath) {
			const suggestedName = tab.nameEl.textContent?.trim() || "sin-titulo.txt";
			const savedPath = await SaveFileAs(suggestedName, tab.content);

			if (!savedPath) return;

			tab.filePath = savedPath;
			tab.nameEl.textContent = getBaseName(savedPath);
			paint();
		} else {
			await SaveFile(tab.filePath, tab.content);
		}
	} catch (err) {
		console.error("Error al guardar el archivo:", err);
	}
}

if (editor) {
	editor.addEventListener("input", () => {
		if (activeTabId) {
			const tab = tabs.get(activeTabId);
			if (tab) tab.content = editor.value;
		}
		updateLines();
		updateFooter();
		paint();
	});

	editor.addEventListener("scroll", syncScroll);
	editor.addEventListener("keyup", updateFooter);
	editor.addEventListener("click", updateFooter);

	setLastLineCount(0);
	updateLines();
	updateFooter();
	paint();

	// Tabulación con 4 espacios
	editor.addEventListener("keydown", (event: KeyboardEvent) => {
		if (event.key !== "Tab" || event.shiftKey) return;

		event.preventDefault();

		const tabString = "    ";
		const start = editor.selectionStart ?? 0;
		const end = editor.selectionEnd ?? 0;
		const value = editor.value;

		editor.value = value.slice(0, start) + tabString + value.slice(end);

		const newCursorPos = start + tabString.length;
		editor.selectionStart = newCursorPos;
		editor.selectionEnd = newCursorPos;

		if (activeTabId) {
			const tab = tabs.get(activeTabId);
			if (tab) tab.content = editor.value;
		}

		updateLines();
		updateFooter();
		paint();
	});
}

if (btn_new) {
	btn_new.addEventListener("click", createFile);
}

if (btn_open) {
	btn_open.addEventListener("click", () => {
		void openFile();
	});
}

// Atajos Ctrl/Cmd + S (Guardar) y Ctrl/Cmd + O (Abrir)
window.addEventListener("keydown", (event: KeyboardEvent) => {
	const hasModifier = event.ctrlKey || event.metaKey;
	if (!hasModifier) return;

	const key = event.key;
	if (key.toLowerCase() === "s") {
		event.preventDefault();
		void saveFile();
	} else if (key.toLowerCase() === "o") {
		event.preventDefault();
		void openFile();
	}
});
