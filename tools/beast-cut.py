# Cut a beast painting on black into a standing mini for the fight mat: python3 tools/beast-cut.py art/b_<id>.webp art/bm_<id>.webp [black threshold, default 22]
# Keys out the black that touches the edges (so dark fur inside the outline stays), feathers it, crops to the beast.
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
src, out, thr = sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv)>3 else 22
im = Image.open(src).convert('RGB'); a = np.asarray(im).astype(float)
lum = a.max(axis=2)
dark = lum < thr
lab, n = ndimage.label(dark)
border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:,0], lab[:,-1]]))) - {0}
bg = np.isin(lab, list(border))
bg = ndimage.binary_opening(bg, iterations=1)
# drop tiny specks of foreground
fg = ~bg
lab2, n2 = ndimage.label(fg)
if n2:
    sizes = ndimage.sum(fg, lab2, range(1, n2+1))
    keep = np.zeros(n2+1, bool); keep[1:] = sizes >= max(60, sizes.max()*0.01)
    fg = keep[lab2]
alpha = Image.fromarray((fg*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.6))
# soften toward black edges: scale alpha by luminance near the edge
al = np.asarray(alpha).astype(float)/255
soft = np.clip((lum - thr*0.4)/(thr*1.6), 0, 1)
al = np.where(al < 0.999, al*np.maximum(soft, 0.35), al)
rgba = np.dstack([a, al*255]).astype(np.uint8)
img = Image.fromarray(rgba, 'RGBA')
bb = img.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()
img = img.crop(bb); img.save(out, 'WEBP', quality=86, method=6)
print(out, img.size)
