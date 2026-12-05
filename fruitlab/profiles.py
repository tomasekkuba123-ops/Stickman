"""Per-fruit sound + label data (plain Python, no bpy: used by sound.py and compose.py).

crack:   crisp skin/rind crack at knife entry (0 = none)       bright: crack brightness
fibers:  crunchy fibre crackle while the blade travels           fdens: crackles per second
squelch: wet squish while cutting                                wet: bubble/slurp density
thud:    size feel of pieces landing (small = light ticks)       drips: juice drips after cuts
patter:  little crumbs/arils pattering onto the table            plink: small hard bits bouncing
"""
SOUND = {
    "melon":       dict(crack=0.9, bright=1.0, fibers=0.55, fdens=900, squelch=0.6, wet=1.0, thud=1.0, drips=1.0, patter=0.3, plink=0.0),
    "kiwi":        dict(crack=0.22, bright=0.7, fibers=0.3, fdens=450, squelch=1.25, wet=1.7, thud=0.65, drips=1.1, patter=0.5, plink=0.0),
    "orange":      dict(crack=0.45, bright=0.9, fibers=0.35, fdens=500, squelch=1.35, wet=2.2, thud=0.75, drips=1.8, patter=0.4, plink=0.0),
    "dragonfruit": dict(crack=0.3, bright=0.8, fibers=0.25, fdens=400, squelch=1.4, wet=1.9, thud=0.8, drips=1.2, patter=0.4, plink=0.0),
    "avocado":     dict(crack=0.35, bright=0.6, fibers=0.1, fdens=200, squelch=0.9, wet=0.6, thud=0.7, drips=0.15, patter=0.3, plink=0.0),
    "tomato":      dict(crack=0.5, bright=1.1, fibers=0.15, fdens=300, squelch=1.5, wet=2.2, thud=0.7, drips=1.6, patter=0.3, plink=0.0),
    "redcabbage":  dict(crack=1.3, bright=1.25, fibers=1.1, fdens=1600, squelch=0.12, wet=0.2, thud=0.85, drips=0.0, patter=1.6, plink=0.0),
    "pomegranate": dict(crack=0.75, bright=1.0, fibers=0.4, fdens=600, squelch=1.0, wet=1.6, thud=0.75, drips=1.3, patter=0.6, plink=1.5),
}

LABEL = {"melon": "WATERMELON", "kiwi": "KIWI", "orange": "ORANGE", "dragonfruit": "DRAGON FRUIT",
         "avocado": "AVOCADO", "tomato": "TOMATO", "redcabbage": "RED CABBAGE", "pomegranate": "POMEGRANATE"}
