/* 英语复习工作台：学习类视图（教材 / 单元 / 带练 / 闯关 / 游戏 / 商店 / 对战） */
"use client";

import {
  Badge, Box, Button, Flex, Heading, NativeSelect, Progress, SimpleGrid, Text, VStack,
} from "@chakra-ui/react";
import EnglishLevels from "@/components/EnglishLevels";
import WordGames, { GAME_INFO, type GameKind } from "@/components/WordGames";
import { MATERIALS } from "@/lib/english-materials";
import {
  ACHIEVEMENT_REWARD_POINTS, ACHIEVEMENT_TITLES, SHOP_ITEMS,
  buyItem, consumeItem, equipTitle, titleIcon,
} from "@/lib/english-shop";
import { LEVELS, addGamePoints, ensureShop, clearedInUnit, starsInUnit } from "@/lib/english-levels";
import {
  BATTLE_LOSE_POINTS, BATTLE_WIN_POINTS, STAGE_LABEL, TEST_META,
  coverOf, materialStats, modeAvailable, pctOf, unitItems, unitPassed, wrongCount,
} from "@/lib/english-workbench-model";
import { useWorkbenchCtx as useWorkbench } from "./use-workbench";

export function WorkbenchViews() {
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
        {/* ===== 教材单元总览 ===== */}
        {view.kind === "material" && (() => {
          const m = currentMat;
          const st = materialStats(store, m);
          const pct = pctOf(st.passed, st.total);
          return (
            <>
              <Text fontSize="sm" color={muted}>{m.desc}</Text>
              <Flex justifyContent="space-between" alignItems="center" gap={3} mt={1} wrap="wrap">
                <Heading size={{ base: "lg", sm: "xl" }}>{m.name}</Heading>
                <Button
                  size="sm"
                  variant="outline"
                  colorPalette="teal"
                  onClick={() => { setGameCfg({ matId: m.id, uid: "all" }); setView({ kind: "games" }); }}
                >
                  🎯 用本书玩单词游戏
                </Button>
              </Flex>
              <Text fontSize="sm" color={muted} mt={1}>
                点击单元封面进入学习；勾选「过关」自动保存，随时回来继续。
              </Text>
              <SimpleGrid columns={{ base: 2, sm: 3, md: 5 }} gap={3} my={5}>
                {statCard(st.total, "知识点总数", "blue")}
                {statCard(st.passed, "已过关", "green")}
                {statCard(st.total - st.passed, "待攻克")}
                {statCard(`${pct}%`, "完成率")}
                {statCard(wrongCount(wrong, m.id), "错题本", "red")}
              </SimpleGrid>
              <SimpleGrid columns={{ base: 2, md: 3, xl: 4 }} gap={4}>
                {m.units.map((u) => {
                  const it = unitItems(u);
                  const pd = unitPassed(store, m.id, u);
                  const upct = pctOf(pd, it.total);
                  const cv = coverOf(m.id + u.id);
                  const badge = upct >= 100
                    ? { txt: "词汇通关", bg: "whiteAlpha.900", color: "green.700" }
                    : upct > 0
                      ? { txt: `进行中 ${upct}%`, bg: "whiteAlpha.900", color: "orange.600" }
                      : { txt: "未开始", bg: "whiteAlpha.800", color: "gray.700" };
                  return (
                    <Box
                      key={u.id}
                      as="button"
                      display="flex"
                      flexDirection="column"
                      justifyContent="flex-start"
                      alignItems="stretch"
                      p={0}
                      overflow="hidden"
                      textAlign="left"
                      borderWidth="1px"
                      borderColor={borderC}
                      borderRadius="xl"
                      bg={panelBg}
                      shadow="sm"
                      transition="all .15s"
                      _hover={{ borderColor: "teal.400", shadow: "lg", transform: "translateY(-2px)" }}
                      onClick={() => setView({ kind: "unit", matId: m.id, uid: u.id })}
                    >
                      {/* 封面：渐变底 + 装饰圆 + 词数角标，封面内显示单元名与总词数 */}
                      <Box position="relative" flexShrink={0} aspectRatio="16/10" bg={cv.bg} overflow="hidden">
                        <Box position="absolute" top="-45%" right="-25%" w="85%" h="150%" borderRadius="full" bg="whiteAlpha.200" />
                        <Box position="absolute" bottom="-55%" left="-20%" w="60%" h="100%" borderRadius="full" bg="whiteAlpha.100" />
                        <Text position="absolute" right={2} bottom="-10px" fontSize="58px" lineHeight="1" opacity={0.4} aria-hidden="true">
                          {cv.icon}
                        </Text>
                        <Badge position="absolute" top={2} left={2} px={2} borderRadius="full" fontSize="10px" bg={badge.bg} color={badge.color}>
                          {badge.txt}
                        </Badge>
                        <Box position="absolute" left={3} right={3} top="34%">
                          <Text
                            color="white"
                            fontWeight="bold"
                            fontSize={{ base: "13px", sm: "15px" }}
                            lineHeight="1.3"
                            lineClamp={2}
                            textShadow="0 1px 8px rgba(0,0,0,.35)"
                          >
                            {u.title} · {u.en}
                          </Text>
                          <Text color="whiteAlpha.900" fontSize="11px" mt={2} fontWeight="medium" textShadow="0 1px 4px rgba(0,0,0,.45)">
                            总计 {it.vocab || it.total} 词
                          </Text>
                        </Box>
                      </Box>
                      <Box px={3} py={2.5} flex="1">
                        <Text fontSize="sm" fontWeight="medium" lineClamp={1}>{u.title} · {u.en}</Text>
                        <Flex justifyContent="space-between" alignItems="center" gap={2} mt={1}>
                          <Text fontSize="11px" color={muted} truncate>{m.grade || STAGE_LABEL[m.stage]}</Text>
                          <Text fontSize="11px" color={upct === 100 ? okColor : muted} flexShrink={0}>{pd}/{it.total} · {upct}%</Text>
                        </Flex>
                        <Progress.Root value={upct} size="xs" colorPalette="teal" mt={1.5}>
                          <Progress.Track flex="1"><Progress.Range /></Progress.Track>
                        </Progress.Root>
                        {starsInUnit(levels, m.id, u.id) > 0 && (
                          <Text fontSize="10px" color="orange.500" mt={1.5} truncate>
                            🎮 闯关 {clearedInUnit(levels, m.id, u.id)}/{LEVELS.length} 关 · ⭐ {starsInUnit(levels, m.id, u.id)}/{LEVELS.length * 3}
                          </Text>
                        )}
                      </Box>
                    </Box>
                  );
                })}
              </SimpleGrid>
            </>
          );
        })()}

        {/* ===== 单元详情 ===== */}
        {view.kind === "unit" && currentUnit && (() => {
          const u = currentUnit;
          const rec = (store[currentMat.id] || {})[u.id] || {};
          const it = unitItems(u);
          const pd = unitPassed(store, currentMat.id, u);
          const count = (key: string) => {
            let n = 0;
            if (key === "v") u.vocab.forEach((_, i) => { if (rec["v" + i]) n++; });
            if (key === "p") u.phrases.forEach((_, i) => { if (rec["p" + i]) n++; });
            if (key === "g") u.grammar.forEach((_, i) => { if (rec["g" + i]) n++; });
            if (key === "s") u.patterns.forEach((_, i) => { if (rec["s" + i]) n++; });
            return n;
          };
          return (
            <>
              <Button size="sm" variant="ghost" onClick={() => setView({ kind: "material", matId: currentMat.id })}>
                ← 返回单元总览
              </Button>
              <Heading size={{ base: "lg", sm: "xl" }} mt={1}>{u.title} · {u.en}</Heading>
              <Text fontSize="sm" color={muted} mt={1}>
                {currentMat.name} ｜ 已过关 {pd} / {it.total}（{pctOf(pd, it.total)}%）
              </Text>
              <Flex gap={2} mt={3} mb={5} wrap="wrap">
                <Button size="sm" colorPalette="orange" onClick={() => setView({ kind: "levels", matId: currentMat.id, uid: u.id })}>
                  🎮 英语闯关
                </Button>
                <Button size="sm" colorPalette="teal" onClick={() => openCoach(u.id)}>🤖 AI 老师带练</Button>
                {shuffledModes.map((mode) => modeAvailable(mode, u) ? (
                  <Button key={mode} size="sm" variant="outline" onClick={() => openTest(mode, u.id)}>
                    {TEST_META[mode].title}
                  </Button>
                ) : null)}
                <Button size="sm" variant="ghost" colorPalette="red" onClick={() => resetUnit(u.id)}>🔄 重置</Button>
              </Flex>
              <VStack gap={4} align="stretch">
                {/* 核心词汇（浏览模式，过关由测试驱动） */}
                {section("核心词汇 Vocabulary", "💡", u.vocab.map((w, i) => (
                  <Box key={i}>
                    {itemRow(
                      <>
                        <Text fontWeight="bold">{w.en} <Text as="span" fontWeight="normal" color={muted} fontSize="sm">{w.ipa}</Text></Text>
                        <Text fontSize="sm" color={muted}><Text as="span" mr={1} color="teal.500">{w.pos}</Text>{w.zh}</Text>
                      </>,
                      passBadge(!!rec["v" + i]),
                      !!rec["v" + i],
                    )}
                  </Box>
                )), [count("v"), u.vocab.length])}

                {/* 重点短语 */}
                {u.phrases.length > 0 && section("重点短语 Phrases", "🔗", u.phrases.map((p, i) => (
                  <Box key={i}>
                    {itemRow(
                      <>
                        <Text fontWeight="bold">{p.en}</Text>
                        <Text fontSize="sm" color={muted}>{p.zh}</Text>
                      </>,
                      passCheck(u.id, "p" + i, "过关"),
                      !!rec["p" + i],
                    )}
                  </Box>
                )), [count("p"), u.phrases.length])}

                {/* 语法专题 */}
                {u.grammar.length > 0 && section("语法专题 Grammar", "📌", u.grammar.map((g, i) => (
                  <Box key={i}>
                    {itemRow(
                      <>
                        <Text fontWeight="bold">📌 {g.title}</Text>
                        <Box as="ul" pl={5} mt={2} fontSize="sm" color={muted} lineHeight="1.8">
                          {g.points.map((pt, j) => <Box as="li" key={j}>{pt}</Box>)}
                        </Box>
                      </>,
                      passCheck(u.id, "g" + i, "本专题过关"),
                      !!rec["g" + i],
                    )}
                  </Box>
                )), [count("g"), u.grammar.length])}

                {/* 重点句型 */}
                {u.patterns.length > 0 && section("重点句型 Patterns", "✍️", u.patterns.map((s, i) => (
                  <Box key={i}>
                    {itemRow(
                      <>
                        <Text fontWeight="bold">{s.p}</Text>
                        <Text fontSize="sm" color={muted}>{s.cn}</Text>
                        <Text fontSize="xs" color={{ base: "teal.600", _dark: "cyan.300" }} mt={1}>{s.ex}</Text>
                      </>,
                      passCheck(u.id, "s" + i, "过关"),
                      !!rec["s" + i],
                    )}
                  </Box>
                )), [count("s"), u.patterns.length])}
              </VStack>
            </>
          );
        })()}

        {/* ===== AI 老师带练 ===== */}
        {view.kind === "coach" && (() => {
          const u = currentMat.units.find((x) => x.id === view.uid);
          if (!u) return null;
          const total = u.vocab.length;
          const cur = coach && !coach.done ? u.vocab[coach.queue[coach.i]] : undefined;
          const backToUnit = () => { setCoach(null); setView({ kind: "unit", matId: currentMat.id, uid: u.id }); };
          return (
            <>
              <Button size="sm" variant="ghost" onClick={backToUnit}>← 返回 {u.title}</Button>
              <Heading size={{ base: "lg", sm: "xl" }} mt={1}>🤖 AI 老师带练 · {u.title}</Heading>
              <Text fontSize="sm" color={muted} mt={1}>
                逐个出词并自动朗读：记住了点「认识了」，没记住点「再看看」，结束时再过一遍不熟的词。
              </Text>

              {coach && coach.done ? (
                <>
                  <SimpleGrid columns={{ base: 2, sm: 3 }} gap={3} my={5}>
                    {statCard(total, "本单元词数", "blue")}
                    {statCard(coach.known, "本轮认识", "green")}
                    {statCard(coach.again.length, "待巩固", "red")}
                  </SimpleGrid>
                  <Box borderWidth="1px" borderColor={borderC} borderRadius="xl" bg={panelBg} p={6} shadow="sm" textAlign="center">
                    <Text fontSize={{ base: "lg", sm: "xl" }} fontWeight="bold">
                      {coach.again.length === 0 ? "🎉 全部认识，这一轮通关！" : `完成一轮，还有 ${coach.again.length} 个词要巩固`}
                    </Text>
                    <Flex gap={3} mt={5} justifyContent="center" wrap="wrap">
                      {coach.again.length > 0 && (
                        <Button colorPalette="teal" onClick={() => coachRestart(coach.again)}>
                          🔁 再过一遍不熟的 {coach.again.length} 词
                        </Button>
                      )}
                      <Button variant="outline" onClick={() => coachRestart(Array.from({ length: total }, (_, i) => i))}>
                        🎲 整单元重来
                      </Button>
                      <Button variant="ghost" onClick={backToUnit}>返回单元</Button>
                    </Flex>
                  </Box>
                </>
              ) : cur && coach ? (
                <>
                  <Progress.Root value={(coach.i / Math.max(1, coach.queue.length)) * 100} size="sm" colorPalette="teal" mt={5}>
                    <Progress.Track flex="1"><Progress.Range /></Progress.Track>
                  </Progress.Root>
                  <Text fontSize="xs" color={muted} mt={1.5}>
                    第 {coach.i + 1} / {coach.queue.length} 词 ｜ 已认识 {coach.known} ｜ 待巩固 {coach.again.length}
                  </Text>
                  <Box
                    mt={4}
                    px={{ base: 4, sm: 8 }}
                    py={{ base: 7, sm: 10 }}
                    borderWidth="1px"
                    borderColor={borderC}
                    borderRadius="2xl"
                    bg={panelBg}
                    shadow="sm"
                    textAlign="center"
                  >
                    <Text fontSize={{ base: "2xl", sm: "4xl" }} fontWeight="bold" letterSpacing="tight" lineHeight="1.2">
                      {cur.en}
                    </Text>
                    <Text fontSize="sm" color={muted} mt={2}>{cur.ipa}</Text>
                    <Text fontSize="md" mt={3}>
                      <Text as="span" color={{ base: "teal.600", _dark: "teal.300" }} mr={2}>{cur.pos}</Text>
                      {cur.zh}
                    </Text>
                    <Button size="sm" variant="outline" mt={6} onClick={() => speak(cur.en)}>🔊 再听一遍</Button>
                  </Box>
                  <Flex gap={3} mt={4}>
                    <Button size="md" flex="1" variant="surface" colorPalette="orange" onClick={() => coachAdvance(false)}>
                      🤔 再看看
                    </Button>
                    <Button size="md" flex="1" colorPalette="teal" onClick={() => coachAdvance(true)}>
                      ✅ 认识了
                    </Button>
                  </Flex>
                </>
              ) : null}
            </>
          );
        })()}

        {/* ===== 英语闯关：关卡地图 / 答题 ===== */}
        {(view.kind === "levels" || view.kind === "levelPlay") && (() => {
          const u = currentMat.units.find((x) => x.id === view.uid);
          if (!u) return null;
          return (
            <EnglishLevels
              material={currentMat}
              unit={u}
              levels={levels}
              activeLevel={view.kind === "levelPlay" ? view.level : null}
              onStart={(level) => setView({ kind: "levelPlay", matId: currentMat.id, uid: u.id, level })}
              onBackToMap={() => setView({ kind: "levels", matId: currentMat.id, uid: u.id })}
              onExit={() => setView({ kind: "unit", matId: currentMat.id, uid: u.id })}
              onFinish={finishLevel}
              speak={speak}
              hintCards={ensureShop(game).items.hint || 0}
              skipCards={ensureShop(game).items.skip || 0}
              pointsMultiplier={doubleActive ? 2 : 1}
              onUseHint={() => setGame((g) => consumeItem(g, "hint"))}
              onUseSkip={() => setGame((g) => consumeItem(g, "skip"))}
            />
          );
        })()}

        {/* ===== 单词游戏中心 ===== */}
        {view.kind === "games" && (() => {
          const m = MATERIALS.find((x) => x.id === gameCfg.matId) || MATERIALS[0];
          return (
            <>
              <Text fontSize="sm" color={muted}>🛠️ 复习工具 / 单词游戏</Text>
              <Heading size={{ base: "lg", sm: "xl" }} mt={1}>🎯 单词游戏</Heading>
              <Text fontSize="sm" color={muted} mt={1}>
                用现有词表玩消消乐、接龙、抢答和单词抓人；得分自动计入闯关积分与打卡。
              </Text>
              <Flex gap={3} wrap="wrap" alignItems="center" mt={4}>
                <Text fontSize="sm" color={muted}>教材</Text>
                <NativeSelect.Root size="sm" w="260px">
                  <NativeSelect.Field value={m.id} onChange={(e) => setGameCfg({ matId: e.target.value, uid: "all" })}>
                    {MATERIALS.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
                  </NativeSelect.Field>
                  <NativeSelect.Indicator />
                </NativeSelect.Root>
                <Text fontSize="sm" color={muted}>范围</Text>
                <NativeSelect.Root size="sm" w="200px">
                  <NativeSelect.Field value={gameCfg.uid} onChange={(e) => setGameCfg((c) => ({ ...c, uid: e.target.value }))}>
                    <option value="all">全部单元（{m.units.reduce((n, u) => n + u.vocab.length, 0)} 词）</option>
                    {m.units.map((u) => <option key={u.id} value={u.id}>{u.title}（{u.vocab.length} 词）</option>)}
                  </NativeSelect.Field>
                  <NativeSelect.Indicator />
                </NativeSelect.Root>
              </Flex>
              <SimpleGrid columns={{ base: 1, md: 3 }} gap={4} mt={5}>
                {(Object.keys(GAME_INFO) as GameKind[]).map((kind) => (
                  <Box
                    key={kind}
                    as="button"
                    textAlign="left"
                    p={5}
                    borderWidth="1px"
                    borderColor={borderC}
                    borderRadius="2xl"
                    bg={panelBg}
                    shadow="sm"
                    transition="all .15s"
                    _hover={{ borderColor: "teal.400", shadow: "md", transform: "translateY(-2px)" }}
                    onClick={() => setView({ kind: "gamePlay", matId: m.id, uid: gameCfg.uid, game: kind })}
                  >
                    <Text fontSize="3xl" lineHeight="1">{GAME_INFO[kind].icon}</Text>
                    <Heading size="md" mt={2}>{GAME_INFO[kind].name}</Heading>
                    <Text fontSize="sm" color={muted} mt={2}>{GAME_INFO[kind].desc}</Text>
                    <Text fontSize="xs" color="teal.500" mt={4}>开始游戏 →</Text>
                  </Box>
                ))}
              </SimpleGrid>
              <Button size="sm" variant="ghost" mt={5} onClick={() => setView({ kind: "stats" })}>📈 查看积分与打卡</Button>
            </>
          );
        })()}

        {view.kind === "gamePlay" && (gameWords.length ? (
          <>
            <Button size="sm" variant="ghost" onClick={() => setView({ kind: "games" })}>← 返回游戏中心</Button>
            <Heading size={{ base: "lg", sm: "xl" }} mt={1}>
              {GAME_INFO[view.game].icon} {GAME_INFO[view.game].name}
            </Heading>
            <WordGames
              key={`${view.matId}-${view.uid}-${view.game}`}
              kind={view.game}
              words={gameWords}
              speak={speak}
              onFinish={(points) => {
                if (doubleActive) {
                  setGame((g) => consumeItem(addGamePoints(g, points), "double"));
                  setDoubleActive(false);
                } else setGame((g) => addGamePoints(g, points));
              }}
              onExit={() => setView({ kind: "games" })}
            />
          </>
        ) : (
          <>
            <Button size="sm" variant="ghost" onClick={() => setView({ kind: "games" })}>← 返回游戏中心</Button>
            <Text mt={5} color={muted}>这个范围还没有单词，换一本教材或单元试试。</Text>
          </>
        ))}

        {/* ===== 积分商店 ===== */}
        {view.kind === "shop" && (() => {
          const shop = ensureShop(game);
          return (
            <>
              <Text fontSize="sm" color={muted}>🛠️ 复习工具 / 积分商店</Text>
              <Flex justifyContent="space-between" alignItems="center" gap={3} mt={1} wrap="wrap">
                <Heading size={{ base: "lg", sm: "xl" }}>🛒 积分商店</Heading>
                <Badge colorPalette="orange" variant="solid" fontSize="sm" px={3} py={1}>
                  ⭐ {game.points} 积分
                </Badge>
              </Flex>
              <Text fontSize="sm" color={muted} mt={1}>
                用闯关和小游戏赚的积分兑换道具；道具可在关卡里直接使用，购买后会同步到云端。
              </Text>
              {shopMsg && <Text fontSize="sm" color={shopMsg === "兑换成功" ? okColor : badColor} mt={2}>{shopMsg}</Text>}
              {doubleActive && (
                <Text fontSize="sm" color="orange.500" mt={2} fontWeight="bold">
                  ⚡ 双倍积分已激活，下一关或下一局游戏生效
                </Text>
              )}
              {shop.activeTitle && (
                <Text fontSize="sm" color={muted} mt={2}>当前称号：{titleIcon(shop.activeTitle)} {shop.activeTitle}</Text>
              )}
              <SimpleGrid columns={{ base: 1, md: 2 }} gap={4} mt={5}>
                {SHOP_ITEMS.map((item) => {
                  const isTitle = item.kind === "title";
                  const hasTitle = isTitle && shop.titles.includes(item.title || item.name);
                  const owned = isTitle
                    ? (hasTitle ? "已拥有" : "未拥有")
                    : `${shop.items[item.id] || 0} 张`;
                  return (
                    <Box key={item.id} p={5} borderWidth="1px" borderColor={borderC} borderRadius="2xl" bg={panelBg} shadow="sm">
                      <Flex justifyContent="space-between" alignItems="flex-start" gap={3}>
                        <Text fontSize="3xl" lineHeight="1">{item.icon}</Text>
                        <Badge colorPalette="orange" variant="subtle">⭐ {item.price}</Badge>
                      </Flex>
                      <Heading size="md" mt={3}>{item.name}</Heading>
                      <Text fontSize="sm" color={muted} mt={2} minH="40px">{item.desc}</Text>
                      <Flex gap={2} mt={4} wrap="wrap" alignItems="center">
                        <Button
                          size="sm"
                          colorPalette="orange"
                          disabled={game.points < item.price || (isTitle && hasTitle)}
                          onClick={() => {
                            const r = buyItem(game, item.id);
                            setGame(r.stats);
                            setShopMsg(r.msg);
                          }}
                        >
                          {isTitle && hasTitle ? "已兑换" : "兑换"}
                        </Button>
                        <Text fontSize="xs" color={muted}>持有：{owned}</Text>
                        {item.id === "double" && (shop.items.double || 0) > 0 && (
                          <Button
                            size="sm"
                            variant="outline"
                            colorPalette="orange"
                            onClick={() => {
                              setGame((g) => consumeItem(g, "double"));
                              setDoubleActive(true);
                              setShopMsg("双倍积分已激活");
                            }}
                          >
                            使用（激活下次）
                          </Button>
                        )}
                        {isTitle && hasTitle && (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={shop.activeTitle === (item.title || item.name)}
                            onClick={() => setGame((g) => equipTitle(g, item.title || item.name))}
                          >
                            {shop.activeTitle === (item.title || item.name) ? "佩戴中" : "佩戴"}
                          </Button>
                        )}
                      </Flex>
                    </Box>
                  );
                })}
              </SimpleGrid>
              <Flex gap={3} mt={5} wrap="wrap">
                <Button size="sm" variant="outline" onClick={() => setView({ kind: "achievements" })}>🏅 成就称号</Button>
                <Button size="sm" variant="ghost" onClick={() => setView({ kind: "stats" })}>📈 查看战绩</Button>
              </Flex>
            </>
          );
        })()}

        {/* ===== 成就称号 ===== */}
        {view.kind === "achievements" && (() => {
          const shop = ensureShop(game);
          return (
            <>
              <Text fontSize="sm" color={muted}>🛠️ 复习工具 / 成就称号</Text>
              <Flex justifyContent="space-between" alignItems="center" gap={3} mt={1} wrap="wrap">
                <Heading size={{ base: "lg", sm: "xl" }}>🏅 成就称号</Heading>
                <Badge colorPalette="orange" variant="solid" fontSize="sm" px={3} py={1}>
                  ⭐ {game.points} 积分
                </Badge>
              </Flex>
              <Text fontSize="sm" color={muted} mt={1}>
                达到下方条件后自动解锁并可佩戴，花积分买不到；每解锁一个称号奖励 {ACHIEVEMENT_REWARD_POINTS} 积分，解锁进度会随战绩一起云端同步。
              </Text>
              {shop.activeTitle && (
                <Text fontSize="sm" color={muted} mt={2}>当前称号：{titleIcon(shop.activeTitle)} {shop.activeTitle}</Text>
              )}
              <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap={3} mt={4}>
                {ACHIEVEMENT_TITLES.map((t) => {
                  const got = shop.titles.includes(t.name);
                  const active = shop.activeTitle === t.name;
                  return (
                    <Box
                      key={t.name}
                      p={4}
                      borderWidth="1px"
                      borderColor={borderC}
                      borderRadius="xl"
                      bg={got ? { base: "orange.50", _dark: "rgba(251,146,60,.12)" } : panelBg}
                    >
                      <Flex justifyContent="space-between" alignItems="center" gap={3}>
                        <Flex gap={3} alignItems="center" minW={0}>
                          <Text fontSize="2xl" lineHeight="1" aria-hidden="true">{t.icon}</Text>
                          <Box minW={0}>
                            <Text fontWeight="bold">{t.name}</Text>
                            <Text fontSize="xs" color={muted}>{t.desc}</Text>
                          </Box>
                        </Flex>
                        {got ? (
                          <Button
                            size="xs"
                            flexShrink={0}
                            variant={active ? "solid" : "outline"}
                            colorPalette="orange"
                            disabled={active}
                            onClick={() => setGame((g) => equipTitle(g, t.name))}
                          >
                            {active ? "佩戴中" : "佩戴"}
                          </Button>
                        ) : (
                          <Badge colorPalette="gray" variant="outline" flexShrink={0}>任务解锁</Badge>
                        )}
                      </Flex>
                      <Text fontSize="xs" color={got ? okColor : muted} mt={3}>
                        {got ? "✅ 已解锁" : `🔒 ${t.condition}`}
                      </Text>
                    </Box>
                  );
                })}
              </SimpleGrid>
              <Flex gap={3} mt={5} wrap="wrap">
                <Button size="sm" variant="outline" onClick={() => setView({ kind: "shop" })}>🛒 积分商店</Button>
                <Button size="sm" variant="ghost" onClick={() => setView({ kind: "stats" })}>📈 查看战绩</Button>
              </Flex>
            </>
          );
        })()}

        {/* ===== AI 对战 ===== */}
        {view.kind === "battle" && (() => {
          const bm = MATERIALS.find((x) => x.id === battleCfg.matId) || MATERIALS[0];
          return (
            <>
              <Text fontSize="sm" color={muted}>🛠️ 复习工具 / AI 对战</Text>
              <Heading size={{ base: "lg", sm: "xl" }} mt={1}>🤖 AI 对战</Heading>
              <Text fontSize="sm" color={muted} mt={1}>
                和 AI 用同一套题比赛，各答各的；AI 每约 1 秒答一题，正确率越往后越高，双方答完自动结算。纯本地进行，无需联网。
              </Text>
              <Box borderWidth="1px" borderColor={borderC} borderRadius="xl" bg={panelBg} p={4} mt={4}>
                <Flex gap={3} wrap="wrap" alignItems="center">
                  <Text fontSize="sm" color={muted}>教材</Text>
                  <NativeSelect.Root size="sm" w="240px">
                    <NativeSelect.Field value={battleCfg.matId} onChange={(e) => setBattleCfg((c) => ({ ...c, matId: e.target.value, uid: "all" }))}>
                      {MATERIALS.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                    </NativeSelect.Field>
                    <NativeSelect.Indicator />
                  </NativeSelect.Root>
                  <Text fontSize="sm" color={muted}>范围</Text>
                  <NativeSelect.Root size="sm" w="190px">
                    <NativeSelect.Field value={battleCfg.uid} onChange={(e) => setBattleCfg((c) => ({ ...c, uid: e.target.value }))}>
                      <option value="all">全部单元</option>
                      {bm.units.map((u) => <option key={u.id} value={u.id}>{u.title}</option>)}
                    </NativeSelect.Field>
                    <NativeSelect.Indicator />
                  </NativeSelect.Root>
                </Flex>
                <Button size="sm" colorPalette="purple" mt={4} onClick={startBattle}>
                  🏁 开始对战
                </Button>
              </Box>
              {battleMsg && <Text fontSize="sm" color={badColor} mt={3}>{battleMsg}</Text>}
              <Text fontSize="xs" color={muted} mt={4}>
                每答对一题 10 分；AI 的难度随题号由低到高，越往后越不容易拉开差距。战胜 AI 积分 +{BATTLE_WIN_POINTS}，输了 -{BATTLE_LOSE_POINTS}，平局不变。
              </Text>
            </>
          );
        })()}

        {view.kind === "battleRoom" && battle && (() => {
          const qs = battle.questions;
          const myAnswered = Object.keys(battleAns).length;
          const myCorrect = Object.values(battleFeedback).filter(Boolean).length;
          const myScore = myCorrect * 10;
          const aiAnswered = battleRevealed;
          const aiCorrect = battle.aiCorrect.slice(0, aiAnswered).filter(Boolean).length;
          const aiScore = aiCorrect * 10;
          const finished = myAnswered >= qs.length && aiAnswered >= qs.length;
          const result = myScore > aiScore ? "🎉 你赢了！" : myScore === aiScore ? "🤝 平局！" : "🤖 AI 赢了，再接再厉！";
          return (
            <>
              <Button size="sm" variant="ghost" onClick={() => setView({ kind: "battle" })}>← 返回对战大厅</Button>
              <Flex justifyContent="space-between" alignItems="center" gap={3} mt={1} wrap="wrap">
                <Heading size={{ base: "lg", sm: "xl" }}>🤖 对战中</Heading>
                <Badge colorPalette={finished ? "green" : "purple"} variant="solid">
                  {finished ? "已结束" : "进行中"}
                </Badge>
              </Flex>
              <SimpleGrid columns={{ base: 1, sm: 2 }} gap={3} mt={4}>
                <Box p={4} borderWidth="1px" borderColor={borderC} borderRadius="xl" bg={{ base: "purple.50", _dark: "rgba(168,85,247,.1)" }}>
                  <Text fontWeight="bold">🙋 你</Text>
                  <Text fontSize="3xl" fontWeight="bold" color={okColor}>{myScore}</Text>
                  <Text fontSize="xs" color={muted}>答对 {myCorrect} 题 ｜ 已答 {myAnswered} / {qs.length}</Text>
                </Box>
                <Box p={4} borderWidth="1px" borderColor={borderC} borderRadius="xl" bg={panelBg}>
                  <Text fontWeight="bold">🤖 AI</Text>
                  <Text fontSize="3xl" fontWeight="bold" color={badColor}>{aiScore}</Text>
                  <Text fontSize="xs" color={muted}>答对 {aiCorrect} 题 ｜ 已答 {aiAnswered} / {qs.length}</Text>
                </Box>
              </SimpleGrid>
              {finished && (() => {
                const myHits = Object.values(battleFeedback).filter(Boolean).length;
                const aiHits = battle.aiCorrect.filter(Boolean).length;
                const delta = myHits > aiHits ? BATTLE_WIN_POINTS : myHits < aiHits ? -BATTLE_LOSE_POINTS : 0;
                return (
                  <Box mt={4} p={4} borderRadius="xl" bg={{ base: "orange.50", _dark: "rgba(251,146,60,.12)" }} textAlign="center">
                    <Text fontSize="xl" fontWeight="bold">{result}</Text>
                    {delta !== 0 && (
                      <Text fontSize="sm" color={delta > 0 ? okColor : badColor} mt={1} fontWeight="bold">
                        积分 {delta > 0 ? `+${delta}` : delta}
                      </Text>
                    )}
                  </Box>
                );
              })()}
              <VStack gap={3} align="stretch" mt={5}>
                {qs.map((q, i) => {
                  const picked = battleAns[i];
                  const fb = battleFeedback[i];
                  const aiShown = i < aiAnswered ? battle.aiCorrect[i] : undefined;
                  return (
                    <Box key={i} p={4} borderWidth="1px" borderColor={borderC} borderRadius="xl" bg={panelBg}>
                      <Flex gap={2} alignItems="center">
                        <Badge colorPalette="gray" variant="outline">{i + 1}</Badge>
                        <Text fontWeight="bold">{q.prompt}</Text>
                      </Flex>
                      {q.sub && <Text fontSize="xs" color={muted} mt={1}>{q.sub}</Text>}
                      {q.speak && (
                        <Button
                          size="xs"
                          variant="outline"
                          colorPalette="purple"
                          mt={2}
                          onClick={(e) => speak(q.speak || q.answer, e.currentTarget as HTMLElement)}
                        >🔊 再听一遍</Button>
                      )}
                      <SimpleGrid columns={{ base: 1, sm: 2 }} gap={2} mt={3}>
                        {q.options.map((opt, j) => (
                          <Button
                            key={j}
                            size="sm"
                            h="auto"
                            py={2}
                            whiteSpace="normal"
                            variant={picked === opt ? (fb ? "solid" : "surface") : "outline"}
                            colorPalette={picked === opt ? (fb ? "green" : "red") : "gray"}
                            disabled={picked !== undefined}
                            onClick={() => answerBattleQuestion(i, opt)}
                          >
                            {opt}
                          </Button>
                        ))}
                      </SimpleGrid>
                      {fb !== undefined && (
                        <Text fontSize="xs" mt={2} color={fb ? okColor : badColor}>
                          {fb ? "✅ 本题答对 +10 分" : "❌ 本题答错"}
                        </Text>
                      )}
                      {aiShown !== undefined && (
                        <Text fontSize="xs" mt={1} color={muted}>
                          🤖 AI {aiShown ? "本题答对 +10 分" : "本题答错"}
                        </Text>
                      )}
                    </Box>
                  );
                })}
              </VStack>
              <Flex gap={3} mt={4} wrap="wrap">
                <Button size="sm" colorPalette="purple" variant="outline" onClick={startBattle}>🔄 再来一局</Button>
                <Button size="sm" variant="ghost" onClick={() => { setBattle(null); setView({ kind: "battle" }); }}>
                  退出对战
                </Button>
              </Flex>
            </>
          );
        })()}
    </>
  );
}
