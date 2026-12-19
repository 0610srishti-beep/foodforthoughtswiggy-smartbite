import { useEffect, useState } from "react";
import { useSmartBite } from "@/lib/store";

export function useHydrated() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let live = true;
    void useSmartBite.persist.rehydrate().finally(() => {
      if (live) setReady(true);
    });
    return () => {
      live = false;
    };
  }, []);
  return ready;
}
