// בס"ד
import { useState, type FC } from "react";
import { Enter } from "./enter";
const counterStartingValue = 0;
const countIncrement = 1;
const maxCountingValue = 5;
const importantMessage = "MI BOMBO";
const App: FC = () => {
  const [count, setCount] = useState<string | number>(counterStartingValue);

  return <Enter />;
};

export default App;
