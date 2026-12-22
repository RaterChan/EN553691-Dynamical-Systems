"""Extract the official shield paths from the supplied JHU vertical SVG master."""
from pathlib import Path
import re
import xml.etree.ElementTree as ET
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor

def parse_path(c, data):
    tokens = re.findall(r"[A-Za-z]|[+-]?(?:\d*\.\d+|\d+\.?)(?:[Ee][+-]?\d+)?", data)
    p = c.beginPath()
    x = y = start_x = start_y = 0.
    i = 0
    while i < len(tokens):
        if tokens[i].isalpha():
            command=tokens[i]; i+=1
        cmd=command.upper()
        if cmd=="Z":
            p.close(); x,y=start_x,start_y
            continue
        count={"M":2, "L":2, "H":1, "V":1, "C":6}[cmd]
        a=list(map(float,tokens[i:i+count])); i+=count
        if command.islower():
            if cmd=="H": a[0]+=x
            elif cmd=="V": a[0]+=y
            else:
                for j in range(0,count,2):
                    a[j]+=x
                    a[j+1]+=y
        if cmd=="M":
            p.moveTo(*a);x,y=a;start_x,start_y=a
            command="l" if command.islower() else "L"
        elif cmd=="L":
            x,y=a;p.lineTo(x,y)
        elif cmd=="H":
            x=a[0];p.lineTo(x,y)
        elif cmd=="V":
            y=a[0];p.lineTo(x,y)
        elif cmd=="C":
            p.curveTo(*a);x,y=a[-2:]
    return p

def build(filename, alpha):
    folder=Path(__file__).resolve().parents[1]/"cover"
    tree=ET.parse(folder/"jhu-master.svg")
    ns="{http://www.w3.org/2000/svg}"
    master_groups=tree.getroot().findall(f"{ns}g/{ns}g")
    group,= [g for g in master_groups if any(r.get("id")=="SVGID_1_" for r in g.iter(ns+"rect"))]
    rect=next(group.iter(ns+"rect"))
    x,y,w,h=[float(rect.get(k)) for k in ("x","y","width","height")]
    c=canvas.Canvas(str(folder/filename),pagesize=(w,h),invariant=True)
    c.setTitle("Johns Hopkins University shield")
    c.transform(1,0,0,-1,-x,y+h)
    clip=c.beginPath();clip.rect(x,y,w,h);c.clipPath(clip,stroke=0,fill=0)
    count=0
    for el in group:
        tag=el.tag.split("}")[-1]
        if tag=="defs" or tag=="clipPath":
            continue
        if tag not in ("path","polygon") or el.get("transform"):
            raise ValueError(f"Unexpected shield element: {tag}")
        color=re.search(r"fill:(#[A-Fa-f0-9]{6})",el.get("style","")).group(1)
        c.setFillColor(HexColor(color))
        c.setFillAlpha(alpha)
        if tag=="path":
            p=parse_path(c,el.get("d"))
        else:
            coordinates=re.findall(r"[+-]?(?:\d*\.\d+|\d+\.?)",el.get("points"))
            p=parse_path(c,"M"+" ".join(coordinates)+"Z")
        c.drawPath(p,stroke=0,fill=1,fillMode=1)
        count+=1
    if count!=29: raise ValueError(f"Expected 29 objects in this shield master, got {count}")
    c.showPage();c.save()
    print(f"Shield: {count} vector paths within {w} x {h} (SVG units).")
if __name__=="__main__":
    build("jhu-shield.pdf", 1)
    build("jhu-shield-watermark.pdf", .16)
