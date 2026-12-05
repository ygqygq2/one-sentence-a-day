import type { Metadata } from "next";
import { Box, Flex, Link } from "@chakra-ui/react";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export const metadata: Metadata = {
  title: "英语复习工作台 · 每天一句话",
  description: "单元词汇、短语、语法、句型过关打卡与测验",
};

export default function EnglishReviewPage() {
  const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
  return (
    <Box h="100vh" display="flex" flexDirection="column" bg="transparent">
      <Flex
        as="header"
        align="center"
        justify="space-between"
        px={{ base: 3, sm: 4, lg: 6 }}
        py={{ base: 2, sm: 3 }}
        bg={{ base: "white", _dark: "gray.800" }}
        shadow="sm"
        flexShrink={0}
        gap={2}
      >
        <Link
          href="/"
          fontSize={{ base: "sm", sm: "md" }}
          color={{ base: "gray.600", _dark: "gray.300" }}
          _hover={{ color: "teal.400", textDecoration: "none" }}
        >
          ← 返回「每天一句话」
        </Link>
        <Flex align="center" gap={2}>
          <Box
            fontSize={{ base: "sm", sm: "md" }}
            fontWeight="semibold"
            color={{ base: "gray.800", _dark: "white" }}
          >
            📚 英语复习工作台
          </Box>
          <ThemeToggle />
        </Flex>
      </Flex>
      <iframe
        src={`${base}/english-workbench.html`}
        title="英语复习工作台"
        style={{ flex: 1, width: "100%", border: "none", display: "block" }}
      />
    </Box>
  );
}
