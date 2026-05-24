import { useState } from "react";
import { supabase } from "./supabaseClient";

function Auth() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authMessage, setAuthMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleAuthSubmit(event) {
    event.preventDefault();
    setIsSubmitting(true);
    setAuthMessage("");

    const authAction = isSignUp
      ? supabase.auth.signUp({ email, password })
      : supabase.auth.signInWithPassword({ email, password });

    const { error } = await authAction;

    if (error) {
      setAuthMessage(error.message);
      setIsSubmitting(false);
      return;
    }

    setAuthMessage(
      isSignUp
        ? "Account created. Check your email if confirmation is enabled."
        : "Logged in successfully."
    );

    setIsSubmitting(false);
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <p className="eyebrow">SitePulse Manager</p>
        <h1>{isSignUp ? "Create your account" : "Welcome back"}</h1>
        <p>
          Sign in to manage client websites, maintenance tasks, performance
          scores, and security issues.
        </p>

        <form className="auth-form" onSubmit={handleAuthSubmit}>
          <label>
            Email
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>

          <label>
            Password
            <input
              type="password"
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              minLength="6"
            />
          </label>

          <button className="primary-button" type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? "Please wait..."
              : isSignUp
              ? "Create Account"
              : "Log In"}
          </button>
        </form>

        {authMessage && <p className="auth-message">{authMessage}</p>}

        <button
          className="auth-switch"
          type="button"
          onClick={() => {
            setIsSignUp(!isSignUp);
            setAuthMessage("");
          }}
        >
          {isSignUp
            ? "Already have an account? Log in"
            : "Need an account? Sign up"}
        </button>
      </section>
    </main>
  );
}

export default Auth;