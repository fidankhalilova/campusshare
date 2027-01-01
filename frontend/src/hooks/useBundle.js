import { useContext } from "react";
import { BundleContext } from "../context/bundleContextValue";

export function useBundle() {
  const ctx = useContext(BundleContext);
  if (!ctx) throw new Error("useBundle must be used inside <BundleProvider>");
  return ctx;
}