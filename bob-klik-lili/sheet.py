from PIL import Image
im=Image.new('RGB',(1760,1320))
for r,n in enumerate(('bob','klik','lili')):
    for i in range(4):
        try: im.paste(Image.open(f'out/{n}_{i}.jpg'),(i*440,r*440))
        except Exception as e: print(e)
im.save('out/turnaround.jpg',quality=93)
