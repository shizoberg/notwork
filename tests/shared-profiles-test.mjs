// The shared profile list, against a throwaway local Postgres. Skipped where Postgres is not installed.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { functionSandbox } from "./helpers/function-sandbox.mjs";

let installed = true;
try {
  execFileSync("initdb", ["--version"], { stdio: "ignore" });
} catch {
  installed = false;
}

test(
  "the shared list is read only and shows public fields only",
  { skip: !installed },
  async () => {
    const dir = mkdtempSync(join(tmpdir(), "ntw-pg-"));
    const port = 54000 + (process.pid % 900);
    const run = (tool, ...args) =>
      execFileSync(tool, args, {
        stdio: ["ignore", "pipe", "pipe"],
        env: { ...process.env, LC_ALL: "C" },
      });
    const url = (user) => `postgres://${user}@127.0.0.1:${port}/postgres`;
    const sql = (user, text) => run("psql", url(user), "-v", "ON_ERROR_STOP=1", "-Atc", text);
    const sandbox = await functionSandbox();
    run("initdb", "-D", dir, "-U", "owner", "-A", "trust");
    run(
      "pg_ctl",
      "-D",
      dir,
      "-w",
      "-l",
      join(dir, "log"),
      "-o",
      `-p ${port} -h 127.0.0.1 -k ${dir}`,
      "start",
    );
    try {
      run("psql", url("owner"), "-v", "ON_ERROR_STOP=1", "-f", "docs/shared-profiles.sql");
      sql(
        "owner",
        `INSERT INTO profiles (email, phone, name, title, skills, photo_url, verified, listed) VALUES
        ('a@example.com', '555', 'Ada Örnek', 'Tasarımcı', '{Figma," Marka "}', 'https://img.example/a.jpg', true, true),
        ('b@example.com', '556', 'Bora Örnek', 'Mimar', '{}', 'javascript:alert(1)', false, true),
        ('c@example.com', '557', 'Gizli Kişi', 'Avukat', '{}', NULL, false, false)`,
      );
      process.env.SHARED_PROFILES_DATABASE_URL = url("notwork_reader");
      const { default: members } = await sandbox.load("networking-members");
      const list = () =>
        members(new Request("https://notwork.me/api/networking/members?view=people"), {});
      const response = await list();
      assert.equal(response.status, 200);
      const people = await response.json();
      assert.deepEqual(people.map((person) => person.name).sort(), ["Ada Örnek", "Bora Örnek"]);
      const ada = people.find((person) => person.name === "Ada Örnek");
      assert.deepEqual(ada.skills, ["Figma", "Marka"]);
      assert.equal(ada.photoUrl, "https://img.example/a.jpg");
      assert.equal(people.find((person) => person.name === "Bora Örnek").photoUrl, "");
      assert.doesNotMatch(JSON.stringify(people), /example\.com|55[567]/);

      assert.throws(() => sql("notwork_reader", "SELECT email FROM profiles"), /permission denied/);
      assert.throws(
        () =>
          sql(
            "notwork_reader",
            "SET default_transaction_read_only = off; DELETE FROM public_profiles",
          ),
        /permission denied/,
      );

      const { default: profile } = await sandbox.load("member-profile");
      const register = await profile(
        new Request("https://notwork.me/api/member-profile", {
          method: "POST",
          body: JSON.stringify({ action: "register", password: "yeterince-uzun-1" }),
        }),
        {},
      );
      assert.equal(register.status, 410);

      sql("owner", "DROP VIEW public_profiles");
      const failed = await list();
      assert.equal(failed.status, 503);
      assert.equal(failed.headers.get("cache-control"), "no-store");

      const { checkedAddress } = await sandbox.load("_shared-profiles");
      assert.match(
        checkedAddress(
          "postgresql://u:p@db.example.neon.tech/x?sslmode=disable&channel_binding=require",
        ),
        /\?sslmode=verify-full$/,
      );
    } finally {
      delete process.env.SHARED_PROFILES_DATABASE_URL;
      run("pg_ctl", "-D", dir, "-w", "-m", "immediate", "stop");
      rmSync(dir, { recursive: true, force: true });
      sandbox.cleanup();
    }
  },
);
