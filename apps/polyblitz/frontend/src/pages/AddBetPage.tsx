import type { FormEvent } from "react";
import { BackendURL } from "../App";
import axios from "axios";

const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
  event.preventDefault();
  const form = event.currentTarget;
  const formData = new FormData(form);
  const closesAtValue = String(formData.get("closesAt") ?? "");
  const closesAt = new Date(closesAtValue).getTime();

  try {
    const response = await axios.post(`${BackendURL}/Bet/bets`, {
      title: String(formData.get("title") ?? ""),
      description: String(formData.get("description") ?? "").trim(),
      optionOne: {
        title: String(formData.get("optionOne") ?? "").trim(),
        wagers: [],
      },
      optionTwo: {
        title: String(formData.get("optionTwo") ?? "").trim(),
        wagers: [],
      },
      closesAt,
    });
    console.log(response.data);
    form.reset();
  } catch (error) {
    console.error("Could not create bet:", error);
  }
};

export function AddBet() {
  return (
    <form onSubmit={handleSubmit}>
      <input name="title" placeholder="enter title" required />
      <input name="description" placeholder="enter description" required />
      <input name="optionOne" placeholder="enter option one" required />
      <input name="optionTwo" placeholder="enter option two" required />
      <input type="date" name="closesAt" required />
      <button type="submit">add bet</button>
    </form>
  );
}
