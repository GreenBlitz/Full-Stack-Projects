import axios from "axios";
import { SERVER_URL } from "../../App";
import type { DrivingData } from "@repo/drivers-types";

export interface LogDeleterProps {
  drivingData: DrivingData | undefined;
  setErrorMessage: React.Dispatch<React.SetStateAction<string>>;
}

export const LogDeleter: React.FC<LogDeleterProps> = ({
  drivingData,
  setErrorMessage,
}: LogDeleterProps) => {
  const deleteLog = () => {
    if (drivingData === undefined) {
      alert("add a log before you try to delete one");
      return;
    }
    const confirmed = confirm("are you sure you want to delete the log?");
    if (!confirmed) return;
    axios.delete(`${SERVER_URL}/logs/${drivingData.log.name}`).then(
      (res) => {
        alert(`${res.status}, ${res.data.message}`);
        if (res.data.error) {
          setErrorMessage("Error " + res.statusText + ": " + res.data);
        }
      },
      (error: Error) => {
        setErrorMessage(
          `Error ${error.name}: ${error.message} at ${error.stack}`,
        );
        console.log(`Error ${error.name}: ${error.message} at ${error.stack}`);
      },
    );
  };
  return (
    <>
      {drivingData !== undefined ? (
        <button
          onClick={deleteLog}
          className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700"
        >
          Delete Log
        </button>
      ) : null}
    </>
  );
};
