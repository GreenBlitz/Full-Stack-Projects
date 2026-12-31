import { useEffect, useState } from "react";
import type { DrivingData } from "@repo/drivers-types";
import axios from "axios";
import { SERVER_URL } from "../App.tsx";
import { LogSelector } from "./components/LogSelector.tsx";
import { ScoresDisplay } from "./components/ScoresDisplay.tsx";
import { StatusCodes } from "http-status-codes";
import { LogDeleter } from "./components/LogDeleter.tsx";
import { useParams } from "react-router-dom";

export const DataViewer = () => {
  const [drivingDataArray, setDrivingDataArray] = useState<DrivingData[]>([]);
  const [drivingData, setDrivingData] = useState<DrivingData | undefined>(
    undefined,
  );
  const [errorMessage, setErrorMessage] = useState<string>("");
  const { name } = useParams<{ name: string | undefined }>();
  useEffect(() => {
    axios.get(SERVER_URL + "/logs").then(
      (result) => {
        if (result.status === StatusCodes.OK) {
          setDrivingDataArray(result.data);
          setErrorMessage("");
        } else {
          setErrorMessage("Error " + result.statusText + ": " + result.data);
        }
      },
      (error: Error) =>
        setErrorMessage(
          `Error ${error.name}: ${error.message} at ${error.stack}`,
        ),
    );
  }, []);
  return (
    <>
      <LogSelector
        setDrivingData={setDrivingData}
        drivingDataArray={drivingDataArray}
        name={name}
      />
      <ScoresDisplay drivingData={drivingData} />
      <LogDeleter drivingData={drivingData} setErrorMessage={setErrorMessage} />
      {errorMessage ?? <h2>{errorMessage}</h2>}
    </>
  );
};
