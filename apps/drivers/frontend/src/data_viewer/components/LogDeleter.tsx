import axios from "axios";
import { SERVER_URL } from "../../App";
import type { DrivingData } from "@repo/drivers-types";
import { useEffect, useState } from "react";

export interface LogDeleterProps {
  selectedLog: DrivingData | undefined;
  setErrorMessage: React.Dispatch<React.SetStateAction<string>>;
}

export const LogDeleter: React.FC<LogDeleterProps> = ({
  selectedLog,
  setErrorMessage,
}: LogDeleterProps) => {
  const deleteLog = () => {
    if (selectedLog === undefined) {
      alert("add a log before you try to delete one");
      return;
    }
    const confirmed = confirm("Log will be deleted");
    if (!confirmed) return;
    axios.delete(`${SERVER_URL}/logs/${selectedLog.log.name}`).then(
      (res) => {
        alert(`${res.status}, ${res.data.message}`);
        if (res.data.error)
          setErrorMessage("Error " + res.statusText + ": " + res.data);
      },
      (error) => {
        setErrorMessage(
          `Error ${error.name}: ${error.message} at ${error.stack}`,
        );
        console.log(`Error ${error.name}: ${error.message} at ${error.stack}`);
      },
    );
  };
  return (
    <>
      {selectedLog !== undefined ? (
        <button onClick={deleteLog}>Delete Log</button>
      ) : null}
    </>
  );
};
