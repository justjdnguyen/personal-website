import "./globals.css";
import { metadata, viewport } from "./metadata";

const R2_ORIGIN = (() => {
  try {
    return new URL(
      process.env.NEXT_PUBLIC_R2_URL || "https://images.jimmynguyen.dev"
    ).origin;
  } catch {
    return "https://images.jimmynguyen.dev";
  }
})();

export { metadata, viewport };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="scroll-smooth" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://api.fontshare.com" />
        <link
          rel="preconnect"
          href="https://cdn.fontshare.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://api.fontshare.com/v2/css?f[]=gambarino@400&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://api.fontshare.com/v2/css?f[]=general-sans@400,500,600&display=swap"
          rel="stylesheet"
        />
        <link rel="preconnect" href={R2_ORIGIN} crossOrigin="anonymous" />
        <link rel="dns-prefetch" href={R2_ORIGIN} />
      </head>
      <body
        className="min-h-dvh bg-[#0c0a08] text-white font-sans antialiased selection:bg-[#c9a45a] selection:text-[#0c0a08]"
        suppressHydrationWarning
      >
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
