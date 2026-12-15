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
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

ROOT = Path("/Users/momo/code/momo/MindChime")
ALL_DIR = ROOT / ".cache/ai-camp/all"
AUDIO_DIR = ALL_DIR / "audio"
RAW_JPG_DIR = ALL_DIR / "raw_jpg"
DESKEW_JPG_DIR = ALL_DIR / "deskew_jpg"
TRANSCRIPT_DIR = ROOT / "workspace/2026-11-28_29_AI实战课录音"
CHAPTERS_PATH = ROOT / "scripts/ai-camp/chapters_all.json"
CURATED_SLIDES_PATH = ALL_DIR / "curated_slides.json"
UPLOADED_LOG_PATH = ALL_DIR / "uploaded_keys.json"
OUT_ENC_PATH = ROOT / "public/ai-camp/course-data.enc.json"

SESSIONS_DEF = [
    {
        "id": "s01",
        "order": 1,
        "day": "11 月 28 日 · 上午",
        "title": "企业 AI 改革战略与短视频 AIGC 应用",
        "speaker": "光羽 / 邓涛",
        "transcript_file": "01_11-28_上午_企业AI改革战略与短视频AIGC应用_转写.txt",
        "keep_ranges": [(794, 8846)],
        "trim_opening_phrase": "好，几个提示做完",
    },
    {
        "id": "s02",
        "order": 2,
        "day": "11 月 28 日 · 下午",
        "title": "AI 打造电商爆款视频实战课",
        "speaker": "邓涛（抖音官方认证讲师）",
        "transcript_file": "02_11-28_下午_AI打造电商爆款视频实战课_转写.txt",
        "keep_ranges": [(110, 5216), (5921, 10046), (10708, 17203)],
        "trim_opening_phrase": None,
    },
    {
        "id": "s03",
        "order": 3,
        "day": "11 月 28 日 · 晚上",
        "title": "AI 短视频自动化与直播切片实操",
        "speaker": "光羽 / 韩总",
        "transcript_file": "03_11-28_晚上_AI短视频自动化与直播切片实操_转写.txt",
        "keep_ranges": [(152, 6185)],
        "trim_opening_phrase": None,
    },
    {
        "id": "s04",
        "order": 4,
        "day": "11 月 29 日 · 上午",
        "title": "森马 AI + RPA 实战：电商全链路自动化",
        "speaker": "袁红（森马 AI 落地负责人）",
        "transcript_file": "04_11-29_上午_森马AI+RPA实战_电商全链路自动化_转写.txt",
        "keep_ranges": [(107, 5799), (6417, 9922)],
        "trim_opening_phrase": None,
    },
    {
        "id": "s05",
        "order": 5,
        "day": "11 月 29 日 · 下午",
        "title": "企业 AI 落地：从场景到组织变革",
        "speaker": "袁红 / 光羽",
        "transcript_file": "05_11-29_下午_企业AI落地_从场景到组织变革_转写.txt",
        "keep_ranges": [(0, 5263), (5854, 16147)],
        "trim_opening_phrase": None,
    },
]

# Verified light proofreading replacements across all 5 sessions
TYPO_FIXES = [
    ("光遇的平行世界", "光羽的平行世界"),
    ("光宇的平行世界", "光羽的平行世界"),
    ("光宇的明星系列", "光羽的平行世界"),
    ("光宇老师", "光羽老师"),
    ("光影工作室", "光羽工作室"),
    ("光和云", "光和羽"),
    ("萨卡斯一博", "SaaS 这一波"),
    ("code s", "Codex"),
    ("CodeS", "Codex"),
    ("code x", "Codex"),
    ("扣的S", "Codex"),
    ("Colas", "Codex"),
    ("colas", "Codex"),
    ("colis", "Codex"),
    ("work body", "WorkBuddy"),
    ("workbody", "WorkBuddy"),
    ("Workbody", "WorkBuddy"),
    ("workbug", "WorkBuddy"),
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
    ("极梦", "即梦"),
    ("启梦", "即梦"),
    ("秦梦", "即梦"),
    ("吉木", "即梦"),
    ("CDS2.5", "Seedance 2.5"),
    ("CNS2.0", "Seedance 2.0"),
    ("Confu. UI", "ComfyUI"),
    ("康复UI", "ComfyUI"),
    ("引刀RPA", "影刀 RPA"),
    ("引刀的", "影刀的"),
    ("朱波虾", "助播虾"),
    ("助播下", "助播虾"),
    ("助助播下", "助播虾"),
    ("电透视", "店透视"),
    ("摄影参谋", "生意参谋"),
    ("万象台", "万相台"),
    ("前川", "千川"),
    ("郑涛老师", "邓涛老师"),
    ("用户老师", "袁红老师"),
]


