import sys,math
from PIL import Image,ImageDraw,ImageFilter
SRC=sys.argv[2] if len(sys.argv)>2 else 'teste/icons/apple-touch-icon.png'
orig=Image.open(SRC).convert('RGBA');W=orig.size[0];E=W/1024
# máscara do traço (4x supersampling)
K=4;m=Image.new('L',(W*K,W*K),0);d=ImageDraw.Draw(m);P=[(347,276),(347,708),(503,708),(747,412)];w=132
Q=[(x*K*E,y*K*E) for x,y in P];d.line(Q,fill=255,width=round(w*K*E),joint='curve')
for x,y in Q: r=w*K*E/2;d.ellipse((x-r,y-r,x+r,y+r),fill=255)
m=m.resize((W,W),Image.LANCZOS)
def hx(s):s=s.lstrip('#');return tuple(int(s[i:i+2],16) for i in (0,2,4))
def grad(stops):
  g=Image.new('RGB',(W,W));px=g.load();x1,y1,x2,y2=285*E,180*E,825*E,830*E;dx,dy=x2-x1,y2-y1;L2=dx*dx+dy*dy
  S=[(o,hx(c)) for o,c in stops]
  for y in range(W):
    for x in range(W):
      t=max(0,min(1,((x-x1)*dx+(y-y1)*dy)/L2))
      for i in range(len(S)-1):
        if S[i][0]<=t<=S[i+1][0]:
          u=(t-S[i][0])/(S[i+1][0]-S[i][0]) if S[i+1][0]>S[i][0] else 0;a,b=S[i][1],S[i+1][1];px[x,y]=tuple(round(a[k]+(b[k]-a[k])*u) for k in range(3));break
  return g
# fundo sem o traço: pixels fora da máscara (dilatada) e preenchimento por média radial
mb=m.filter(ImageFilter.MaxFilter(max(3,round(9*E)//2*2+1)));op=orig.load();mp=mb.load();cx=cy=W/2
bins={}
for y in range(0,W,2):
  for x in range(0,W,2):
    if mp[x,y]==0 and op[x,y][3]==255:
      r=int(math.hypot(x-cx,y-cy)/max(1,4*E));s=bins.setdefault(r,[0,0,0,0]);c=op[x,y];s[0]+=c[0];s[1]+=c[1];s[2]+=c[2];s[3]+=1
bg=orig.copy();bp=bg.load()
for y in range(W):
  for x in range(W):
    if mp[x,y]>0:
      r=int(math.hypot(x-cx,y-cy)/max(1,4*E))
      while r not in bins: r+=1
      s=bins[r];bp[x,y]=(round(s[0]/s[3]),round(s[1]/s[3]),round(s[2]/s[3]),255)
def faz(stops,out):
  g=grad(stops).convert('RGBA');o=Image.composite(g,bg,m);o.putalpha(orig.getchannel('A'));o.save(out);return o
# Gera o ícone do iPhone (apple-touch-icon) em cada cor de destaque do Léo, trocando só o degradê do traço.
# Uso (na raiz do repositório): python3 scripts/icones-cor.py teste/icons [teste/icons/apple-touch-icon.png]
if __name__=='__main__':
  C={'laranja':[(0,'#FFC23A'),(.52,'#FF7330'),(1,'#EE2F5C')],'azul':[(0,'#8FD3FF'),(.52,'#5B7BFF'),(1,'#6A3DF0')],'verde':[(0,'#B6EE6A'),(.52,'#2FCB86'),(1,'#0F8F6C')],'rosa':[(0,'#FFB0CC'),(.52,'#FF5C95'),(1,'#C2185B')],'ouro':[(0,'#FBE7A1'),(.52,'#E6B547'),(1,'#B07A12')]}
  import os;os.makedirs(sys.argv[1],exist_ok=True)
  for k,v in C.items():
    if k!='laranja' or len(sys.argv)>3: faz(v,sys.argv[1]+'/apple-touch-icon-'+k+'.png')
