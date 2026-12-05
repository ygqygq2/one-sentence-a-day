#!/usr/bin/env python3
"""
导入人教版分册词表（可重跑）。

数据源：github.com/kajweb/dict —— 有道背单词词书的公开快照（zip 内为 JSON Lines，
含单词、英式/美式音标、中文释义、例句）。词表属于事实性静态数据，教材不改版则
内容不变；教材改版时在此登记新版词书 ID 重新运行即可。

用法：
    python3 scripts/import_wordbooks.py [--cache-dir /tmp/wordbooks] [--offline]

输出（提交到仓库，前端直接 import）：
    data/wordbooks/pep-primary.json  小学 8 册
    data/wordbooks/pep-junior.json   初中 5 册
    data/wordbooks/pep-senior.json   高中必修 1-5
"""
import argparse
import io
import json
import sys
import urllib.request
import zipfile
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
OUT_DIR = REPO / "data" / "wordbooks"
BOOK_LIST_API = "https://api.github.com/repos/kajweb/dict/contents/book"
ZIP_URL = "https://raw.githubusercontent.com/kajweb/dict/master/book/{name}"

# 每册配置：id 用于进度存储 key（一旦发布不要再改），words_per_unit 为每个学习单元的词数
BOOKS = [
    # ===== 小学（PEP 三年级起点） =====
    dict(id="pep3a", book="PEPXiaoXue3_1", name="人教版 PEP 三年级上册", stage="primary", grade="三年级", volume="上册", wpu=12),
    dict(id="pep3b", book="PEPXiaoXue3_2", name="人教版 PEP 三年级下册", stage="primary", grade="三年级", volume="下册", wpu=12),
    dict(id="pep4a", book="PEPXiaoXue4_1", name="人教版 PEP 四年级上册", stage="primary", grade="四年级", volume="上册", wpu=12),
    dict(id="pep4b", book="PEPXiaoXue4_2", name="人教版 PEP 四年级下册", stage="primary", grade="四年级", volume="下册", wpu=12),
    dict(id="pep5a", book="PEPXiaoXue5_1", name="人教版 PEP 五年级上册", stage="primary", grade="五年级", volume="上册", wpu=12),
    dict(id="pep5b", book="PEPXiaoXue5_2", name="人教版 PEP 五年级下册", stage="primary", grade="五年级", volume="下册", wpu=12),
    dict(id="pep6a", book="PEPXiaoXue6_1", name="人教版 PEP 六年级上册", stage="primary", grade="六年级", volume="上册", wpu=12),
    dict(id="pep6b", book="PEPXiaoXue6_2", name="人教版 PEP 六年级下册", stage="primary", grade="六年级", volume="下册", wpu=12),
    # ===== 初中（Go for it!） =====
    dict(id="wb7a", book="PEPChuZhong7_1", name="人教版 七年级上册（全册词表）", stage="junior", grade="七年级", volume="上册", wpu=25),
    dict(id="wb7b", book="PEPChuZhong7_2", name="人教版 七年级下册（全册词表）", stage="junior", grade="七年级", volume="下册", wpu=25),
    dict(id="wb8a", book="PEPChuZhong8_1", name="人教版 八年级上册（全册词表）", stage="junior", grade="八年级", volume="上册", wpu=25),
    dict(id="wb8b", book="PEPChuZhong8_2", name="人教版 八年级下册（全册词表）", stage="junior", grade="八年级", volume="下册", wpu=25),
    dict(id="wb9", book="PEPChuZhong9_1", name="人教版 九年级全册（全册词表）", stage="junior", grade="九年级", volume="全一册", wpu=25),
    # ===== 高中（必修） =====
    dict(id="wbnx1", book="PEPGaoZhong_1", name="人教版高中 必修 1（词表）", stage="senior", grade="高中", volume="必修 1", wpu=25),
    dict(id="wbnx2", book="PEPGaoZhong_2", name="人教版高中 必修 2（词表）", stage="senior", grade="高中", volume="必修 2", wpu=25),
    dict(id="wbnx3", book="PEPGaoZhong_3", name="人教版高中 必修 3（词表）", stage="senior", grade="高中", volume="必修 3", wpu=25),
    dict(id="wbnx4", book="PEPGaoZhong_4", name="人教版高中 必修 4（词表）", stage="senior", grade="高中", volume="必修 4", wpu=25),
    dict(id="wbnx5", book="PEPGaoZhong_5", name="人教版高中 必修 5（词表）", stage="senior", grade="高中", volume="必修 5", wpu=25),
]

STAGE_FILE = {
    "primary": "pep-primary.json",
    "junior": "pep-junior.json",
    "senior": "pep-senior.json",
}


