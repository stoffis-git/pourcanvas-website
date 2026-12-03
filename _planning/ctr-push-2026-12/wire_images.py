#!/usr/bin/env python3
"""Wire completed CTR-push images (ledger rows with image_generated=completed) into the content files.

article-section -> image/imageAlt/imageCaption on the section with the ledger `section` heading
                   (falls back to the first section without an image and reports it)
material        -> appended to the material's `images` array
inspiration-*   -> appended to the inspiration page's `additionalImages`
article-hero    -> skipped here (hero swaps are replaced in place on R2)
Usage: python3 _planning/ctr-push-2026-12/wire_images.py <filename.jpg>...   (idempotent)
"""
import csv, json, re, sys

R2 = "https://images.pourcanvas.com/"
LEDGER = "image-gen/master-pin-tracker.csv"
rows = {r["image_filename"]: r for r in csv.DictReader(open(LEDGER))}


def q(s):
    return json.dumps(s, ensure_ascii=False)


def article_block(src, slug):
    i = src.find(f'slug: "{slug}"')
    if i < 0:
        raise SystemExit(f"article {slug} not found")
    j = src.find("\n    slug: ", i + 10)
    return i, (j if j > 0 else len(src))


def wire_section(r):
    pillar, slug = r["pin_url"].split("/")[-2], r["pin_url"].split("/")[-1]
    path = f"src/content/articles/{pillar}.ts"
    src = open(path).read()
    a, b = article_block(src, slug)
    art = src[a:b]
    url = R2 + r["image_filename"]
    if url in art:
        return f"already wired: {r['image_filename']}"
    heads = list(re.finditer(r'\n(\s+)heading: ([`"])(.*?)\2,', art))

    def has_img(k):
        end = heads[k + 1].start() if k + 1 < len(heads) else len(art)
        return re.search(r"\n\s+image: ", art[heads[k].end():end]) is not None

    target = next((k for k, m in enumerate(heads) if m.group(3) == r["section"]), None)
    note = ""
    if target is None or has_img(target):
        why = "missing" if target is None else "has image"
        free = [m.group(3) for k, m in enumerate(heads) if not has_img(k)]
        return f"NEEDS SECTION {r['image_filename']}: '{r['section']}' {why}; free: {free}"
    m = heads[target]
    ind = m.group(1)
    ins = (f"\n{ind}image: {q(url)},\n{ind}imageAlt: {q(r['alt_text'])},"
           + (f"\n{ind}imageCaption: {q(r['caption'])}," if r["caption"] else ""))
    art = art[:m.end()] + ins + art[m.end():]
    open(path, "w").write(src[:a] + art + src[b:])
    return f"wired {r['image_filename']} -> {slug} / {heads[target].group(3)}{note}"


def wire_array(path, anchor_re, field, r, start=0):
    src = open(path).read()
    url = R2 + r["image_filename"]
    if url in src:
        return f"already wired: {r['image_filename']}"
    m = re.compile(anchor_re).search(src, start)
    if not m:
        return f"NO {field} array in {path}"
    depth, k = 1, m.end()
    while depth:
        depth += {"[": 1, "]": -1}.get(src[k], 0)
        k += 1
    close = k - 1
    line_start = src.rfind("\n", 0, close) + 1
    anchor_line = src[src.rfind("\n", 0, m.end() - 1) + 1:]
    ind = re.match(r"[ \t]*", anchor_line).group(0) + "  "
    obj = f"{{ url: {q(url)}, alt: {q(r['alt_text'])} }}"
    if src[line_start:close].strip():  # one-line array: insert inline before "]"
        before = src[:close].rstrip()
        sep = " " if before.endswith((",", "[")) else ", "
        src = before + sep + obj + src[close:]
    else:
        src = src[:line_start] + f"{ind}{obj},\n" + src[line_start:]
    open(path, "w").write(src)
    return f"wired {r['image_filename']} -> {path} {field}"


def wire(fn):
    r = rows.get(fn)
    if not r or r["image_generated"] != "completed":
        return f"SKIP {fn}: not completed"
    t = r["page_type"]
    if t == "article-section":
        return wire_section(r)
    if t == "material":
        slug = r["pin_url"].rstrip("/").split("/")[-1]
        return wire_array(f"src/content/materials/{slug}.ts", r"\n  images: \[", "images", r)
    if t.startswith("inspiration"):
        slug = r["pin_url"].rstrip("/").split("/")[-1]
        path = "src/content/inspiration/index.ts"
        src = open(path).read()
        i = src.find(f'slug: "{slug}"')
        j = src.find("\n    slug: ", i + 10)
        blk = src[i:j if j > 0 else len(src)]
        if "additionalImages: [" not in blk:
            return f"NO additionalImages on {slug}: add the field by hand"
        return wire_array(path, r"additionalImages: \[", "additionalImages", r, start=i)
    return f"SKIP {fn}: page_type {t} (hero swaps are done in place)"


if __name__ == "__main__":
    for fn in sys.argv[1:]:
        print(wire(fn))
