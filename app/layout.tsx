import type { Metadata } from "next";
import { Box } from "@chakra-ui/react";
import { Provider } from "@/components/ui/provider";
import SiteNav from "@/components/SiteNav";

export const metadata: Metadata = {
  title: "每天一句话",
  description: "记录每天的一句话，用时间线展示",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body>
        <Provider>
          <Box display="flex" flexDirection="column" h="100vh" overflow="hidden">
            <SiteNav />
            <Box flex="1" minH={0}>
              {children}
            </Box>
          </Box>
        </Provider>
      </body>
    </html>
  );
}
