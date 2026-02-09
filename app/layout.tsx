import type { Metadata } from "next";
import NextTopLoader from 'nextjs-toploader';
import "./globals.css";
import Script from "next/script";
import { KycStatusProvider } from "@/components/providers/KycStatusProvider";
import { Toaster } from "@/components/ui/toaster";
import PwaServiceWorker from "@/components/PwaServiceWorker";

const defaultUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(defaultUrl),
  title: "Cryptogram - Invest & Trade Seamlessly",
  description: "The fastest and secured way to invest & explore the market sector with access to stocks,commodities,indices and share Cdfs through our transparent trading platform.",
  manifest: "/manifest.webmanifest",
  themeColor: "#f6b7c8",
  appleWebApp: {
    capable: true,
    title: "Cryptogram",
    statusBarStyle: "default",
  },
  icons: {
    icon: "/favicon.ico",
  },
  openGraph: {
    images: [
      {
        url: "/opengraph-image.png",
        width: 760,
        height: 760,
        alt: 'Cryptogram - Invest & Trade Seamlessly',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image', // Use 'summary_large_image' for a large preview
    images: ["/opengraph-image.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <NextTopLoader color="#43e57e" zIndex={2000} height={5} showSpinner={false} />
        <Script id="smartsupp-loader" type="text/javascript">
          {`
        var _smartsupp = _smartsupp || {};
        _smartsupp.key = '666036a765aece3fb0d5150fca44bcd5b341af2c';
        window.smartsupp||(function(d) {
          var s,c,o=smartsupp=function(){ o._.push(arguments)};o._=[];
          s=d.getElementsByTagName('script')[0];c=d.createElement('script');
          c.type='text/javascript';c.charset='utf-8';c.async=true;
          c.src='https://www.smartsuppchat.com/loader.js?';s.parentNode.insertBefore(c,s);
        })(document);`
          }
        </Script>

        <PwaServiceWorker />
        <KycStatusProvider>{children}</KycStatusProvider>
        <Toaster />
      </body>
    </html>
  );
}
