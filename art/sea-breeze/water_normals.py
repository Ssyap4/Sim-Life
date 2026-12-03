"""Produce a seamless tangent-space ocean normal tile in Blender."""
import math
from array import array
from pathlib import Path
import bpy

SIZE = 256
TAU = math.tau
# Integer harmonics wrap exactly. Strong, nearly parallel bands provide wind
# streaks, with smaller diagonal bands to break up repeating crests.
OCTAVES = [
    (1, 3, .40, .1), (2, 5, .28, 1.8), (-1, 6, .21, 2.4),
    (4, 9, .18, 3.2), (-4, 7, .14, 5.2), (7, 11, .13, 1.3),
    (5, -12, .10, 4.7), (11, 17, .082, 2.1), (18, 27, .066, 0.5),
    (-17, 25, .055, 4.2), (26, -21, .051, 5.7), (-37, 17, .033, 0.9),
    (22, 38, .027, 2.5), (43, 29, .021, 0.67), (-43, 38, .018, 2.22),
]
heights = [0.0] * (SIZE * SIZE)
for y in range(SIZE):
    for x in range(SIZE):
        u, v = x / SIZE, y / SIZE
        bend = .27 * math.sin(TAU*(u+v)) + .16 * math.sin(TAU*(u*2-v*3))
        heights[y*SIZE+x] = sum(amplitude * math.sin(TAU*(ku*u+kv*v)+phase+bend)
                                 for ku,kv,amplitude,phase in OCTAVES)

pixels = array('f')
for y in range(SIZE):
    for x in range(SIZE):
        dx = (heights[y*SIZE+(x+1)%SIZE] - heights[y*SIZE+(x-1)%SIZE]) * 2.2
        dz = (heights[((y+1)%SIZE)*SIZE+x] - heights[((y-1)%SIZE)*SIZE+x]) * 2.2
        length = math.sqrt(1 + dx*dx + dz*dz)
        pixels.extend((.5-.5*dx/length, .5-.5*dz/length, .5+.5/length, 1.0))

image = bpy.data.images.new('Sea Breeze wind-driven surface normals', width=SIZE, height=SIZE, alpha=False)
image.colorspace_settings.name = 'Non-Color'
image.pixels.foreach_set(pixels)
image.file_format = 'PNG'
image.filepath_raw = str(Path(__file__).resolve().parents[2] / 'src/assets/sea-breeze/ocean-normal.png')
image.save()
