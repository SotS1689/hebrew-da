// The bundled Hebrew Bible (Westminster Leningrad Codex, UXLC 1.2 text with
// vowels and accents; public domain) and a reference parser such as
// "Gen 1:1-5" -> the verses' Hebrew. Versification is the Hebrew Bible's
// (so Psalm titles are verse 1, and a few verses differ from English Bibles).
import { inflateSync } from "fflate";
import wlcBin from "./data/wlc.bin";

export interface BibleVerse { chapter: number; verse: number; text: string }
type Book = { name: string; chapters: string[][] }; // chapters[0] is chapter 1

let books: Book[] | null = null;

function load(): Book[] {
	if (books) return books;
	const text = new TextDecoder().decode(inflateSync(wlcBin as Uint8Array));
	const list: Book[] = [];
	let book: Book | null = null;
	for (const line of text.split("\n")) {
		if (line[0] === "#") { book = { name: line.slice(1), chapters: [] }; list.push(book); }
		else if (line[0] === "@") book!.chapters.push([]);
		else book!.chapters[book!.chapters.length - 1].push(line);
	}
	books = list;
	return list;
}

// Display name -> accepted spellings (lowercase, no spaces or dots).
const ALIASES: Record<string, string[]> = {
	"Genesis": ["gen", "ge", "gn"],
	"Exodus": ["exod", "exo", "ex"],
	"Leviticus": ["lev", "le", "lv"],
	"Numbers": ["num", "nu", "nm", "nb"],
	"Deuteronomy": ["deut", "dt", "de"],
	"Joshua": ["josh", "jos", "jsh"],
	"Judges": ["judg", "jdg", "jg", "jdgs"],
	"Ruth": ["rut", "ru", "rth"],
	"1 Samuel": ["1sam", "1sa", "1sm", "1s", "isam", "isamuel"],
	"2 Samuel": ["2sam", "2sa", "2sm", "2s", "iisam", "iisamuel"],
	"1 Kings": ["1kgs", "1ki", "1k", "1kin", "ikings", "ikgs"],
	"2 Kings": ["2kgs", "2ki", "2k", "2kin", "iikings", "iikgs"],
	"1 Chronicles": ["1chron", "1chr", "1ch", "ichronicles"],
	"2 Chronicles": ["2chron", "2chr", "2ch", "iichronicles"],
	"Ezra": ["ezr", "ez"],
	"Nehemiah": ["neh", "ne"],
	"Esther": ["esth", "est", "es"],
	"Job": ["jb"],
	"Psalm": ["psalms", "ps", "psa", "pss", "psm", "pslm"],
	"Proverbs": ["prov", "pro", "prv", "pr"],
	"Ecclesiastes": ["eccles", "eccl", "ecc", "ec", "qoh", "qoheleth"],
	"Song of Solomon": ["songofsolomon", "songofsongs", "song", "sos", "sng", "ss", "cant", "canticles"],
	"Isaiah": ["isa", "is"],
	"Jeremiah": ["jer", "je", "jr"],
	"Lamentations": ["lam", "la"],
	"Ezekiel": ["ezek", "eze", "ezk"],
	"Daniel": ["dan", "da", "dn"],
	"Hosea": ["hos", "ho"],
	"Joel": ["joe", "jl"],
	"Amos": ["amo", "am"],
	"Obadiah": ["obad", "oba", "ob"],
	"Jonah": ["jon", "jnh"],
	"Micah": ["mic", "mc"],
	"Nahum": ["nah", "na"],
	"Habakkuk": ["hab", "hb"],
	"Zephaniah": ["zeph", "zep", "zp"],
	"Haggai": ["hag", "hg"],
	"Zechariah": ["zech", "zec", "zc"],
	"Malachi": ["mal", "ml"],
};

const LOOKUP = new Map<string, string>();
for (const [name, list] of Object.entries(ALIASES)) {
	LOOKUP.set(name.toLowerCase().replace(/[\s.]/g, ""), name);
	for (const a of list) LOOKUP.set(a, name);
}

export interface ParsedRef {
	book: string;
	// Inclusive start and end (chapter, verse); verse 0 on the end means "to the end of that chapter".
	from: { chapter: number; verse: number };
	to: { chapter: number; verse: number };
	// Canonical label such as "Genesis 1:1-5".
	label: string;
}

