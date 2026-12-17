import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { ProjectProvider } from "@/context/ProjectContext";
import { CmsProvider } from "@/context/CmsContext";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Swastik Construct ERP — Multi-Company BOQ, MB & Site Cost Control SaaS",
  description:
    "Mobile-first construction ERP for civil contractors, engineers, and site supervisors. Automate L×B×H measurement books, BOQ progress valuation, signed estimate vaults, and Head Office PDF/CSV reports.",
  keywords: [
    "Construction ERP",
    "BOQ Tracker Software",
    "Measurement Book App",
    "Site Supervisor Dashboard",
    "Civil Engineering Project Management",
    "Construction Cost Control SaaS",
  ],
  openGraph: {
    title: "Swastik Construct ERP — Real-Time Site Cost & BOQ Control",
    description:
      "3-tier field governance: Site Supervisor L×B×H entry, Site Engineer verification, and Company Head Office approval with instant PDF & Excel CSV exports.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${jetbrainsMono.variable} h-full antialiased scroll-smooth`}
    >
      <body className="min-h-full flex flex-col bg-[#F8FAFC] text-slate-900 font-sans selection:bg-blue-100 selection:text-blue-900">
        <CmsProvider>
          <AuthProvider>
            <ProjectProvider>{children}</ProjectProvider>
          </AuthProvider>
        </CmsProvider>
      </body>
    </html>
  );
}
