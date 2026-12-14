import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import { ConfigProvider, theme } from "antd";
import "./globals.css";

const mono = JetBrains_Mono({ variable: "--k-mono", subsets: ["latin", "vietnamese"] });

export const metadata: Metadata = { title: "tto", description: "English study notebook" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={mono.variable}>
      <body>
        <AntdRegistry>
          <ConfigProvider
            theme={{
              algorithm: theme.darkAlgorithm,
              token: {
                colorPrimary: "#7ee787", colorBgBase: "#0f1115", colorTextBase: "#d5d9e0",
                fontFamily: "var(--k-mono), ui-monospace, monospace", fontSize: 13, borderRadius: 4,
              },
            }}
          >
            {children}
          </ConfigProvider>
        </AntdRegistry>
      </body>
    </html>
  );
}
