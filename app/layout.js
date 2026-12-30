import "@fontsource-variable/inter";
import "leaflet/dist/leaflet.css";
import "./globals.css";
import Providers from "@/components/Providers";

export const metadata = { title: "ReVanta — See it. Revive it. Earn it.", description: "AI-powered circular economy and rewards platform" };

const themeScript = `try{var t=localStorage.getItem('revanta.theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body className="font-sans antialiased"><Providers>{children}</Providers></body>
    </html>
  );
}
