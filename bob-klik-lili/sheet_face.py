from PIL import Image
im=Image.new('RGB',(1680,1260))
for r,n in enumerate(('bob','klik','lili')):
  for i in range(4): im.paste(Image.open(f'out/face_{n}{i}.jpg'),(i*420,r*420))
im.save('out/face.jpg')