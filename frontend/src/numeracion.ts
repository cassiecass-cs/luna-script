import { editor, highlighting, lastLineCount, line_numbers, setLastLineCount } from "./estado";

/* Actualiza los números de las líneas del editor de código */
export function updateLines(): void {
	if (!editor || !line_numbers) return;

	const lines = editor.value.split("\n").length;
	if (lines === lastLineCount) return;

	setLastLineCount(lines);
	const fragment = document.createDocumentFragment();

	for (let i = 1; i <= lines; i++) {
		const lineEl = document.createElement("div");
		lineEl.textContent = String(i);
		fragment.appendChild(lineEl);
	}

	line_numbers.replaceChildren(fragment);
}

/* Sincroniza el scroll entre los números, el resaltado y el editor */
export function syncScroll(): void {
	if (!editor) return;

	if (line_numbers) {
		line_numbers.scrollTop = editor.scrollTop;
	}
	if (highlighting) {
		highlighting.scrollTop = editor.scrollTop;
		highlighting.scrollLeft = editor.scrollLeft;
	}
}