// Understands "Gen 1:1-5", "Gen 1:1-2:3", "Gen 1" (whole chapter),
// "Gen 1-2", "Gen 1:5" (one verse). Returns an error message when it can't.
export function parseReference(input: string): ParsedRef | string {
	const s = input.trim().replace(/[–—]/g, "-").replace(/\s+/g, " ");
	if (!s) return "Type a passage first, e.g. Genesis 1:1-5.";
	const m = s.match(/^((?:[1-3]|i{1,3})?\s?[A-Za-z][A-Za-z .]*?)\s*\.?\s*(\d.*)$/);
	if (!m) return `I can't read “${input.trim()}” as a passage. Try Genesis 1:1-5.`;
	const bookKey = m[1].toLowerCase().replace(/[\s.]/g, "");
	const book = LOOKUP.get(bookKey);
	if (!book) return `I don't know a book called “${m[1].trim()}”.`;
	const b = load().find(x => x.name === book)!;
	const nums = m[2].replace(/\s/g, "").replace(/\./g, ":");
	let fromCh: number, fromV: number, toCh: number, toV: number;
	let r: RegExpMatchArray | null;
	if ((r = nums.match(/^(\d+):(\d+)-(\d+):(\d+)$/))) { [fromCh, fromV, toCh, toV] = [+r[1], +r[2], +r[3], +r[4]]; }
	else if ((r = nums.match(/^(\d+):(\d+)-(\d+)$/))) { [fromCh, fromV, toCh, toV] = [+r[1], +r[2], +r[1], +r[3]]; }
	else if ((r = nums.match(/^(\d+):(\d+)$/))) { [fromCh, fromV, toCh, toV] = [+r[1], +r[2], +r[1], +r[2]]; }
	else if ((r = nums.match(/^(\d+)-(\d+)$/))) { [fromCh, fromV, toCh, toV] = [+r[1], 1, +r[2], 0]; }
	else if ((r = nums.match(/^(\d+)$/))) { [fromCh, fromV, toCh, toV] = [+r[1], 1, +r[1], 0]; }
	else return `I can't read the chapter and verse in “${input.trim()}”.`;
	const chCount = b.chapters.length;
	if (fromCh < 1 || fromCh > chCount) return `${book} has ${chCount} chapters.`;
	if (toCh < fromCh || toCh > chCount) return `${book} has ${chCount} chapters; check the end of the range.`;
	const lastIn = (ch: number) => b.chapters[ch - 1].length;
	if (fromV < 1 || fromV > lastIn(fromCh)) return `${book} ${fromCh} has ${lastIn(fromCh)} verses.`;
	if (toV === 0) toV = lastIn(toCh);
	if (toV < 1 || toV > lastIn(toCh)) return `${book} ${toCh} has ${lastIn(toCh)} verses.`;
	if (toCh === fromCh && toV < fromV) return "The range ends before it starts.";
	const wholeChapters = fromV === 1 && toV === lastIn(toCh);
	let label: string;
	if (wholeChapters) label = toCh === fromCh ? `${book} ${fromCh}` : `${book} ${fromCh}-${toCh}`;
	else if (toCh === fromCh) label = fromV === toV ? `${book} ${fromCh}:${fromV}` : `${book} ${fromCh}:${fromV}-${toV}`;
	else label = `${book} ${fromCh}:${fromV}-${toCh}:${toV}`;
	return { book, from: { chapter: fromCh, verse: fromV }, to: { chapter: toCh, verse: toV }, label };
}

export function versesFor(ref: ParsedRef): BibleVerse[] {
	const b = load().find(x => x.name === ref.book)!;
	const out: BibleVerse[] = [];
	for (let ch = ref.from.chapter; ch <= ref.to.chapter; ch++) {
		const verses = b.chapters[ch - 1];
		const start = ch === ref.from.chapter ? ref.from.verse : 1;
		const end = ch === ref.to.chapter ? ref.to.verse : verses.length;
		for (let v = start; v <= end; v++) out.push({ chapter: ch, verse: v, text: verses[v - 1] });
	}
	return out;
}
