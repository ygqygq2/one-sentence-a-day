"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Box, Flex, HStack, IconButton, Link, Menu, Portal, Text } from "@chakra-ui/react";
import { LuMenu } from "react-icons/lu";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { BASE_PATH, isNavActive, navHref, siteNav } from "@/lib/site-nav";
import { titleIcon } from "@/lib/english-shop";

/** 顶部积分徽章：右上角常驻显示英语闯关/小游戏累计积分 */
function PointsBadge() {
  const [points, setPoints] = useState<number | null>(null);
  const [title, setTitle] = useState("");

  useEffect(() => {
    const read = () => {
      try {
        const raw = localStorage.getItem("engwb_stats_v1");
        const s = raw ? (JSON.parse(raw) as { points?: number; shop?: { activeTitle?: string } }) : null;
        setPoints(s?.points || 0);
        setTitle(s?.shop?.activeTitle || "");
      } catch {
        setPoints(0);
        setTitle("");
      }
    };
    const onPoints = (e: Event) => {
      const d = (e as CustomEvent<number | { points: number; title?: string }>).detail;
      if (typeof d === "number") { setPoints(d || 0); return; }
      setPoints(d?.points || 0);
      setTitle(d?.title || "");
    };
    read();
    window.addEventListener("engwb:points", onPoints);
    window.addEventListener("storage", read);
    return () => {
      window.removeEventListener("engwb:points", onPoints);
      window.removeEventListener("storage", read);
    };
  }, []);

  if (points === null) return null;
  return (
    <Box
      display="inline-flex"
      alignItems="center"
      gap={1}
      px={2}
      py={1}
      borderRadius="full"
      fontSize="xs"
      fontWeight="bold"
      whiteSpace="nowrap"
      bg={{ base: "orange.50", _dark: "rgba(251,146,60,.15)" }}
      color={{ base: "orange.700", _dark: "orange.200" }}
      title="英语闯关累计积分"
    >
      {title && (
        <Text as="span" display={{ base: "none", lg: "inline" }}>
          <Text as="span" aria-hidden="true">{titleIcon(title)}</Text> {title}
        </Text>
      )}
      <Text as="span" aria-hidden="true">⭐</Text>
      <Text as="span">{points}</Text>
      <Text as="span" display={{ base: "none", sm: "inline" }}>积分</Text>
    </Box>
  );
}

/**
 * 全站顶部导航。
 * 数据来自 public/site-nav.json —— 以后新增功能只需在配置里加一项，
 * 这里、移动端菜单、以及英语复习工作台的导航会自动同步。
 */
export default function SiteNav() {
  const pathname = usePathname() || "/";
  // usePathname 在部分版本会带 basePath，统一去掉后再比对
  const rel = pathname.startsWith(BASE_PATH)
    ? pathname.slice(BASE_PATH.length) || "/"
    : pathname;

  const { brand, items } = siteNav;

  return (
    <Box
      as="nav"
      aria-label="站点导航"
      flexShrink={0}
      position="relative"
      zIndex={2}
      px={{ base: 3, sm: 4, lg: 6 }}
      py={2}
      bg={{ base: "white", _dark: "gray.800" }}
      borderBottomWidth="1px"
      borderColor={{ base: "gray.200", _dark: "gray.700" }}
      shadow="sm"
    >
      <Flex align="center" gap={{ base: 2, sm: 3 }} maxW="7xl" mx="auto" minH="36px">
        {/* 站点品牌 */}
        <Link
          href={navHref(brand.href)}
          display="inline-flex"
          alignItems="center"
          gap={2}
          flexShrink={0}
          textDecoration="none"
          _hover={{ textDecoration: "none" }}
          title={brand.tagline}
        >
          <Text as="span" fontSize="lg" lineHeight="1">
            {brand.icon}
          </Text>
          <Text
            as="span"
            fontSize={{ base: "sm", sm: "md" }}
            fontWeight="bold"
            color={{ base: "gray.800", _dark: "white" }}
            whiteSpace="nowrap"
          >
            {brand.name}
          </Text>
          <Text
            as="span"
            display={{ base: "none", lg: "inline" }}
            fontSize="xs"
            px={2}
            py={0.5}
            borderRadius="full"
            color={{ base: "teal.700", _dark: "cyan.200" }}
            bg={{ base: "teal.50", _dark: "whiteAlpha.200" }}
            whiteSpace="nowrap"
          >
            主站
          </Text>
        </Link>

        {/* 桌面端：平铺入口（紧跟品牌靠左，避免右侧积分徽章变化时导航左右跳动） */}
        <HStack gap={1} display={{ base: "none", md: "flex" }} flexShrink={0}>
          {items.map((item) => {
            const active = isNavActive(item.href, rel);
            return (
              <Link
                key={item.id}
                href={navHref(item.href)}
                title={item.description}
                aria-current={active ? "page" : undefined}
                display="inline-flex"
                alignItems="center"
                gap={1.5}
                px={3}
                py={1.5}
                borderRadius="lg"
                fontSize="sm"
                fontWeight={active ? "bold" : "medium"}
                whiteSpace="nowrap"
                color={active
                  ? { base: "teal.700", _dark: "cyan.200" }
                  : { base: "gray.600", _dark: "gray.300" }}
                bg={active
                  ? { base: "teal.50", _dark: "whiteAlpha.200" }
                  : "transparent"}
                borderWidth="1px"
                borderColor={active
                  ? { base: "teal.200", _dark: "cyan.700" }
                  : "transparent"}
                _hover={{
                  textDecoration: "none",
                  ...(active ? {} : {
                    bg: { base: "gray.100", _dark: "whiteAlpha.100" },
                  }),
                }}
              >
                <Text as="span" aria-hidden="true">{item.icon}</Text>
                <Text as="span">{item.label}</Text>
              </Link>
            );
          })}
        </HStack>

        {/* 右侧留白：把积分徽章、主题切换推到最右，导航固定在左侧 */}
        <Box flex="1" />

        {/* 移动端：下拉菜单（功能再多也不挤） */}
        <Box display={{ base: "block", md: "none" }} flexShrink={0}>
          <Menu.Root>
            <Menu.Trigger asChild>
              <IconButton aria-label="功能菜单" variant="ghost" size="sm">
                <LuMenu />
              </IconButton>
            </Menu.Trigger>
            <Portal>
              <Menu.Positioner>
                <Menu.Content>
                  {items.map((item) => (
                    <Menu.Item key={item.id} value={item.id} asChild>
                      <a href={navHref(item.href)} title={item.description}>
                        {item.icon} {item.label}
                      </a>
                    </Menu.Item>
                  ))}
                </Menu.Content>
              </Menu.Positioner>
            </Portal>
          </Menu.Root>
        </Box>

        {rel.startsWith("/english-workbench") && (
          <Box flexShrink={0}><PointsBadge /></Box>
        )}

        <Box flexShrink={0}>
          <ThemeToggle />
        </Box>
      </Flex>
    </Box>
  );
}
