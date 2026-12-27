import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AdminGate } from "@/components/AdminGate";
import { ApplicationsAdmin } from "@/components/ApplicationsAdmin";
import { adminSession } from "@/lib/admin-api";
import { createNoIndexSeo } from "@/lib/seo";

export const Route = createFileRoute("/on-basvuru-admin")({
  head: () => createNoIndexSeo({ title: "Başvurular · admin", description: "notwork başvuruları", path: "/on-basvuru-admin" }),
  component: Admin,
});

function Admin() {
  return (
    <AdminGate>
      <Applications />
    </AdminGate>
  );
}

function Applications() {
  const [error, setError] = useState("");
  return (
    <div className="adm adm-single">
      <main className="adm-main">
        <header className="adm-head">
          <div>
            <h1>Başvurular</h1>
            <p>Sitedeki formlardan gelen başvurular</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href="/admin" className="adm-quiet">
              Yönetim paneli
            </a>
            <button
              type="button"
              className="adm-quiet"
              onClick={() => void adminSession.logout().catch(() => setError("Çıkış yapılamadı. Tekrar dene."))}
            >
              Çıkış yap
            </button>
          </div>
        </header>
        {error && (
          <p role="alert" className="adm-alert">
            {error}
          </p>
        )}
        <ApplicationsAdmin />
      </main>
    </div>
  );
}
