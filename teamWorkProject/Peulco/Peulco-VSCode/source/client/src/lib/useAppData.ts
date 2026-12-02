import { useEffect, useState } from "react";
import { getData, subscribeToData } from "./store";
import type { AppData } from "./course-data";

export function useAppData(): AppData {
  const [data, setData] = useState<AppData>(() => getData());
  useEffect(() => subscribeToData(() => setData(getData())), []);
  return data;
}
