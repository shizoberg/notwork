import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Mail } from "lucide-react";
import { useState } from "react";
import { SiteFooter, SiteNav } from "@/components/SiteNav";
import { merch, type MerchProduct } from "@/lib/merch";

function Photo({ photo }: { photo: MerchProduct["photos"][number] }) {
  return (
    <span className="ms-photo" data-zoom={photo.zoom}>
      <img src={`/community/${photo.n}.jpg`} alt={photo.alt} />
    </span>
  );
}

function ProductCard({ product }: { product: MerchProduct }) {
  return (
    <li>
      <Link to="/merch/$id" params={{ id: product.id }}>
        <span className="ms-frame">
          {product.photos.slice(0, 2).map((photo) => (
            <Photo key={photo.n} photo={photo} />
          ))}
          <em>Yakında</em>
        </span>
        <strong>{product.name}</strong>
        <span>{product.sizes ? product.sizes.join(", ") : "Tek beden"}</span>
      </Link>
    </li>
  );
}

export function MerchShop() {
  return (
    <div className="min-h-screen">
      <SiteNav />
      <main className="home ms">
        <div className="ev-in">
          <h1>merch</h1>
          <p>Etkinliklerde gördüğün ürünler, yakında satışta.</p>
          <ul className="ms-grid">
            {merch.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
            <li className="ms-tile">
              <Link to="/etkinlikler">
                önce etkinlikte gör <ArrowUpRight aria-hidden="true" />
              </Link>
            </li>
          </ul>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

export function MerchProductPage({ product }: { product: MerchProduct }) {
  const [size, setSize] = useState("");
  const [shown, setShown] = useState(0);
  const subject = `notwork merch: ${product.name}${size ? `, ${size} beden` : ""}`;
  return (
    <div className="min-h-screen">
      <SiteNav />
      <main className="home ms">
        <div className="ev-in">
          <nav className="mp-path" aria-label="Konum">
            <Link to="/merch">Merch</Link> / <span aria-current="page">{product.name}</span>
          </nav>
          <section className="mp-main">
            <div className="mp-gallery">
              <Photo photo={product.photos[shown]} />
              <div role="group" aria-label="Ürün fotoğrafları">
                {product.photos.map((photo, index) => (
                  <button
                    key={photo.n}
                    type="button"
                    aria-label={`${index + 1}. fotoğraf`}
                    aria-pressed={shown === index}
                    onClick={() => setShown(index)}
                  >
                    <Photo photo={photo} />
                  </button>
                ))}
              </div>
            </div>
            <div className="mp-info">
              <h1>{product.name}</h1>
              <p className="mp-status">Yakında satışta</p>
              {product.sizes && (
                <fieldset className="sp-choice">
                  <legend>Beden</legend>
                  {product.sizes.map((option) => (
                    <label key={option}>
                      <input
                        type="radio"
                        name="size"
                        checked={size === option}
                        onChange={() => setSize(option)}
                      />
                      {option}
                    </label>
                  ))}
                </fieldset>
              )}
              <a
                className="mp-buy"
                href={`mailto:berk@notwork.me?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent("Merhaba, bu ürün satışa çıkınca haber verir misiniz?")}`}
              >
                <Mail size={20} aria-hidden="true" /> Satışa çıkınca haber ver
              </a>
              <p>{product.text}</p>
              <ul>
                {product.details.map((detail) => (
                  <li key={detail}>{detail}</li>
                ))}
              </ul>
            </div>
          </section>
          <h2>bunlar da var</h2>
          <ul className="ms-grid">
            {merch
              .filter((other) => other.id !== product.id)
              .map((other) => (
                <ProductCard key={other.id} product={other} />
              ))}
          </ul>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
