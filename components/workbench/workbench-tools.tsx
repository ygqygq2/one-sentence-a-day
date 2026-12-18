/* 英语复习工作台：练习与成长类视图（错题本 / 随机测验 / 学习统计） */
"use client";

import {
  Badge, Box, Button, Flex, Heading, Input, NativeSelect, Progress, SimpleGrid, Text,
} from "@chakra-ui/react";
import { MATERIALS } from "@/lib/english-materials";
import { starsInUnit } from "@/lib/english-levels";
import {
  getWrongItems, materialStats, materialSubtitle, pctOf, wrongCount,
} from "@/lib/english-workbench-model";
import { useWorkbenchCtx as useWorkbench } from "./use-workbench";

export function WorkbenchTools() {
  const {
    store, setStore, wrong, setWrong, ready, setReady,
    view, setView,
    levels, setLevels, game, setGame,
    gameCfg, setGameCfg, doubleActive, setDoubleActive, shopMsg, setShopMsg,
    battleCfg, setBattleCfg, battle, setBattle, battleMsg, setBattleMsg,
    battleAns, setBattleAns, battleFeedback, setBattleFeedback, battleRevealed, setBattleRevealed,
    openStage, setOpenStage, openGroup, setOpenGroup,
    openToolGroup, setOpenToolGroup, syncState, setSyncState,
    coach, setCoach,
    test, setTest, testOrder, setTestOrder, countdown, setCountdown,
    dictationStep, setDictationStep, dictationResults, setDictationResults, dictationDone, setDictationDone,
    answers, setAnswers, optionSets, setOptionSets, blanks, setBlanks, graded, setGraded,
    quizCfg, setQuizCfg, quiz, setQuiz, quizAnswers, setQuizAnswers, quizGraded, setQuizGraded,
    currentMat, findUnit, currentUnit, gameWords, testUnit, shuffledModes, ordered, mobileViewValue,
    toggleStage, toggleGroup, setPass, recordAnswer, toggleItem, resetUnit,
    openCoach, coachAdvance, coachRestart, finishLevel,
    startBattle, answerBattleQuestion, speak,
    openTest, closeTest, gradeTest, submitDictationOne,
    generateQuiz, submitQuiz, removeWrong, clearWrong, clearAllWrong, changeMobileView,
    muted, borderC, panelBg, passedBg, okColor, badColor,
    section, itemRow, passBadge, passCheck, ansLine, statCard,
    matNavBtn, navHeader, toolGroups, toolActive,
  } = useWorkbench();
  return (
    <>
        {/* ===== 错题本 ===== */}
        {view.kind === "wrong" && (() => {
          /* 按教材分组展示全部错题：侧边栏徽章统计的是全站总数，页面也必须是总数 */
          const groups = MATERIALS
            .map((m) => ({ m, items: getWrongItems(wrong, m.id).sort((a, b) => b.wrong - a.wrong) }))
            .filter((g) => g.items.length > 0);
          const total = wrongCount(wrong);
          return (
            <>
              <Text fontSize="sm" color={muted}>🛠️ 复习工具 / 错题本</Text>
              <Heading size={{ base: "lg", sm: "xl" }} mt={1}>📕 错题本</Heading>
              <Text fontSize="sm" color={muted} mt={1}>
                全部教材共 {total} 条错题{groups.length > 0 ? `，分布在 ${groups.length} 本教材` : ""}。答对一次自动减 1，归零后移出。
              </Text>
              <Flex gap={2} my={4} wrap="wrap">
                <Button size="sm" variant="outline" colorPalette="red" disabled={total === 0} onClick={clearAllWrong}>🧹 清空全部错题</Button>
                <Button size="sm" variant="ghost" onClick={() => setView({ kind: "material", matId: currentMat.id })}>← 返回教材</Button>
              </Flex>
              {total === 0 ? (
                <Box borderWidth="1px" borderColor={borderC} borderRadius="xl" bg={panelBg} shadow="sm" p={8} textAlign="center" color={muted}>
                  <Text>📭 暂无错题</Text>
                  <Text fontSize="xs" mt={2}>做测试时答错的词/短语/句型会自动收集到这里</Text>
                </Box>
              ) : groups.map(({ m, items }) => (
                <Box key={m.id} borderWidth="1px" borderColor={borderC} borderRadius="xl" overflow="hidden" bg={panelBg} shadow="sm" mb={4}>
                  <Flex justifyContent="space-between" alignItems="center" gap={3} px={4} py={3} bg={{ base: "gray.50", _dark: "gray.800" }}>
                    <Box minW={0}>
                      <Text fontWeight="bold" fontSize="sm" truncate>{m.name}</Text>
                      <Text fontSize="xs" color={muted}>{items.length} 条错题</Text>
                    </Box>
                    <Flex gap={2} flexShrink={0}>
                      <Button size="xs" variant="ghost" onClick={() => setView({ kind: "material", matId: m.id })}>进入教材</Button>
                      <Button size="xs" variant="ghost" colorPalette="red" onClick={() => clearWrong(m.id)}>清空</Button>
                    </Flex>
                  </Flex>
                  {items.map((it) => (
                    <Flex key={it.key} justifyContent="space-between" align="center" gap={3} px={4} py={3} borderTopWidth="1px" borderColor={borderC}>
                      <Badge colorPalette="orange" variant="outline" flexShrink={0}>{it.type}</Badge>
                      <Box flex="1" minW={0}>
                        <Text fontWeight="bold" truncate>{it.en}</Text>
                        <Text fontSize="xs" color={muted} truncate>
                          {it.zh || ""} {it.unit ? " · " + it.unit : ""}{it.last ? " · 最近 " + it.last : ""}
                        </Text>
                      </Box>
                      <Text fontSize="sm" color={badColor} flexShrink={0}>错 {it.wrong} 次</Text>
                      <Button
                        size="xs"
                        variant="ghost"
                        onClick={(e) => speak(it.en, e.currentTarget as HTMLElement)}
                        flexShrink={0}
                      >🔊</Button>
                      <Button size="xs" variant="ghost" colorPalette="red" onClick={() => removeWrong(m.id, it.key)} flexShrink={0}>
                        🗑️ 移除
                      </Button>
                    </Flex>
                  ))}
                </Box>
              ))}
            </>
          );
        })()}

        {/* ===== 随机测验 ===== */}
        {view.kind === "random" && (
          <>
            <Text fontSize="sm" color={muted}>🛠️ 复习工具 / 随机测验</Text>
            <Heading size={{ base: "lg", sm: "xl" }} mt={1}>🎲 随机测验</Heading>
            <Text fontSize="sm" color={muted} mt={1}>从教材全部单元随机抽题，中英混合，检验真实掌握程度。</Text>
            <Box borderWidth="1px" borderColor={borderC} borderRadius="xl" bg={panelBg} shadow="sm" p={4} mt={4}>
              <Flex gap={3} wrap="wrap" align="center">
                <Text fontSize="sm" color={muted}>教材</Text>
                <NativeSelect.Root size="sm" w="220px">
                  <NativeSelect.Field value={quizCfg.matId} onChange={(e) => setQuizCfg((c) => ({ ...c, matId: e.target.value }))}>
                    {MATERIALS.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </NativeSelect.Field>
                  <NativeSelect.Indicator />
                </NativeSelect.Root>
                <Text fontSize="sm" color={muted}>题数</Text>
                <NativeSelect.Root size="sm" w="80px">
                  <NativeSelect.Field value={quizCfg.num} onChange={(e) => setQuizCfg((c) => ({ ...c, num: e.target.value }))}>
                    {["5", "10", "15", "20"].map((n) => <option key={n} value={n}>{n}</option>)}
                  </NativeSelect.Field>
                  <NativeSelect.Indicator />
                </NativeSelect.Root>
                <Text fontSize="sm" color={muted}>题型</Text>
                <NativeSelect.Root size="sm" w="180px">
                  <NativeSelect.Field value={quizCfg.kind} onChange={(e) => setQuizCfg((c) => ({ ...c, kind: e.target.value }))}>
                    <option value="mix">混合（单词+短语+听力）</option>
                    <option value="v">仅单词</option>
                    <option value="p">仅短语</option>
                    <option value="listen">🎧 仅听力（听发音写单词）</option>
                    <option value="wrong">仅错题（智能复习）</option>
                  </NativeSelect.Field>
                  <NativeSelect.Indicator />
                </NativeSelect.Root>
                <Button size="sm" colorPalette="teal" onClick={generateQuiz}>🎲 生成测验</Button>
              </Flex>

              {quiz === null ? (
                <Box p={6} textAlign="center" color={muted} fontSize="sm">
                  {quizGraded ? "已提交，可点「生成测验」换一批题" : "选择教材与题型后点「生成测验」开始"}
                </Box>
              ) : (
                <Box mt={4}>
                  <Flex justifyContent="space-between" mb={2}>
                    <Text fontWeight="bold">📝 测验进行中</Text>
                    <Text fontSize="sm" color={muted}>共 {quiz.length} 题</Text>
                  </Flex>
                  {quiz.map((q, i) => (
                    <Flex key={i} justifyContent="space-between" align="center" gap={3} px={1} py={3} borderTopWidth="1px" borderColor={borderC}>
                      <Badge colorPalette="gray" variant="outline" flexShrink={0}>{i + 1}</Badge>
                      <Box flex="1" minW={0}>
                        <Text fontSize="xs" color={muted}>{q.type} · {q.type === "听力" ? "听发音写英文" : "看中文写英文"}</Text>
                        {q.type === "听力" ? (
                          <>
                            <Button
                              size="xs"
                              variant="outline"
                              mt={1}
                              onClick={(e) => speak(q.answer, e.currentTarget as HTMLElement)}
                            >🔊 播放发音</Button>
                            <Text fontWeight="bold" fontSize="sm" color={muted}>听发音，写出英文单词</Text>
                          </>
                        ) : (
                          <Text fontWeight="bold">{q.prompt}</Text>
                        )}
                        {quizGraded && ansLine(quizGraded[i], quizGraded[i] ? `✅ ${q.answer}` : <>❌ 正确答案：<b>{q.answer}</b></>)}
                      </Box>
                      <Input
                        size="sm"
                        w={{ base: "140px", sm: "220px" }}
                        placeholder="英文答案"
                        autoComplete="off"
                        value={quizAnswers[i] || ""}
                        disabled={!!quizGraded}
                        onChange={(e) => setQuizAnswers((a) => ({ ...a, [i]: e.target.value }))}
                        onKeyDown={(e) => { if (e.key === "Enter") submitQuiz(); }}
                        flexShrink={0}
                      />
                    </Flex>
                  ))}
                  <Flex gap={2} mt={4} wrap="wrap">
                    <Button size="sm" colorPalette="teal" onClick={submitQuiz} disabled={!!quizGraded}>📤 提交测验</Button>
                    <Button size="sm" variant="outline" onClick={generateQuiz}>🔄 换一批题</Button>
                    {quizGraded && (() => {
                      const okN = Object.values(quizGraded).filter(Boolean).length;
                      const acc = pctOf(okN, quiz.length);
                      return (
                        <Text fontSize="sm" alignSelf="center">
                          测验完成：正确率 <b>{acc}%</b>（答对 {okN} / {quiz.length}）
                          {acc === 100 ? " 🏆 满分！" : acc >= 80 ? " 👍 优秀" : acc >= 60 ? " 🙂 及格，继续加油" : " 💪 多练几次就好"}
                        </Text>
                      );
                    })()}
                  </Flex>
                </Box>
              )}
            </Box>
          </>
        )}

        {/* ===== 学习统计 ===== */}
        {view.kind === "stats" && (() => {
          const totalAll = MATERIALS.reduce((n, m) => n + materialStats(store, m).total, 0);
          const passedAll = MATERIALS.reduce((n, m) => n + materialStats(store, m).passed, 0);
          const starsAll = MATERIALS.reduce(
            (n, m) => n + m.units.reduce((s, u) => s + starsInUnit(levels, m.id, u.id), 0),
            0,
          );
          const badges = [
            { label: "🥉 初出茅庐", got: starsAll >= 1 },
            { label: "🥈 闯关达人", got: starsAll >= 10 },
            { label: "🥇 词汇高手", got: starsAll >= 30 },
            { label: "🔥 七日坚持", got: game.bestStreak >= 7 },
          ];
          return (
            <>
              <Text fontSize="sm" color={muted}>🛠️ 复习工具 / 学习统计</Text>
              <Heading size={{ base: "lg", sm: "xl" }} mt={1}>📈 学习统计</Heading>
              <Text fontSize="sm" color={muted} mt={1}>
                全部教材总览：已过关 {passedAll} / {totalAll} 个知识点，累计错题 {wrongCount(wrong)} 条。
              </Text>
              <SimpleGrid columns={{ base: 2, sm: 4 }} gap={3} my={5}>
                {statCard(totalAll, "全部知识点", "blue")}
                {statCard(passedAll, "已过关", "green")}
                {statCard(wrongCount(wrong), "错题总数", "red")}
                {statCard(`${pctOf(passedAll, totalAll)}%`, "总完成率")}
              </SimpleGrid>

              <Heading size="md" mt={6}>🎮 英语闯关战绩</Heading>
              <Text fontSize="sm" color={muted} mt={1}>通关得星、答对得分，每天来闯一关即可累积连续打卡。</Text>
              <SimpleGrid columns={{ base: 2, sm: 4 }} gap={3} my={4}>
                {statCard(game.points, "累计积分", "blue")}
                {statCard(starsAll, "获得星星", "green")}
                {statCard(game.bestStreak, "最高连续天数", "green")}
                {statCard(game.days.length, "打卡天数")}
              </SimpleGrid>
              <Flex gap={2} wrap="wrap">
                {badges.map((b) => (
                  <Badge key={b.label} colorPalette={b.got ? "orange" : "gray"} variant={b.got ? "solid" : "outline"}>
                    {b.got ? b.label : b.label + "（未解锁）"}
                  </Badge>
                ))}
              </Flex>

              <SimpleGrid columns={{ base: 1, md: 2 }} gap={4} mt={6}>
                {MATERIALS.map((m) => {
                  const st = materialStats(store, m);
                  const pct = pctOf(st.passed, st.total);
                  return (
                    <Box key={m.id} p={4} borderWidth="1px" borderColor={borderC} borderRadius="xl" bg={panelBg} shadow="sm">
                      <Heading size="sm">{m.name}</Heading>
                      <Text fontSize="xs" color={muted} mb={2}>{materialSubtitle(m)}</Text>
                      <Progress.Root value={pct} size="sm" colorPalette="teal">
                        <Progress.Track flex="1"><Progress.Range /></Progress.Track>
                      </Progress.Root>
                      <Text fontSize="sm" color={muted} mt={2}>
                        过关 <b>{st.passed}</b> / {st.total}（{pct}%）　错题 {wrongCount(wrong, m.id)}
                      </Text>
                    </Box>
                  );
                })}
              </SimpleGrid>
            </>
          );
        })()}
    </>
  );
}
