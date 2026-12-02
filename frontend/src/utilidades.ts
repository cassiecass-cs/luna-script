
/* Escapa caracteres HTML para evitar problemas al inyectar en <pre> */
export function escapeHtml(text: string): string {
	return text
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;");
}

/* Obtiene el nombre base de una ruta en Windows/macOS/Linux */
export function getBaseName(filePath: string): string {
	const parts = filePath.split(/[/\\]/);
	return parts[parts.length - 1] || filePath;
}