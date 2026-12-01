import { useState } from "react";
import { MessageCircle, User, Mail, Lock } from "lucide-react";

function Register({ onRegister, onSwitchToLogin }) {
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      await onRegister({
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
      });
    } catch (err) {
      setError(err.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    {
      name: "username",
      label: "Username",
      icon: User,
      type: "text",
      autoComplete: "username",
    },
    {
      name: "email",
      label: "Email",
      icon: Mail,
      type: "email",
      autoComplete: "email",
    },
    {
      name: "password",
      label: "Password",
      icon: Lock,
      type: "password",
      autoComplete: "new-password",
    },
    {
      name: "confirmPassword",
      label: "Confirm Password",
      icon: Lock,
      type: "password",
      autoComplete: "new-password",
    },
  ];

  return (
    <div
      style={{
        backgroundColor: "#0b0b12",
        paddingTop: "32px",
        paddingBottom: "32px",
        paddingLeft: "16px",
        paddingRight: "16px",
      }}
      className="flex min-h-dvh items-center justify-center text-white"
    >
      <div
        style={{
          backgroundColor: "#151522",
          paddingTop: "36px",
          paddingBottom: "36px",
          paddingLeft: "32px",
          paddingRight: "32px",
        }}
        className="w-full max-w-md rounded-2xl border border-white/10 shadow-2xl"
      >
        {/* HEADER */}
        <div
          style={{ marginBottom: "28px" }}
          className="flex flex-col items-center text-center"
        >
          <div
            style={{ marginBottom: "16px" }}
            className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-500 to-violet-700 text-white shadow-lg shadow-purple-600/25"
          >
            <MessageCircle size={28} />
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-white">
            Join <span className="text-purple-400">YapZone</span>
          </h1>

          <p style={{ marginTop: "8px" }} className="text-sm text-gray-400">
            Create your account and start connecting.
          </p>
        </div>

        {/* FORM */}
        <form
          onSubmit={handleSubmit}
          style={{ display: "flex", flexDirection: "column", gap: "18px" }}
        >
          {fields.map(({ name, label, icon: Icon, type, autoComplete }) => (
            <div key={name}>
              <label
                htmlFor={name}
                style={{
                  display: "block",
                  marginBottom: "8px",
                }}
                className="text-sm font-medium text-gray-300"
              >
                {label}
              </label>

              <div
                style={{
                  backgroundColor: "#0b0b12",
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  paddingLeft: "14px",
                  paddingRight: "14px",
                  paddingTop: "11px",
                  paddingBottom: "11px",
                }}
                className="rounded-xl border border-white/10 transition focus-within:border-purple-500/60"
              >
                <Icon
                  size={18}
                  style={{ flexShrink: 0 }}
                  className="text-gray-500"
                />

                <input
                  id={name}
                  type={type}
                  name={name}
                  value={form[name]}
                  onChange={handleChange}
                  autoComplete={autoComplete}
                  required
                  placeholder={`Enter ${label.toLowerCase()}`}
                  style={{
                    backgroundColor: "transparent",
                    padding: 0,
                    margin: 0,
                    flex: "1 1 0%",
                    minWidth: 0,
                  }}
                  className="text-sm text-white outline-none placeholder:text-gray-600"
                />
              </div>
            </div>
          ))}

          {/* ERROR MESSAGE */}
          {error && (
            <p
              style={{
                paddingTop: "12px",
                paddingBottom: "12px",
                paddingLeft: "14px",
                paddingRight: "14px",
              }}
              className="rounded-xl border border-red-500/20 bg-red-500/10 text-sm text-red-400"
            >
              {error}
            </p>
          )}

          {/* SUBMIT BUTTON */}
          <button
            type="submit"
            disabled={loading}
            style={{
              marginTop: "6px",
              paddingTop: "13px",
              paddingBottom: "13px",
              paddingLeft: "16px",
              paddingRight: "16px",
            }}
            className="w-full rounded-xl bg-gradient-to-r from-purple-600 to-violet-600 text-sm font-semibold text-white shadow-lg shadow-purple-600/25 transition hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        {/* FOOTER */}
        <p
          style={{ marginTop: "24px" }}
          className="text-center text-sm text-gray-400"
        >
          Already have an account?{" "}
          <button
            type="button"
            onClick={onSwitchToLogin}
            className="font-semibold text-purple-400 transition hover:text-purple-300"
          >
            Sign in
          </button>
        </p>
      </div>
    </div>
  );
}

export default Register;
