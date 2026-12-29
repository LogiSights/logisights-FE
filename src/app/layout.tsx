import type { Metadata } from "next";
import { Geist_Mono, Manrope } from "next/font/google";
import { AuthProvider } from "@/lib/auth/auth-context";
import { Messages } from "@/components/shared/messages";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";

const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"] });

const mono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "LogiSight",
  description: "Send parcels between nine towns in Kenya, from Eldoret to Malindi. Pay with M-Pesa and follow them to the door.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${mono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-background text-[15px] text-foreground">
        <AuthProvider>
          <TooltipProvider>{children}</TooltipProvider>
        </AuthProvider>
        <Messages />
      </body>
    </html>
  );
}
