import { useEffect, useState } from "react";

const KEY = "sg_client_id";

export function useClientId(): string {
  const [clientId, setClientId] = useState<string>("");

  useEffect(() => {
    let id = window.localStorage.getItem(KEY);
    if (!id) {
      id =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : Math.random().toString(36).slice(2) + Date.now().toString(36);
      window.localStorage.setItem(KEY, id);
    }
    setClientId(id);
  }, []);

  return clientId;
}

export function useInterests(): { interests: string[]; setInterests: (i: string[]) => void; toggle: (i: string) => void } {
  const [interests, setInterestsState] = useState<string[]>([]);
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem("sg_interests");
      if (stored) setInterestsState(JSON.parse(stored));
    } catch {
      // ignore
    }
  }, []);
  const setInterests = (i: string[]) => {
    setInterestsState(i);
    window.localStorage.setItem("sg_interests", JSON.stringify(i));
  };
  const toggle = (i: string) => {
    setInterestsState((prev) => {
      const next = prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i];
      window.localStorage.setItem("sg_interests", JSON.stringify(next));
      return next;
    });
  };
  return { interests, setInterests, toggle };
}
