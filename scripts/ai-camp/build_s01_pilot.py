#!/usr/bin/env python3
import base64
import email.utils
import hashlib
import hmac
import json
import os
import re
import secrets
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path("/Users/momo/code/momo/MindChime")
CACHE_S01 = ROOT / ".cache/ai-camp/s01"
TRANSCRIPT_PATH = ROOT / "workspace/2026-11-28_29_AI实战课录音/01_11-28_上午_企业AI改革战略与短视频AIGC应用_转写.txt"
AUDIO_PATH = CACHE_S01 / "session01_30m.mp3"
RAW_JPG_DIR = CACHE_S01 / "raw_jpg"
DESKEW_JPG_DIR = CACHE_S01 / "deskew_jpg"
OUT_ENC_PATH = ROOT / "public/ai-camp/course-data.enc.json"

# Session 1 recording started at 09:50:00 CST (verified against EXIF + transcript)
# Actual class starts at 00:13:14 (794s) -> 10:03:14 CST
# 30-min pilot ends at 00:43:28 (2608s) -> 10:33:28 CST
CLIP_START = 794
CLIP_END = 2608
REC_START_SEC = 9 * 3600 + 50 * 60 + 0  # 09:50:00 CST

# Verified light proofreading replacements (ASR typos confirmed by slides & context)
TYPO_FIXES = [
    ("光遇的平行世界", "光羽的平行世界"),
    ("光宇的平行世界", "光羽的平行世界"),
    ("光宇的明星系列", "光羽的平行世界"),
    ("光影工作室", "光羽工作室"),
    ("光和云", "光和羽"),
    ("萨卡斯一博", "SaaS 这一波"),
    ("code s", "Codex"),
    ("CodeS", "Codex"),
    ("扣的S", "Codex"),
    ("三码", "森马"),
    ("Inigo", "Indigo"),
    ("S1和SpaceX投资人", "Anthropic 和 SpaceX 投资人"),
    ("实力品牌实验室", "食验室"),
    ("四大实验室", "食验室"),
    ("唐人街", "唐承佳"),
    ("抠力比赛", "Coding 比赛"),
    ("抠力有没有用", "Coding 有没有用"),
    ("全部都会破例", "全部都会 Coding"),
    ("价格增效", "降本增效"),
    ("不是价格影响", "不是降本增效"),
    ("背井忘实", "废寝忘食"),
    ("讲的真相", "降本增效"),
    ("atp化", "ADHD"),
    ("季节性多动症", "企业级多动症"),
    ("多证啊", "多动症啊"),
    ("病证的HD", "病症叫 ADHD"),
    ("A B C是直线", "ADHD 是直线"),
    ("电电助力单车", "电助力单车"),
    ("Eback", "Ebike"),
]

# 14 curated slides covering the 30-min pilot (all distinct, zero duplicates)
# (filename, photo_time_cst, custom_start_sec_or_None, slide_title, slide_tag)
SLIDES_META = [
    ("IMG_1295.jpg", "09:58:24", 0,    "两天一夜课程大纲与课表", "开场总览"),
    ("IMG_1296.jpg", "10:20:18", None, "A-AIM 目的：A 公司失败案例（既要 KPI 又要 AI）", "案例对比"),
    ("IMG_1297.jpg", "10:21:30", None, "A-AIM 目的：B 公司成功案例（先涨薪 + 去指标）", "案例对比"),
    ("IMG_1298.jpg", "10:23:37", None, "AI 改革的成败，取决于 CEO 决心和动机", "核心结论"),
    ("IMG_1299.jpg", "10:24:05", None, "AI 改革成功的原因：CEO 凝视深渊后的恐惧", "核心结论"),
    ("IMG_1300.jpg", "10:24:26", None, "案例：唐承佳（小曹大码女装）——不改革必定倒下", "恐惧驱动"),
    ("IMG_1301.jpg", "10:25:00", None, "案例：程泓宁——AI Native 团队 3-5 年降维淘汰", "恐惧驱动"),
    ("IMG_1302.jpg", "10:28:19", None, "案例：孙思达（食验室）——AI 时代的弯道超车机会", "机会驱动"),
    ("IMG_1303.jpg", "10:29:46", None, "动机光谱：恐惧 > 机会 > 焦虑 > 降本增效", "核心框架"),
    ("IMG_1304.jpg", "10:30:14", None, "AI 不是技术问题，而是组织、财务与战略问题", "核心结论"),
    ("IMG_1305.jpg", "10:30:29", None, "企业 AI 改革是一项 CEO 工程", "核心结论"),
    ("IMG_1306.jpg", "10:31:23", None, "D-Do Yourself：CEO 自己会用", "ADHD · D"),
    ("IMG_1307.jpg", "10:31:50", None, "了解 AI 能力边界：知道什么能做、什么不能做", "ADHD · D"),
    ("IMG_1308.jpg", "10:32:26", None, "案例：芦义（Indigo）——硅谷老板全员亲自 Coding", "硅谷观察"),
]

