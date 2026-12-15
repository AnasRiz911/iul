#!/usr/bin/env python3
"""Works out the next version from git history and prints it as GITHUB_OUTPUT lines.

Rules (Conventional Commits, checked since the last v* tag):
  feat!: / BREAKING CHANGE  -> major        feat: -> minor        anything else -> patch
VERSION holds the minimum version, so a bigger jump can be forced by editing it.

versionCode = major*1_000_000 + minor*10_000 + patch*100 + (run attempt - 1)
so every build, even a re-run of the same commit, installs as an upgrade.
"""
import os, re, subprocess

def git(*a):
    return subprocess.run(["git", *a], capture_output=True, text=True, check=True).stdout.strip()

def parse(v):
    return tuple(int(x) for x in v.lstrip("v").split(".")[:3])

tags = [t for t in git("tag", "--list", "v[0-9]*", "--sort=-v:refname").splitlines() if re.fullmatch(r"v\d+\.\d+\.\d+", t)]
last = tags[0] if tags else ""
floor = parse(open("VERSION").read().strip())

if last:
    log = git("log", f"{last}..HEAD", "--format=%s%n%b%n--end--")
    major, minor, patch = parse(last)
    if re.search(r"^[a-z]+(\(.+\))?!:|BREAKING CHANGE", log, re.M):
        nxt = (major + 1, 0, 0)
    elif re.search(r"^feat(\(.+\))?:", log, re.M):
        nxt = (major, minor + 1, 0)
    else:
        nxt = (major, minor, patch + 1)
    ver = max(nxt, floor)
else:
    ver = floor

build = int(os.environ.get("GITHUB_RUN_NUMBER", "0"))
attempt = int(os.environ.get("GITHUB_RUN_ATTEMPT", "1"))
code = ver[0] * 1_000_000 + ver[1] * 10_000 + ver[2] * 100 + min(attempt - 1, 99)
name = ".".join(map(str, ver))
print(f"name={name}")
print(f"tag=v{name}")
print(f"code={code}")
print(f"build={build}")
print(f"prev={last}")
print(f"commit={git('rev-parse', '--short', 'HEAD')}")
