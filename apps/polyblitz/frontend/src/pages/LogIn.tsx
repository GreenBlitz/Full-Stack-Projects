import type { FormEvent } from "react";
import axios from "axios";
import type { PublicUser } from "@repo/polyblitz-types";
import { BackendURL } from "../App";

export function Login({ onLogin }: { onLogin: (user: PublicUser) => void }) {
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    try {
      const name = String(formData.get("name"));
      const password = String(formData.get("password"));
      const response = await axios.post(`${BackendURL}/Users/login`, {
        name: name,
        password: password,
      });
      console.log("Login successful:", response.data);
      onLogin(response.data);
      form.reset();
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-white/10 bg-zinc-900/70 p-6 shadow-xl shadow-black/20 sm:p-8"
    >
      <p className="text-sm font-bold uppercase tracking-[0.18em] text-emerald-400">
        Good to see you
      </p>
      <h3 className="mt-2 text-2xl font-bold text-white">Log in</h3>
      <p className="mt-2 text-sm leading-6 text-zinc-400">
        Welcome back. Pick up where you left off.
      </p>

      <div className="mt-6 grid gap-4">
        <label className="grid gap-2 text-sm font-medium text-zinc-300">
          Username
          <input
            name="name"
            placeholder="Your username"
            autoComplete="username"
            required
            className="w-full rounded-xl border border-white/10 bg-zinc-950 px-4 py-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-emerald-400/60 focus:ring-4 focus:ring-emerald-400/10"
          />
        </label>
        <label className="grid gap-2 text-sm font-medium text-zinc-300">
          Password
          <input
            name="password"
            type="password"
            placeholder="Your password"
            autoComplete="current-password"
            required
            className="w-full rounded-xl border border-white/10 bg-zinc-950 px-4 py-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-emerald-400/60 focus:ring-4 focus:ring-emerald-400/10"
          />
        </label>
        <button
          type="submit"
          className="mt-2 rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-5 py-3 font-bold text-emerald-300 transition hover:border-emerald-300 hover:bg-emerald-400/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
        >
          Log in
        </button>
      </div>
    </form>
  );
}
