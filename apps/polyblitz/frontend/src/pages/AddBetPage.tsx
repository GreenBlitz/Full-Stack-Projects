import type { FormEvent } from "react";
import { BackendURL } from "../App";
import axios from "axios";

const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
  event.preventDefault();
  const form = event.currentTarget;
  const formData = new FormData(form);

  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const optionOne = String(formData.get("optionOne") ?? "").trim();
  const optionTwo = String(formData.get("optionTwo") ?? "").trim();

  if (!title || !description || !optionOne || !optionTwo) {
    alert("Please fill out every field with non-whitespace text.");
    return;
  }

  const closesAt = new Date(String(formData.get("closesAt") ?? "")).getTime();

  try {
    await axios.post(`${BackendURL}/Bet/bets`, {
      title,
      description,
      optionOne: { title: optionOne, wagers: [] },
      optionTwo: { title: optionTwo, wagers: [] },
      closesAt,
    });

    form.reset();
  } catch (error) {
    console.error("Could not create bet:", error);
  }
};

export function AddBet() {
  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-white/10 bg-zinc-900/70 p-6 shadow-xl shadow-black/20 sm:p-8"
    >
      <div className="mb-7">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-emerald-400">
          Start a conversation
        </p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-white">
          Create a bet
        </h2>
        <p className="mt-2 text-sm leading-6 text-zinc-400">
          Set the question, add two outcomes, and let everyone make their call.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <label className="grid gap-2 text-sm font-medium text-zinc-300 md:col-span-2">
          Bet title
          <input
            name="title"
            placeholder="e.g. Will it rain this weekend?"
            required
            className="w-full rounded-xl border border-white/10 bg-zinc-950 px-4 py-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-emerald-400/60 focus:ring-4 focus:ring-emerald-400/10"
          />
        </label>
        <label className="grid gap-2 text-sm font-medium text-zinc-300 md:col-span-2">
          Description
          <textarea
            name="description"
            placeholder="Add a little context for your bet"
            required
            rows={3}
            className="w-full resize-y rounded-xl border border-white/10 bg-zinc-950 px-4 py-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-emerald-400/60 focus:ring-4 focus:ring-emerald-400/10"
          />
        </label>
        <label className="grid gap-2 text-sm font-medium text-zinc-300">
          Option one
          <input
            name="optionOne"
            placeholder="Yes"
            required
            className="w-full rounded-xl border border-white/10 bg-zinc-950 px-4 py-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-emerald-400/60 focus:ring-4 focus:ring-emerald-400/10"
          />
        </label>
        <label className="grid gap-2 text-sm font-medium text-zinc-300">
          Option two
          <input
            name="optionTwo"
            placeholder="No"
            required
            className="w-full rounded-xl border border-white/10 bg-zinc-950 px-4 py-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-emerald-400/60 focus:ring-4 focus:ring-emerald-400/10"
          />
        </label>
        <label className="grid gap-2 text-sm font-medium text-zinc-300">
          Closes at
          <input
            type="date"
            name="closesAt"
            required
            className="w-full rounded-xl border border-white/10 bg-zinc-950 px-4 py-3 text-white outline-none transition focus:border-emerald-400/60 focus:ring-4 focus:ring-emerald-400/10"
          />
        </label>
      </div>
      <button
        type="submit"
        className="mt-6 rounded-xl bg-emerald-400 px-6 py-3 font-bold text-zinc-950 transition hover:bg-emerald-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
      >
        Create bet
      </button>
    </form>
  );
}
