import { Cormorant_Garamond, Outfit } from "next/font/google";
import "./globals.css";
import { metadata, viewport } from "./metadata";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "600"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-cormorant",
});

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  variable: "--font-outfit",
});

const R2_ORIGIN = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_R2_URL || "https://images.jimmynguyen.dev").origin;
  } catch {
    return "https://images.jimmynguyen.dev";
  }
})();

export { metadata, viewport };

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${outfit.variable} scroll-smooth`}
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href={R2_ORIGIN} crossOrigin="anonymous" />
        <link rel="dns-prefetch" href={R2_ORIGIN} />
      </head>
      <body
        className="min-h-dvh bg-white text-[#0D0D0D] font-outfit antialiased"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
