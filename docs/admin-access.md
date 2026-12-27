# Admin erişimi

Şifre hash'leri kodda tutulmaz. Aşağıdaki değişkenler Netlify ortam ayarlarında yoksa ilgili giriş kapalı kalır.

| Değişken                                              | Ne için                                                                |
| ----------------------------------------------------- | ---------------------------------------------------------------------- |
| `ADMIN_PASSWORD_HASH`                                 | Ana admin paneli ve tüm admin API'leri (`scrypt:...` veya SHA-256 hex) |
| `ADMIN_TOTP_SECRET`                                   | İsteğe bağlı ikinci adım: doğrulama uygulamasındaki 6 haneli kod       |
| `NOTWORK_ADMIN_PASSWORD_HASH`                         | Ortak `notwork` organizatör hesabı                                     |
| `LAUNCH_ADMIN_USERNAME`, `LAUNCH_ADMIN_PASSWORD_HASH` | 14 Kasım etkinlik hesabı                                               |
| `ORGANIZER_PASSWORD_HASHES`                           | Etkinliğe özel hesaplar: `14-aralik-2026=<hash>,19-aralik-2026=<hash>` |
| `LAUNCH_ADMIN_SECRET`                                 | Organizatör oturum imzası (en az 32 karakter)                          |

## Ana admin paneli

Şifre için yeni hash (şifre yazarken görünmez, hiçbir yere kaydedilmez):

```bash
node scripts/admin-password.mjs
```

İkinci adımı açmak için anahtar üret, doğrulama uygulamana ekle, sonra Netlify'a gir:

```bash
node scripts/admin-password.mjs --totp
```

Eski SHA-256 hash çalışmaya devam eder. Yeni hash çok daha yavaş denendiği için sızsa bile şifreyi bulmak zordur.

Kurallar:

- Şifre yalnızca girişte ve yeniden doğrulamada gönderilir. Diğer admin istekleri oturum çerezini kullanır; gövdedeki şifre kabul edilmez.
- Oturum 30 dakika işlem yapılmazsa, en geç 8 saat sonra kapanır. Şifre veya ikinci adım anahtarı değişince bütün oturumlar kapanır.
- Bir adresten 15 dakikada 5 yanlış deneme girişi 15 dakika kapatır.
- Silme, dışa aktarma, duyuru gönderme ve geçici şifre işlemleri, şifre son 10 dakikada girilmediyse yeniden sorar.
- Girişler ve bu hassas işlemler paneldeki Güvenlik sekmesinde 90 gün görünür (en fazla 300 satır, IP adresleri kısaltılır). Açık oturumlar da oradan kapatılır.
- Başka siteden gelen istekler reddedilir. Admin sayfalarında yalnızca sitenin kendi betikleri çalışır; analiz ve reklam izleyicileri yüklenmez.

Yeni bir admin API'si `_admin-auth.mts` içindeki `adminRequest` ile başlamalı ve `tests/admin-security.mjs` listesine eklenmeli.

## Organizatör hesapları

Bu hesaplar SHA-256 hash kullanır. Yanlış denemeler IP başına 15 dakikada 10 ile sınırlıdır. Hash üretmek için:

```bash
node -e 'const r=require("readline").createInterface({input:process.stdin,output:process.stderr});r.question("Şifre: ",p=>{console.log(require("crypto").createHash("sha256").update(p).digest("hex"));r.close()});r._writeToOutput=()=>{}'
```

Eski hash'ler herkese açık git geçmişinde kaldı. Aynı şifreler yeniden kullanılmamalı; rastgele üretilmiş uzun şifreler seçilmeli.
