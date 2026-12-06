import { useState, type FormEvent } from "react";
import axios from "axios";
import type { PublicUser } from "@repo/polyblitz-types";
import { BackendURL } from "../App";

export function Login({ onLogin }: { onLogin: (user: PublicUser) => void }) {
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);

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
      alert("couldnt log in");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input name="name" placeholder="enter user name" />
      <input name="password" placeholder="enter password" />
      <button type="submit" disabled={loading}>
        {loading ? "Logging in…" : "Log in"}
      </button>
    </form>
  );
}
