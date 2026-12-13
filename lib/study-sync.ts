/**
 * 学习记录云端同步（Cloudflare Worker + KV）。
 *
 * Worker 代码在 worker/ 目录；构建时环境变量 NEXT_PUBLIC_STUDY_WORKER_URL
 * 指向 Worker 地址。未配置时以下逻辑不会被页面调用，仅使用 localStorage。
 *
 * 同步策略：
 * - 每个浏览器生成并持久化一个匿名 deviceId（engwb_device_id）
 * - 页面加载时拉取云端记录并与本地合并（过关标记取并集，错题取次数多的一条）
 * - 学习数据变化后防抖推送到云端
 */
export type StoreMap = Record<string, Record<string, Record<string, boolean>>>;
export type WrongInfo = {
  en: string;
  zh?: string;
  type: string;
  wrong: number;
  unit?: string;
  last?: string;
};
export type WrongMap = Record<string, Record<string, WrongInfo>>;

import { EMPTY_STATS, ensureShop, type GameStats, type LevelRec, type LevelStore } from "./english-levels";

/** 同步数据：原有过关/错题 + 闯关战绩（旧 Worker 返回缺字段时按默认值处理） */
export type StudyData = { store: StoreMap; wrong: WrongMap; levels: LevelStore; game: GameStats };

export const STUDY_SYNC_URL = process.env.NEXT_PUBLIC_STUDY_WORKER_URL || "";

const DEVICE_KEY = "engwb_device_id";

/** 获取（并按需生成）本设备的匿名同步 ID，仅在浏览器端调用 */
export function getDeviceId(): string {
  let id = localStorage.getItem(DEVICE_KEY);
  if (!id) {
    id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `d-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(DEVICE_KEY, id);
  }
  return id;
}

export async function pullStudy(deviceId: string): Promise<StudyData | null> {
  const res = await fetch(`${STUDY_SYNC_URL}/study?deviceId=${encodeURIComponent(deviceId)}`);
  if (!res.ok) throw new Error(`sync pull HTTP ${res.status}`);
  const data = (await res.json()) as Partial<StudyData> | null;
  if (!data) return null;
  return {
    store: data.store || {},
    wrong: data.wrong || {},
    levels: data.levels || {},
    game: data.game || { ...EMPTY_STATS },
  };
}

export async function pushStudy(deviceId: string, data: StudyData): Promise<void> {
  const res = await fetch(`${STUDY_SYNC_URL}/study?deviceId=${encodeURIComponent(deviceId)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ store: data.store, wrong: data.wrong, levels: data.levels, game: data.game }),
  });
  if (!res.ok) throw new Error(`sync push HTTP ${res.status}`);
}

/** 合并本地与云端数据：过关标记取并集；错题取 wrong 次数较多的一条 */
export function mergeStudy(local: StudyData, remote: StudyData): StudyData {
  const store: StoreMap = {};
  new Set([...Object.keys(local.store), ...Object.keys(remote.store)]).forEach((mid) => {
    const l = local.store[mid] || {};
    const r = remote.store[mid] || {};
    const mat: StoreMap[string] = {};
    new Set([...Object.keys(l), ...Object.keys(r)]).forEach((uid) => {
      mat[uid] = { ...(r[uid] || {}), ...(l[uid] || {}) };
    });
    store[mid] = mat;
  });

  const wrong: WrongMap = {};
  new Set([...Object.keys(local.wrong), ...Object.keys(remote.wrong)]).forEach((mid) => {
    const l = local.wrong[mid] || {};
    const r = remote.wrong[mid] || {};
    const box: WrongMap[string] = {};
    new Set([...Object.keys(l), ...Object.keys(r)]).forEach((key) => {
      const lv = l[key];
      const rv = r[key];
      if (lv && rv) box[key] = lv.wrong >= rv.wrong ? lv : rv;
      else box[key] = lv || rv;
    });
    wrong[mid] = box;
  });

  /* 闯关战绩：星级/最好成绩取大，打卡日期取并集，积分取大避免重复同步累加 */
  const levels: LevelStore = {};
  new Set([...Object.keys(local.levels), ...Object.keys(remote.levels)]).forEach((mid) => {
    const l = local.levels[mid] || {};
    const r = remote.levels[mid] || {};
    const mat: Record<string, Record<string, LevelRec>> = {};
    new Set([...Object.keys(l), ...Object.keys(r)]).forEach((uid) => {
      const lu = l[uid] || {};
      const ru = r[uid] || {};
      const unit: Record<string, LevelRec> = {};
      new Set([...Object.keys(lu), ...Object.keys(ru)]).forEach((id) => {
        const a = lu[id];
        const b = ru[id];
        if (a && b) {
          unit[id] = {
            stars: Math.max(a.stars, b.stars),
            best: Math.max(a.best, b.best),
            last: a.last > b.last ? a.last : b.last,
          };
        } else if (a || b) unit[id] = (a || b)!;
      });
      mat[uid] = unit;
    });
    levels[mid] = mat;
  });

  const lg = local.game || EMPTY_STATS;
  const rg = remote.game || EMPTY_STATS;
  const ls = ensureShop(lg);
  const rs = ensureShop(rg);
  const items = { ...rs.items };
  Object.entries(ls.items).forEach(([k, v]) => { items[k] = Math.max(v, items[k] || 0); });
  const game: GameStats = {
    points: Math.max(lg.points || 0, rg.points || 0),
    days: [...new Set([...(lg.days || []), ...(rg.days || [])])].slice(-365),
    bestStreak: Math.max(lg.bestStreak || 0, rg.bestStreak || 0),
    last: (lg.last || "") > (rg.last || "") ? lg.last : rg.last,
    shop: {
      items,
      titles: [...new Set([...ls.titles, ...rs.titles])],
      activeTitle: ls.activeTitle || rs.activeTitle,
    },
  };

  return { store, wrong, levels, game };
}
