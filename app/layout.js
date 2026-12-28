import "./globals.css";
import { Toaster } from "react-hot-toast";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AIAssistant from "@/components/AIAssistant";

export const metadata = {
  title: "Bechedaw.com — Community Buy & Sell Marketplace",
  description: "Buy and sell pre-loved electronics, vehicles, furniture and more in Bangladesh. Verified sellers, moderated listings, secure Stripe payments.",
};

const themeInit = `(function(){try{var t=localStorage.getItem('theme');if(t==='spice')t='bechedaw';if(t==='spice-dark')t='bechedaw-dark';if(!t){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'bechedaw-dark':'bechedaw';}document.documentElement.setAttribute('data-theme',t);}catch(e){document.documentElement.setAttribute('data-theme','bechedaw');}})();`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      </head>
      <body className="min-h-screen flex flex-col bg-base-200/40">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <AIAssistant />
        <Toaster position="top-right" />
      </body>
    </html>
  );
}
