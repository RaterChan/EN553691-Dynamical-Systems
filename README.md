# EN.553.691 · Dynamical Systems 动力系统

**Johns Hopkins University · Fall 2026**  
授课教师　[Gregory L. Eyink 教授个人主页](https://www.ams.jhu.edu/~eyink/)　｜　[课程大纲](Course/Syllabus.pdf)　｜　[课程讲义](Course/Lectures/)

[阅读《动力系统》合订本](Dynamical_Systems.pdf)　·　[下载交互图册](https://github.com/RaterChan/EN553691-Dynamical-Systems/raw/refs/heads/main/Interactive_Companion.html)　·　[按题号查找](Problem_Index.md)　·　[编译与绘图源码](source/)

　　给定一个微分方程, 怎样从方程读出轨道的长期行为? 参数变化时, 哪些平衡点、周期轨道或吸引子会出现, 它们的稳定性又会怎样变化? 本项目以这两个问题串联一维流、平面系统、混沌与集体同步, 将课程讲义、习题和数值实验对应到同一套章节与图号.

　　仓库收录 2026 年秋季 EN.553.691 的课程材料, 以及配套的中文合订本、交互图册和可编辑源码. 合订本署名 **GPT-6.3 Astra**, 共 265 页, 含 12 章、75 组习题与解答、3 篇附录和 219 组图. [课程原书](Course/Textbook/) 为 Steven H. Strogatz 的 *Nonlinear Dynamics and Chaos*, 第三版.

## 从哪里开始

| 阅读目标 | 入口 | 用法 |
|---|---|---|
| 学习一个主题 | [合订本](Dynamical_Systems.pdf) | 从 PDF 第 8 页的方法索引选问题, 第 9 页查记号, 第 11 页进入正文. |
| 跟随课堂进度 | [11 份讲义](Course/Lectures/) | 按课程原编号选讲义, 再用下表定位对应章节. |
| 复习作业或考试 | [题目索引](Problem_Index.md) | 查找原题号、教材题号、题面页、解答页和相关图号. |
| 观察参数变化 | [交互图册](Interactive_Companion.html) | 将 HTML 文件下载到本地并在浏览器中打开, 从左侧按章选择 49 组交互图. |
| 查英文术语 | [中英术语索引](Dynamical_Systems.pdf#page=257) | 从 PDF 第 257 页开始, 沿词条页码回到相应定义和用法. |

## 章节路线

　　下表给出合订本的 **PDF 阅读器页码**, 封面计作第 1 页. [题目索引](Problem_Index.md) 中的书页沿用正文印刷页码. 正文印刷页码加 10, 即为本版 PDF 阅读器页码.

| 章 | 主题 | 核心问题 | PDF 起页 |
|---|---|---|---:|
| 1 | 前置知识 | 怎样选择状态变量, 用几何语言描述轨道与相空间? | [11](Dynamical_Systems.pdf#page=11) |
| 2 | 实线上的流与平衡分岔 | 怎样从零点和速度符号画相线, 追踪参数改变时的平衡支? | [19](Dynamical_Systems.pdf#page=19) |
| 3 | 圆周流、瓶颈与相位锁定 | 怎样计算绕行周期, 用相位差判断锁定? | [41](Dynamical_Systems.pdf#page=41) |
| 4 | 二维线性流与谱分类 | 特征值与特征向量怎样共同决定相图? | [56](Dynamical_Systems.pdf#page=56) |
| 5 | 非线性相平面 | 怎样把零倾线、局部线性化和能量函数合成一张相图? | [68](Dynamical_Systems.pdf#page=68) |
| 6 | 周期轨道与自激振荡 | 怎样用捕获区域和返回映射研究极限环? | [87](Dynamical_Systems.pdf#page=87) |
| 7 | 平面分岔与耦合振荡 | 怎样追踪平衡点和周期轨道的产生、稳定性与消失? | [103](Dynamical_Systems.pdf#page=103) |
| 8 | Lorenz 系统与混沌 | 怎样从三维轨道、峰值返回和扰动增长理解混沌? | [122](Dynamical_Systems.pdf#page=122) |
| 9 | 分形集合与维数 | 覆盖数和局部质量如何随尺度变化? | [139](Dynamical_Systems.pdf#page=139) |
| 10 | 奇异吸引子与活动自由度 | 反复拉伸、折叠和耗散怎样塑造长期轨道集合? | [156](Dynamical_Systems.pdf#page=156) |
| 11 | Kuramoto 模型与集体同步 | 怎样由各振子的相位计算复序参量, 用它的模衡量整体同步程度? | [174](Dynamical_Systems.pdf#page=174) |
| 12 | 综合习题 | 怎样为同一模型选择并组合局部分析、全局估计和数值方法? | [187](Dynamical_Systems.pdf#page=187) |

　　[习题解答](Dynamical_Systems.pdf#page=189) 从 PDF 第 189 页开始. 题干旁的“解答”通向相应推导, 解答中的题号返回题干. 三篇附录依次讨论 [体积演化与截面返回](Dynamical_Systems.pdf#page=245)、[自相似集的覆盖估计](Dynamical_Systems.pdf#page=248) 和 [从相位密度到同步振幅](Dynamical_Systems.pdf#page=250).

## 由一道题读到一组图

　　[题号与模型索引](Dynamical_Systems.pdf#page=253) 用 H、Q、M、F 表示作业、小测、期中和期末, 带 + 的编号表示补充训练. [题目对照表](Problem_Index.md) 收录 91 道课程原题和 18 道训练题. 下面两条路线展示如何把原卷、书中论证和图形连起来.

**作业 04 · 第 5 题**

　　从 [作业题面](Homework/Questions/HW04.pdf) 进入 [习题 3.4.2](Dynamical_Systems.pdf#page=55). 先在圆周上找出速度为零的位置, 再逐段确定开弧上的流向. 对照 [书末解答](Dynamical_Systems.pdf#page=196) 和 [图 S.11](Dynamical_Systems.pdf#page=197), 比较五组参数下的相图. [作业原解](Homework/Solutions/HW04_Solutions.pdf) 第 2 页给出相应推导.

**期末 · 第 3 题**

　　[期末题解合卷](Exams/Final_with_Solutions.pdf#page=3) 第 3 页对应 [习题 7.6.8](Dynamical_Systems.pdf#page=121). 先对平衡点计数, 再用谱判据分析原点, 最后构造捕获环域. [书末解答](Dynamical_Systems.pdf#page=217) 给出计算, [图 S.39](Dynamical_Systems.pdf#page=219) 展示环域与平衡分支. 在图册中选择同号图, 可观察参数改变时的几何变化.

## 交互实验

　　[下载单文件图册](https://github.com/RaterChan/EN553691-Dynamical-Systems/raw/refs/heads/main/Interactive_Companion.html) 后可离线使用. 图册与合订本共用图号. 选择模型后, 拖动时间或参数滑块, 也可以用鼠标或方向键旋转三维图.

- **图 8.3.3 · Lorenz 轨道与峰值返回**　先旋转三维轨道, 再改变热驱动参数, 观察相邻两个高度峰值形成的点列.
- **图 11.1.3 · 相位与复序参量**　固定初始样本, 比较临界耦合两侧的相位分布和质心运动. 质心到圆心的距离给出同步程度.

## 目录与源码

| 目录 | 内容 |
|---|---|
| [Course](Course/) | 课程大纲、讲义、第三版教材及 [6 份 MATLAB 程序](Course/MATLAB/) |
| [Homework](Homework/) | 9 套作业的 [题面](Homework/Questions/)、[解答](Homework/Solutions/) 和 [TeX 文件](Homework/Source/) |
| [Exams](Exams/) | [11 次小测及解答](Exams/Quizzes/)、[期中题解合卷](Exams/Midterm_with_Solutions.pdf) 和 [期末题解合卷](Exams/Final_with_Solutions.pdf) |
| [source](source/) | [主文件](source/main.tex)、[章节](source/chapters/)、[解答](source/solutions/)、[图稿](source/diagrams/)、[题号映射](source/editorial/locations.json) 和 [计算与绘图程序](source/tools/) |

### 本地编译

　　安装 Python 3.10 或更高版本、Node.js 18 或更高版本及包含 XeLaTeX、CTeX、Fandol、TikZ、tcolorbox 和 xdvipdfmx 的 TeX 环境. 从仓库根目录依次运行以下命令.

```sh
cd source
python tools/build_coverage.py --tex-only
python tools/build_book.py --output output/Dynamical_Systems.pdf
node tools/build_figures.cjs --html-only
python tools/build_coverage.py output/Problem_Index.md
```

　　构建结果位于 `source/output/`. 先生成书内题号索引, 再编译正文与中英术语索引. 图册和题目对照表通过编译产生的标签取得实际图号及页码. 重新计算数值图、生成纸面图稿和测试交互模型的步骤见 [源码说明](source/README.md).
