import { photoSizes } from "@/lib/photo";
import { Link } from "@tanstack/react-router";
import { ChevronDown, Plus } from "lucide-react";
import { useState, type ReactNode } from "react";
import { MerchCart } from "@/components/MerchCart";
import { ProductPhoto } from "@/components/ProductPhoto";
import { Quantity } from "@/components/Quantity";
import { SiteFooter, SiteNav } from "@/components/SiteNav";
import { StickerBoard } from "@/components/StickerBoard";
import { formatLira } from "@/lib/biletimgo-tickets";
import { merch, merchLooks, type MerchProduct } from "@/lib/merch";
import { addToCart } from "@/lib/merch-cart";
import { shortDay } from "@/lib/night-card";
import { splitSiteEvents } from "@/lib/site-events";

const priceOf = (product: MerchProduct) =>
  product.price ? formatLira(product.price) : "Fiyat için sor";

function ProductCard({ product }: { product: MerchProduct }) {
  return (
    <li className="mc">
      <Link to="/merch/$id" params={{ id: product.id }}>
        <span className="mc-photo">
          <ProductPhoto photo={product.photos[0]} />
          <span aria-hidden="true">
            <ProductPhoto photo={product.photos[1]} />
          </span>
        </span>
        <strong>{product.name}</strong>
        <span className="mc-price">{priceOf(product)}</span>
        {product.sizes && <small>{product.sizes.join(", ")}</small>}
      </Link>
    </li>
  );
}

