import type { Metadata, Viewport } from "next";
import NextTopLoader from 'nextjs-toploader';
import "./globals.css";
import Script from "next/script";
import { KycStatusProvider } from "@/components/providers/KycStatusProvider";
import { Toaster } from "@/components/ui/toaster";
import PwaServiceWorker from "@/components/PwaServiceWorker";
import { CartProvider } from "@/components/providers/CartProvider";

const defaultUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(defaultUrl),
  title: "Melonypine - Creamy Indulgence, Naturally Sweetened",
  description: "Discover the irresistible allure of Melonypine, where creamy indulgence meets natural sweetness in every spoonful. Our handcrafted delights are a symphony of flavor, crafted with care to satisfy your cravings while nourishing your body. Experience the perfect balance of taste and wellness with Melonypine – a treat that’s as good for you as it is delicious.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Melonypine",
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
        alt: 'Melonypine - Creamy Indulgence, Naturally Sweetened',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image', // Use 'summary_large_image' for a large preview
    images: ["/opengraph-image.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#f6b7c8",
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
        {/* <Script id="smartsupp-loader" type="text/javascript">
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
        </Script> */}

        <PwaServiceWorker />
        <KycStatusProvider>
          <CartProvider>{children}</CartProvider>
        </KycStatusProvider>
        <Toaster />
      </body>
    </html>
  );
}
