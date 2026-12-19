import type { Metadata } from "next";
// Portfolio fonts, self-hosted by next/font at build time (fast,
// no layout shift). Font rule: Inter for all product UI,
// Playfair italic only on marketing surfaces (landing hero
// accent word, auth art panel).
import { Inter, Playfair_Display } from "next/font/google";
import MouseGlow from "@/components/MouseGlow";
import "./globals.css";

// Inter: clean grotesque sans, same weights as the portfolio.
// Exposed as the CSS variable --font-inter for globals.css.
const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-inter",
  display: "swap",
});

// Playfair Display: italic only, marketing accents only.
// Exposed as the CSS variable --font-playfair for globals.css.
const playfair = Playfair_Display({
  subsets: ["latin"],
  style: ["italic"],
  weight: ["400", "500", "600"],
  variable: "--font-playfair",
  display: "swap",
});

// Define the browser title and description.
export const metadata: Metadata = {
  title: "WorkSphere | Team work, clearly organized",
  description: "A calm project and task workspace for modern teams.",
  icons: { icon: "/icon.svg" },
};

// Wrap every route with the shared HTML, fonts and CSS.
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // The two font variables on <body> make the fonts available
  // to every page; globals.css picks them up from there.
  return (
    <html lang="en">
      <body className={`${inter.variable} ${playfair.variable}`}>
        {/* Blue glow that follows the mouse, behind all pages. */}
        <MouseGlow />
        {children}
      </body>
    </html>
  );
}
