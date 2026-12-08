#!/usr/bin/env python3
"""Günlük kupon beslemesini (feeds/latest) ve gün sonuçlarını (days/YYYY-MM-DD) Firestore'a yazar.

Sıfır ek Python bağımlılığı: yalnız standart kütüphane + openssl (RS256 JWT imzası).
Servis hesabı JSON'u `FIREBASE_FEED_SA_JSON` ortam değişkeninden ya da `--sa-file` yolundan okunur.
İkisi de yoksa sessizce 0 ile çıkar (yerel/test ortamlarını kırmaz).
"""
import argparse
import base64
import datetime
import json
import os
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path


def _b64url(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")


def load_service_account(sa_file=None):
    raw = os.environ.get("FIREBASE_FEED_SA_JSON", "").strip()
    if raw:
        return json.loads(raw)
    if sa_file and Path(sa_file).is_file():
        return json.loads(Path(sa_file).read_text(encoding="utf-8"))
    return None


def sign_rs256_openssl(message: bytes, private_key_pem: str) -> bytes:
    fd, key_path = tempfile.mkstemp(prefix="ganyan_sa_", suffix=".pem")
    try:
        os.chmod(key_path, 0o600)
        with os.fdopen(fd, "w", encoding="utf-8") as fh:
            fh.write(private_key_pem)
        proc = subprocess.run(
            ["openssl", "dgst", "-sha256", "-sign", key_path],
            input=message,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            check=True,
        )
        return proc.stdout
    finally:
        try:
            os.unlink(key_path)
        except OSError:
            pass


def get_access_token(sa: dict) -> str:
    now = int(time.time())
    header = _b64url(json.dumps({"alg": "RS256", "typ": "JWT"}, separators=(",", ":")).encode("utf-8"))
    claim = _b64url(
        json.dumps(
            {
                "iss": sa["client_email"],
                "scope": "https://www.googleapis.com/auth/datastore",
                "aud": "https://oauth2.googleapis.com/token",
                "iat": now,
                "exp": now + 3600,
            },
            separators=(",", ":"),
        ).encode("utf-8")
    )
    unsigned = f"{header}.{claim}".encode("ascii")
    sig = _b64url(sign_rs256_openssl(unsigned, sa["private_key"]))
    body = urllib.parse.urlencode(
        {
            "grant_type": "urn:ietf:params:oauth:grant-type:jwt-bearer",
            "assertion": f"{header}.{claim}.{sig}",
        }
    ).encode("utf-8")
    req = urllib.request.Request(
        "https://oauth2.googleapis.com/token",
        data=body,
        headers={"Content-Type": "application/x-www-form-urlencoded"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    if "access_token" not in data:
        raise RuntimeError(f"OAuth access_token alınamadı: {data}")
    return data["access_token"]


def patch_firestore_doc(project_id: str, token: str, doc_path: str, fields: dict):
    url = f"https://firestore.googleapis.com/v1/projects/{project_id}/databases/(default)/documents/{doc_path}"
    payload = json.dumps({"fields": fields}, ensure_ascii=False).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=payload,
        headers={
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json; charset=utf-8",
        },
        method="PATCH",
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            resp.read()
    except urllib.error.HTTPError as exc:
        err_body = exc.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"Firestore PATCH {doc_path} HTTP {exc.code}: {err_body}") from exc


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--feed-json", help="feeds/latest belgesine yazılacak KUPON.json yolu")
    ap.add_argument("--day-results-json", help="days/<tarih> belgesine yazılacak sonuç JSON yolu")
    ap.add_argument("--sa-file", help="Servis hesabı JSON dosyası (opsiyonel; yoksa FIREBASE_FEED_SA_JSON kullanılır)")
    args = ap.parse_args(argv)

    sa = load_service_account(args.sa_file)
    if sa is None:
        print("[firestore] Servis hesabı tanımlı değil (FIREBASE_FEED_SA_JSON / --sa-file); atlandı.")
        return 0

    project_id = sa["project_id"]
    token = get_access_token(sa)
    now_iso = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

    if args.feed_json:
        raw_feed = Path(args.feed_json).read_text(encoding="utf-8")
        feed_obj = json.loads(raw_feed)
        compact = json.dumps(feed_obj, ensure_ascii=False, separators=(",", ":"))
        if len(compact.encode("utf-8")) > 950_000:
            raise RuntimeError(f"feeds/latest boyutu 950 KB sınırını aştı ({len(compact.encode('utf-8'))} B)")
        patch_firestore_doc(
            project_id,
            token,
            "feeds/latest",
            {
                "date": {"stringValue": str(feed_obj.get("date", ""))},
                "generated_at": {"stringValue": str(feed_obj.get("generated_at", ""))},
                "updated_at": {"timestampValue": now_iso},
                "payload_json": {"stringValue": compact},
            },
        )
        print(f"[firestore] feeds/latest güncellendi ({feed_obj.get('date')}, {len(compact.encode('utf-8'))} B)")

    if args.day_results_json:
        raw_res = Path(args.day_results_json).read_text(encoding="utf-8")
        res_obj = json.loads(raw_res)
        date_str = str(res_obj.get("date", ""))
        if len(date_str) != 10:
            raise RuntimeError(f"Geçersiz gün sonucu tarihi: {date_str!r}")
        compact = json.dumps(res_obj, ensure_ascii=False, separators=(",", ":"))
        patch_firestore_doc(
            project_id,
            token,
            f"days/{date_str}",
            {
                "date": {"stringValue": date_str},
                "updated_at": {"timestampValue": now_iso},
                "payload_json": {"stringValue": compact},
            },
        )
        print(f"[firestore] days/{date_str} güncellendi ({len(compact.encode('utf-8'))} B)")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
