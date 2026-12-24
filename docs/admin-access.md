# Admin erişimi

Şifre hash'leri kodda tutulmaz. Aşağıdaki değişkenler Netlify ortam ayarlarında yoksa ilgili giriş kapalı kalır.

| Değişken                                              | Ne için                                                                |
| ----------------------------------------------------- | ---------------------------------------------------------------------- |
| `ADMIN_PASSWORD_HASH`                                 | Ana admin paneli ve tüm admin API'leri (SHA-256 hex)                   |
| `NOTWORK_ADMIN_PASSWORD_HASH`                         | Ortak `notwork` organizatör hesabı                                     |
| `LAUNCH_ADMIN_USERNAME`, `LAUNCH_ADMIN_PASSWORD_HASH` | 14 Kasım etkinlik hesabı                                               |
| `ORGANIZER_PASSWORD_HASHES`                           | Etkinliğe özel hesaplar: `14-aralik-2026=<hash>,19-aralik-2026=<hash>` |
| `LAUNCH_ADMIN_SECRET`                                 | Organizatör oturum imzası (en az 32 karakter)                          |

Hash üretmek için (şifre ekranda görünmez, komut geçmişine yazılmaz):

```bash
node -e 'const r=require("readline").createInterface({input:process.stdin,output:process.stderr});r.question("Şifre: ",p=>{console.log(require("crypto").createHash("sha256").update(p).digest("hex"));r.close()});r._writeToOutput=()=>{}'
```

Eski hash'ler herkese açık git geçmişinde kaldı. Aynı şifreler yeniden kullanılmamalı; rastgele üretilmiş uzun şifreler seçilmeli.

Yanlış şifre denemeleri IP başına 15 dakikada 10 ile sınırlıdır.
