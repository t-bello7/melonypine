import type { Metadata } from "next";
import { ThemeProvider } from "next-themes";
import NextTopLoader from 'nextjs-toploader';
import "./globals.css";
import Script from "next/script";
import { KycStatusProvider } from "@/components/providers/KycStatusProvider";

const defaultUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(defaultUrl),
  title: "Captital Catalyst",
  description: "The fastest way to invest",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
      <NextTopLoader color="#dfff3f" zIndex={2000} height={5} showSpinner={false} />
      <Script type="text/javascript">
        {`
        var _smartsupp = _smartsupp || {};
        _smartsupp.key = 'f4475529e24992fdf8b2cfd2c2d477a77774fda7';
        window.smartsupp||(function(d) {
          var s,c,o=smartsupp=function(){ o._.push(arguments)};o._=[];
          s=d.getElementsByTagName('script')[0];c=d.createElement('script');
          c.type='text/javascript';c.charset='utf-8';c.async=true;
          c.src='https://www.smartsuppchat.com/loader.js?';s.parentNode.insertBefore(c,s);
        })(document);`
        }
      </Script>

      <ThemeProvider
        attribute="class"
        defaultTheme="light"
        enableSystem={false}
        disableTransitionOnChange
      >
        <KycStatusProvider>{children}</KycStatusProvider>
      </ThemeProvider>
      </body>
    </html>
  );
}
