# 动力系统 · Dynamical Systems

EN553.691 DYNAMICAL SYSTEMS · 2026 年秋

《动力系统》采用单册结构。目录之后列出方法索引和符号表。第 1–11 章为数学主线，第 12 章为综合练习。书末按章收录解答，随后是三份附录、题号与模型索引、中英术语索引。习题旁的“解答”跳到解题过程，解答题号返回题干。附录 A 论证体积和截面返回公式，附录 B 证明开集条件下的自相似维数，附录 C 推导 Kuramoto 连续体的 Ott–Antonsen 约化。

## 编译与离线阅读

在本目录运行以下命令。主书使用 XeLaTeX、CTeX、Fandol、TikZ 和 tcolorbox。构建脚本使用 Python 3.10 或更新版本及带完整 ICU 数据的 Node.js 18 或更新版本。书稿内已包含全部纸面矢量图。将 python、node、xelatex、xdvipdfmx 加入 PATH。第一条命令由题号表 editorial/locations.json 生成书末索引。

    python tools/build_coverage.py --tex-only
    python tools/build_book.py --output output/Dynamical_Systems.pdf
    node tools/build_figures.cjs --html-only
    python tools/build_coverage.py output/Problem_Index.md

第二步按实际页码重建中英索引，待引用稳定后由 xdvipdfmx 生成 PDF，第三步通过 main.aux 确定交互图册的章节和图号，第四步将 editorial/locations.json 的题号定位到相应的书页。双击生成的 HTML 可离线使用。拖动时间、选择模式或修改参数。三维图支持鼠标拖动和方向键，左栏可以按章节定位。

## 源文件

- main.tex 组织章序、题答与书末材料。design-preamble.tex、cover-page.tex、notation.tex 和 paper-captions.tex 控制样式、封面、符号与纸面图注。
- chapters/、solutions/ 和 synthesis/ 收录各章、解答与综合训练。synthesis/real1 至 real4 及对应的 key 文件分别编入第 3、6、7、10 章和书末解答。appendix.tex 与 collective.tex 收录附录。course-index.tex 为书内题号索引。
- diagrams/ 为独立 TikZ 图稿。另有一部分短图直接写在所用章节中。figures/ 存放同号交互图的静态矢量版本，tools/ 中的 JavaScript 保存计算与绘图方法。
- 重算浏览器绘制的纸面图可运行 node tools/build_figures.cjs，随后按上面顺序编译。重算和浏览器验收需要 Playwright 与 Chromium，CHROME_BIN 可指定浏览器路径。运行 node tools/check_companion.cjs output/Interactive_Companion.html 可离线试验全部交互模式。
- tools/decay_orbit.py 以四阶 Runge–Kutta 法重算单阱振子的相轨与能量曲线。tools/recompute_scalar.py 重算第二章数值积分的终值与误差。tools/recompute_cycles.py 复算同宿截距与周期。tools/recompute_chaos.py 计算 Lorenz 点对统计和切向谱。tools/recompute_ensembles.py 核算 Kuramoto 的有限样本和连续极限、Rössler 截面、Hénon 指数与 Duffing 频闪分类，后两份脚本使用 NumPy。tools/plane_new_paths.py、tools/chaos_new_paths.py 与 tools/rebuild_lorenz_examples.py 使用 NumPy、SciPy 重算数值图。tools/extract_shield.py 以 ReportLab 从 cover/ 内的 JHU 矢量原稿提取透明盾徽。
- editorial/coverage.md 给出教学范围和原题到书页的对照。editorial/revisions.md 记录本版实质增补。
