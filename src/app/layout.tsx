import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/homepage/navbar";
import { Toaster } from "@/components/ui/toast";
import BikriKoriAssistant from "@/components/homepage/chatbot";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "BikriKori.com — Buy & Sell Pre-loved Finds in Bangladesh",
  description: "The community marketplace to buy and sell used electronics, furniture, vehicles, books and more — moderated listings, verified sellers, secure Stripe payments.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-white text-stone-900 dark:bg-stone-950 dark:text-stone-100">
        <Navbar />
        <main className="flex-1">{children}</main>
        <BikriKoriAssistant />
        <Toaster />
      </body>
    </html>
  );
}
