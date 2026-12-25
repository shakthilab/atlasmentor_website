"""Compare two Google Search Console exports: python3 scripts/gsc_compare.py.

Usage:
  python3 scripts/gsc_compare.py PREVIOUS_FOLDER CURRENT_FOLDER
  python3 scripts/gsc_compare.py COMPARE_FOLDER

Each folder is an unzipped Search Console export (Performance > Export >
CSV), containing Pages.csv, Queries.csv and Chart.csv. With one folder, it
must be an export made in Compare mode (Date > Compare), whose columns carry
both periods.

Prints a markdown report: totals, brand vs non-brand searches, the pages and
queries that gained or lost the most clicks, ranking moves, and quick wins
(pages already on page 1-2 of Google that few people click).
"""
import csv
import re
import sys
from pathlib import Path

BRAND = re.compile(r"atlas|mentor", re.I)


def num(value):
    value = (value or "").strip().rstrip("%").replace(",", "")
    try:
        return float(value)
    except ValueError:
        return 0.0


def read_csv(folder, name):
    path = Path(folder) / name
    if not path.exists():
        return [], []
    with path.open(encoding="utf-8-sig", newline="") as f:
        reader = csv.reader(f)
        header = next(reader, [])
        return header, [row for row in reader if row]


def split_table(folder, name):
    """Return (prev, cur) dicts of key -> metrics, from a Compare-mode export."""
    header, rows = read_csv(folder, name)
    if not header:
        return {}, {}  # file not in this export
    clicks = [i for i, h in enumerate(header) if h.endswith(" Clicks")]
    if len(clicks) != 2:
        return None
    cols = {}
    for metric in ("Clicks", "Impressions", "CTR", "Position"):
        idx = [i for i, h in enumerate(header) if h.endswith(" " + metric)]
        # Put the current period first, whichever order the export uses.
        if len(idx) == 2 and header[idx[0]].lower().startswith("previous"):
            idx.reverse()
        cols[metric] = idx
    cur, prev = {}, {}
    for row in rows:
        key = row[0]
        cur[key] = {m: num(row[i[0]]) for m, i in cols.items() if len(i) == 2}
        prev[key] = {m: num(row[i[1]]) for m, i in cols.items() if len(i) == 2}
    return prev, cur


def table(folder, name):
    header, rows = read_csv(folder, name)
    out = {}
    for row in rows:
        out[row[0]] = {h: num(v) for h, v in zip(header[1:], row[1:])}
    return out


def load(args, name):
    if len(args) == 1:
        split = split_table(args[0], name)
        if split is None:
            sys.exit(f"{args[0]}/{name} is not a Compare-mode export: pass two folders instead.")
        return split
    return table(args[0], name), table(args[1], name)


def totals(rows):
    clicks = sum(r.get("Clicks", 0) for r in rows.values())
    impressions = sum(r.get("Impressions", 0) for r in rows.values())
    weighted = sum(r.get("Position", 0) * r.get("Impressions", 0) for r in rows.values())
    position = weighted / impressions if impressions and weighted else None
    return clicks, impressions, position


def fmt_pos(p):
    return f"{p:.1f}" if p else "n/a"


def pct(a, b):
    return f"{(b - a) / a * 100:+.0f}%" if a else "new"


def movers(prev, cur, limit=10):
    keys = set(prev) | set(cur)
    diff = sorted(((cur.get(k, {}).get("Clicks", 0) - prev.get(k, {}).get("Clicks", 0), k) for k in keys))
    losers = [(d, k) for d, k in diff if d < 0][:limit]
    gainers = [(d, k) for d, k in reversed(diff) if d > 0][:limit]
    return gainers, losers


