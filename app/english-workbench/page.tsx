"use client";

import { Box, Button, Flex, Heading, NativeSelect, Progress, Text } from "@chakra-ui/react";
import { STUDY_SYNC_URL } from "@/lib/study-sync";
import { MATERIALS } from "@/lib/english-materials";
import { NAV_TREE, STAGE_GROUPS } from "@/lib/english-workbench-model";
import { WorkbenchContext, useWorkbench } from "@/components/workbench/use-workbench";
import { WorkbenchViews } from "@/components/workbench/workbench-views";
import { WorkbenchTools } from "@/components/workbench/workbench-tools";
import { TestDialog } from "@/components/workbench/test-dialog";

/** 英语复习工作台：组合根。状态/操作在 hook 中，视图拆成独立组件，URL 走 path 子路由。 */
export default function EnglishWorkbenchPage({ segment }: { segment?: string } = {}) {
  const wb = useWorkbench(segment ?? "");
  const {
    borderC, muted,
    openStage, toggleStage, openGroup, toggleGroup, matNavBtn, navHeader,
    toolGroups, openToolGroup, setOpenToolGroup,
    syncState, mobileViewValue, changeMobileView,
  } = wb;
  return (
    <WorkbenchContext.Provider value={wb}>
    <Flex h="full" minH={0} overflow="hidden">
      {/* 侧栏（桌面端） */}
      <Box
        as="aside"
        display={{ base: "none", lg: "flex" }}
        flexDirection="column"
        w="250px"
        flexShrink={0}
        borderRightWidth="1px"
        borderColor={borderC}
        bg={{ base: "gray.50", _dark: "gray.900" }}
        overflow="hidden"
        px={3}
        py={4}
      >
        <Box flexShrink={0}>
          <Heading size="sm" px={1}>📚 英语复习工作台</Heading>
          <Text fontSize="11px" color={muted} px={1} mt={1} mb={3}>分册词表 · 过关打卡 · 云端同步</Text>
        </Box>

        {/* 教材导航：学段 → 年级/类别 → 分册，默认只展开当前教材所在链路 */}
        <Box flex="1" minH={0} overflowY="auto">
          {STAGE_GROUPS.map((g) => {
            const open = openStage === g.key;
            const count = MATERIALS.filter((m) => m.stage === g.key).length;
            return (
              <Box key={g.key} mb={1}>
                {navHeader(g.label, count, open, () => toggleStage(g.key), 1)}
                {open && NAV_TREE[g.key].map((gr) => {
                  const gOpen = openGroup === gr.key;
                  return (
                    <Box key={gr.key} ml={2} pl={1} borderLeftWidth="1px" borderColor={borderC}>
                      {navHeader(gr.label, gr.mats.length, gOpen, () => toggleGroup(gr.key), 2)}
                      {gOpen && gr.mats.map(matNavBtn)}
                    </Box>
                  );
                })}
              </Box>
            );
          })}
        </Box>

        {/* 复习工具固定在侧栏底部，不随教材列表滚动 */}
        <Box flexShrink={0} borderTopWidth="1px" borderColor={borderC} pt={3} mt={2}>
          <Text fontSize="10.5px" color={muted} letterSpacing="wider" px={1} mb={1}>🛠️ 复习工具</Text>
          <Box>
            {toolGroups.map((grp) => {
              const open = openToolGroup === grp.key;
              const hasActive = grp.items.some((it) => it.active);
              return (
                <Box key={grp.key} mb={0.5}>
                  <Button
                    w="full" size="sm" variant="ghost" colorPalette="gray"
                    justifyContent="space-between" pl={1} pr={1}
                    fontSize="xs"
                    fontWeight={hasActive ? "semibold" : "normal"}
                    aria-expanded={open}
                    onClick={() => setOpenToolGroup(open ? null : grp.key)}
                  >
                    <Text as="span" flex="1" textAlign="left" truncate>
                      <Text as="span" mr={1} color={muted}>{open ? "▾" : "▸"}</Text>{grp.label}
                    </Text>
                    <Text as="span" fontSize="10px" color={muted} flexShrink={0} ml={2}>{grp.items.length} 项</Text>
                  </Button>
                  {open && (
                    <Box ml={2} pl={1} borderLeftWidth="1px" borderColor={borderC}>
                      {grp.items.map((it) => (
                        <Button
                          key={it.key}
                          w="full" size="sm" justifyContent="space-between"
                          variant={it.active ? "subtle" : "ghost"}
                          colorPalette={it.active ? it.palette : "gray"}
                          onClick={it.onClick}
                        >
                          <Text as="span" textAlign="left" flex="1">{it.icon} {it.label}</Text>
                          {it.extra ?? null}
                        </Button>
                      ))}
                    </Box>
                  )}
                </Box>
              );
            })}
          </Box>

          {STUDY_SYNC_URL ? (
            <Text fontSize="11px" color={muted} px={1} mt={3}>
              {syncState === "syncing"
                ? "☁️ 云端同步中…"
                : syncState === "ok"
                  ? "☁️ 已连接云端，自动同步"
                  : syncState === "error"
                    ? "⚠️ 云端同步失败，本地照常保存"
                    : "☁️ 云端同步"}
            </Text>
          ) : null}
        </Box>
      </Box>

      {/* 主内容 */}
      <Box flex="1" minW={0} overflowY="auto" px={{ base: 3, sm: 5, lg: 8 }} py={{ base: 4, sm: 5 }}>
        {/* 移动端切换 */}
        <Box display={{ base: "block", lg: "none" }} mb={4}>
          <NativeSelect.Root size="sm">
            <NativeSelect.Field value={mobileViewValue} onChange={(e) => changeMobileView(e.target.value)}>
              {STAGE_GROUPS.map((g) => (
                <optgroup key={g.key} label={g.label}>
                  {NAV_TREE[g.key].flatMap((gr) => gr.mats.map((m) => (
                    <option key={m.id} value={`mat:${m.id}`}>{gr.label} · {m.name}</option>
                  )))}
                </optgroup>
              ))}
              <optgroup label="复习工具 · 练习">
                <option value="tool:wrong">📕 错题本</option>
                <option value="tool:random">🎲 随机测验</option>
              </optgroup>
              <optgroup label="复习工具 · 游戏">
                <option value="tool:games">🎯 单词游戏</option>
                <option value="tool:battle">🤖 AI 对战</option>
              </optgroup>
              <optgroup label="复习工具 · 成长">
                <option value="tool:shop">🛒 积分商店</option>
                <option value="tool:achievements">🏅 成就称号</option>
                <option value="tool:stats">📈 学习统计</option>
              </optgroup>
            </NativeSelect.Field>
            <NativeSelect.Indicator />
          </NativeSelect.Root>
        </Box>
          <WorkbenchViews />
          <WorkbenchTools />
      </Box>
      <TestDialog />
    </Flex>
    </WorkbenchContext.Provider>
  );
}
