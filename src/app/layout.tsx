import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Happy Birthday Dr. Harmain Ghani 🎂 — A Pine Hills Family Celebration",
  description: "A special birthday celebration for Dr. Harmain Ghani from the Pine Hills family. Wishes, memories, cake, fireworks and love.",
  openGraph: {
    title: "Happy Birthday Dr. Harmain Ghani 🎂",
    description: "A special birthday celebration from the Pine Hills family.",
    images: ["/photos/harmain-1.jpg"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-[#1a0a14] text-white antialiased">{children}</body>
    </html>
  );
}
