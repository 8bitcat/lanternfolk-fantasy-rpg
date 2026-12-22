# montage av bilder: python tools/montage.py ut.png höjd fil fil …
import sys
from PIL import Image
ut,h=sys.argv[1],int(sys.argv[2]); im=[Image.open(f).convert('RGB') for f in sys.argv[3:]]
im=[i.resize((round(i.width*h/i.height),h),Image.LANCZOS) for i in im]
W=sum(i.width+6 for i in im); o=Image.new('RGB',(W,h),(90,90,90)); x=0
for i in im: o.paste(i,(x,0)); x+=i.width+6
o.save(ut)
