from pathlib import Path
import sys
sys.path.insert(0, sys.argv[2])
if Path('solco/assets/walkthrough-sr/000.webp').is_file(): sys.exit(0)
import cv2
import numpy as np

root = Path(sys.argv[1])
runtime = Path(sys.executable).parent
cv2.setNumThreads(4)
model = cv2.dnn_superres.DnnSuperResImpl_create()
model.readModel(sys.argv[3])
model.setModel('fsrcnn', 4)
target = root / 'assets/walkthrough-sr'
target.mkdir(exist_ok=True)
for path in sorted((root / 'assets/walkthrough').glob('*.webp')):
    small = cv2.imread(str(path))
    large = model.upsample(small)
    # Restore edge contrast gently; bound the correction to suppress halos.
    ycc = cv2.cvtColor(large, cv2.COLOR_BGR2YCrCb)
    light = ycc[:, :, 0].astype(np.float32)
    detail = light - cv2.GaussianBlur(light, (0, 0), 2.2)
    ycc[:, :, 0] = np.clip(light + np.clip(detail * 0.8, -9, 9), 0, 255).astype(np.uint8)
    output = cv2.cvtColor(ycc, cv2.COLOR_YCrCb2BGR)
    if not cv2.imwrite(str(target / path.name), output, [cv2.IMWRITE_WEBP_QUALITY, 88]):
        raise IOError(path)
print('Processed', len(list(target.glob('*.webp'))), 'frames')


