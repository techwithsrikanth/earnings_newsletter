import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EarningsLetter",
  description: "AI-generated earnings summaries in your inbox within minutes.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
    apple: "/favicon.svg"
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="dark">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
