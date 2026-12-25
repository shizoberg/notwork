import * as Dialog from "@radix-ui/react-dialog";
import { Link } from "@tanstack/react-router";
import { ShoppingBag, Trash2, X } from "lucide-react";
import { ProductPhoto } from "@/components/ProductPhoto";
import { Quantity } from "@/components/Quantity";
import { formatLira } from "@/lib/biletimgo-tickets";
import { sendContactMessage } from "@/lib/contact-message";
import { productOf, setCartCount, useCart } from "@/lib/merch-cart";

/** The cart button with its drawer. Nothing is paid here: the order goes out as a ready message. */
export function MerchCart({ open, onOpen }: { open: boolean; onOpen: (open: boolean) => void }) {
  const lines = useCart();
  const count = lines.reduce((sum, line) => sum + line.count, 0);
  const total = lines.reduce((sum, line) => sum + (productOf(line).price ?? 0) * line.count, 0);
  const unpriced = lines.some((line) => !productOf(line).price);
  return (
    <Dialog.Root open={open} onOpenChange={onOpen}>
      <Dialog.Trigger className="ml-button" aria-label={`Sepetim, ${count} ürün`}>
        <ShoppingBag size={20} aria-hidden="true" /> Sepetim
        <b key={count} data-empty={count === 0}>
          {count}
        </b>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="np-shade" />
        <Dialog.Content className="ml-panel" aria-describedby={undefined}>
          <Dialog.Title>Sepetim</Dialog.Title>
          <Dialog.Close className="np-close" aria-label="Kapat">
            <X size={24} aria-hidden="true" />
          </Dialog.Close>
          {lines.length === 0 ? (
            <div className="ml-empty">
              <p>Sepetin boş.</p>
              <Dialog.Close asChild>
                <Link to="/merch">Ürünlere bak</Link>
              </Dialog.Close>
            </div>
          ) : (
            <form
              aria-label="Merch siparişi"
              onSubmit={(event) =>
                sendContactMessage(event, "notwork merch siparişi", [
                  "Merhaba, sipariş vermek istiyorum:\n",
                  ...lines.map((line) => {
                    const product = productOf(line);
                    return [
                      `${line.count} x ${product.name}`,
                      line.size && `${line.size} beden`,
                      product.price
                        ? formatLira(product.price * line.count)
                        : "fiyatını yazar mısınız?",
                    ]
                      .filter(Boolean)
                      .join(", ");
                  }),
                  total > 0 ? `\nAra toplam: ${formatLira(total)}` : "",
                ])
              }
            >
              <ul>
                {lines.map((line) => {
                  const product = productOf(line);
                  return (
                    <li key={line.id + line.size}>
                      <ProductPhoto photo={product.photos[0]} />
                      <div>
                        <strong>{product.name}</strong>
                        {line.size && <span>Beden: {line.size}</span>}
                        <span>{product.price ? formatLira(product.price) : "Fiyatı mesajda"}</span>
                        <div className="ml-row">
                          <Quantity
                            of={product.name}
                            count={line.count}
                            onCount={(next) => setCartCount(line.id, line.size, next)}
                          />
                          <button
                            type="button"
                            aria-label={`${product.name}: sepetten çıkar`}
                            onClick={() => setCartCount(line.id, line.size, 0)}
                          >
                            <Trash2 size={19} aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <dl>
                <dt>Ara toplam</dt>
                <dd>{total > 0 ? formatLira(total) : "Mesajda"}</dd>
              </dl>
              {unpriced && total > 0 && (
                <p>Fiyatı mesajda yazan ürünler ara toplama dahil değil.</p>
              )}
              <button type="submit" value="whatsapp" className="ma-add">
                Siparişi WhatsApp&apos;tan ver
              </button>
              <button type="submit" value="email" className="ma-buy">
                E-posta ile ver
              </button>
              <p>Siparişin hazır bir mesaj olarak açılır. Ödeme ve teslimatı mesajda konuşuruz.</p>
            </form>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
