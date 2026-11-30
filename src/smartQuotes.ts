// Curly quotes as you type: ' and " become ‘ ’ “ ” in the English-language
// boxes (English, Analysis, Story text). An opening quote follows the start
// of the box, a space, an opening bracket or dash; anything else closes
// (which also makes ' an apostrophe: don’t, clause’s).

const OPENS_AFTER = /[\s([{—–\-“‘/]/;

export function curlyQuote(prev: string, q: "'" | "\""): string {
	const opening = prev === "" || OPENS_AFTER.test(prev);
	if (q === "'") return opening ? "‘" : "’";
	return opening ? "“" : "”";
}

// The character just before the caret in an input, textarea or
// contenteditable element ("" at the start).
function charBeforeCaret(el: HTMLElement): string {
	if (el.instanceOf(HTMLInputElement) || el.instanceOf(HTMLTextAreaElement)) {
		const i = el.selectionStart ?? 0;
		return i > 0 ? el.value[i - 1] : "";
	}
	const sel = el.win.getSelection();
	if (!sel || sel.rangeCount === 0) return "";
	const r = el.doc.createRange();
	r.selectNodeContents(el);
	const cur = sel.getRangeAt(0);
	r.setEnd(cur.startContainer, cur.startOffset);
	const before = r.toString();
	return before ? before[before.length - 1] : "";
}

export function enableCurlyQuotes(el: HTMLElement): void {
	el.addEventListener("keydown", (e: KeyboardEvent) => {
		if ((e.key !== "'" && e.key !== "\"") || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
		e.preventDefault();
		// insertText keeps the browser's own undo and fires the input event.
		el.doc.execCommand("insertText", false, curlyQuote(charBeforeCaret(el), e.key));
	});
}
