"use client";

import { useEffect, useState } from "react";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendSignInLinkToEmail,
  isSignInWithEmailLink,
  signInWithEmailLink,
} from "firebase/auth";
import { auth } from "../lib/firebase";
import { signInSchema, signUpSchema, emailLinkSchema } from "../lib/schemas";
import type { SignInInput, SignUpInput, EmailLinkInput } from "../lib/schemas";

type Mode = "signin" | "signup" | "emaillink";

export function AuthForm() {
  const [mode, setMode] = useState<Mode>("signin");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // form data
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // check if this is an email link sign-in on component mount
  useEffect(() => {
    if (isSignInWithEmailLink(auth, window.location.href)) {
      handleEmailLinkSignIn();
    }
  }, []);

  async function handleEmailLinkSignIn() {
    const email = window.localStorage.getItem("emailForSignIn");
    if (!email) {
      setError("Email not found. Please try signing in again");
      return;
    }

    try {
      setLoading(true);
      // Firebase check if email and token match
      await signInWithEmailLink(auth, email, window.location.href);
      window.localStorage.removeItem("emailForSignIn");
      setSuccess("Successfully signed in!");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      if (mode === "signin") {
        const validData = signInSchema.parse({ email, password });
        await signInWithEmailAndPassword(
          auth,
          validData.email,
          validData.password
        );
        setSuccess("Signed in successfully!");
      } else if (mode === "signup") {
        const validData = signUpSchema.parse({ email, password });
        await createUserWithEmailAndPassword(
          auth,
          validData.email,
          validData.password
        );
        setSuccess("Account created successfully!");
      } else if (mode === "emaillink") {
        const validData = emailLinkSchema.parse({ email });
        const actionCodeSettings = {
          url: window.location.origin,
          handleCodeInApp: true,
        };
        await sendSignInLinkToEmail(auth, validData.email, actionCodeSettings);
        window.localStorage.setItem("emailForSignIn", validData.email);
        setSuccess("Sign-in link sent to your email!");
      }
    } catch (err: any) {
      if (err.errors) {
        // zod validation error
        setError(err.error[0]?.message || "validation failed");
      } else {
        // firebase error
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card" style={{ maxWidth: "400px", margin: "0 auto" }}>
      <h2>
        {mode === "signin"
          ? "Sign In"
          : mode === "signup"
          ? "Sign Up"
          : "Email Link Sign In"}
      </h2>

      {error && (
        <div style={{ color: "var(--danger)", marginBottom: "12px" }}>
          {error}
        </div>
      )}
      {success && (
        <div style={{ color: "var(--primary)", marginBottom: "12px" }}>
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: "12px" }}>
          <input
            className="input"
            type="email"
            placeholder="Email"
            autoComplete="true"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ width: "100%" }}
          />
        </div>

        {mode !== "emaillink" && (
          <div style={{ marginBottom: "12px" }}>
            <input
              className="input"
              type="password"
              placeholder="Password"
              autoComplete="true"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{ width: "100%" }}
            />
          </div>
        )}

        <button
          className="btn"
          type="submit"
          disabled={loading}
          style={{ width: "100%" }}
        >
          {loading
            ? "Loading..."
            : mode === "signin"
            ? "Sign In"
            : mode === "signup"
            ? "Sign Up"
            : "Send Email Link"}
        </button>
      </form>

      <div className="spacer" />

      <div style={{ textAlign: "center", fontSize: "14px" }}>
        {mode === "signin" && (
          <>
            <button
              className="btn secondary"
              onClick={() => setMode("signup")}
              style={{ marginRight: "8px" }}
            >
              Need an account?
            </button>
            <button
              className="btn secondary"
              onClick={() => setMode("emaillink")}
            >
              Use Email Link
            </button>
          </>
        )}
        {mode === "signup" && (
          <>
            <button
              className="btn secondary"
              onClick={() => setMode("signin")}
              style={{ marginRight: "8px" }}
            >
              Have an account?
            </button>
            <button
              className="btn secondary"
              onClick={() => setMode("emaillink")}
            >
              Use Email Link
            </button>
          </>
        )}
        {mode === "emaillink" && (
          <button className="btn secondary" onClick={() => setMode("signin")}>
            Back to Sign In
          </button>
        )}
      </div>
    </div>
  );
}
