from PIL import Image
import os

path = r"c:\laragon\www\test\gym-management\assets\LOGO PF GYM.png"
try:
    img = Image.open(path)
    img = img.convert("RGBA")
    # Check a few pixels
    pixels = [
        (0, 0), (10, 10), (img.width-1, 0), (0, img.height-1), (img.width // 2, img.height // 2)
    ]
    
    print(f"Image Mode: {img.mode}")
    print(f"Image Size: {img.size}")
    
    for p in pixels:
        color = img.getpixel(p)
        print(f"Pixel at {p}: {color}")
        
except Exception as e:
    print(f"Error: {e}")
