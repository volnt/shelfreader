"""Both networks -> ONNX files for the phone. Usage: export.py [finder] [reader]"""
import sys, os, numpy as np, onnx, torch, onnxruntime as ort

class Out(torch.nn.Module):
    def __init__(self, net, f): super().__init__(); self.net, self.f = net, f
    def forward(self, x): return self.f(self.net(x))

def shrink(p):
    """Weights stored with 16 bits instead of 32, widened again when the model is loaded: half the download, same results."""
    m = onnx.load(p); g = m.graph; new = []
    for t in g.initializer:
        if t.data_type == onnx.TensorProto.FLOAT and len(t.raw_data) > 512:
            a = onnx.numpy_helper.to_array(t).astype(np.float16); n = t.name; t.CopyFrom(onnx.numpy_helper.from_array(a, n + '_16')); new.append(onnx.helper.make_node('Cast', [n + '_16'], [n], to=onnx.TensorProto.FLOAT))
    nodes = list(g.node); del g.node[:]; g.node.extend(new + nodes); onnx.save(m, p)

def save(net, x, axes, name):
    os.makedirs('out', exist_ok=True); p = f'out/{name}.onnx'; net.eval()
    torch.onnx.export(net, (x,), p, input_names=['x'], output_names=['y'], dynamic_axes=axes, opset_version=17, dynamo=False); shrink(p)
    a = ort.InferenceSession(p).run(None, {'x': x.numpy()})[0]
    with torch.no_grad(): b = net(x).numpy()
    print(name, os.path.getsize(p) / 1e6, 'MB, difference', np.abs(a - b).max())

if __name__ == '__main__':
    what = sys.argv[1:] or ['finder', 'reader']
    if 'finder' in what:
        from finder import Finder; n = Finder(); n.load_state_dict(torch.load('weights/finder.pt', weights_only=True))
        save(Out(n, torch.sigmoid), torch.randn(1, 3, 320, 256), {'x': {2: 'h', 3: 'w'}, 'y': {2: 'h2', 3: 'w2'}}, 'finder')
    if 'reader' in what:
        from reader import Reader; n = Reader(not os.path.exists('weights/reader.pt'))
        if os.path.exists('weights/reader.pt'): n.load_state_dict(torch.load('weights/reader.pt', weights_only=True))
        save(Out(n, torch.exp), torch.randn(2, 3, 48, 320), {'x': {0: 'n', 3: 'w'}, 'y': {0: 'n', 1: 't'}}, 'reader')
