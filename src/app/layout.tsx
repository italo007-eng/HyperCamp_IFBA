import type { Metadata, Viewport } from "next";
import { Geist, Pixelify_Sans, Press_Start_2P, Silkscreen, VT323 } from "next/font/google";
import { BotaoAjuda } from "@/components/botao-ajuda";
import { HyperProvider } from "@/lib/store";
import "./globals.css";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const pixel = Pixelify_Sans({ variable: "--fonte-pixelify", subsets: ["latin"], weight: ["500", "700"] });
// Fontes da loja: só são baixadas quando alguém usa (preload desligado).
const silkscreen = Silkscreen({ variable: "--fonte-silkscreen", subsets: ["latin"], weight: ["400", "700"], preload: false });
const vt323 = VT323({ variable: "--fonte-vt323", subsets: ["latin"], weight: "400", preload: false });
const press = Press_Start_2P({ variable: "--fonte-press", subsets: ["latin"], weight: "400", preload: false });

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
    <html lang="pt-BR" data-theme="dark" className={`${geist.variable} ${pixel.variable} ${silkscreen.variable} ${vt323.variable} ${press.variable} h-full antialiased`}>
      <body className="min-h-full font-sans">
        <HyperProvider>
          {children}
          <BotaoAjuda />
        </HyperProvider>
      </body>
    </html>
  );
}
