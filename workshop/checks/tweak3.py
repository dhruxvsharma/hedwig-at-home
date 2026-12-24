import re
p='src/components/hedwig-at-home-letter.ts'; s=open(p,encoding='utf8').read()
def r(a,b,n=1):
    global s
    assert a in s,a
    s=s.replace(a,b,n)
r('else sheet.print(m, kit.address, 0.9);','else sheet.print(m, kit.school ? "#6a4320" : kit.address, kit.school ? 0.62 : 0.9);')
r('sheet.print(m, kit.address, 0.88);','sheet.print(m, kit.school ? "#6a4320" : kit.address, kit.school ? 0.6 : 0.88);')
r('paper: "#e2c892"','paper: "#e8d2a6"'); r('address: "#0b5638"','address: "#07502f"')
open(p,'w',encoding='utf8').write(s)
p='src/eve/eve.tsx'; s=open(p,encoding='utf8').read()
r('        const worn = fbm(xx / 7 + 40, yy / 7) > 0.72 ? 0.8 : 1;\n',''); r('px.data[i + k] * n * worn','px.data[i + k] * n')
r('const n = 0.86 + fbm(xx / 60, yy / 26) * 0.3','const n = 0.8 + fbm(xx / 90, yy / 40) * 0.38')
r('"#fff2cd"','"#fbedc6"'); r('g.addColorStop(0.35, "#f3d596")','g.addColorStop(0.35, "#eccf95")'); r('"#d8a558"','"#cfa261"'); r('g.addColorStop(0.8, "#b57a34")','g.addColorStop(0.8, "#a9783f")'); r('"#8d5a25"','"#80562b"')
r('g.ch === "I" ? g.size * 0.34','g.ch === "I" ? g.size * 0.43')
r('m.beginPath();\n        for (const [px, py] of','m.translate(u * 0.075, 0);\n        m.beginPath();\n        for (const [px, py] of')
r('{ x: -268, y: 118, r: 4.2, long: 46, dim: 0.9 }','{ x: -372, y: 72, r: 3.8, long: 42, dim: 0.85 }')
r('{ x: 312, y: 104, r: 4.4, long: 50, dim: 0.9 }','{ x: 408, y: 82, r: 4, long: 44, dim: 0.85 }')
r('[-316, 92]','[-300, 58]'); r('[372, 128]','[322, 56]'); r('[262, 62]','[214, 74]'); r('[168, 88]','[118, 60]'); r('[470, 60]','[498, 66]'); r('[-398, 158]','[-420, 150]')
r('"#d9a86a"','"#e3b478"'); r('"#94704a"','"#a98257"'); r('"#4e3a29"','"#6a4c33"')
open(p,'w',encoding='utf8').write(s)
p='src/eve/eve.css'; s=open(p,encoding='utf8').read()
s+='.owls [aria-label="Ivory"] .mini { filter: sepia(0.55) saturate(1.25) brightness(0.97); }\n'
open(p,'w',encoding='utf8').write(s)
