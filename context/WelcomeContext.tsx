import { createContext, useContext } from "react";

// Lets the welcome screen tell the root layout to open the app
export const WelcomeContext = createContext<() => void>(() => {});

export const useEnterApp = () => useContext(WelcomeContext);
