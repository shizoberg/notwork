import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { RevealText } from "@/components/HomeMotion";
import { SiteFooter, SiteNav } from "@/components/SiteNav";
import { merch, type MerchProduct } from "@/lib/merch";

const photoSrc = (n: number) => `/community/${n}.jpg`;

function ProductCard({ product }: { product: MerchProduct }) {
  const photo = product.photos[0];
  return (
    <li data-tone={product.tone}>
      <Link to="/merch/$id" params={{ id: product.id }}>
        <span className="ms-photo" data-zoom={photo.zoom}>
          <img src={photoSrc(photo.n)} alt={photo.alt} loading="lazy" />
        </span>
        <span className="ms-text">
          <strong>{product.name}</strong>
          <span>{product.short}</span>
          <ArrowUpRight size={26} aria-hidden="true" />
        </span>
      </Link>
    </li>
  );
}

export function MerchShop() {
  return (
    <div className="min-h-screen">
      <SiteNav />
      <main className="home ms">
        <section className="ab-top ms-top">
          <img src={photoSrc(9)} alt="" fetchPriority="high" />
          <div className="ev-in">
            <h1>geceyi üstünde taşı</h1>
            <p>Etkinliklerde gördüğün notwork ürünleri. Hepsi yakında satışta.</p>
          </div>
        </section>
        <ul className="ms-list ev-in">
          {merch.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </ul>
        <section className="np-join">
          <div className="ev-in">
            <h2>
              <RevealText text="önce etkinlikte gör" effect="rise" />
            </h2>
            <Link to="/etkinlikler">
              Etkinlikleri gör <ArrowUpRight size={20} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

export function MerchProductPage({ product }: { product: MerchProduct }) {
  const [size, setSize] = useState("");
  const subject = `notwork merch: ${product.name}${size ? `, ${size} beden` : ""}`;
  return (
    <div className="min-h-screen">
      <SiteNav />
      <main className="home ms mp" data-tone={product.tone}>
        <section className="mp-main ev-in">
          <Link to="/merch" className="mp-back">
            <ArrowLeft size={20} aria-hidden="true" /> Merch
          </Link>
          <ul className="mp-photos" tabIndex={0} aria-label="Ürün fotoğrafları">
            {product.photos.map((photo) => (
              <li key={photo.n} className="ms-photo" data-zoom={photo.zoom}>
                <img src={photoSrc(photo.n)} alt={photo.alt} />
              </li>
            ))}
          </ul>
          <div className="mp-info">
            <h1>{product.name}</h1>
            <p>{product.text}</p>
            <ul>
              {product.details.map((detail) => (
                <li key={detail}>{detail}</li>
              ))}
            </ul>
            {product.sizes && (
              <fieldset className="sp-choice">
                <legend>Hangi beden giyiyorsun?</legend>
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
              Satışa çıkınca haber ver <ArrowUpRight size={20} aria-hidden="true" />
            </a>
          </div>
        </section>
        <section className="mp-more ev-in">
          <h2>diğer ürünler</h2>
          <ul className="ms-list">
            {merch
              .filter((other) => other.id !== product.id)
              .map((other) => (
                <ProductCard key={other.id} product={other} />
              ))}
          </ul>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
