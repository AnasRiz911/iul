#!/usr/bin/env python3
"""Builds version.json (read by the app and the extension) and the release notes.

Usage: make_release.py <name> <tag> <code> <build> <commit> <prev_tag> <dist_dir>
"""
import hashlib, json, os, re, subprocess, sys, datetime

name, tag, code, build, commit, prev, dist = sys.argv[1:8]
REPO = "AnasRiz911/iul"
base = f"https://github.com/{REPO}/releases/download/{tag}"

def sha(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 16), b""):
            h.update(chunk)
    return h.hexdigest()

def run(*a):
    r = subprocess.run(a, capture_output=True, text=True)
    return r.stdout.strip() if r.returncode == 0 else ""

rng = f"{prev}..HEAD" if prev else "HEAD"
subjects = [s for s in run("git", "log", rng, "--no-merges", "--format=%s").splitlines() if s and not s.startswith("chore(release)")]
groups = {"feat": ("New", []), "fix": ("Fixed", []), "perf": ("Faster", []), "refactor": ("Improved", []), "other": ("Other changes", [])}
for s in subjects:
    m = re.match(r"^(\w+)(\(.+\))?!?:\s*(.+)$", s)
    kind, text = (m.group(1), m.group(3)) if m else ("other", s)
    groups.get(kind, groups["other"])[1].append(text[:1].upper() + text[1:])

apk = f"IUL-Mobile-{tag}.apk"; zipf = f"iul-extension-{tag}.zip"; src = f"iul-source-{tag}.zip"
files = {"apk": apk, "extension": zipf, "source": src}
for f in files.values():
    assert os.path.exists(os.path.join(dist, f)), f

# the two builds before this one, kept as a fallback
prevs = []
raw = run("gh", "api", f"repos/{REPO}/releases?per_page=4")
try:
    for r in json.loads(raw or "[]"):
        if r["tag_name"] == tag:
            continue
        a = next((x for x in r["assets"] if x["name"].endswith(".apk") and x["name"] != "IUL-Mobile.apk"), None)
        if a:
            prevs.append({"versionName": r["tag_name"].lstrip("v"), "url": a["browser_download_url"], "publishedAt": r["published_at"]})
except Exception:
    pass
prevs = prevs[:2]

notes = [t for k in ("feat", "fix", "perf", "refactor", "other") for t in groups[k][1]][:12]
manifest = {
    "name": "IUL Mobile", "versionName": name, "versionCode": int(code), "build": int(build), "commit": commit, "tag": tag,
    "publishedAt": datetime.datetime.utcnow().strftime("%Y-%m-%dT%H:%M:%SZ"),
    "notes": notes,
    "apk": {"url": f"{base}/{apk}", "sha256": sha(os.path.join(dist, apk)), "size": os.path.getsize(os.path.join(dist, apk))},
    "extension": {"version": name, "url": f"{base}/{zipf}", "sha256": sha(os.path.join(dist, zipf))},
    "source": {"url": f"{base}/{src}"},
    "previous": prevs,
}
json.dump(manifest, open(os.path.join(dist, "version.json"), "w"), indent=2)

lines = [f"## IUL Mobile {name}", "", f"Build {build} · commit `{commit}` · versionCode `{code}`", ""]
for k in ("feat", "fix", "perf", "refactor", "other"):
    title, items = groups[k]
    if items:
        lines += [f"### {title}"] + [f"- {t}" for t in items] + [""]
if not subjects:
    lines += ["Maintenance build.", ""]
lines += [
    "### Install",
    f"- **Android app:** download `{apk}` and open it. Already installed? The app updates itself from this page.",
    f"- **Browser extension (Chrome, Edge, Brave):** download `{zipf}`, unzip, then Load unpacked in `chrome://extensions`.",
    "", "### Checksums (SHA-256)", "```",
    f"{manifest['apk']['sha256']}  {apk}", f"{manifest['extension']['sha256']}  {zipf}", "```", "",
    "_Fan-made and open source (MIT). Not affiliated with Integral University._",
]
open(os.path.join(dist, "RELEASE_NOTES.md"), "w").write("\n".join(lines))
open(os.path.join(dist, "SHA256SUMS.txt"), "w").write(f"{manifest['apk']['sha256']}  {apk}\n{manifest['extension']['sha256']}  {zipf}\n")
print(json.dumps(manifest, indent=2))
