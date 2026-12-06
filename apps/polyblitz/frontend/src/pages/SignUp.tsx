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
      const name = String(formData.get("name")).trim();
      const password = String(formData.get("password")).trim();
      const nameRegex = /^(?:[A-Za-z]+|[\u05D0-\u05EA]+)$/u;
      if (!nameRegex.test(name)) {
        alert(
          "Name is empty or has unacceptable characters, name can contain only English letters or only Hebrew letters",
        );
        form.reset();
        return;
      }

      const passRegex = /^[\x21-\x7E]{1,16}$/;
      if (!passRegex.test(password)) {
        alert(
          "Password is empty or has unacceptable characters, password can only be length 1-16 and can only contain english letters, numbers and non whitespace special characters",
        );
        return;
      }

      const response = await axios.post(`${BackendURL}/Users/User`, {
        name: name,
        password: password,
      });
      console.log(response.data);
      onSignUp(response.data);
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
