// Fonts for the active theme. The design-direction skill changes these two lines.
// Use variable fonts from next/font/google so they are self-hosted (no third-party request, CSP stays strict).
import { Archivo } from "next/font/google";

export const sans = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-sans-face", display: "swap" });
// Same family for display in the Ink theme. Swap for a second family when the direction needs it, e.g.
// export const display = Fraunces({ subsets: ["latin"], variable: "--font-display-face", display: "swap" });
export const display = sans;

export const fontVars = display === sans ? sans.variable : `${sans.variable} ${display.variable}`;
