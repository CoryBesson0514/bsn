
"use client";

import { useState, type FormEvent } from "react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import styles from "./login.module.css";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setError("");

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
        redirectTo: "/admin",
      });

      if (!result || result.error || !result.ok) {
        setError("Identifiants incorrects.");
        return;
      }

      window.location.assign("/admin");
    } catch {
      setError("Impossible de se connecter.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className={styles.page}>

      <Link
        href="/coming-soon"
        className={styles.back}
      >
        ← Back to website
      </Link>

      <section className={styles.container}>

        <img
          src="/animation/BSN%20New%20Logo%20White.png"
          alt="BSN."
          className={styles.logo}
        />

        <div className={styles.line} />

        <span className={styles.eyebrow}>
          BSN — PRIVATE ACCESS
        </span>

        <h1>Sign in.</h1>

        <p className={styles.description}>
          Independent Creative Studio.
          <br />
          Administration access only.
        </p>

        <form
          className={styles.form}
          onSubmit={handleLogin}
        >

          <label>
            Email address

            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Email"
              autoComplete="username"
              required
            />
          </label>

          <label>
            Password

            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Password"
              autoComplete="current-password"
              required
            />
          </label>

          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}

          <button type="submit" disabled={loading}>
            {loading ? "Connecting..." : "Sign in"}
            <span>↗</span>
          </button>

        </form>

        <div className={styles.security}>
          Restricted area — Authorized personnel only.
        </div>

      </section>

      <footer className={styles.footer}>
        © {new Date().getFullYear()} BSN.
        All rights reserved.
      </footer>

    </main>
  );
}
