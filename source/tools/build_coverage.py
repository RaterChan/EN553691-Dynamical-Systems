"""Build the PDF index and Markdown concordance from the same ordered records.

Run with --tex-only before XeLaTeX if editorial/locations.json changes.
After the book stabilizes, run with an optional output filename for a second copy.
"""
import argparse
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ED = ROOT / "editorial"
GROUPS = ("作业一至四", "作业五至九", "小测、期中与期末", "模拟作业、模拟小测与综合训练")


def group(label):
    if label.startswith("作业 "):
        return 0 if int(label.split()[1].split(".")[0]) <= 4 else 1
    return 3 if label.startswith("模拟") else 2


def records():
    # Each row stores the printed name, targets, full scope, part in the
    # merged exercise, short title, question page, solution pages, book exercise.
    rows = json.loads((ED / "locations.json").read_text(encoding="utf-8"))
    if len({row[0] for row in rows}) != len(rows):
        raise ValueError("Each question must have a unique identifier.")
    for i, title in enumerate(GROUPS):
        subset = [row for row in rows if group(row[0]) == i]
        yield title, subset


def tex_target(kind, tag, suffix):
    link = rf"\hyperref[{tag}]{{{kind}~\ref*{{{tag}}}{suffix}}}"
    if kind == "习题":
        link += rf"\,\hyperlink{{sol:{tag}}}{{解}}"
    return r"\mbox{" + link + "}"


def book_id(name):
    stem, n = name.split()
    series = {"作业":"H", "小测":"Q", "期中":"M", "期末":"F",
              "模拟作业":"H+", "模拟小测":"Q+", "模拟期末":"F+"}
    return r"\textsf{" + series[stem] + "}" + n


def make_tex():
    output = [
        r"\BackChapter{题号与模型索引}",
        r"按系列与题号查阅. 编号链接到正文、图或习题, “解”直达解答. 括号标出合题中的位置, 加号标出补充题.",
        r"\begingroup\small",
        r"\renewcommand{\arraystretch}{1.19}\setlength{\tabcolsep}{3pt}",
    ]
    for i, (_, subset) in enumerate(records()):
        title = ("H 系列 1--4", "H 系列 5--9", "Q、M 与 F 系列", "补充与综合训练")[i]
        if i:
            output.append(r"\clearpage")
        output += [
            r"\section*{" + title + "}",
            r"\begin{longtable}{@{}l>{\raggedright\arraybackslash}p{.324\linewidth}>{\raggedright\arraybackslash}p{.454\linewidth}@{}}",
            r"\toprule 题号 & 主题 & 书中位置 \\\midrule\endhead",
        ]
        for name, targets, _, suffix, short, *_ in subset:
            links = [tex_target(kind, tag, suffix if j == 0 else "")
                     for j, (kind, tag) in enumerate(targets[:2])]
            output.append(f"{book_id(name)} & {short} & " + r"\quad ".join(links) + r"\\")
        output.append(r"\bottomrule\end{longtable}")
    output.append(r"\endgroup")
    return "\n".join(output) + "\n"


def make_markdown():
    aux = (ROOT / "main.aux").read_text(encoding="utf-8")
    tags = {key: (num, page) for key, num, page in re.findall(
        r"\\newlabel\{([^}]+)\}\{\{([^}]*)\}\{([^}]+)\}", aux)}
    titles = {}
    for part in (ROOT / "synthesis").glob("tasks*.tex"):
        for title, tag in re.findall(r"\\begin\{exercise\}\[([^]]+)\]\\label\{([^}]+)\}",
                                     part.read_text(encoding="utf-8")):
            titles[tag] = title.rstrip(".").replace("--", "–")

    def locate(kind, tag, suffix):
        num, page = tags[tag]
        ref = f"{kind} {num}{suffix}（第 {page} 页）"
        if kind == "习题" and "ans:" + tag in tags:
            ref += f"、解答（第 {tags['ans:' + tag][1]} 页）"
        return ref

    lines = [(ED / "course.md").read_text(encoding="utf-8").strip(), "",
             "下表中题卷、原解按各自 PDF 自首张起算。题解同卷时以“合”标记，页码列在原解栏。教材题号依 Strogatz 第三版，标“改”处采用课程指定方程或分问。书中位置按正文印刷页码。"]
    for title, subset in records():
        mock = subset[0][0].startswith("模拟")
        heading = ("| 题号 | 书中位置 | 内容 |" if mock else
                   "| 原题号 | 题卷页 | 原解页 | 教材题号 | 书中位置 | 分问与方法 |")
        lines += ["", "## " + title, "", heading, "|---" * (3 if mock else 6) + "|"]
        for name, targets, detail, suffix, short, prompt, solution, book in subset:
            loc = "、".join(locate(kind, tag, suffix if j == 0 else "")
                           for j, (kind, tag) in enumerate(targets))
            scope = detail or titles.get(targets[0][1], short)
            if mock:
                lines.append(f"| {name} | {loc} | {scope} |")
            else:
                lines.append(f"| {name} | {prompt} | {solution} | {book or '—'} | {loc} | {scope} |")
    return "\n".join(lines) + "\n"


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--tex-only", action="store_true")
    parser.add_argument("output", nargs="?", type=Path)
    args = parser.parse_args()
    tex = ROOT / "course-index.tex"
    if args.tex_only:
        tex.write_text(make_tex(), encoding="utf-8")
    else:
        if tex.read_text(encoding="utf-8") != make_tex():
            raise SystemExit("Regenerate course-index.tex with --tex-only and compile the book.")
        text = make_markdown()
        (ED / "coverage.md").write_text(text, encoding="utf-8")
        if args.output:
            args.output.parent.mkdir(parents=True, exist_ok=True)
            args.output.write_text(text, encoding="utf-8")
