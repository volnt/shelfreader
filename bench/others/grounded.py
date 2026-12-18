# Open Shelves / clickable bookshelves (github.com/capjamesg/cv-book-svg, MIT) on the bench photos: step 1, the spines.
# As in its grounded.py: Grounding DINO is asked for "book spine" with a box threshold of 0.1, Segment Anything draws the
# mask inside each box, everything outside the mask is blacked out and the spine is turned a quarter left. Here the
# models come from Hugging Face (Grounding DINO tiny = SwinT, SAM ViT-H, as autodistill uses), overlapping boxes are
# merged (NMS 0.5), and each spine is cropped to its box instead of being sent as a whole black photo.
# python grounded.py <out dir> <photo>...   -> <out dir>/<photo>/<n>.jpg and times.json
import sys, os, json, time, torch, numpy as np, cv2
from PIL import Image
from torchvision.ops import nms
from transformers import AutoProcessor, AutoModelForZeroShotObjectDetection, SamModel, SamProcessor
dev = 'mps' if torch.backends.mps.is_available() else 'cpu'
dp = AutoProcessor.from_pretrained('IDEA-Research/grounding-dino-tiny'); dm = AutoModelForZeroShotObjectDetection.from_pretrained('IDEA-Research/grounding-dino-tiny').to(dev)
sp = SamProcessor.from_pretrained('facebook/sam-vit-huge'); sm = SamModel.from_pretrained('facebook/sam-vit-huge').to(dev)
out, times = sys.argv[1], {}
for f in sys.argv[2:]:
    t = time.time(); im = Image.open(f).convert('RGB'); W, H = im.size
    with torch.no_grad():
        x = dp(images=im, text='book spine.', return_tensors='pt').to(dev)
        r = dp.post_process_grounded_object_detection(dm(**x), x.input_ids, threshold=0.1, text_threshold=0.25, target_sizes=[(H, W)])[0]
        b, s = r['boxes'].cpu(), r['scores'].cpu()
        b = b[nms(b, s, 0.5)]
        b = b[((b[:, 2] - b[:, 0]) * (b[:, 3] - b[:, 1])) < 0.5 * W * H] # the whole shelf is no spine
        masks = []
        for i in range(0, len(b), 16):
            y = sp(im, input_boxes=[b[i:i + 16].tolist()], return_tensors='pt')
            o = sm(**{k: (v.float() if v.is_floating_point() else v).to(dev) for k, v in y.items() if k not in ('original_sizes', 'reshaped_input_sizes')}, multimask_output=False)
            masks += list(sp.image_processor.post_process_masks(o.pred_masks.cpu(), y['original_sizes'], y['reshaped_input_sizes'])[0][:, 0].numpy())
    a = cv2.cvtColor(np.array(im), cv2.COLOR_RGB2BGR); d = os.path.join(out, os.path.basename(f)); os.makedirs(d, exist_ok=True)
    for n, (box, m) in enumerate(zip(b.int().tolist(), masks)):
        x0, y0, x1, y1 = box; c = np.where(m[:, :, None], a, 0)[y0:y1, x0:x1]
        if c.size: cv2.imwrite(os.path.join(d, f'{n:03}.jpg'), cv2.rotate(c, cv2.ROTATE_90_COUNTERCLOCKWISE))
    times[os.path.basename(f)] = round(1000 * (time.time() - t)); print(f, len(b), 'spines', times[os.path.basename(f)], 'ms', file=sys.stderr)
json.dump(times, open(os.path.join(out, 'times.json'), 'w'))
