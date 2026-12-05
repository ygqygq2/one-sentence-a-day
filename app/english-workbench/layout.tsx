import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "英语复习工作台",
  description: "单词 · 短语 · 语法 · 测验 · 错题本",
};

export default function EnglishWorkbenchLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
