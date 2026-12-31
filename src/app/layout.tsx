// src/app/layout.tsx
import { ThemeProvider } from "next-themes";
import "./globals.css";

export const metadata = {
  title: "Nexium Summarizer | Bilingual Blog Summary Demo",
  description: "Explore two built-in English and Urdu blog summaries with browser-local history. This interactive sample demo does not fetch or summarize live blogs.",
  keywords: ["English", "Urdu", "Bilingual", "Blog Summary", "Sample Demo", "Browser Storage", "Next.js"],
  authors: [{ name: "Jamal Nadeem" }],
};



export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