CHAPTERS = [
    {
        "id": "ch-1",
        "start": 0,
        "end": 358,
        "label": "背景与趋势",
        "title": "为什么电商最先被 AI 彻底改造",
        "thesis": "Codex 让企业低成本自建软件成为现实，而电商因全线上化与数据闭环，成为 AI 落地最先见效的行业。",
        "points": [
            "技术拐点：2026 年 4 月 Codex 出现后，非技术团队也能低成本写代码造工具，AI 从「聊天工具」进入「造软件解业务」阶段。",
            "行业条件：AI 依赖海量上下文与数据闭环；电商天然全线上化，改造速度远超传统工厂与线下门店。",
            "实证样本：实地访谈 50+ 家企业（森马、大码女装、食验室、交个朋友等），头部与中小商家均已跑出可量化战果。",
        ],
    },
    {
        "id": "ch-2",
        "start": 358,
        "end": 850,
        "label": "地图与框架",
        "title": "两天学什么 & 企业如何避开「ADHD」",
        "thesis": "课程按「组织 → 内容 → 自动化 → 系统」四层递进；企业切忌到处试错，必须沿 A-D-H-D 直线推进。",
        "points": [
            "课程四模块：① 组织战略（D1 上）→ ② AIGC 爆款短视频（D1 下，抖音官方讲师）→ ③ 剪辑切片自动化（D1 晚）→ ④ RPA 与智能体知识库（D2，森马实战）。",
            "企业三卡点：早期「不知从何下手」｜中期「局部见效但总成本反升」｜后期「老板自嗨、团队怕被替代而抵触」。",
            "唯一推进路径：警惕到处开坑的「企业级多动症（ADHD）」，严格按 A（定目的）→ D（老板亲用）→ H（击中关键点）→ D（团队共创）执行。",
        ],
    },
    {
        "id": "ch-3",
        "start": 850,
        "end": 1613,
        "label": "第一步 · A-Aim",
        "title": "为什么「降本增效」必败，什么动机才能赢",
        "thesis": "把「降本增效」当目标会直接激发组织防御；真正推得动改革的动机排序是：恐惧 > 机会 > 焦虑 > 降本增效。",
        "points": [
            "反面（A 公司 · 停滞 3 月）：100 人销售团队提效 4 倍，但老板「既要旧 KPI 又要推 AI」，主管怕扛责且怕团队被砍成光杆司令，找借口拖延。",
            "正面（B 公司 · 1 月蜕变）：先给 4 人实验组涨薪 2 倍、免除旧 KPI、搬到老板门口贴身推进、达标再涨到 4 倍，彻底消除顾虑后迅速转型。",
            "有效燃料① 凝视深渊的恐惧：唐承佳（女装微利，靠 AI 省 500 万救命）、程泓宁（警惕 AI 原生团队 3-5 年降维淘汰）、交个朋友（大盘下滑却凭 AI 剪辑逆势增 50%）。",
            "有效燃料② 看见十倍机会：食验室（10 亿级零食品牌）借 AI 效率倍增，抓住传统消费巨头转弯慢的窗口期弯道超车。",
        ],
    },
    {
        "id": "ch-4",
        "start": 1613,
        "end": 1814,
        "label": "第二步 · D-Do Yourself",
        "title": "为什么 AI 改革必须是一号位 CEO 工程",
        "thesis": "AI 首先是组织、财务与战略问题而非技术问题；一号位必须亲自上手用 AI，摸清能力边界。",
        "points": [
            "为何非一号位不可：只派团队学实操、老板认知未拉齐，回去一遇采购成本和试错期就会叫停，实操全白费。",
            "亲自上手的目的：搞清 AI「能做什么 / 不能做什么 / 难易边界」，既不被团队敷衍汇报忽悠，也不盲目下指令。",
            "组织杠杆效应：参考硅谷（投资人 Indigo 观察老板全员 Coding），一号位做组织里的「鲶鱼」，自上而下带动阻力最小。",
        ],
    },
]


