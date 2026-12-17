//בס"ד

export const API_URL = import.meta.env.VITE_API_URL;

const teamPageUrl = "/api/v1/teamPage/";

export const fetchTeamNumbers = async () => {
  const url = `${API_URL}${teamPageUrl}teamNumbers`;

  const response = await fetch(url, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Server Error: ${errorText}`);
  }
  const data = await response.json();
  return data.teamNumbers.map(Number).sort((a: number, b: number) => a - b);
};
