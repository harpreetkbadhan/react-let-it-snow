import { createContext } from "react";
import type { SnowExtras } from "./actions";

/** Provided by <LetItSnow />, so the ❄ menu can switch colour and decorations. */
export const ExtrasContext = createContext<SnowExtras | null>(null);
