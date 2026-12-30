import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Jeevan Saath Bhar | Find your forever",
  description: "Meet genuine people and build meaningful connections.",
};
export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="en"><body>{children}</body></html>;
}