export function MerchShop() {
  const [cartOpen, setCartOpen] = useState(false);
  return (
    <div className="min-h-screen">
      <SiteNav />
      <main className="home ms">
        <section className="ev-in ms-shop">
          <div className="ms-head">
            <h1>merch</h1>
            <MerchCart open={cartOpen} onOpen={setCartOpen} />
          </div>
          <ul className="ms-shelf">
            {merch.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </ul>
        </section>
        <Looks />
      </main>
      <SiteFooter />
    </div>
  );
}

/** Photos from the nights; a dot opens the product it sits on. */
function Looks() {
  const [open, setOpen] = useState("");
  return (
    <section className="ml-looks">
      <div className="ev-in">
        <h2>gecede nasıl duruyor?</h2>
        <ul tabIndex={0} aria-label="Gecelerden fotoğraflar">
          {merchLooks.map((look) => (
            <li key={look.photo}>
              <img src={`/community/${look.photo}.jpg`} {...photoSizes(`/community/${look.photo}.jpg`, "(min-width: 768px) 33vw, 90vw")} alt={look.alt} loading="lazy" />
              {look.spots.map((spot) => {
                const product = merch.find((item) => item.id === spot.id)!;
                const key = `${look.photo}-${spot.id}`;
                return (
                  <span
                    key={key}
                    className="lk"
                    data-side={spot.x > 50 ? "left" : "right"}
                    style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                  >
                    <button
                      type="button"
                      aria-expanded={open === key}
                      aria-label={`Fotoğraftaki ürün: ${product.name}`}
                      onClick={() => setOpen(open === key ? "" : key)}
                    >
                      <Plus size={20} aria-hidden="true" />
                    </button>
                    {open === key && (
                      <Link to="/merch/$id" params={{ id: product.id }}>
                        <strong>{product.name}</strong>
                        Ürüne git
                      </Link>
                    )}
                  </span>
                );
              })}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function MerchProductPage({ product }: { product: MerchProduct }) {
  const { upcoming } = splitSiteEvents();
  const [shown, setShown] = useState(0);
  const [size, setSize] = useState("");
  const [count, setCount] = useState(1);
  const [missing, setMissing] = useState(false);
  const [added, setAdded] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const add = (event: { preventDefault: () => void }, buyNow: boolean) => {
    event.preventDefault();
    if (product.sizes && !size) return setMissing(true);
    addToCart(product.id, size || undefined, count);
    setCount(1);
    setAdded(true);
    if (buyNow) setCartOpen(true);
  };
  return (
    <div className="min-h-screen">
      <SiteNav />
      <main className="home ms">
        <div className="ev-in ms-shop">
          <div className="mp-top">
            <nav className="mp-path" aria-label="Konum">
              <Link to="/merch">Merch</Link> / <span aria-current="page">{product.name}</span>
            </nav>
            <MerchCart open={cartOpen} onOpen={setCartOpen} />
          </div>
          <section className="mp-main">
            <div className="mp-gallery">
              <ProductPhoto key={shown} photo={product.photos[shown]} />
              <div role="group" aria-label="Ürün fotoğrafları">
                {product.photos.map((photo, index) => (
                  <button
                    key={photo.view}
                    type="button"
                    aria-label={`Fotoğraf: ${photo.view}`}
                    aria-pressed={shown === index}
                    onClick={() => setShown(index)}
                  >
                    <ProductPhoto photo={photo} />
                  </button>
                ))}
              </div>
            </div>
            <form
              className="mp-info"
              onSubmit={(event) => add(event, false)}
              aria-label="Sepete ekle"
            >
              <h1>{product.name}</h1>
              <p className="mp-price">{priceOf(product)}</p>
              <p>{product.text}</p>
              {product.sizes && (
                <fieldset data-missing={missing}>
                  <legend>Beden{size && `: ${size}`}</legend>
                  <div className="ma-sizes">
                    {product.sizes.map((option) => (
                      <button
                        key={option}
                        type="button"
                        aria-pressed={size === option}
                        onClick={() => {
                          setSize(option);
                          setMissing(false);
                          setAdded(false);
                        }}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                  <p role="alert">{missing ? "Önce bedenini seç." : ""}</p>
                </fieldset>
              )}
              <div className="mp-buy">
                <Quantity of={product.name} count={count} onCount={setCount} />
                <button type="submit" className="ma-add">
                  Sepete ekle
                </button>
                <button type="button" className="ma-buy" onClick={(event) => add(event, true)}>
                  Hemen al
                </button>
              </div>
              <p role="status" className="mp-added">
                {added && (
                  <>
                    Sepetine eklendi.{" "}
                    <button type="button" onClick={() => setCartOpen(true)}>
                      Sepete git
                    </button>
                  </>
                )}
              </p>
              <Details title="Ürün bilgisi" open>
                <ul>
                  {product.details.map((detail) => (
                    <li key={detail}>{detail}</li>
                  ))}
                </ul>
              </Details>
              <Details title="Ödeme ve teslimat">
                <p>
                  Siparişin WhatsApp ya da e-posta ile bize gelir. Ödemeyi ve teslimatı o mesajda
                  konuşuruz.
                </p>
              </Details>
              <Details title="Almadan önce gör">
                <p>
                  {upcoming.length > 0 && (
                    <>
                      Sıradaki geceler:{" "}
                      {upcoming.map((event, index) => (
                        <span key={event.id}>
                          {index > 0 && ", "}
                          <Link to={event.href ?? "/etkinlikler"}>
                            {shortDay(event.dateIso)} {event.city}
                          </Link>
                        </span>
                      ))}
                      .{" "}
                    </>
                  )}
                  Gelmeden önce ürünün masada olup olmayacağını sor.
                </p>
              </Details>
            </form>
          </section>
          <h2>Diğer ürünler</h2>
          <ul className="ms-shelf">
            {merch
              .filter((other) => other.id !== product.id)
              .map((other) => (
                <ProductCard key={other.id} product={other} />
              ))}
          </ul>
        </div>
        {product.id === "sticker-seti" && <StickerBoard />}
      </main>
      <SiteFooter />
    </div>
  );
}

function Details({
  title,
  open,
  children,
}: {
  title: string;
  open?: boolean;
  children: ReactNode;
}) {
  return (
    <details className="mp-details" open={open}>
      <summary>
        {title} <ChevronDown size={20} aria-hidden="true" />
      </summary>
      {children}
    </details>
  );
}
