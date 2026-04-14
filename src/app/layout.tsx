import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AccountTally Pro - Professional Account Data Tallying",
  description: "A professional account data tallying tool that allows users to upload or input accounting data, automatically reconciles and tallies it, renders rich visual analytics, detects anomalies, and exports polished reports to Excel and Word formats.",
  keywords: ["Accounting", "Tally", "Financial Analysis", "Excel Export", "Word Export", "Account Reconciliation", "Double-Entry", "Anomaly Detection"],
  authors: [{ name: "AccountTally Pro" }],
  icons: {
    icon: "/logo.svg",
  },
  openGraph: {
    title: "AccountTally Pro",
    description: "Professional account data tallying with visual analytics and export capabilities",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "AccountTally Pro",
    description: "Professional account data tallying with visual analytics and export capabilities",
  },
};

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
        {children}
        <Toaster />
      </body>
    </html>
  );
}
