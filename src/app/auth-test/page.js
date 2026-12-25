"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export default function AuthTestPage() {
  const [mode, setMode] = useState("register");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const { data: session, isPending, refetch } = authClient.useSession();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const result =
        mode === "register"
          ? await authClient.signUp.email({
              name,
              email,
              password,
            })
          : await authClient.signIn.email({
              email,
              password,
            });

      if (result.error) {
        setError(result.error.message || "Authentication failed.");
        return;
      }

      setMessage(
        mode === "register" ? "Registration successful!" : "Login successful!",
      );

      await refetch();
      setPassword("");
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };
  const handleGetToken = async () => {
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const { data, error } = await authClient.token();

      if (error) {
        setError(error.message || "JWT generation failed.");
        return;
      }

      console.log("JWT successfully generated:", Boolean(data?.token));

      setMessage(
        data?.token
          ? "JWT generated successfully! Check the browser console."
          : "No token returned.",
      );
    } catch (err) {
      setError(err.message || "JWT generation failed.");
    } finally {
      setLoading(false);
    }
  };
  const handleCopyToken = async () => {
    try {
      const { data, error } = await authClient.token();

      if (error) {
        setError(error.message || "Token generation failed.");
        return;
      }

      await navigator.clipboard.writeText(data.token);
      setMessage("JWT copied! Paste it into Thunder Client.");
    } catch (err) {
      setError(err.message || "Could not copy token.");
    }
  };

  const handleLogout = async () => {
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const result = await authClient.signOut();

      if (result.error) {
        setError(result.error.message || "Logout failed.");
        return;
      }

      setMessage("Logged out successfully.");
      await refetch();
    } catch (err) {
      setError(err.message || "Logout failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F7FAF7] px-4 py-12 text-[#14251C]">
      <div className="w-full max-w-md rounded-2xl border border-[#064B32]/10 bg-white p-8 shadow-xl shadow-[#064B32]/5">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#064B32] text-2xl font-bold text-white">
            W
          </div>

          <h1 className="text-2xl font-bold">WasteWise Authentication</h1>

          <p className="mt-2 text-sm text-gray-500">
            Test your Better Auth integration
          </p>
        </div>

        {isPending ? (
          <p className="py-8 text-center text-sm text-gray-500">
            Checking session...
          </p>
        ) : session?.user ? (
          <div className="space-y-5">
            <div className="rounded-xl border border-green-200 bg-green-50 p-5">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-green-800">
                <span className="h-2.5 w-2.5 rounded-full bg-green-500" />
                Authenticated successfully
              </div>

              <p className="text-sm text-gray-600">Name</p>
              <p className="mb-3 font-semibold">{session.user.name}</p>

              <p className="text-sm text-gray-600">Email</p>
              <p className="font-semibold">{session.user.email}</p>

              <p className="mt-3 text-xs text-green-700">
                A valid session is active in this browser.
              </p>
            </div>
            <button
              onClick={handleGetToken}
              disabled={loading}
              className="w-full rounded-xl bg-[#39D900] px-4 py-3 font-semibold text-[#14251C] transition hover:bg-[#32c400] disabled:opacity-50"
            >
              {loading ? "Generating..." : "Test JWT Generation"}
            </button>
            <button
              onClick={handleCopyToken}
              className="w-full rounded-xl bg-[#39D900] px-4 py-3 font-semibold text-[#14251C] hover:bg-[#32c400]"
            >
              Copy JWT for Thunder Client
            </button>

            <button
              onClick={handleLogout}
              disabled={loading}
              className="w-full rounded-xl bg-red-600 px-4 py-3 font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
            >
              {loading ? "Logging out..." : "Logout"}
            </button>
          </div>
        ) : (
          <>
            <div className="mb-6 grid grid-cols-2 rounded-xl bg-gray-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setError("");
                  setMessage("");
                }}
                className={`rounded-lg py-2.5 text-sm font-semibold transition ${
                  mode === "register"
                    ? "bg-[#064B32] text-white shadow"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Register
              </button>

              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError("");
                  setMessage("");
                }}
                className={`rounded-lg py-2.5 text-sm font-semibold transition ${
                  mode === "login"
                    ? "bg-[#064B32] text-white shadow"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Login
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "register" && (
                <div>
                  <label className="mb-1.5 block text-sm font-medium">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#064B32] focus:ring-2 focus:ring-[#064B32]/10"
                  />
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-sm font-medium">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#064B32] focus:ring-2 focus:ring-[#064B32]/10"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium">
                  Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#064B32] focus:ring-2 focus:ring-[#064B32]/10"
                />
              </div>

              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              {message && (
                <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                  {message}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#064B32] px-4 py-3 font-semibold text-white transition hover:bg-[#043b27] disabled:opacity-50"
              >
                {loading
                  ? "Please wait..."
                  : mode === "register"
                    ? "Create Account"
                    : "Login to Account"}
              </button>
            </form>

            <p className="mt-6 text-center text-xs text-gray-400">
              WasteWise · Better Auth Integration Test
            </p>
          </>
        )}

        {(error || message) && session?.user && (
          <p className="mt-4 text-center text-sm text-gray-600">
            {error || message}
          </p>
        )}
      </div>
    </main>
  );
}
