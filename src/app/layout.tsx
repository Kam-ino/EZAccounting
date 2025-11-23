import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { UserProvider } from "@/contexts/user-context";
import { LoginForm } from "@/components/login-form";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Accounting App - Track Your Finances",
  description: "A comprehensive accounting app to track income, expenses, budgets, and savings goals. Works offline and syncs online.",
  keywords: ["accounting", "finance", "budget", "savings", "expenses", "income", "money management"],
  authors: [{ name: "Accounting App" }],
  openGraph: {
    title: "Accounting App",
    description: "Track your income, expenses, and financial goals",
    type: "website",
  },
};

function AppContent({ children }: { children: React.ReactNode }) {
  return (
    <UserProvider>
      {children}
    </UserProvider>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <AppContent>
          {children}
          <Toaster />
        </AppContent>
      </body>
    </html>
  );
}
