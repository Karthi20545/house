import sys, os
from pathlib import Path
sys.path.insert(0,r'C:/Users/Admin/AppData/Local/Temp/solco-cv-lib')
import cv2 as cv
import numpy as np
cv.setNumThreads(4)
base=Path('solco/assets')
out=base/'full-motion';out.mkdir(exist_ok=True)
cap=cv.VideoCapture(str(base/'solco-film.mp4'))
fps=cap.get(cv.CAP_PROP_FPS)
if not cap.isOpened() or not fps:raise RuntimeError('Video unavailable')
frames=[]
while len(frames)<int(7.5*fps)+2:
 ok,img=cap.read()
 if not ok:break
 frames.append(img[261:481,22:456].copy())
cap.release()
sr=cv.dnn_superres.DnnSuperResImpl_create()
sr.readModel(r'C:/Users/Admin/AppData/Local/Temp/solco-fsrcnn.pb');sr.setModel('fsrcnn',4)
gray=[cv.cvtColor(im,cv.COLOR_BGR2GRAY) for im in frames]
x,y=np.meshgrid(np.arange(434,dtype=np.float32),np.arange(220,dtype=np.float32))
for i in range(183):
 ix=min(len(frames)-1,round((.08+i*.04)*fps))
 im=frames[ix]; total=im.astype(np.float32);weights=np.ones(im.shape[:2],np.float32)
 for j in [ix-1,ix+1]:
  if j<0 or j>=len(frames):continue
  flow=cv.calcOpticalFlowFarneback(gray[ix],gray[j],None,.5,3,15,3,5,1.1,0)
  aligned=cv.remap(frames[j],x+flow[:,:,0],y+flow[:,:,1],cv.INTER_CUBIC,borderMode=cv.BORDER_REPLICATE)
  diff=np.max(np.abs(im.astype(np.float32)-aligned),axis=2)
  weight=.32*np.exp(-np.square(diff/8))
  total+=aligned*weight[:,:,None];weights+=weight
 fused=np.uint8(np.clip(total/weights[:,:,None],0,255))
 hd=sr.upsample(fused)
 light=cv.cvtColor(hd,cv.COLOR_BGR2YCrCb)
 lum=light[:,:,0].astype(np.float32)
 light[:,:,0]=np.clip(lum+np.clip((lum-cv.GaussianBlur(lum,(0,0),2))*1.1,-12,12),0,255)
 hd=cv.cvtColor(light,cv.COLOR_YCrCb2BGR)
 if not cv.imwrite(str(out/f'{i:03}.webp'),hd,[cv.IMWRITE_WEBP_QUALITY,91]):raise IOError(i)
print(len(list(out.glob('*.webp'))),hd.shape,flush=True)