def list_book_zips() -> dict:
    """返回 {后缀名: 实际文件名}，兼容上游仓库带时间戳前缀的文件名"""
    req = urllib.request.Request(BOOK_LIST_API, headers={"User-Agent": "wordbook-import"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        files = json.load(resp)
    return {f["name"]: f["name"] for f in files if f["name"].endswith(".zip")}


def resolve_zip_name(index: dict, book: str) -> str:
    for name in index:
        if name.endswith(f"_{book}.zip") or name == f"{book}.zip":
            return name
    raise SystemExit(f"找不到词书 zip：{book}")


def fetch_zip(name: str, cache_dir: Path, offline: bool) -> bytes:
    cache = cache_dir / name
    if cache.exists():
        return cache.read_bytes()
    if offline:
        raise SystemExit(f"--offline 但缓存缺失：{cache}")
    print(f"  下载 {name} ...")
    req = urllib.request.Request(ZIP_URL.format(name=name), headers={"User-Agent": "wordbook-import"})
    with urllib.request.urlopen(req, timeout=60) as resp:
        data = resp.read()
    cache.write_bytes(data)
    return data


def fmt_ipa(phone) -> str:
    phone = (phone or "").strip()
    if not phone:
        return ""
    return phone if phone.startswith("/") else f"/{phone}/"


def fmt_pos(pos) -> str:
    pos = (pos or "").strip()
    if not pos:
        return ""
    return pos if pos.endswith(".") else f"{pos}."


def parse_entries(raw: str) -> list:
    """解析 JSON Lines → [{en, ipa, pos, zh}]"""
    out = []
    for line in raw.splitlines():
        line = line.strip()
        if not line:
            continue
        e = json.loads(line)
        word = e.get("headWord") or (e.get("content", {}).get("word", {}).get("wordHead") or "")
        c = (e.get("content") or {}).get("word", {}).get("content") or {}
        trans = c.get("trans") or []
        zh = "；".join(t.get("tranCn", "").strip() for t in trans if t.get("tranCn"))
        pos = ""
        for t in trans:
            if t.get("pos"):
                pos = t["pos"]
                break
        if not pos:
            synos = (c.get("syno") or {}).get("synos") or []
            if synos:
                pos = synos[0].get("pos") or ""
        ipa = fmt_ipa(c.get("ukphone") or c.get("usphone") or "")
        if word and zh:
            out.append({"en": word, "ipa": ipa, "pos": fmt_pos(pos), "zh": zh})
    return out


def chunk(units_size: int, words: list) -> list:
    units = []
    for i, start in enumerate(range(0, len(words), units_size), 1):
        part = words[start : start + units_size]
        units.append(
            {
                "id": f"p{i}",
                "title": f"Part {i}",
                "en": f"词汇 {start + 1}-{start + len(part)}",
                "vocab": part,
                "phrases": [],
                "grammar": [],
                "patterns": [],
            }
        )
    return units


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--cache-dir", default="/tmp/wordbooks")
    ap.add_argument("--offline", action="store_true", help="只使用缓存，不联网")
    args = ap.parse_args()

    cache_dir = Path(args.cache_dir)
    cache_dir.mkdir(parents=True, exist_ok=True)
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    index = {} if args.offline else list_book_zips()
    grouped: dict = {"primary": [], "junior": [], "senior": []}

    for b in BOOKS:
        zip_name = resolve_zip_name(index, b["book"]) if index else b["book"]
        data = fetch_zip(zip_name, cache_dir, args.offline)
        with zipfile.ZipFile(io.BytesIO(data)) as z:
            json_name = next(n for n in z.namelist() if n.endswith(".json"))
            raw = z.read(json_name).decode("utf-8")
        words = parse_entries(raw)
        material = {
            "id": b["id"],
            "name": b["name"],
            "stage": b["stage"],
            "grade": b["grade"],
            "volume": b["volume"],
            "desc": f"{b['name']} 全册词汇（{len(words)} 词），数据源：有道词书公开快照 kajweb/dict",
            "units": chunk(b["wpu"], words),
        }
        grouped[b["stage"]].append(material)
        unit_count = len(material["units"])
        print(f"  ✓ {b['id']} {b['name']}：{len(words)} 词 → {unit_count} 个单元")

    for stage, fname in STAGE_FILE.items():
        out = OUT_DIR / fname
        out.write_text(json.dumps(grouped[stage], ensure_ascii=False, indent=1), encoding="utf-8")
        total = sum(len(m["units"]) for m in grouped[stage])
        words = sum(len(u["vocab"]) for m in grouped[stage] for u in m["units"])
        print(f"写出 {out.relative_to(REPO)}：{len(grouped[stage])} 册 / {total} 单元 / {words} 词")


if __name__ == "__main__":
    sys.exit(main())
