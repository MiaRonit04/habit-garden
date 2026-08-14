import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Header from "@/components/Header";
import UnlockToaster from "@/components/UnlockToaster";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Habit Garden",
    template: "%s · Habit Garden",
  },
  description:
    "A habit tracker that grows a garden. Check off daily habits, build streaks, and watch your plants flourish.",
};

const themeInit = `(function(){try{var t=localStorage.getItem('hg-theme');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;if(d)document.documentElement.classList.add('dark');}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
        <Header />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-8">{children}</main>
        <footer className="border-t border-line py-6 text-center text-xs text-muted">
          <p>
            Habit Garden — a portfolio project. Streaks grow plants; missed days just pause them.
          </p>
        </footer>
        <UnlockToaster />
      </body>
    </html>
  );
}
