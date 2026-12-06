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
<<<<<<< HEAD
      console.error("Could not create bet:", error);
=======
      console.error("Could not create bet:", error
>>>>>>> 84028b6efd8c49ded4f14225c74597a3b5f1fbc3
      alert("there was an error adding your bet");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input name="title" placeholder="enter title" required />
      <input name="description" placeholder="enter description" required />
      <input name="optionOne" placeholder="enter option one" required />
      <input name="optionTwo" placeholder="enter option two" required />
      <input type="date" name="closesAt" required />
      <button type="submit" disabled={loading}>
        {loading ? "Adding bet…" : "Add bet"}
      </button>
    </form>
  );
}
