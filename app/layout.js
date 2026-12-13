import { AppRouterCacheProvider } from "@mui/material-nextjs/v13-appRouter";
import "./globals.css";
import Script from "next/script";
import { Noto_Sans_Gurmukhi } from "next/font/google";

const gurmukhi = Noto_Sans_Gurmukhi({ subsets: ["gurmukhi"], variable: "--font-gurmukhi", display: "swap" });

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={gurmukhi.variable}>
      <body>
        <AppRouterCacheProvider>{children}</AppRouterCacheProvider>
      </body>
      <Script
        id="google-analytics"
        async
        src="https://www.googletagmanager.com/gtag/js?id=G-77S9XD0W9T"
      ></Script>
      <Script id="google-analytics-config" defer>
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());

          gtag('config', 'G-77S9XD0W9T');
        `}
      </Script>
    </html>
  );
}

const APP_NAME = "Keerat";
const APP_DEFAULT_TITLE = "Keerat";
const APP_TITLE_TEMPLATE = "%s - PWA App";
const APP_DESCRIPTION = "Audio Player for Sikh Stuff";

export const metadata = {
  applicationName: APP_NAME,
  title: {
    default: APP_DEFAULT_TITLE,
    template: APP_TITLE_TEMPLATE,
  },
  description: APP_DESCRIPTION,
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: APP_DEFAULT_TITLE,
    // startUpImage: [],
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport = {
  themeColor: "#020b16",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};
