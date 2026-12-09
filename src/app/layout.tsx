import type { Metadata, Viewport } from "next";
import { Geist, Pixelify_Sans } from "next/font/google";
import { HyperProvider } from "@/lib/store";
import "./globals.css";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const pixel = Pixelify_Sans({ variable: "--font-pixel", subsets: ["latin"], weight: ["500", "700"] });

export const metadata: Metadata = {
  title: "HyperCamp · IFBA Irecê",
  description: "O app dos estudantes do Campus Irecê: SUAP, Classroom, desafios, chat, agenda e seu avatar em pixel art.",
  applicationName: "HyperCamp",
  appleWebApp: { capable: true, title: "HyperCamp", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#0d0f17",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" data-theme="dark" className={`${geist.variable} ${pixel.variable} h-full antialiased`}>
      <body className="min-h-full font-sans">
        <HyperProvider>{children}</HyperProvider>
      </body>
    </html>
  );
}
