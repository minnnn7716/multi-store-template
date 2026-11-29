import assert from "node:assert/strict";

const base = process.env.TEST_BASE_URL ?? "http://127.0.0.1:3000";
const paths = process.argv.slice(2);
for (const route of paths.length ? paths : ["/"]) {
  const response = await fetch(base + route);
  const html = await response.text();
  const expected = route.includes("unknown") ? 404 : 200;
  assert.equal(response.status, expected, `${route} HTTP status`);
  if (expected === 200) assert.match(html, /<html[^>]*lang="zh-Hant"/);
  console.log(`${route}: HTTP ${response.status} 正常。`);
}
