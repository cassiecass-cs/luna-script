import Prism from "prismjs";
import "prismjs/themes/prism-tomorrow.css";
import "prismjs/components/prism-javascript";
import "prismjs/components/prism-typescript";
import "prismjs/components/prism-jsx";
import "prismjs/components/prism-tsx";
import "prismjs/components/prism-go";
import "prismjs/components/prism-css";
import "prismjs/components/prism-markup";

import { activeTabId, editor, highlighting, tabs } from "./estado";
import type { SupportedPrismLang } from "./interfaces";
import { escapeHtml } from "./utilidades";

/* Obtiene el lenguaje de Prism a partir del nombre de la pestaña activa */
export function getLanguageFromActiveTab(): { lang: SupportedPrismLang; grammar: Prism.Grammar } {
	const activeTab = activeTabId ? tabs.get(activeTabId) : undefined;
	const tabName = (activeTab?.nameEl.textContent ?? "").trim().toLowerCase();

	let lang: SupportedPrismLang = "go";

	if (tabName.endsWith(".tsx")) {
		lang = "tsx";
	} else if (tabName.endsWith(".ts")) {
		lang = "typescript";
	} else if (tabName.endsWith(".jsx")) {
		lang = "jsx";
	} else if (tabName.endsWith(".js") || tabName.endsWith(".mjs") || tabName.endsWith(".cjs")) {
		lang = "javascript";
	} else if (tabName.endsWith(".go")) {
		lang = "go";
	} else if (tabName.endsWith(".css")) {
		lang = "css";
	} else if (tabName.endsWith(".html") || tabName.endsWith(".htm")) {
		lang = "markup";
	}

	const grammar = Prism.languages[lang] ?? Prism.languages.javascript;
	return { lang, grammar };
}

/* Pinta el código con resaltado de sintaxis */
export function paint(): void {
	if (!editor || !highlighting) return;

	const rawText = editor.value.endsWith("\n") ? editor.value + " " : editor.value;
	const { lang, grammar } = getLanguageFromActiveTab();

	if (!grammar) {
		highlighting.innerHTML = escapeHtml(rawText);
		return;
	}

	highlighting.innerHTML = Prism.highlight(rawText, grammar, lang);
}