def parse_hms(s: str) -> int:
    h, m, sec = map(int, s.split(":"))
    return h * 3600 + m * 60 + sec


def clean_text(text: str) -> str:
    for old, new in TYPO_FIXES:
        text = text.replace(old, new)
    return text.strip()


def map_time(abs_sec: int, keep_ranges):
    acc = 0
    for rs, re_ in keep_ranges:
        if abs_sec < rs:
            return None
        if abs_sec <= re_:
            return acc + (abs_sec - rs)
        acc += (re_ - rs)
    return None


def split_sentences(text: str, seg_start: int, seg_end: int):
    raw_parts = re.split(r"(?<=[。？！?!；;])", text)
    parts = [p.strip() for p in raw_parts if p.strip()]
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


def parse_session_transcript(sdef):
    path = TRANSCRIPT_DIR / sdef["transcript_file"]
    keep_ranges = sdef["keep_ranges"]
    trim_phrase = sdef.get("trim_opening_phrase")
    total_dur = sum(e - s for s, e in keep_ranges)

    pat = re.compile(r"^\[(\d{2}:\d{2}:\d{2})\s*-\s*(\d{2}:\d{2}:\d{2})\]\s*([^：:]+)[：:]\s*(.*)$")
    segments = []
    for line in path.read_text(encoding="utf-8").splitlines():
        m = pat.match(line.strip())
        if not m:
            continue
        s_abs = parse_hms(m.group(1))
        e_abs = parse_hms(m.group(2))
        text = m.group(4).strip()
        if not text:
            continue

        # Find overlapping keep range
        matched_range = None
        acc = 0
        for rs, re_ in keep_ranges:
            if e_abs > rs and s_abs < re_:
                matched_range = (rs, re_, acc)
                break
            acc += (re_ - rs)
        if not matched_range:
            continue

        rs, re_, acc = matched_range
        if trim_phrase and s_abs < rs < e_abs:
            idx = text.find(trim_phrase)
            if idx != -1:
                text = text[idx:]

        cs = max(s_abs, rs)
        ce = min(e_abs, re_)
        start = acc + (cs - rs)
        end = max(start + 1, acc + (ce - rs))
        cleaned = clean_text(text)

        segments.append({
            "start": start,
            "end": end,
            "text": cleaned,
            "sentences": split_sentences(cleaned, start, end),
        })
    return segments, total_dur


def oss_put_file(bucket, endpoint, ak, sk, key, local_path: Path, content_type: str):
    data = local_path.read_bytes()
    for attempt in range(3):
        try:
            date = email.utils.formatdate(usegmt=True)
            sts = f"PUT\n\n{content_type}\n{date}\n/{bucket}/{key}"
            sig = base64.b64encode(hmac.new(sk.encode(), sts.encode(), hashlib.sha1).digest()).decode()
            url = f"https://{bucket}.{endpoint}/{key}"
            req = urllib.request.Request(url, data=data, method="PUT")
            req.add_header("Date", date)
            req.add_header("Content-Type", content_type)
            req.add_header("Cache-Control", "public, max-age=31536000, immutable")
            req.add_header("Authorization", f"OSS {ak}:{sig}")
            with urllib.request.urlopen(req, timeout=300) as r:
                if r.status in (200, 201):
                    return
                raise RuntimeError(f"HTTP {r.status}")
        except Exception as e:
            if attempt == 2:
                raise RuntimeError(f"OSS PUT failed for {key}: {e}")
            time.sleep(1.5 * (attempt + 1))


def oss_presign(bucket, endpoint, ak, sk, key, expires_sec=3600 * 24 * 365 * 5):
    exp = int(time.time()) + expires_sec
    sts = f"GET\n\n\n{exp}\n/{bucket}/{key}"
    sig = base64.b64encode(hmac.new(sk.encode(), sts.encode(), hashlib.sha1).digest()).decode()
    q = urllib.parse.urlencode({"OSSAccessKeyId": ak, "Expires": str(exp), "Signature": sig})
    return f"https://{bucket}.{endpoint}/{key}?{q}"


