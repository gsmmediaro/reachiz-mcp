import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => readFileSync(join(root, path), "utf8");
const readJson = (path) => JSON.parse(read(path));

const ENDPOINT = "https://app.reachiz.com/mcp";
const PLUGIN_MANIFESTS = ["plugin.json", ".claude-plugin/plugin.json", ".cursor-plugin/plugin.json"];
const JSON_FILES = [...PLUGIN_MANIFESTS, "server.json", "mcp.json", ".mcp.json", "glama.json"];

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const skillsRoot = join(root, "skills");
const skillDirs = existsSync(skillsRoot) ? readdirSync(skillsRoot).filter((name) => statSync(join(skillsRoot, name)).isDirectory()) : [];

const frontmatter = (markdown) => {
  const match = markdown.replace(/\r\n/g, "\n").match(/^---\n([\s\S]*?)\n---\n/);
  assert.ok(match, "SKILL.md must open with YAML frontmatter");
  const fields = {};
  for (const line of match[1].split("\n")) {
    const field = line.match(/^([A-Za-z][\w-]*):\s*(.*)$/);
    if (field) fields[field[1]] = field[2].replace(/^"(.*)"$/, "$1").replace(/^'(.*)'$/, "$1");
  }
  return fields;
};

test("every manifest is valid JSON", () => {
  for (const file of JSON_FILES) assert.doesNotThrow(() => readJson(file), file);
});

test("the MCP endpoint is identical in every manifest and the README", () => {
  assert.equal(readJson("mcp.json").mcpServers.reachiz.url, ENDPOINT);
  assert.equal(readJson(".mcp.json").mcpServers.reachiz.url, ENDPOINT);
  assert.equal(readJson("server.json").remotes[0].url, ENDPOINT);
  assert.match(read("README.md"), new RegExp(escapeRegExp(ENDPOINT)));
});

test("every plugin manifest carries the same version as the server entry", () => {
  const versions = [...PLUGIN_MANIFESTS, "server.json"].map((file) => readJson(file).version);
  assert.equal(new Set(versions).size, 1, `versions differ: ${versions.join(", ")}`);
});

test("every plugin manifest declares a name, description and author", () => {
  for (const file of PLUGIN_MANIFESTS) {
    const manifest = readJson(file);
    assert.ok(manifest.name, `${file}: name`);
    assert.ok(manifest.description, `${file}: description`);
    assert.ok(manifest.author?.name, `${file}: author.name`);
    assert.ok(manifest.homepage || manifest.repository, `${file}: homepage or repository`);
  }
});

test("server.json is a registry entry for the hosted server", () => {
  const server = readJson("server.json");
  assert.equal(server.name, "com.reachiz/mcp");
  assert.equal(server.remotes[0].type, "streamable-http");
  assert.ok(server.description.length <= 100, `description is ${server.description.length} characters, the registry allows 100`);
});

test("each skill directory has a SKILL.md named after it", () => {
  for (const dir of skillDirs) {
    const fields = frontmatter(read(`skills/${dir}/SKILL.md`));
    assert.equal(fields.name, dir, `skills/${dir}/SKILL.md: name must equal the directory name`);
  }
});

test("every skill describes when to use it within the 1024-character limit", () => {
  for (const dir of skillDirs) {
    const fields = frontmatter(read(`skills/${dir}/SKILL.md`));
    assert.ok(fields.description, `skills/${dir}/SKILL.md: description is required`);
    assert.ok(fields.description.length <= 1024, `skills/${dir}/SKILL.md: description is ${fields.description.length} characters`);
    assert.deepEqual(Object.keys(fields).sort(), ["description", "name"], `skills/${dir}/SKILL.md: only name and description belong in frontmatter`);
  }
});

test("every relative document reference in a skill resolves", () => {
  for (const dir of skillDirs) {
    const file = `skills/${dir}/SKILL.md`;
    const markdown = read(file).replace(/\r\n/g, "\n");
    const targets = [...markdown.matchAll(/\]\(([^)\s]+)\)/g)].map((match) => match[1]).filter((target) => !/^[a-z]+:\/\//i.test(target) && !target.startsWith("#"));
    for (const target of targets) {
      assert.ok(existsSync(resolve(root, "skills", dir, target.split("#")[0])), `${file} links to missing ${target}`);
    }
    for (const mentioned of markdown.matchAll(/references\/[\w.-]+\.md/g)) {
      assert.ok(existsSync(resolve(root, "skills", dir, mentioned[0])), `${file} mentions missing ${mentioned[0]}`);
    }
  }
});

test("no tracked text file carries a live API key", () => {
  const patterns = [/rz_live_[A-Za-z0-9]{16,}/, /sk-[A-Za-z0-9]{20,}/, /ghp_[A-Za-z0-9]{20,}/, /Bearer\s+[A-Za-z0-9._-]{24,}/];
  for (const file of JSON_FILES.concat("README.md", skillDirs.map((dir) => `skills/${dir}/SKILL.md`))) {
    const text = read(file);
    for (const pattern of patterns) assert.doesNotMatch(text, pattern, file);
  }
});

test("a skill that shows confirm: true also tells the agent to get approval", () => {
  for (const dir of skillDirs) {
    const text = read(`skills/${dir}/SKILL.md`);
    if (!/confirm:\s*true/.test(text)) continue;
    assert.match(text, /approv|ask the user|their (OK|approval)/i, `skills/${dir}/SKILL.md: confirm: true without an approval rule`);
  }
});

test("a skill that names a non-default tool also documents the call_tool wrapper", () => {
  const nonDefault = /\b(get_searches_by_id|get_conversations|post_conversations|get_autopilot_plays_by_id|post_autopilot|patch_autopilot|get_autopilot_alerts)\b/;
  for (const dir of skillDirs) {
    const text = read(`skills/${dir}/SKILL.md`);
    if (!nonDefault.test(text)) continue;
    assert.match(text, /call_tool/, `skills/${dir}/SKILL.md: names a non-default tool without the call_tool wrapper`);
  }
});
