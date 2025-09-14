import React, { useState } from "react";

// --- API config & helpers ---
const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:10000";

function getToken() {
  return localStorage.getItem("token");
}

async function apiPost(path, body) {
  const r = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${getToken() || ""}`,
    },
    body: JSON.stringify(body),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data?.error || `POST ${path} failed (${r.status})`);
  return data;
}

/* ---------------- Header met logo ---------------- */
function Header() {
  const [imgOk, setImgOk] = useState(true);
  return (
    <header className="sticky">
      <div
        className="container"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "12px 16px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {imgOk ? (
            <img
              src="/fuelgo-logo.png"
              alt="FuelGo"
              style={{ height: 32, width: "auto" }}
              onError={() => setImgOk(false)}
            />
          ) : (
            <div
              style={{
                height: 32,
                width: 32,
                background: "#0b3654",
                color: "#fff",
                borderRadius: 8,
                display: "grid",
                placeContent: "center",
                fontWeight: 800,
                fontSize: 12,
              }}
            >
              FG
            </div>
          )}
          <div>
            <div style={{ fontWeight: 800, color: "#0b3654" }}>FuelGo</div>
            <div className="muted">Wallet-first tanken & laden</div>
          </div>
        </div>
      </div>
    </header>
  );
}

/* --------------- Auth pagina: signup + login --------------- */
export default function App() {
  // Sign-up (bedrijf aanmaken)
  const [companyName, setCompanyName] = useState("");
  const [emailAdmin, setEmailAdmin] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [kvk, setKvk] = useState("");
  const [vat, setVat] = useState("");
  const [passwordAdmin, setPasswordAdmin] = useState("");

  // Login
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function signupCompany() {
    try {
      setBusy(true);
      setMsg("");
      const data = await apiPost("/auth/signup-company", {
        companyName,
        email: emailAdmin,
        password: passwordAdmin,
        firstName,
        lastName,
        kvk,
        vat,
      });
      localStorage.setItem("token", data.token);
      setMsg("Bedrijf aangemaakt! Je bent ingelogd als admin.");
      setCompanyName("");
      setEmailAdmin("");
      setFirstName("");
      setLastName("");
      setKvk("");
      setVat("");
      setPasswordAdmin("");
    } catch (e) {
      setMsg("Aanmaken mislukt: " + e.message);
    } finally {
      setBusy(false);
    }
  }

  async function login() {
    try {
      setBusy(true);
      setMsg("");
      const data = await apiPost("/auth/login", {
        email: loginEmail,
        password: loginPassword,
      });
      localStorage.setItem("token", data.token);
      setMsg("Ingelogd!");
      setLoginEmail("");
      setLoginPassword("");
    } catch (e) {
      setMsg("Inloggen mislukt: " + e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <Header />
      <div className="container">
        {msg && (
          <div className="card p-4 mt-4" style={{ borderColor: "#bfdbfe", background: "#eff6ff" }}>
            ℹ️ {msg}
          </div>
        )}
        {busy && <div className="card p-4 mt-4">Laden…</div>}

        <div className="grid grid-2 mt-4" style={{ gap: 24, alignItems: "start" }}>
          {/* Links: nieuw bedrijf */}
          <div className="card p-4">
            <div style={{ fontWeight: 700, color: "#0b3654", marginBottom: 12 }}>
              Nieuw bedrijf aanmelden
            </div>

            <div className="grid" style={{ gap: 10 }}>
              <input className="input" placeholder="Bedrijfsnaam"
                     value={companyName} onChange={(e) => setCompanyName(e.target.value)} required />
              <input className="input" placeholder="Admin e-mail" type="email"
                     value={emailAdmin} onChange={(e) => setEmailAdmin(e.target.value)} required />

              <div className="grid grid-2" style={{ gap: 10 }}>
                <input className="input" placeholder="Voornaam (optioneel)"
                       value={firstName} onChange={(e) => setFirstName(e.target.value)} />
                <input className="input" placeholder="Achternaam (optioneel)"
                       value={lastName} onChange={(e) => setLastName(e.target.value)} />
              </div>

              <div className="grid grid-2" style={{ gap: 10 }}>
                <input className="input" placeholder="KvK-nummer"
                       value={kvk} onChange={(e) => setKvk(e.target.value)} />
                <input className="input" placeholder="BTW-nummer"
                       value={vat} onChange={(e) => setVat(e.target.value)} />
              </div>

              <input className="input" placeholder="Wachtwoord" type="password"
                     value={passwordAdmin} onChange={(e) => setPasswordAdmin(e.target.value)} required />

              <div>
                <button className="btn" onClick={signupCompany} disabled={busy}>
                  Bedrijf aanmaken
                </button>
              </div>
            </div>
          </div>

          {/* Rechts: inloggen */}
          <div className="card p-4">
            <div style={{ fontWeight: 700, color: "#0b3654", marginBottom: 12 }}>
              Inloggen
            </div>

            <div className="grid" style={{ gap: 10 }}>
              <input className="input" placeholder="E-mail" type="email"
                     value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} />
              <input className="input" placeholder="Wachtwoord" type="password"
                     value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} />

              <div>
                <button className="btn" onClick={login} disabled={busy}>
                  Log in
                </button>
              </div>
            </div>
          </div>
        </div>

        <footer style={{ textAlign: "center" }} className="muted mt-4">
          © {new Date().getFullYear()} FuelGo
        </footer>
      </div>
    </div>
  );
}
