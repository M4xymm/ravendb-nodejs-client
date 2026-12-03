import { readFileSync } from "node:fs";
import { globSync } from "glob";

const [index, total] = (process.argv[2] ?? "").split("/").map(Number);
if (!Number.isInteger(index) || !Number.isInteger(total) || index < 1 || index > total) {
    console.error("Usage: node scripts/testShard.mjs <index>/<total>");
    process.exit(1);
}

const timings = JSON.parse(readFileSync(new URL("./testShardTimings.json", import.meta.url), "utf8"));
const defaultSeconds = 1;

const files = globSync("test/**/*.ts", { ignore: ["test/cloudflare-*/**", "test/deno/**"], posix: true })
    .map(file => ({ file, seconds: timings[file] ?? defaultSeconds }))
    .sort((a, b) => b.seconds - a.seconds || a.file.localeCompare(b.file));

const shards = Array.from({ length: total }, () => ({ seconds: 0, files: [] }));
for (const { file, seconds } of files) {
    const lightest = shards.reduce((min, shard) => shard.seconds < min.seconds ? shard : min);
    lightest.seconds += seconds;
    lightest.files.push(file);
}

console.log(shards[index - 1].files.sort().join("\n"));
