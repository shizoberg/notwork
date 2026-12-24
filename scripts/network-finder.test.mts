import assert from "node:assert/strict";
import test from "node:test";
import { findPeople } from "../src/lib/network-finder.ts";

const person = (id: string, title: string, skills: string[] = []) => ({ id, name: `Kişi ${id}`, title, skills });
const people = [
  person("dev", "Yazılımcı", ["react"]),
  person("design", "Grafik tasarımcı", ["logo"]),
  person("arch", "İç Mimar"),
  person("law", "Avukat"),
  person("goal", "yatırım", ["müzik"]),
  person("fin", "Yatırım uzmanı", ["finans"]),
  { ...person("guest", "Yazılımcı"), name: "" },
];
const ids = (text: string) => findPeople(text, people).map((row) => row.person.id);

test("what someone looks for outranks what they do", () => {
  assert.equal(ids("Grafik tasarımcıyım, yazılımcı arıyorum")[0], "dev");
  assert.equal(ids("Yazılımcıyım ve grafik tasarımcı arıyorum")[0], "design");
  assert.equal(ids("Kafe açıyorum, mimar arıyorum")[0], "arch");
});
test("a sign-up goal is not a profession, guests stay out", () => {
  assert.deepEqual(ids("yatırımcı arıyorum"), ["fin"]);
  assert.ok(!ids("yazılımcı arıyorum").includes("guest"));
});
test("text without a clue gives nobody", () => assert.deepEqual(ids("Merhaba, yeni insanlarla tanışmak istiyorum"), []));
test("two-word fields match as one field", () => {
  const ai = [person("ai", "Yapay Zekâ Geliştiricisi", ["python"]), person("smart", "Danışman", ["pratik zeka"])];
  assert.deepEqual(findPeople("yapay zeka alanında staj arıyorum", ai).map((row) => [row.person.id, row.why]), [["ai", "yapay zeka ve veri"]]);
});
