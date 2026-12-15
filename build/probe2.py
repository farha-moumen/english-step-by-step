from piper import PiperVoice
v = PiperVoice.load('/home/sandbox/piper/en_US-lessac-medium.onnx',
                    config_path='/home/sandbox/piper/en_US-lessac-medium.onnx.json')
for t in ['A', 'F', 'ay', 'B', 'the letter A']:
    r = v.phonemize(t)
    print(repr(t), '->', type(r).__name__, repr(r)[:120])
