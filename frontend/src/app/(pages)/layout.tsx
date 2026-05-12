import "@/app/index.css";
import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: {
    default: "POC Automation",
    template: "%s | POC Automation",
  },
  description: "FDA Document Download Automation System",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="th">
      <body>
        {children}
      </body>
    </html>
  );
}
