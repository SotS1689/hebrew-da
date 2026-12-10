// Builds src/data/wlc.bin (the bundled Westminster Leningrad Codex) from the
// UXLC "Accents" text files. Usage: node dev/make-wlc.mjs "<folder with *.acc.txt>"
// Output text format (then deflated): "#Book" starts a book, "@N" starts
// chapter N, every other line is the next verse (1, 2, 3...) of that chapter.
import fs from "fs";
import path from "path";
import { deflateSync } from "fflate";

const dir = process.argv[2];
if (!dir) { console.error("give the folder of *.acc.txt files"); process.exit(1); }
const ORDER = ["Genesis","Exodus","Leviticus","Numbers","Deuteronomy","Joshua","Judges","Ruth","1 Samuel","2 Samuel","1 Kings","2 Kings","1 Chronicles","2 Chronicles","Ezra","Nehemiah","Esther","Job","Psalm","Proverbs","Ecclesiastes","Song of Solomon","Isaiah","Jeremiah","Lamentations","Ezekiel","Daniel","Hosea","Joel","Amos","Obadiah","Jonah","Micah","Nahum","Habakkuk","Zephaniah","Haggai","Zechariah","Malachi"];
const out = [];
let verses = 0;
for (const book of ORDER) {
	const raw = fs.readFileSync(path.join(dir, book + ".acc.txt"), "utf8");
	out.push("#" + book);
	let ch = 0, nextV = 1;
	for (const line of raw.split(/\r?\n/)) {
		const clean = line.replace(/[\u202a-\u202e\u200e\u200f]/g, "");
		let m = clean.match(/^xxxx\s+Chapter\s+(\d+)/);
		if (m) { ch = Number(m[1]); nextV = 1; out.push("@" + ch); continue; }
		if (clean.startsWith("xxxx") || !clean.trim()) continue;
		m = clean.match(/^[\s\u00a0]*(\d+)[\s\u00a0]*׃(\d+)[\s\u00a0]+(.+?)\s*$/);
		if (!m) { console.error("unparsed:", book, clean.slice(0, 60)); continue; }
		const v = Number(m[1]), c = Number(m[2]);
		if (c !== ch || v !== nextV) console.error("order problem", book, ch, nextV, "got", c, v);
		nextV = v + 1; verses++;
		out.push(m[3]);
	}
}
const bytes = deflateSync(new TextEncoder().encode(out.join("\n")), { level: 9 });
fs.mkdirSync("src/data", { recursive: true });
fs.writeFileSync("src/data/wlc.bin", bytes);
console.log(verses, "verses;", bytes.length, "bytes");
