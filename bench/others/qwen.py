# Qwen3.5-0.8B (Apache 2.0) on this machine, with the question asked to the cloud models. Thinking off, no sampling, 16 bits.
# python others/qwen.py <folder of the model> out/qwen.json, then node others/lines.mjs qwen3.5-0.8b out/qwen.json
import os,sys,json,time,re,torch
from PIL import Image,ImageOps
from transformers import AutoProcessor,Qwen3_5ForConditionalGeneration as M
P=sys.argv[1];B=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
ASK=re.search(r"export const ASK = '(.*)'\n",open(B+'claude.mjs').read()).group(1)
pr=AutoProcessor.from_pretrained(P);m=M.from_pretrained(P,dtype=torch.float16).to('mps').eval()
S=json.load(open(B+'shelves.json'));out={}
def run(s):
    im=ImageOps.exif_transpose(Image.open(B+'photos/'+s['file'])).convert('RGB');t=time.time()
    x=pr.apply_chat_template([{'role':'user','content':[{'type':'image','image':im},{'type':'text','text':ASK}]}],add_generation_prompt=True,tokenize=True,return_dict=True,return_tensors='pt',enable_thinking=False).to('mps')
    x['pixel_values']=x['pixel_values'].to(torch.float16)
    with torch.no_grad(): o=m.generate(**x,max_new_tokens=min(6000,300+45*len(s['books'])),do_sample=False)
    n=x['input_ids'].shape[1];return pr.decode(o[0][n:],skip_special_tokens=True),n,o.shape[1]-n,round(1000*(time.time()-t))
run(min(S,key=lambda s:len(s['books'])))
for s in S:
    txt,n,k,ms=run(s);titles=[json.loads('"'+t+'"') if '\\' in t else t for t in re.findall(r'"title"\s*:\s*"((?:[^"\\]|\\.)*)"',txt)]
    out[s['file']]={'texts':titles,'ms':ms,'raw':txt};print(s['file'],'in',n,'out',k,ms,'ms',len(titles),'titles',len(set(titles)),'distinct',flush=True)
    json.dump(out,open(sys.argv[2],'w'),ensure_ascii=False)
