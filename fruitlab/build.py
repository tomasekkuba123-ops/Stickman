"""Build + render one phase of one fruit.

usage: python build.py <fruit> <phase> [--frames 1,50,120 | --all --step 2] [--samples 8] [--res 100] [--out DIR]
fruit: a module in fruits/ (kiwi, orange, dragonfruit, avocado, tomato, redcabbage, pomegranate)
phase: 0 (intro hook), 1, 10, 100, 1000, 10000
"""
import importlib, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import core  # noqa: E402

if __name__ == "__main__":
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
    spec = importlib.import_module(f"fruits.{argv[0]}")
    core.main(spec, argv[1:])