def main(args):
    if len(args) not in (1, 2):
        sys.exit(__doc__)

    print("# Search Console comparison\n")

    # Totals come from Chart.csv (all searches) when available: Pages and
    # Queries exports leave out anonymised queries, so their sums are lower.
    if len(args) == 2:
        chart = [table(a, "Chart.csv") for a in args]
        if all(chart):
            print("| | Previous | Current | Change |\n|---|---|---|---|")
            (pc, pi, pp), (cc, ci, cp) = totals(chart[0]), totals(chart[1])
            print(f"| Clicks | {pc:.0f} | {cc:.0f} | {pct(pc, cc)} |")
            print(f"| Impressions | {pi:.0f} | {ci:.0f} | {pct(pi, ci)} |")
            print(f"| Avg position (lower is better) | {fmt_pos(pp)} | {fmt_pos(cp)} | |\n")

    q_prev, q_cur = load(args, "Queries.csv")
    if q_prev or q_cur:
        print("## Brand vs non-brand searches\n")
        print("| | Previous clicks | Current clicks | Previous impressions | Current impressions |\n|---|---|---|---|---|")
        for label, test in (("Brand (atlas / mentor)", True), ("Non-brand", False)):
            p = {k: v for k, v in q_prev.items() if bool(BRAND.search(k)) == test}
            c = {k: v for k, v in q_cur.items() if bool(BRAND.search(k)) == test}
            (pc, pi, _), (cc, ci, _) = totals(p), totals(c)
            print(f"| {label} | {pc:.0f} | {cc:.0f} | {pi:.0f} | {ci:.0f} |")
        print()

    for name, label in (("Pages.csv", "Pages"), ("Queries.csv", "Queries")):
        prev, cur = load(args, name)
        if not (prev or cur):
            continue
        gainers, losers = movers(prev, cur)
        print(f"## {label}: biggest click changes\n")
        print("| Change | Clicks (prev → now) | Position (prev → now) | " + label[:-1] + " |\n|---|---|---|---|")
        for d, k in gainers + losers:
            a, b = prev.get(k, {}), cur.get(k, {})
            print(f"| {d:+.0f} | {a.get('Clicks', 0):.0f} → {b.get('Clicks', 0):.0f} | "
                  f"{fmt_pos(a.get('Position'))} → {fmt_pos(b.get('Position'))} | {k} |")
        print()

    # Ranking moves for non-brand queries seen in both periods
    if q_prev and q_cur:
        moves = []
        for k in set(q_prev) & set(q_cur):
            a, b = q_prev[k], q_cur[k]
            if BRAND.search(k) or min(a.get("Impressions", 0), b.get("Impressions", 0)) < 20:
                continue
            if a.get("Position") and b.get("Position"):
                moves.append((b["Position"] - a["Position"], k, a["Position"], b["Position"], b["Impressions"]))
        moves.sort()
        if moves:
            print("## Non-brand ranking moves (20+ impressions in both periods)\n")
            print("| Query | Position (prev → now) | Impressions now |\n|---|---|---|")
            for d, k, a, b, imp in moves[:10] + [m for m in moves[-10:] if m[0] > 0]:
                arrow = "up" if d < 0 else "down"
                print(f"| {k} | {a:.1f} → {b:.1f} ({arrow} {abs(d):.1f}) | {imp:.0f} |")
            print()

    # Quick wins: page 1-2 rankings with a low click-through rate
    p_cur = load(args, "Pages.csv")[1]
    wins = [(r.get("Impressions", 0), k, r) for k, r in p_cur.items()
            if 3 <= r.get("Position", 0) <= 20 and r.get("Impressions", 0) >= 100 and r.get("CTR", 0) < 2]
    if wins:
        print("## Quick wins: on page 1-2 of Google but rarely clicked\n")
        print("Rewrite the title and description of these pages first.\n")
        print("| Page | Impressions | CTR | Position |\n|---|---|---|---|")
        for imp, k, r in sorted(wins, reverse=True)[:10]:
            print(f"| {k} | {imp:.0f} | {r.get('CTR', 0):.2f}% | {r.get('Position', 0):.1f} |")


if __name__ == "__main__":
    main(sys.argv[1:])
