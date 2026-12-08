#!/usr/bin/env python3
"""Ganyan Kupon — Firebase Auth + Firestore members/{uid} izin listesi yönetim aracı.

Sıfır ek bağımlılık (yalnız Python stdlib + openssl).
Servis hesabı anahtarı: .secrets/ganyan-user-admin.json (git'e GİRMEZ).

Kullanım:
  python3 ops/manage_users.py add <email> <sifre> [ad] [rol]
  python3 ops/manage_users.py passwd <email> <yeni_sifre>
  python3 ops/manage_users.py disable <email>
  python3 ops/manage_users.py enable <email>
  python3 ops/manage_users.py remove <email>
  python3 ops/manage_users.py list
"""
import datetime
import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(REPO))

from scripts.push_firestore_feed import _b64url, sign_rs256_openssl  # noqa: E402

SA_PATH = Path(os.environ.get("GANYAN_ADMIN_SA", str(REPO / ".secrets" / "ganyan-user-admin.json")))


def load_sa() -> dict:
    if not SA_PATH.is_file():
        raise SystemExit(f"HATA: Servis hesabı anahtarı bulunamadı: {SA_PATH}")
    return json.loads(SA_PATH.read_text(encoding="utf-8"))


def get_token(sa: dict) -> str:
    now = int(time.time())
    header = _b64url(json.dumps({"alg": "RS256", "typ": "JWT"}, separators=(",", ":")).encode("utf-8"))
    claim = _b64url(
        json.dumps(
            {
                "iss": sa["client_email"],
                "scope": "https://www.googleapis.com/auth/identitytoolkit https://www.googleapis.com/auth/datastore",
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
    return data["access_token"]


def api_json(url: str, token: str, method: str = "GET", body=None) -> dict:
    data_bytes = None
    headers = {"Authorization": f"Bearer {token}"}
    if body is not None:
        data_bytes = json.dumps(body, ensure_ascii=False).encode("utf-8")
        headers["Content-Type"] = "application/json; charset=utf-8"
    req = urllib.request.Request(url, data=data_bytes, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            raw = resp.read().decode("utf-8")
            return json.loads(raw) if raw else {}
    except urllib.error.HTTPError as exc:
        err = exc.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"HTTP {exc.code} {method} {url}: {err}") from exc


def id_base(pid: str) -> str:
    return f"https://identitytoolkit.googleapis.com/v1/projects/{pid}"


def fs_base(pid: str) -> str:
    return f"https://firestore.googleapis.com/v1/projects/{pid}/databases/(default)/documents"


def lookup(pid: str, token: str, email: str):
    res = api_json(f"{id_base(pid)}/accounts:lookup", token, "POST", {"email": [email]})
    users = res.get("users") or []
    return users[0] if users else None


def write_member(pid: str, token: str, uid: str, email: str, name: str, active: bool, role: str = "member"):
    now_iso = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    api_json(
        f"{fs_base(pid)}/members/{uid}",
        token,
        "PATCH",
        {
            "fields": {
                "email": {"stringValue": email},
                "name": {"stringValue": name or email.split("@")[0]},
                "active": {"booleanValue": bool(active)},
                "role": {"stringValue": "admin" if role == "admin" else "member"},
                "createdAt": {"timestampValue": now_iso},
            }
        },
    )


def cmd_add(sa, token, args):
    if len(args) < 2:
        raise SystemExit("Kullanım: python3 ops/manage_users.py add <email> <sifre> [ad] [rol]")
    email = args[0].strip().lower()
    password = args[1]
    name = args[2].strip() if len(args) > 2 and args[2].strip() else email.split("@")[0]
    role = args[3].strip() if len(args) > 3 else "member"
    if len(password) < 6:
        raise SystemExit("HATA: Şifre en az 6 karakter olmalı.")
    pid = sa["project_id"]
    user = lookup(pid, token, email)
    if user:
        uid = user["localId"]
        api_json(
            f"{id_base(pid)}/accounts:update",
            token,
            "POST",
            {"localId": uid, "password": password, "displayName": name, "disableUser": False, "emailVerified": True},
        )
        print(f"Mevcut kullanıcı güncellendi ve etkinleştirildi: {email} (uid={uid})")
    else:
        created = api_json(
            f"{id_base(pid)}/accounts",
            token,
            "POST",
            {"email": email, "password": password, "displayName": name, "emailVerified": True, "disabled": False},
        )
        uid = created["localId"]
        print(f"Yeni kullanıcı oluşturuldu: {email} (uid={uid})")
    write_member(pid, token, uid, email, name, True, role)
    print(f"Firestore members/{uid} izin kaydı yazıldı (active=true).")


def cmd_passwd(sa, token, args):
    if len(args) < 2 or len(args[1]) < 6:
        raise SystemExit("Kullanım: python3 ops/manage_users.py passwd <email> <yeni_sifre (min 6)>")
    email = args[0].strip().lower()
    pid = sa["project_id"]
    user = lookup(pid, token, email)
    if not user:
        raise SystemExit(f"HATA: Kullanıcı bulunamadı: {email}")
    api_json(f"{id_base(pid)}/accounts:update", token, "POST", {"localId": user["localId"], "password": args[1]})
    print(f"Şifre güncellendi: {email} (uid={user['localId']})")


def cmd_toggle(sa, token, args, active: bool):
    if not args:
        raise SystemExit(f"Kullanım: python3 ops/manage_users.py {'enable' if active else 'disable'} <email>")
    email = args[0].strip().lower()
    pid = sa["project_id"]
    user = lookup(pid, token, email)
    if not user:
        raise SystemExit(f"HATA: Kullanıcı bulunamadı: {email}")
    uid = user["localId"]
    api_json(f"{id_base(pid)}/accounts:update", token, "POST", {"localId": uid, "disableUser": not active})
    write_member(pid, token, uid, email, user.get("displayName") or email.split("@")[0], active)
    print(f"Kullanıcı {'etkinleştirildi' if active else 'devre dışı bırakıldı'}: {email}")


def cmd_remove(sa, token, args):
    if not args:
        raise SystemExit("Kullanım: python3 ops/manage_users.py remove <email>")
    email = args[0].strip().lower()
    pid = sa["project_id"]
    user = lookup(pid, token, email)
    if not user:
        raise SystemExit(f"HATA: Kullanıcı bulunamadı: {email}")
    uid = user["localId"]
    api_json(f"{id_base(pid)}/accounts:delete", token, "POST", {"localId": uid})
    try:
        api_json(f"{fs_base(pid)}/members/{uid}", token, "DELETE")
    except Exception:
        pass
    print(f"Kullanıcı silindi (Auth + members): {email} (uid={uid})")


def cmd_list(sa, token):
    pid = sa["project_id"]
    users = api_json(f"{id_base(pid)}/accounts:batchGet?maxResults=100", token, "GET").get("users") or []
    docs = api_json(f"{fs_base(pid)}/members?pageSize=100", token, "GET").get("documents") or []
    members = {}
    for d in docs:
        uid = d["name"].rsplit("/", 1)[-1]
        f = d.get("fields", {})
        members[uid] = {
            "active": f.get("active", {}).get("booleanValue", False),
            "role": f.get("role", {}).get("stringValue", "member"),
            "name": f.get("name", {}).get("stringValue", ""),
        }
    if not users:
        print("Kayıtlı kullanıcı yok.")
        return
    for u in users:
        uid = u["localId"]
        m = members.get(uid)
        status = "AUTH_KAPALI" if u.get("disabled") else ("AKTIF" if m and m["active"] else "IZINSIZ")
        print(f"- {u.get('email')} | uid={uid} | ad={(m or {}).get('name') or u.get('displayName') or '-'} | rol={(m or {}).get('role') or '-'} | {status}")


def main(argv=None):
    argv = list(sys.argv[1:] if argv is None else argv)
    if not argv or argv[0] not in ("add", "passwd", "disable", "enable", "remove", "list"):
        raise SystemExit("Komutlar: add | passwd | disable | enable | remove | list")
    cmd, rest = argv[0], argv[1:]
    sa = load_sa()
    token = get_token(sa)
    if cmd == "add":
        cmd_add(sa, token, rest)
    elif cmd == "passwd":
        cmd_passwd(sa, token, rest)
    elif cmd == "disable":
        cmd_toggle(sa, token, rest, False)
    elif cmd == "enable":
        cmd_toggle(sa, token, rest, True)
    elif cmd == "remove":
        cmd_remove(sa, token, rest)
    elif cmd == "list":
        cmd_list(sa, token)


if __name__ == "__main__":
    main()