def encrypt_aes_gcm_node(plaintext_json: str, password: str) -> dict:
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
    skip_upload = "--skip-upload" in sys.argv

    prefix_file = ROOT / ".cache/ai-camp/oss_prefix.txt"
    prefix = prefix_file.read_text().strip() if prefix_file.exists() else f"ai-camp/{secrets.token_hex(12)}"
    prefix_file.write_text(prefix)

    uploaded = set(json.loads(UPLOADED_LOG_PATH.read_text())) if UPLOADED_LOG_PATH.exists() else set()
    curated_slides = json.loads(CURATED_SLIDES_PATH.read_text(encoding="utf-8"))
    chapters_all = json.loads(CHAPTERS_PATH.read_text(encoding="utf-8"))

    # Collect upload tasks
    upload_jobs = []
    for sdef in SESSIONS_DEF:
        sid = sdef["id"]
        audio_local = AUDIO_DIR / f"{sid}.mp3"
        audio_key = f"{prefix}/{sid}/audio.mp3"
        if audio_key not in uploaded:
            upload_jobs.append((audio_key, audio_local, "audio/mpeg"))

        for sl in curated_slides[sid]:
            fname = sl["file"]
            rk = f"{prefix}/{sid}/slides/raw/{fname}"
            dk = f"{prefix}/{sid}/slides/deskew/{fname}"
            if rk not in uploaded:
                upload_jobs.append((rk, RAW_JPG_DIR / fname, "image/jpeg"))
            if dk not in uploaded:
                upload_jobs.append((dk, DESKEW_JPG_DIR / fname, "image/jpeg"))

    if not skip_upload and upload_jobs:
        print(f"Uploading {len(upload_jobs)} objects to OSS ({prefix}) with 12 threads...", flush=True)
        done_cnt = 0
        with ThreadPoolExecutor(max_workers=12) as ex:
            futs = {ex.submit(oss_put_file, bucket, endpoint, ak, sk, k, p, ct): k for k, p, ct in upload_jobs}
            for fut in as_completed(futs):
                k = futs[fut]
                fut.result()
                uploaded.add(k)
                done_cnt += 1
                if done_cnt % 50 == 0 or done_cnt == len(upload_jobs) or k.endswith(".mp3"):
                    print(f"  [{done_cnt}/{len(upload_jobs)}] uploaded {k}", flush=True)
                    UPLOADED_LOG_PATH.write_text(json.dumps(sorted(uploaded)))
        UPLOADED_LOG_PATH.write_text(json.dumps(sorted(uploaded)))
        print("All OSS uploads complete!", flush=True)
    else:
        print(f"Skipping upload (pending={len(upload_jobs)}, skip_upload={skip_upload})", flush=True)

    # Assemble complete 5-session manifest
    sessions_out = []
    for sdef in SESSIONS_DEF:
        sid = sdef["id"]
        segs, dur = parse_session_transcript(sdef)
        ch_info = chapters_all[sid]
        audio_key = f"{prefix}/{sid}/audio.mp3"

        slides_out = []
        for sl in curated_slides[sid]:
            fname = sl["file"]
            rk = f"{prefix}/{sid}/slides/raw/{fname}"
            dk = f"{prefix}/{sid}/slides/deskew/{fname}"
            slides_out.append({
                "id": sl["id"],
                "index": sl["index"],
                "start": sl["start"],
                "title": sl["title"],
                "tag": sl["tag"],
                "photoTime": sl["photoTime"],
                "rawUrl": oss_presign(bucket, endpoint, ak, sk, rk),
                "deskewUrl": oss_presign(bucket, endpoint, ak, sk, dk),
            })

        sessions_out.append({
            "id": sid,
            "order": sdef["order"],
            "status": "ready",
            "badge": f"{len(slides_out)} 页课件",
            "day": sdef["day"],
            "title": sdef["title"],
            "speaker": sdef["speaker"],
            "duration": dur,
            "audioUrl": oss_presign(bucket, endpoint, ak, sk, audio_key),
            "summary": ch_info["summary"],
            "chapters": ch_info["chapters"],
            "slides": slides_out,
            "transcript": segs,
        })
        print(f"Built {sid}: {dur//60}m{dur%60:02d}s | {len(slides_out)} slides | {len(ch_info['chapters'])} chapters | {len(segs)} segs", flush=True)

    manifest = {
        "title": "光羽的平行世界 2026 年 11 月",
        "subtitle": "企业 AI 化改革与电商实战营 · 2 天 1 夜完整版",
        "dateRange": "2026 年 11 月 28 日 — 29 日 · 杭州 · 全部 5 讲已上线",
        "notice": "",
        "sessions": sessions_out,
    }

    plain_compact = json.dumps(manifest, ensure_ascii=False, separators=(",", ":"))
    (ALL_DIR / "manifest.plain.json").write_text(plain_compact, encoding="utf-8")

    enc_obj = encrypt_aes_gcm_node(plain_compact, password)
    OUT_ENC_PATH.write_text(json.dumps(enc_obj, ensure_ascii=False), encoding="utf-8")
    print(f"Encrypted full manifest -> {OUT_ENC_PATH} ({OUT_ENC_PATH.stat().st_size / 1024:.1f} KB)", flush=True)


if __name__ == "__main__":
    main()
