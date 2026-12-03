import { useState, type FormEvent } from "react";
import axios from "axios";
import type { PublicUser } from "@repo/polyblitz-types";
import { BackendURL } from "../App";

export function AddUser({
  onSignUp,
}: {
  onSignUp: (user: PublicUser) => void;
}) {
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);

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
      alert("couldnt sign up");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input name="name" placeholder="enter user name" />
      <input name="password" placeholder="enter password" />
      <button type="submit" disabled={loading}>
        {loading ? "Signing up…" : "Sign up"}
      </button>
    </form>
  );
}