def parse_hms(s: str) -> int:
    h, m, sec = map(int, s.split(":"))
    return h * 3600 + m * 60 + sec


def clean_text(text: str) -> str:
    for old, new in TYPO_FIXES:
        text = text.replace(old, new)
    return text.strip()


def split_sentences(text: str, seg_start: int, seg_end: int):
    """Split a paragraph into natural sentences and allocate proportional timestamps."""
    # Split on sentence-ending punctuation keeping punctuation attached
    raw_parts = re.split(r"(?<=[。？！?!；;])", text)
    parts = [p.strip() for p in raw_parts if p.strip()]
    # Sub-split very long sentences (>48 chars) on commas so highlighting stays nimble
    refined = []
    for p in parts:
        if len(p) <= 48:
            refined.append(p)
            continue
        sub = re.split(r"(?<=[，,])", p)
        buf = ""
        for chunk in sub:
            if buf and len(buf) + len(chunk) > 42:
                refined.append(buf.strip())
                buf = chunk
            else:
                buf += chunk
        if buf.strip():
            refined.append(buf.strip())

    if not refined:
        return [{"start": seg_start, "end": seg_end, "text": text}]

    # Weight each sentence by spoken character count + slight pause weight for sentence end
    weights = []
    for s in refined:
        spoken = len(re.sub(r"[\s，。？！、；：,.?!;:\"'“”‘’（）()]", "", s))
        pause = 1.5 if s[-1] in "。？！?!" else 0.4
        weights.append(max(1.0, spoken + pause))

    total_w = sum(weights)
    dur = max(0.5, float(seg_end - seg_start))
    cursor = float(seg_start)
    result = []
    for i, (s, w) in enumerate(zip(refined, weights)):
        s_start = round(cursor, 2)
        if i == len(refined) - 1:
            s_end = round(float(seg_end), 2)
        else:
            cursor += dur * (w / total_w)
            s_end = round(cursor, 2)
        result.append({"start": s_start, "end": max(s_start + 0.2, s_end), "text": s})
    return result


def parse_transcript():
    raw_lines = TRANSCRIPT_PATH.read_text(encoding="utf-8").splitlines()
    pat = re.compile(r"^\[(\d{2}:\d{2}:\d{2})\s*-\s*(\d{2}:\d{2}:\d{2})\]\s*([^：:]+)[：:]\s*(.*)$")
    segments = []
    for line in raw_lines:
        m = pat.match(line.strip())
        if not m:
            continue
        s_abs = parse_hms(m.group(1))
        e_abs = parse_hms(m.group(2))
        speaker = m.group(3).strip()
        text = m.group(4).strip()

        if e_abs <= CLIP_START or s_abs >= CLIP_END:
            continue

        # Trim pre-class logistics from the boundary opening paragraph
        if s_abs < CLIP_START < e_abs:
            idx = text.find("好，几个提示做完")
            if idx != -1:
                text = text[idx:]
            s_abs = CLIP_START

        if e_abs > CLIP_END:
            e_abs = CLIP_END

        start = max(0, s_abs - CLIP_START)
        end = max(start + 1, e_abs - CLIP_START)
        cleaned = clean_text(text)

        # Normalize speaker label: 发言人 3 is 光羽 (主讲人)
        spk_label = "光羽（主讲）" if speaker == "发言人 3" else speaker
        segments.append({
            "id": f"seg-{len(segments) + 1:03d}",
            "start": start,
            "end": end,
            "speaker": spk_label,
            "text": cleaned,
            "sentences": split_sentences(cleaned, start, end),
        })
    return segments


