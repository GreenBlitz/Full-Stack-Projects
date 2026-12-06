import type { FormEvent } from "react";
import axios from "axios";
import type { PublicUser } from "@repo/polyblitz-types";
import { BackendURL } from "../App";

export function AddUser({
  onSignUp,
}: {
  onSignUp: (user: PublicUser) => void;
}) {
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    try {
      const response = await axios.post(`${BackendURL}/Users/User`, {
        name: String(formData.get("name")),
        password: String(formData.get("password")),
      });
      console.log(response.data);
      onSignUp(response.data);
      form.reset();
    } catch (error) {
      console.error("Could not sign in:", error);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-white/10 bg-zinc-900/70 p-6 shadow-xl shadow-black/20 sm:p-8"
    >
      <p className="text-sm font-bold uppercase tracking-[0.18em] text-emerald-400">
        New around here?
      </p>
      <h3 className="mt-2 text-2xl font-bold text-white">Create an account</h3>
      <p className="mt-2 text-sm leading-6 text-zinc-400">
        Sign up to start taking a position on bets.
      </p>

      <div className="mt-6 grid gap-4">
        <label className="grid gap-2 text-sm font-medium text-zinc-300">
          Username
          <input
            name="name"
            placeholder="Choose a username"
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
            placeholder="Create a password"
            autoComplete="new-password"
            required
            className="w-full rounded-xl border border-white/10 bg-zinc-950 px-4 py-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-emerald-400/60 focus:ring-4 focus:ring-emerald-400/10"
          />
        </label>
        <button
          type="submit"
          className="mt-2 rounded-xl bg-emerald-400 px-5 py-3 font-bold text-zinc-950 transition hover:bg-emerald-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
        >
          Sign up
        </button>
      </div>
    </form>
  );
}
