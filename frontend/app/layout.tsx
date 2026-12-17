import type { Metadata } from "next";
import "./globals.css";

// Define the browser title and description.
export const metadata: Metadata = {
  title: "WorkSphere | Team work, clearly organized",
  description: "A calm project and task workspace for modern teams.",
};

// Wrap every route with the shared HTML and CSS.
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // Render the application language and page content.
  return <html lang="en"><body>{children}</body></html>;
}
