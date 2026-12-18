/* 英语复习工作台：单元测试弹层（默写 / 选择 / 听写 / 短语 / 填空） */
"use client";

import { Box, Button, Dialog, Flex, Heading, Input, Portal, SimpleGrid, Text } from "@chakra-ui/react";
import { TEST_META, pctOf } from "@/lib/english-workbench-model";
import { useWorkbenchCtx as useWorkbench } from "./use-workbench";

export function TestDialog() {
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
      {/* ===== 测试弹层 ===== */}
      <Dialog.Root
        open={!!test}
        onOpenChange={(e) => { if (!e.open) closeTest(); }}
        size="lg"
        placement="center"
      >
        <Portal>
          <Dialog.Backdrop bg="blackAlpha.600" backdropFilter="blur(10px)" />
          <Dialog.Positioner>
            <Dialog.Content maxH="85vh" overflowY="auto">
              <Dialog.Header>
                <Dialog.Title>
                  {test ? `${TEST_META[test.mode].title}` : ""}
                  {test && testUnit ? (
                    <Text as="span" fontSize="sm" fontWeight="normal" color={muted} ml={2}>
                      {TEST_META[test.mode].sub} · {testUnit.title}
                    </Text>
                  ) : null}
                </Dialog.Title>
                <Dialog.CloseTrigger asChild>
                  <Button variant="ghost" size="sm" aria-label="关闭面板">✕</Button>
                </Dialog.CloseTrigger>
              </Dialog.Header>
              <Dialog.Body>
                {test && testUnit && test.mode === "write" &&
                  ordered(testUnit.vocab).map(({ item: w, i }) => (
                    <Flex key={i} justifyContent="space-between" align="center" gap={3} py={3} borderTopWidth="1px" borderColor={borderC}>
                      <Box flex="1" minW={0}>
                        <Text fontWeight="bold"><Text as="span" mr={1} color="teal.500">{w.pos}</Text>{w.zh}</Text>
                        {graded && ansLine(graded[i], graded[i]
                          ? <>✅ {w.en} <Text as="span" color={muted} fontSize="xs">{w.ipa}</Text></>
                          : <>❌ 正确答案：<b>{w.en}</b> <Text as="span" color={muted} fontSize="xs">{w.ipa}</Text></>)}
                      </Box>
                      <Input
                        size="sm"
                        w={{ base: "140px", sm: "220px" }}
                        placeholder="输入英文"
                        autoComplete="off"
                        value={answers[i] || ""}
                        disabled={!!graded}
                        onChange={(e) => setAnswers((a) => ({ ...a, [i]: e.target.value }))}
                        onKeyDown={(e) => { if (e.key === "Enter") gradeTest(); }}
                        borderColor={graded ? (graded[i] ? "green.400" : "red.400") : undefined}
                        flexShrink={0}
                      />
                    </Flex>
                  ))}

                {test && testUnit && test.mode === "dictate" && (() => {
                  const total = testOrder.length;
                  const i = testOrder[dictationStep];
                  const w = testUnit.vocab[i];
                  const okN = Object.values(dictationResults).filter(Boolean).length;
                  return dictationDone ? (
                    <Box>
                      <Heading size="md" mb={2}>📊 听写完成</Heading>
                      <Text fontSize="sm" color={muted} mb={3}>
                        共 {total} 词 · 答对 {okN} / {total}（{pctOf(okN, total)}%）— 答对的已自动标「过关」
                      </Text>
                      {testOrder.map((orig) => {
                        const v = testUnit.vocab[orig];
                        const ok = !!dictationResults[orig];
                        return (
                          <Box key={orig} py={2} borderTopWidth="1px" borderColor={borderC}>
                            {ansLine(ok, <>{ok ? "✅ " : "❌ "}<b>{v.en}</b> <Text as="span" color={muted} fontSize="xs">{v.ipa}</Text> · {v.pos} {v.zh}</>)}
                          </Box>
                        );
                      })}
                    </Box>
                  ) : (
                    <Box>
                      <Flex justifyContent="space-between" align="center" gap={3} mb={3}>
                        <Text fontSize="sm" color={muted}>第 {dictationStep + 1} / {total} 词</Text>
                        <Text fontSize="sm" fontWeight="bold" color="orange.500">⏱ 剩余 {countdown ?? 0}s，时间到自动提交</Text>
                      </Flex>
                      <Text fontSize="sm" color={muted} mb={2}>听发音，写出英文单词；可重复播放，提交后自动进入下一词。</Text>
                      {w && (
                        <Button size="sm" variant="outline" onClick={(e) => speak(w.en, e.currentTarget as HTMLElement)}>🔊 播放发音</Button>
                      )}
                      <Input
                        mt={3}
                        size="sm"
                        placeholder="输入英文"
                        autoComplete="off"
                        value={answers[i] || ""}
                        onChange={(e) => setAnswers((a) => ({ ...a, [i]: e.target.value }))}
                        onKeyDown={(e) => { if (e.key === "Enter") submitDictationOne(); }}
                      />
                      <Button size="sm" colorPalette="teal" mt={3} onClick={submitDictationOne}>提交并下一词</Button>
                    </Box>
                  );
                })()}

                {test && testUnit && test.mode === "choice" &&
                  ordered(testUnit.vocab).map(({ item: w, i }) => (
                    <Box key={i} py={3} borderTopWidth="1px" borderColor={borderC}>
                      <Text fontWeight="bold">{w.en} <Text as="span" fontWeight="normal" color={muted} fontSize="sm">{w.ipa}</Text></Text>
                      <SimpleGrid columns={{ base: 1, sm: 2 }} gap={2} mt={2}>
                        {(optionSets[i] || []).map((o, j) => (
                          <Box
                            key={j}
                            as="button"
                            textAlign="left"
                            px={3}
                            py={1.5}
                            borderRadius="md"
                            borderWidth="1px"
                            fontSize="sm"
                            bg={answers[i] === String(o.i)
                              ? { base: "teal.50", _dark: "teal.900" }
                              : "transparent"}
                            borderColor={answers[i] === String(o.i) ? "teal.400" : borderC}
                            onClick={() => !graded && setAnswers((a) => ({ ...a, [i]: String(o.i) }))}
                          >
                            <b>{"ABCD"[j]}</b> {o.txt}
                          </Box>
                        ))}
                      </SimpleGrid>
                      {graded && ansLine(graded[i], graded[i] ? "✅ 回答正确" : <>❌ 正确答案：{w.pos} {w.zh}</>)}
                    </Box>
                  ))}

                {test && testUnit && (test.mode === "pwrite" || test.mode === "pchoice") &&
                  ordered(testUnit.phrases).map(({ item: p, i }) => (
                    <Flex key={i} justifyContent="space-between" align="center" gap={3} py={3} borderTopWidth="1px" borderColor={borderC}>
                      <Box flex="1" minW={0}>
                        {test.mode === "pwrite" ? (
                          <Text fontWeight="bold">{p.zh}</Text>
                        ) : (
                          <Text fontWeight="bold">{p.en}</Text>
                        )}
                        {test.mode === "pchoice" && (
                          <SimpleGrid columns={{ base: 1, sm: 2 }} gap={2} mt={2}>
                            {(optionSets[i] || []).map((o, j) => (
                              <Box
                                key={j}
                                as="button"
                                textAlign="left"
                                px={3}
                                py={1.5}
                                borderRadius="md"
                                borderWidth="1px"
                                fontSize="sm"
                                bg={answers[i] === String(o.i)
                                  ? { base: "teal.50", _dark: "teal.900" }
                                  : "transparent"}
                                borderColor={answers[i] === String(o.i) ? "teal.400" : borderC}
                                onClick={() => !graded && setAnswers((a) => ({ ...a, [i]: String(o.i) }))}
                              >
                                <b>{"ABCD"[j]}</b> {o.txt}
                              </Box>
                            ))}
                          </SimpleGrid>
                        )}
                        {graded && ansLine(graded[i], graded[i]
                          ? <>✅ {p.en}</>
                          : <>❌ 正确答案：<b>{p.en}</b> · {p.zh}</>)}
                      </Box>
                      {test.mode === "pwrite" && (
                        <Input
                          size="sm"
                          w={{ base: "140px", sm: "220px" }}
                          placeholder="输入英文短语"
                          autoComplete="off"
                          value={answers[i] || ""}
                          disabled={!!graded}
                          onChange={(e) => setAnswers((a) => ({ ...a, [i]: e.target.value }))}
                          onKeyDown={(e) => { if (e.key === "Enter") gradeTest(); }}
                          borderColor={graded ? (graded[i] ? "green.400" : "red.400") : undefined}
                          flexShrink={0}
                        />
                      )}
                    </Flex>
                  ))}

                {test && testUnit && test.mode === "fill" &&
                  ordered(testUnit.patterns).map(({ item: s, i }) => {
                    const b = blanks[i] || { before: s.p, after: "", answer: "" };
                    return (
                      <Flex key={i} justifyContent="space-between" align="center" gap={3} py={3} borderTopWidth="1px" borderColor={borderC}>
                        <Box flex="1" minW={0}>
                          <Text fontWeight="bold">
                            {b.before}<Text as="u" color="teal.500">？</Text>{b.after}
                          </Text>
                          <Text fontSize="sm" color={muted}>{s.cn}</Text>
                          {graded && ansLine(graded[i], graded[i]
                            ? <>✅ 填对：{b.answer}</>
                            : <>❌ 应填：<b>{b.answer}</b> · {s.cn}</>)}
                        </Box>
                        <Input
                          size="sm"
                          w={{ base: "140px", sm: "220px" }}
                          placeholder="填入空缺词"
                          autoComplete="off"
                          value={answers[i] || ""}
                          disabled={!!graded}
                          onChange={(e) => setAnswers((a) => ({ ...a, [i]: e.target.value }))}
                          onKeyDown={(e) => { if (e.key === "Enter") gradeTest(); }}
                          borderColor={graded ? (graded[i] ? "green.400" : "red.400") : undefined}
                          flexShrink={0}
                        />
                      </Flex>
                    );
                  })}
              </Dialog.Body>
              <Dialog.Footer>
                {test && test.mode !== "dictate" && (
                  <Button size="sm" colorPalette="teal" onClick={gradeTest} disabled={!!graded}>📤 提交全部答案</Button>
                )}
                <Button size="sm" variant="outline" onClick={closeTest}>关闭面板</Button>
                {graded && test && testUnit && (() => {
                  const total = test.mode === "write" || test.mode === "dictate" || test.mode === "choice"
                    ? testUnit.vocab.length
                    : test.mode === "fill" ? testUnit.patterns.length : testUnit.phrases.length;
                  const okN = Object.keys(graded).filter((k) => graded[Number(k)]).length;
                  const acc = pctOf(okN, total);
                  return (
                    <Text fontSize="sm" color={muted}>
                      本次正确率 <b>{acc}%</b>（答对 {okN} / {total}）— 答对的已自动标「过关」
                      {acc === 100 ? " 🎉 全对！" : acc >= 80 ? " 👍 不错，错的可在错题本重练" : " 💪 建议到错题本巩固"}
                    </Text>
                  );
                })()}
              </Dialog.Footer>
            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>
    </>
  );
}
