import { Suspense } from "react";
import Navbar from "@/components/public/Navbar";
import Footer from "@/components/public/Footer";
import { ToastProvider } from "@/components/ui/toast";
import "./globals.css";
import "./theme.css";

export const metadata = {
  title: "WasteWise | Smart Waste Collection & Recycling",
  description: "Explore WasteWise collection services and discover recyclable waste categories.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `(function(){try{var t=localStorage.getItem('wastewise-theme');var d=t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d)}catch(e){}})();` }} />
      </head>
      <body className="flex min-h-full flex-col">
        <ToastProvider>
          <Suspense fallback={<div className="h-[73px] border-b border-[#dce8df] bg-white" />}>
            <Navbar />
          </Suspense>
          <div className="flex-1">{children}</div>
          <Footer />
        </ToastProvider>
      </body>
    </html>
  );
}