def oss_put_file(bucket, endpoint, ak, sk, key, local_path: Path, content_type: str):
    data = local_path.read_bytes()
    date = email.utils.formatdate(usegmt=True)
    sts = f"PUT\n\n{content_type}\n{date}\n/{bucket}/{key}"
    sig = base64.b64encode(hmac.new(sk.encode(), sts.encode(), hashlib.sha1).digest()).decode()
    url = f"https://{bucket}.{endpoint}/{key}"
    req = urllib.request.Request(url, data=data, method="PUT")
    req.add_header("Date", date)
    req.add_header("Content-Type", content_type)
    req.add_header("Cache-Control", "public, max-age=31536000, immutable")
    req.add_header("Authorization", f"OSS {ak}:{sig}")
    with urllib.request.urlopen(req, timeout=120) as r:
        if r.status not in (200, 201):
            raise RuntimeError(f"OSS PUT failed for {key}: {r.status}")


def oss_presign(bucket, endpoint, ak, sk, key, expires_sec=3600 * 24 * 365 * 5):
    exp = int(time.time()) + expires_sec
    sts = f"GET\n\n\n{exp}\n/{bucket}/{key}"
    sig = base64.b64encode(hmac.new(sk.encode(), sts.encode(), hashlib.sha1).digest()).decode()
    q = urllib.parse.urlencode({"OSSAccessKeyId": ak, "Expires": str(exp), "Signature": sig})
    return f"https://{bucket}.{endpoint}/{key}?{q}"


def encrypt_aes_gcm_node(plaintext_json: str, password: str) -> dict:
    # Use Node's built-in crypto for standard PBKDF2-SHA256 + AES-256-GCM compatible with browser WebCrypto
    js = r"""
    const crypto = require('crypto');
    const fs = require('fs');
    const input = fs.readFileSync(0, 'utf8');
    const { plaintext, password } = JSON.parse(input);
    const salt = crypto.randomBytes(16);
    const iv = crypto.randomBytes(12);
    const iterations = 120000;
    const key = crypto.pbkdf2Sync(password, salt, iterations, 32, 'sha256');
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
    const enc = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
    const tag = cipher.getAuthTag();
    // WebCrypto expects ciphertext || authTag concatenated
    const combined = Buffer.concat([enc, tag]);
    process.stdout.write(JSON.stringify({
      v: 1,
      kdf: 'PBKDF2-SHA256',
      iter: iterations,
      salt: salt.toString('base64'),
      iv: iv.toString('base64'),
      ct: combined.toString('base64')
    }));
    """
    proc = subprocess.run(
        ["node", "-e", js],
        input=json.dumps({"plaintext": plaintext_json, "password": password}),
        text=True,
        capture_output=True,
        check=True,
    )
    return json.loads(proc.stdout)


