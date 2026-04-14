import { Outfit } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

export const metadata = {
  title: "Admin Dashboard",
  description: "Secure Role-Based Access Control Dashboard",
};

import { Toaster } from "react-hot-toast";

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${outfit.variable}`}>
        <main className="min-h-screen">
          <Toaster position="top-center" />
          {children}
        </main>
      </body>
    </html>
  );
}
