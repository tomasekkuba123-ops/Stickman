# Episode settings shared by scene.py, sound.py and compose.py.  Pick one with CUTS_EP=1|2 (default 2).
import os

EPISODES = {
    1: dict(fruits=['lemon', 'pomegranate', 'apple', 'pineapple', 'strawberry'],
            seg=24.0, t_fin=20.0),
    2: dict(fruits=['starfruit', 'mango', 'avocado', 'banana', 'papaya', 'cantaloupe'],
            seg=30.0, t_fin=25.0),
}
EP_ID = int(os.environ.get('CUTS_EP', '2'))
EP = EPISODES[EP_ID]
FRUITS = EP['fruits']
SEG = EP['seg']          # seconds per fruit
T_SPLIT = 3.5            # 1 CUT -> 10,000 CUTS
T_FIN = EP['t_fin']      # finale (10,000 hit)
FPS = 30
SEGF = int(round(SEG * FPS))
TOTAL = SEG * len(FRUITS)
OUT_NAME = 'cuts_1_vs_10000_' + '_'.join(FRUITS) + '.mp4'
