// frontend/app/layout.jsx
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Flow Dashboard",
  description: "Affiliate revenue tracker",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr" className="h-full bg-[#0B0E13]">
      <body
        className={`
          h-full text-white antialiased 
          ${geistSans.variable} ${geistMono.variable}
          bg-[#0B0E13] 
        `}
      >
        {children}
      </body>
    </html>
  );
}