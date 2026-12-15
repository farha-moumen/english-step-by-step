# -*- coding: utf-8 -*-
"""Probe the Piper phonemizer so letter-name clips can be checked objectively."""
import piper
m = piper.phonemize_espeak
print('module attrs:', [n for n in dir(m) if not n.startswith('_')])
try:
    from piper import PiperVoice
    v = PiperVoice.load('/home/sandbox/piper/en_US-lessac-medium.onnx',
                        config_path='/home/sandbox/piper/en_US-lessac-medium.onnx.json')
    print('voice attrs:', [n for n in dir(v) if not n.startswith('_')])
except Exception as e:
    print('voice err', e)