def main():
    bucket = os.environ["OSS_BUCKET"]
    endpoint = os.environ["OSS_ENDPOINT"]
    ak = os.environ["OSS_ACCESS_KEY_ID"]
    sk = os.environ["OSS_ACCESS_KEY_SECRET"]
    password = os.environ["CAMP_PASSWORD"]

    # Reuse stable random prefix stored in .cache so re-runs don't orphan files
    prefix_file = ROOT / ".cache/ai-camp/oss_prefix.txt"
    if prefix_file.exists():
        prefix = prefix_file.read_text().strip()
    else:
        prefix = f"ai-camp/{secrets.token_hex(12)}"
        prefix_file.write_text(prefix)

    skip_upload = "--skip-upload" in sys.argv
    print(f"Using OSS prefix: {prefix} (skip_upload={skip_upload})")

    # 1. Upload audio
    audio_key = f"{prefix}/s01/audio-30m.mp3"
    if not skip_upload:
        print(f"Uploading audio ({AUDIO_PATH.stat().st_size / 1024 / 1024:.1f} MB) -> {audio_key}")
        oss_put_file(bucket, endpoint, ak, sk, audio_key, AUDIO_PATH, "audio/mpeg")
    audio_url = oss_presign(bucket, endpoint, ak, sk, audio_key)

    # 2. Upload 14 raw + 14 deskewed JPGs
    slides = []
    for idx, (fname, photo_cst, custom_start, title, tag) in enumerate(SLIDES_META, 1):
        raw_path = RAW_JPG_DIR / fname
        deskew_path = DESKEW_JPG_DIR / fname
        raw_key = f"{prefix}/s01/slides/raw/{fname}"
        deskew_key = f"{prefix}/s01/slides/deskew/{fname}"
        if not skip_upload:
            oss_put_file(bucket, endpoint, ak, sk, raw_key, raw_path, "image/jpeg")
            oss_put_file(bucket, endpoint, ak, sk, deskew_key, deskew_path, "image/jpeg")

        if custom_start is not None:
            start_sec = custom_start
        else:
            photo_abs = parse_hms(photo_cst) - REC_START_SEC
            # Slide appeared slightly before the photo was snapped (~5s lead so audio matches naturally)
            start_sec = max(0, photo_abs - CLIP_START - 5)

        slides.append({
            "id": f"slide-{idx:02d}",
            "index": idx,
            "start": start_sec,
            "title": title,
            "tag": tag,
            "photoTime": photo_cst,
            "rawUrl": oss_presign(bucket, endpoint, ak, sk, raw_key),
            "deskewUrl": oss_presign(bucket, endpoint, ak, sk, deskew_key),
        })
        print(f"  Uploaded slide {idx:02d}/{len(SLIDES_META)}: {fname} @ {start_sec}s")

    # 3. Parse & proofread transcript
    segments = parse_transcript()
    print(f"Parsed {len(segments)} transcript segments (0s -> {segments[-1]['end']}s)")

    # 4. Build full course manifest (5 sessions total; Session 1 30-min pilot active, Sessions 2-5 upcoming)
    manifest = {
        "title": "光羽的平行世界 2026 年 11 月",
        "subtitle": "企业 AI 化改革与电商实战营 · 2 天 1 夜完整复盘",
        "dateRange": "2026 年 11 月 28 日 — 29 日 · 杭州",
        "notice": "当前为第 1 讲前 30 分钟审阅版，确认体验后将上线全部 5 讲完整内容。",
        "sessions": [
            {
                "id": "s01",
                "order": 1,
                "status": "ready",
                "badge": "试看审阅 · 前 30 分钟",
                "day": "11 月 28 日 · 上午",
                "title": "企业 AI 改革战略与短视频 AIGC 应用",
                "speaker": "光羽",
                "duration": CLIP_END - CLIP_START,
                "audioUrl": audio_url,
                "summary": "企业 AI 化改革不是技术外包，而是一场以 CEO 为一号位、以「恐惧或十倍机会」为燃料、按 A-D-H-D 路径直线推进的组织变革。",
                "chapters": CHAPTERS,
                "slides": slides,
                "transcript": segments,
            },
            {
                "id": "s02",
                "order": 2,
                "status": "upcoming",
                "badge": "待上线",
                "day": "11 月 28 日 · 下午",
                "title": "AI 打造电商爆款视频实战课",
                "speaker": "邓涛（抖音官方认证讲师）",
                "duration": 17285,
                "summary": "待第 1 讲 30 分钟样板审核通过后制作上线。",
            },
            {
                "id": "s03",
                "order": 3,
                "status": "upcoming",
                "badge": "待上线",
                "day": "11 月 28 日 · 晚上",
                "title": "AI 短视频自动化与直播切片实操",
                "speaker": "实操导师",
                "duration": 6240,
                "summary": "待第 1 讲 30 分钟样板审核通过后制作上线。",
            },
            {
                "id": "s04",
                "order": 4,
                "status": "upcoming",
                "badge": "待上线",
                "day": "11 月 29 日 · 上午",
                "title": "森马 AI + RPA 实战：电商全链路自动化",
                "speaker": "袁红（森马 AI 落地负责人）",
                "duration": 9943,
                "summary": "待第 1 讲 30 分钟样板审核通过后制作上线。",
            },
            {
                "id": "s05",
                "order": 5,
                "status": "upcoming",
                "badge": "待上线",
                "day": "11 月 29 日 · 下午",
                "title": "企业 AI 落地：从场景到组织变革",
                "speaker": "袁红 / 光羽",
                "duration": 16314,
                "summary": "待第 1 讲 30 分钟样板审核通过后制作上线。",
            },
        ],
    }

    plain_path = CACHE_S01 / "manifest.plain.json"
    plain_str = json.dumps(manifest, ensure_ascii=False, indent=2)
    plain_path.write_text(plain_str, encoding="utf-8")

    enc_obj = encrypt_aes_gcm_node(plain_str, password)
    OUT_ENC_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_ENC_PATH.write_text(json.dumps(enc_obj, ensure_ascii=False), encoding="utf-8")
    print(f"Encrypted manifest written -> {OUT_ENC_PATH} ({OUT_ENC_PATH.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    main()
