// Creates the values for the admin sign-in. Run it in your own terminal:
//   node scripts/admin-password.mjs          password -> ADMIN_PASSWORD_HASH
//   node scripts/admin-password.mjs --totp   second step -> ADMIN_TOTP_SECRET
// Nothing is saved or sent. Put the printed value into Netlify yourself.
import { randomBytes, scryptSync } from "node:crypto";
import { createInterface } from "node:readline";
import { Writable } from "node:stream";

if (process.argv.includes("--totp")) {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const secret = Array.from(randomBytes(32), (byte) => letters[byte % 32]).join("");
  console.log(`\nADMIN_TOTP_SECRET=${secret}\n`);
  console.log("Bu anahtarı doğrulama uygulamana elle ekle (zamana bağlı, 6 hane, SHA-1, 30 saniye).");
  console.log("Uygulamada kodu gördükten sonra aynı değeri Netlify'a gir.\n");
  process.exit(0);
}

const silent = new Writable({ write: (_chunk, _encoding, done) => done() });
const lines = createInterface({ input: process.stdin, output: silent, terminal: process.stdin.isTTY });
const input = lines[Symbol.asyncIterator]();
async function ask(question) {
  process.stderr.write(question);
  const { value = "" } = await input.next();
  process.stderr.write("\n");
  return value.normalize("NFKC");
}

const password = await ask("Yeni admin şifresi (yazarken görünmez): ");
if (password.length < 14) {
  console.error("Şifre en az 14 karakter olmalı.");
  process.exit(1);
}
if ((await ask("Şifreyi tekrar yaz: ")) !== password) {
  console.error("Şifreler aynı değil.");
  process.exit(1);
}
lines.close();
const [N, r, p] = [65536, 8, 1];
const salt = randomBytes(16);
const hash = scryptSync(password, salt, 32, { N, r, p, maxmem: 256 * N * r });
console.log(
  `ADMIN_PASSWORD_HASH=scrypt:${N}:${r}:${p}:${salt.toString("base64url")}:${hash.toString("base64url")}`,
);
