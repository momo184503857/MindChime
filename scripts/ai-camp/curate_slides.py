#!/usr/bin/env python3
import json
import os
import re
from pathlib import Path

ROOT = Path("/Users/momo/code/momo/MindChime")
ALL_DIR = ROOT / ".cache/ai-camp/all"

meta = json.load(open(ALL_DIR / "photo_meta.json"))
ocr_list = json.load(open(ALL_DIR / "ocr_all.json"))
ocr = {r["file"]: r for r in ocr_list}

# Exact calibrated recording start times (CST seconds of day) & keep ranges
SESSIONS_CFG = {
    "s01": {
        "day": "2026-11-28",
        "photo_window": (9 * 3600, 12 * 3600 + 45 * 60),
        "rec_start": 9 * 3600 + 50 * 60 + 0,
        "keep_ranges": [(794, 8846)],
    },
    "s02": {
        "day": "2026-11-28",
        "photo_window": (13 * 3600, 18 * 3600 + 30 * 60),
        "rec_start": 13 * 3600 + 29 * 60 + 17,
        "keep_ranges": [(110, 5216), (5921, 10046), (10708, 17203)],
    },
    "s03": {
        "day": "2026-11-28",
        "photo_window": (18 * 3600 + 30 * 60, 22 * 3600),
        "rec_start": 19 * 3600 + 25 * 60 + 4,
        "keep_ranges": [(152, 6185)],
    },
    "s04": {
        "day": "2026-11-29",
        "photo_window": (9 * 3600, 12 * 3600 + 40 * 60),
        "rec_start": 9 * 3600 + 29 * 60 + 45,
        "keep_ranges": [(107, 5799), (6417, 9922)],
    },
    "s05": {
        "day": "2026-11-29",
        "photo_window": (12 * 3600 + 40 * 60, 19 * 3600),
        "rec_start": 13 * 3600 + 33 * 60 + 33,
        "keep_ranges": [(0, 5263), (5854, 16147)],
    },
}

# Hand-polished titles for the first 14 slides of Session 1 (already reviewed by user)
S01_PILOT_TITLES = {
    "IMG_1295.jpg": ("两天一夜课程大纲与课表", "开场总览", 0),
    "IMG_1296.jpg": ("A-AIM 目的：A 公司失败案例（既要 KPI 又要 AI）", "案例对比", None),
    "IMG_1297.jpg": ("A-AIM 目的：B 公司成功案例（先涨薪 + 去指标）", "案例对比", None),
    "IMG_1298.jpg": ("AI 改革的成败，取决于 CEO 决心和动机", "核心结论", None),
    "IMG_1299.jpg": ("AI 改革成功的原因：CEO 凝视深渊后的恐惧", "核心结论", None),
    "IMG_1300.jpg": ("案例：唐承佳（小曹大码女装）——不改革必定倒下", "恐惧驱动", None),
    "IMG_1301.jpg": ("案例：程泓宁——AI Native 团队 3-5 年降维淘汰", "恐惧驱动", None),
    "IMG_1302.jpg": ("案例：孙思达（食验室）——AI 时代的弯道超车机会", "机会驱动", None),
    "IMG_1303.jpg": ("动机光谱：恐惧 > 机会 > 焦虑 > 降本增效", "核心框架", None),
    "IMG_1304.jpg": ("AI 不是技术问题，而是组织、财务与战略问题", "核心结论", None),
    "IMG_1305.jpg": ("企业 AI 改革是一项 CEO 工程", "核心结论", None),
    "IMG_1306.jpg": ("D-Do Yourself：CEO 自己会用", "ADHD · D", None),
    "IMG_1307.jpg": ("了解 AI 能力边界：知道什么能做、什么不能做", "ADHD · D", None),
    "IMG_1308.jpg": ("案例：芦义（Indigo）——硅谷老板全员亲自 Coding", "硅谷观察", None),
}


def sec_of_day(bj_str: str) -> int:
    t = bj_str.split(" ")[1]
    h, m, s = map(int, t.split(":"))
    return h * 3600 + m * 60 + s


def hamming(h1: str, h2: str) -> int:
    if not h1 or not h2 or len(h1) != len(h2):
        return 64
    return (int(h1, 16) ^ int(h2, 16)).bit_count()


def norm_chars(text: str) -> str:
    return "".join(re.findall(r"[\u4e00-\u9fffA-Za-z0-9]", text.lower()))


def bigram_jaccard(t1: str, t2: str) -> float:
    s1, s2 = norm_chars(t1), norm_chars(t2)
    if len(s1) < 6 or len(s2) < 6:
        return 0.0
    b1 = {s1[i:i+2] for i in range(len(s1) - 1)}
    b2 = {s2[i:i+2] for i in range(len(s2) - 1)}
    if not b1 or not b2:
        return 0.0
    return len(b1 & b2) / len(b1 | b2)


def map_audio_time(abs_sec: int, keep_ranges):
    """Map absolute recording second to trimmed timeline second. Returns None if inside trimmed break."""
    acc = 0
    for rs, re_ in keep_ranges:
        if abs_sec < rs:
            # Slightly before class start (within 60s) -> clamp to 0; otherwise skip
            if abs_sec >= rs - 60 and acc == 0:
                return 0
            return None
        if abs_sec <= re_:
            return acc + (abs_sec - rs)
        acc += (re_ - rs)
    # Slightly after end (within 60s) -> clamp to end - 5
    if abs_sec <= keep_ranges[-1][1] + 60:
        return max(0, acc - 5)
    return None


