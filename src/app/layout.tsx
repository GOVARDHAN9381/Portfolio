import type { Metadata } from "next";
import { Bebas_Neue, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

/* heavy condensed display — section titles / hero name */
const display = Bebas_Neue({
  variable: "--font-display",
  weight: "400",
  subsets: ["latin"],
});

/* clean sans body */
const body = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const monoHud = JetBrains_Mono({
  variable: "--font-mono-hud",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "NARAPAREDDY GOVARDHAN REDDY — Aspiring Software Developer",
  description:
    "Portfolio of Narapareddy Govardhan Reddy — CSE student and aspiring software developer building AI systems, security tools and modern web applications. Class of 2028, Saveetha School of Engineering.",
  keywords: [
    "Narapareddy Govardhan Reddy",
    "Govardhan Reddy",
    "portfolio",
    "CSE student",
    "AI developer",
    "Java DSA",
    "FastAPI",
    "CrewAI",
    "cybersecurity",
  ],
  authors: [{ name: "Narapareddy Govardhan Reddy" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* restore the persisted view mode BEFORE first paint — no flash */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var m=localStorage.getItem('ngr-view-mode');if(m&&['acid','cyber','synthwave','solar'].indexOf(m)>-1){document.documentElement.dataset.mode=m}}catch(e){}",
          }}
        />
      </head>
      <body
        className={`${display.variable} ${body.variable} ${monoHud.variable} antialiased bg-background text-foreground`}
      >
        {children}
      </body>
    </html>
  );
}
