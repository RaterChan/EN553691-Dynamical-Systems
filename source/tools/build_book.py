"""Build from the modular TeX sources using XeLaTeX and the standard library."""
import argparse
from collections import defaultdict
import json
from pathlib import Path
import re
import shutil
import subprocess
import unicodedata


def make_index(root):
    entries = defaultdict(list)
    for line in (root / "main.bgi").read_text(encoding="utf-8-sig").splitlines():
        number, chinese, english = (item.strip() for item in line.split("|", 2))
        entries[(chinese, english)].append(number)

    def name_key(entry):
        ascii_name = unicodedata.normalize("NFKD", entry[1]).encode("ascii", "ignore").decode()
        return re.sub(r"[^a-z0-9]", "", ascii_name.casefold())

    ordered_names = list(entries)
    # The JavaScript runtime includes the CLDR Chinese pinyin collation tables.
    sorter = ("const names=JSON.parse(require('fs').readFileSync(0,'utf8'));"
              "const collator=new Intl.Collator('zh-Hans-CN-u-co-pinyin');"
              "console.log(JSON.stringify(names.map((a,i)=>i).sort((a,b)=>"
              "collator.compare(names[a][0],names[b][0]))));")
    result = subprocess.run(["node", "-e", sorter], input=json.dumps(ordered_names),
                            capture_output=True, encoding="utf-8", check=True)
    lines = [r"\section*{中文索引}\hypertarget{gloss.cn}{}\begin{multicols}{2}\small"]
    for position in json.loads(result.stdout):
        chinese, english = ordered_names[position]
        n = entries[(chinese, english)][0]
        links = ", ".join(r"\hyperlink{bookterm." + j + r"}{\pageref*{idx:" + j + r"}}" for j in entries[(chinese, english)])
        lines.append(r"\noindent\hyperlink{bookterm." + n + "}{" + chinese
                     + r"}\nobreak\dotfill" + links + r"\par")
    lines += [r"\end{multicols}", r"\section*{英文索引}\hypertarget{gloss.en}{}",
             r"\begin{longtable}{@{}>{\raggedright\arraybackslash}p{.36\linewidth}>{\raggedright\arraybackslash}p{.46\linewidth}p{.11\linewidth}@{}}",
             r"\toprule 中文术语 & English & 页码 \\ \midrule \endhead"]
    previous_initial = None
    for (chinese, english), numbers in sorted(entries.items(), key=lambda item: name_key(item[0])):
        initial = name_key((chinese, english))[0:1].upper()
        if initial != previous_initial:
            lines.append(r"\addlinespace[3pt]\multicolumn{3}{@{}l}{\textbf{\color{teal} " + initial + r"}}\\*")
            previous_initial = initial
        links = ", ".join(r"\hyperlink{bookterm." + n + r"}{\pageref*{idx:" + n + r"}}" for n in numbers)
        lines.append(chinese + " & " + english + " & " + links + r"\\")
    lines.append(r"\bottomrule\end{longtable}")
    target = root / "glossary.tex"
    content = "\n".join(lines) + "\n"
    if target.read_text(encoding="utf-8") != content:
        target.write_text(content, encoding="utf-8")
    return len(entries)


def compile_book(root):
    glossary = root / "glossary.tex"
    if not glossary.exists():
        glossary.write_text("", encoding="utf-8")
    command = ["xelatex", "-no-pdf", "-no-shell-escape", "-interaction=nonstopmode", "-halt-on-error", "-file-line-error", "main.tex"]
    for attempt in range(6):
        log = root / "main.log"
        before = (root / "glossary.tex").read_bytes()
        compiled = subprocess.run(command, cwd=root, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
        if compiled.returncode:
            excerpt = compiled.stdout.decode("utf-8", errors="replace").splitlines()[-32:]
            raise SystemExit("\n".join(excerpt))
        count = make_index(root)
        logs = log.read_text(encoding="utf-8", errors="replace")
        unstable = any(fragment in logs for fragment in
                       ("Rerun to get cross-references right",
                        "Rerun to get outlines right", "There were undefined references"))
        if before == glossary.read_bytes() and not unstable:
            subprocess.run(["xdvipdfmx", "-q", "-o", "main.pdf", "main.xdv"], cwd=root, check=True)
            print(f"Compiled in {attempt + 1} pass(es), {count} indexed terms.")
            return
    raise SystemExit("Cross references or glossary have not stabilized. See main.log.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--root", type=Path, default=Path(__file__).resolve().parents[1])
    parser.add_argument("--output", type=Path, help="Also copy the completed book to this path.")
    args = parser.parse_args()
    compile_book(args.root)
    if args.output:
        args.output.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(args.root / "main.pdf", args.output)