NOISE_RE = re.compile(r"^(HAv|Futu|Fuu|Hutur|HAV|wtur|FL|Da|le|。|·|•|\d{1,2}|[A-Za-z]{1,2})$", re.I)


def make_slide_title(lines, fallback_idx):
    clean_lines = []
    for l in lines:
        s = l.strip().strip("•·●◎|-— ")
        if len(s) < 2 or NOISE_RE.match(s):
            continue
        # Fix common OCR glitches
        s = s.replace("Al", "AI").replace("A/", "AI").replace("CFO", "CEO").replace("CEOI程", "CEO工程")
        clean_lines.append(s)
    if not clean_lines:
        return f"现场演示画面 {fallback_idx:02d}", "实操演示"

    # Pick 1-2 most informative heading lines (skip tiny UI chrome)
    picked = []
    total_len = 0
    for s in clean_lines:
        if len(s) <= 2 and picked:
            continue
        picked.append(s)
        total_len += len(s)
        if total_len >= 22 or len(picked) >= 2:
            break
    title = " · ".join(picked)
    if len(title) > 38:
        title = title[:37] + "…"

    # Simple tag heuristic
    joined = " ".join(clean_lines[:5])
    if any(k in joined for k in ("提示词", "Prompt", "即梦", "豆包", "Codex", "飞书", "多维", "影刀", "RPA", "ComfyUI", "浏览器", "插件")):
        tag = "工具实操"
    elif any(k in joined for k in ("案例", "公司", "森马", "食验室", "唐承佳", "交个朋友", "巴拉")):
        tag = "实战案例"
    elif any(k in joined for k in ("步骤", "流程", "架构", "框架", "模型", "公式", "维度", "方法")):
        tag = "方法框架"
    else:
        tag = "课件要点"
    return title, tag


def main():
    curated = {}
    total_raw = 0
    total_kept = 0

    for sid, cfg in SESSIONS_CFG.items():
        day = cfg["day"]
        lo, hi = cfg["photo_window"]
        rec_start = cfg["rec_start"]
        keep_ranges = cfg["keep_ranges"]

        raw_items = []
        for fname, r in sorted(ocr.items()):
            m = meta.get(fname)
            if not m or not m["bj_time"]:
                continue
            d, tod = m["bj_time"].split(" ")
            if d != day:
                continue
            sod = sec_of_day(m["bj_time"])
            if not (lo <= sod <= hi):
                continue
            raw_items.append((sod, tod, fname, r))

        total_raw += len(raw_items)
        kept = []

        for sod, tod, fname, r in raw_items:
            # Always keep IMG_1295 (course schedule)
            if fname in S01_PILOT_TITLES:
                title, tag, custom_t = S01_PILOT_TITLES[fname]
                abs_sec = sod - rec_start
                t = custom_t if custom_t is not None else max(0, (map_audio_time(abs_sec, keep_ranges) or 0) - 5)
                kept.append({
                    "file": fname,
                    "photoTime": tod,
                    "start": t,
                    "title": title,
                    "tag": tag,
                    "dhash": r["dhash"],
                    "text": r["text"],
                    "sod": sod,
                })
                continue

            # Filter out unrelated/non-screen shots:
            # - Portrait photos unless rich screen text (>= 40 chars)
            text_len = len(norm_chars(r["text"]))
            if r["height"] > r["width"] and text_len < 40:
                continue
            # - Drop near-empty / blurry venue photos (< 8 meaningful chars)
            if text_len < 8:
                continue

            abs_sec = sod - rec_start
            mapped = map_audio_time(abs_sec, keep_ranges)
            if mapped is None:
                continue
            t = max(0, mapped - 5)

            # Deduplicate against previous kept slide
            if kept:
                prev = kept[-1]
                h_dist = hamming(prev["dhash"], r["dhash"])
                jacc = bigram_jaccard(prev["text"], r["text"])
                dt = abs(sod - prev["sod"])
                is_dup = (h_dist <= 7) or (jacc >= 0.68) or (dt <= 40 and jacc >= 0.48)
                if is_dup:
                    # Keep whichever has richer OCR text (sharper/more complete)
                    if text_len > len(norm_chars(prev["text"])) + 12 and prev["file"] not in S01_PILOT_TITLES:
                        title, tag = make_slide_title(r["lines"], len(kept))
                        prev.update({
                            "file": fname,
                            "photoTime": tod,
                            "title": title,
                            "tag": tag,
                            "dhash": r["dhash"],
                            "text": r["text"],
                        })
                    continue

            title, tag = make_slide_title(r["lines"], len(kept) + 1)
            kept.append({
                "file": fname,
                "photoTime": tod,
                "start": t,
                "title": title,
                "tag": tag,
                "dhash": r["dhash"],
                "text": r["text"],
                "sod": sod,
            })

        # Clean helper fields & assign sequential index
        final_list = []
        for idx, item in enumerate(kept, 1):
            final_list.append({
                "id": f"{sid}-slide-{idx:03d}",
                "index": idx,
                "file": item["file"],
                "photoTime": item["photoTime"],
                "start": item["start"],
                "title": item["title"],
                "tag": item["tag"],
            })
        curated[sid] = final_list
        total_kept += len(final_list)
        print(f"{sid}: {len(raw_items):3d} raw -> {len(final_list):3d} curated slides (t: {final_list[0]['start']}s .. {final_list[-1]['start']}s)")

    out_path = ALL_DIR / "curated_slides.json"
    out_path.write_text(json.dumps(curated, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"TOTAL: {total_raw} raw -> {total_kept} curated slides saved to {out_path}")


if __name__ == "__main__":
    main()
