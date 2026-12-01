import { useState } from "react";
import { MessageCircle, Lock, User, Eye, EyeOff } from "lucide-react";

function Login({ onLogin, onSwitchToRegister }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!username.trim() || !password) {
      setError("Please enter your username and password.");
      return;
    }

    try {
      setLoading(true);
      await onLogin(username.trim(), password);
    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{ backgroundColor: "#0b0b12", padding: "24px 16px" }}
      className="flex min-h-dvh items-center justify-center bg-[#0b0b12] px-4 text-white"
    >
      <div
        style={{ padding: "36px 32px", backgroundColor: "#151522" }}
        className="w-full max-w-md rounded-2xl border border-white/10 bg-[#151522] p-8 shadow-2xl"
      >
        {/* HEADER */}
        <div
          style={{ marginBottom: "28px" }}
          className="mb-7 flex flex-col items-center text-center"
        >
          <div
            style={{ marginBottom: "16px" }}
            className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-500 to-violet-700 text-white shadow-lg shadow-purple-600/25"
          >
            <MessageCircle size={28} />
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-white">
            Welcome to <span className="text-purple-400">YapZone</span>
          </h1>

          <p
            style={{ marginTop: "8px" }}
            className="mt-2 text-sm text-gray-400"
          >
            Your conversations start here.
          </p>
        </div>

        {/* FORM */}
        <form
          onSubmit={handleSubmit}
          style={{ gap: "20px" }}
          className="flex flex-col space-y-5"
        >
          {/* USERNAME */}
          <div>
            <label
              style={{ marginBottom: "8px" }}
              className="mb-2 block text-sm font-medium text-gray-300"
            >
              Username
            </label>

            <div
              style={{ padding: "0 14px" }}
              className="flex items-center rounded-xl border border-white/10 bg-[#0b0b12] px-3.5 transition focus-within:border-purple-500/60"
            >
              <User size={18} className="shrink-0 text-gray-500" />

              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                style={{ padding: "12px" }}
                className="w-full bg-transparent px-3 py-3 text-sm text-white outline-none placeholder:text-gray-600"
              />
            </div>
          </div>

          {/* PASSWORD */}
          <div>
            <label
              style={{ marginBottom: "8px" }}
              className="mb-2 block text-sm font-medium text-gray-300"
            >
              Password
            </label>

            <div
              style={{ padding: "0 14px" }}
              className="flex items-center rounded-xl border border-white/10 bg-[#0b0b12] px-3.5 transition focus-within:border-purple-500/60"
            >
              <Lock size={18} className="shrink-0 text-gray-500" />

              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                style={{ padding: "12px" }}
                className="w-full bg-transparent px-3 py-3 text-sm text-white outline-none placeholder:text-gray-600"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                style={{ padding: "6px" }}
                className="shrink-0 rounded-lg text-gray-500 transition hover:bg-white/5 hover:text-white"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* ERROR MESSAGE */}
          {error && (
            <p
              style={{ padding: "12px 14px" }}
              className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400"
            >
              {error}
            </p>
          )}

          {/* SUBMIT BUTTON */}
          <button
            type="submit"
            disabled={loading}
            style={{ padding: "13px 16px", marginTop: "4px" }}
            className="mt-1 w-full rounded-xl bg-gradient-to-r from-purple-600 to-violet-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-purple-600/25 transition hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        {/* FOOTER */}
        <p
          style={{ marginTop: "24px" }}
          className="mt-6 text-center text-sm text-gray-400"
        >
          Don&apos;t have an account?{" "}
          <button
            type="button"
            onClick={onSwitchToRegister}
            className="font-semibold text-purple-400 transition hover:text-purple-300"
          >
            Create account
          </button>
        </p>
      </div>
    </div>
  );
}

export default Login;
