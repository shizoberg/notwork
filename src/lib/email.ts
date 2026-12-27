/**
 * The one form in which an e-mail address is stored, compared and hashed.
 * Never lower-case an address with tr-TR: it turns "ILKER@GMAIL.COM" into "ılker@gmaıl.com",
 * which no mailbox answers to. Addresses that were stored that way still compare equal here.
 */
export function normalizeEmail(value: string) {
  return value.trim().replace(/[İı]/g, "i").toLowerCase();
}
