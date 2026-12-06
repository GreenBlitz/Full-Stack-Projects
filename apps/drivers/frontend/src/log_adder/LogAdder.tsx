import { type ChangeEvent, useState } from "react";
import axios from "axios";
import { SERVER_URL } from "../App.tsx";

export const LogAdder = () => {
  const [message, setMessage] = useState("");

  const addLog = (changeEvent: ChangeEvent<HTMLInputElement>) => {
    const file = changeEvent.target.files?.item(0) as File;
    const formData = new FormData();
    formData.append("file", file);
    setMessage("Loading...");
    axios.post(`${SERVER_URL}/logs`, formData).then(
      (res) => {
        setMessage(res.statusText);
      },
      (error: Error) =>
        setMessage(`Error ${error.name}: ${error.message} at ${error.stack}`),
    );
  };

  return (
    <>
      <label htmlFor="logFile">Add a log file: </label>
      <input
        onChange={addLog}
        type="file"
        id="logFile"
        name="logFile"
        required={true}
        accept={".wpilog"}
      />
      {message ?? (
        <>
          <br />
          <p>{message}</p>
        </>
      )}
    </>
  );
};
