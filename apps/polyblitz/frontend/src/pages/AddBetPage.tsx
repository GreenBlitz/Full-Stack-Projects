<<<<<<< HEAD
import { useState, type FormEvent } from "react";
import { BackendURL } from "../App";
import axios from "axios";

export function AddBet() {
  const [loading, setLoading] = useState(false);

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

    setLoading(true);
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
      alert("there was an error adding your bet");
    } finally {
      setLoading(false);
    }
  };

=======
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
>>>>>>> 47b0505c349a679d4afa3e60cd584498ee87bcbb
  return (
    <form onSubmit={handleSubmit}>
      <input name="title" placeholder="enter title" required />
      <input name="description" placeholder="enter description" required />
      <input name="optionOne" placeholder="enter option one" required />
      <input name="optionTwo" placeholder="enter option two" required />
      <input type="date" name="closesAt" required />
<<<<<<< HEAD
      <button type="submit" disabled={loading}>
        {loading ? "Adding bet…" : "Add bet"}
      </button>
=======
      <button type="submit">add bet</button>
>>>>>>> 47b0505c349a679d4afa3e60cd584498ee87bcbb
    </form>
  );
}
