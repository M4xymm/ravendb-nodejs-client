import { globSync } from "glob";

const [index, total] = (process.argv[2] ?? "").split("/").map(Number);
if (!Number.isInteger(index) || !Number.isInteger(total) || index < 1 || index > total) {
    console.error("Usage: node scripts/testShard.mjs <index>/<total>");
    process.exit(1);
}

const files = globSync("test/**/*.ts", { ignore: ["test/cloudflare-*/**", "test/deno/**"], posix: true }).sort();

console.log(files.filter((_, i) => i % total === index - 1).join("\n"));
