import axios from "axios";
import { parseDates } from "@repo/flow-utils";

axios.interceptors.response.use((response) => {
  parseDates(response.data);
  return response;
});
