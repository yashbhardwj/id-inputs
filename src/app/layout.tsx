import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Moderator Data Entry",
  description: "Simple data entry app for moderators",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
