import * as React from "react";
import { type ChangeEvent, type SetStateAction, useEffect } from "react";
import { type DrivingData } from "@repo/drivers-types";

interface SelectorProps {
  setDrivingData: React.Dispatch<SetStateAction<DrivingData | undefined>>;
  drivingDataArray: DrivingData[];
  name: string | undefined;
}

export const LogSelector: React.FC<SelectorProps> = ({
  setDrivingData,
  drivingDataArray,
}) => {
  const setDrivingDataOnChange = (
    changeEvent: ChangeEvent<HTMLSelectElement>,
  ) => {
    setDrivingData(drivingDataArray[Number(changeEvent.target.value)]);
  };

  useEffect(() => {
    if (drivingDataArray.length > 0) {
      setDrivingData(drivingDataArray[0]);
    }
  }, [drivingDataArray]);

  return (
    <>
      <select id={"driving data selector"} onChange={setDrivingDataOnChange}>
        <optgroup label={"competition"}>
          {drivingDataArray.map((drivingData, index) => {
            if (drivingData.log.match.type !== "test") {
              return (
                <option key={index} value={index}>
                  {`${drivingData.log.match.type} ${drivingData.log.match.number}`}
                </option>
              );
            }
          })}
        </optgroup>
        <optgroup label={"test"}>
          {drivingDataArray.map((drivingData, index) => {
            if (drivingData.log.match.type === "test") {
              return (
                <option key={index} value={index}>
                  {`${drivingData.log.name} - ${drivingData.log.date.toString()}`}
                </option>
              );
            }
          })}
        </optgroup>
      </select>
    </>
  );
};
