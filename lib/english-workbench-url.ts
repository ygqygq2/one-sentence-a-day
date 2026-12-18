/* 英语复习工作台：视图 <-> URL 映射
 * path: /english-workbench/<segment>（segment 由 [view] 动态段渲染）
 * query: mat / uid / level / game 等附加参数
 */
import { MATERIALS } from "@/lib/english-materials";
import type { View } from "@/lib/english-workbench-model";

export type ViewKind = View["kind"];

/** 各视图的 URL 段。material 为主页（无段）；其余为 path 子路由。 */
export const KIND_SEGMENT: Record<ViewKind, string> = {
  material: "",
  unit: "unit",
  coach: "coach",
  levels: "levels",
  levelPlay: "level-play",
  games: "games",
  gamePlay: "game-play",
  shop: "shop",
  achievements: "achievements",
  battle: "battle",
  battleRoom: "battle-room",
  wrong: "wrong",
  random: "random",
  stats: "stats",
};

const SEGMENT_KIND = Object.fromEntries(
  (Object.entries(KIND_SEGMENT) as [ViewKind, string][])
    .filter(([, seg]) => seg)
    .map(([kind, seg]) => [seg, kind]),
) as Record<string, ViewKind>;

export const VIEW_SEGMENTS = Object.values(KIND_SEGMENT).filter(Boolean);

export function kindFromSegment(seg: string | undefined): ViewKind {
  if (!seg) return "material";
  return SEGMENT_KIND[seg] ?? "material";
}

/** 把当前视图序列化为 {pathname, search}（不含 basePath，由浏览器 history 处理） */
export function viewToUrl(view: View): { pathname: string; search: string } {
  const seg = KIND_SEGMENT[view.kind];
  const pathname = seg ? `/english-workbench/${seg}/` : "/english-workbench/";
  const q = new URLSearchParams();
  if ("matId" in view && view.matId) q.set("mat", view.matId);
  if ("uid" in view && view.uid) q.set("uid", view.uid);
  if (view.kind === "levelPlay") q.set("lv", String(view.level));
  if (view.kind === "gamePlay") q.set("game", view.game);
  const s = q.toString();
  return { pathname, search: s ? `?${s}` : "" };
}

/** 从 URL 段 + query 恢复视图；缺失/非法参数回退到默认值，避免刷新白屏 */
export function viewFromUrl(seg: string | undefined, search: string): View {
  const kind = kindFromSegment(seg);
  const q = new URLSearchParams(search);
  const mat = q.get("mat") || MATERIALS[0].id;
  const uid = q.get("uid") || "";
  const validMat = MATERIALS.some((m) => m.id === mat) ? mat : MATERIALS[0].id;
  const num = Number(q.get("lv"));
  const level = Number.isFinite(num) && num >= 1 ? num : 1;
  const gameRaw = q.get("game");
  const game: import("@/components/WordGames").GameKind =
    gameRaw === "match" || gameRaw === "chain" || gameRaw === "rush" || gameRaw === "catch"
      ? gameRaw : "match";
  switch (kind) {
    case "material": return { kind: "material", matId: validMat };
    case "unit": return { kind: "unit", matId: validMat, uid };
    case "coach": return { kind: "coach", matId: validMat, uid };
    case "levels": return { kind: "levels", matId: validMat, uid };
    case "levelPlay": return { kind: "levelPlay", matId: validMat, uid, level };
    case "games": return { kind: "games" };
    case "gamePlay": return { kind: "gamePlay", matId: validMat, uid, game };
    case "shop": return { kind: "shop" };
    case "achievements": return { kind: "achievements" };
    case "battle": return { kind: "battle" };
    case "battleRoom": return { kind: "battle" }; // 对战房间状态不持久化，回退到大厅
    case "wrong": return { kind: "wrong", matId: validMat };
    case "random": return { kind: "random" };
    case "stats": return { kind: "stats" };
  }
}
