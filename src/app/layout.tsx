
import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "@/components/theme-provider";
import { Inter } from 'next/font/google'
import { AuthProvider } from "@/context/auth-context";
import { ChatProvider } from "@/context/chat-context";
import { ReminderProvider } from "@/context/reminder-context";

export const metadata: Metadata = {
  title: "Prototyper",
  description: "A modern, secure, and feature-rich chat application.",
};

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={inter.variable}>
      <body className="font-body antialiased">
        <ThemeProvider>
          <AuthProvider>
            <ChatProvider>
              <ReminderProvider>
                {children}
              </ReminderProvider>
            </ChatProvider>
          </AuthProvider>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
