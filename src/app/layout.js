import "./globals.css";

export const metadata = {
  title: "Logo Animation Studio — Preset-Based Motion Maker",
  description:
    "Upload your logo, apply 30 ready-made motion presets across 6 categories, preview live, and export PNG, JPG, Transparent PNG, MP4, or GIF.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#09090d] text-zinc-100 antialiased selection:bg-violet-500/30 selection:text-violet-100">
        {children}
      </body>
    </html>
  );
}
