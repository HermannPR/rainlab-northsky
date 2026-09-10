"""Qué metería al GLB cada copia, sin exportar nada.

Replica la selección de `export_bioretention_web.py` —objetos con `module_key`
igual a la clave y con `views`— y cuenta objetos y triángulos por modelo. Sirve
para saber si reexportar desde otra copia arrastraría atrezzo de render. Sólo
lee: abre, cuenta y no guarda.

    blender.exe -b -P scripts/inventario_glb.py -- a.blend b.blend
"""
import bpy, sys
from pathlib import Path

rutas = sys.argv[sys.argv.index('--') + 1:]
CLAVES = [('M', 'rainlab-m.glb'), ('FAMILY_S', 'rainlab-s.glb'), ('FAMILY_L', 'rainlab-l.glb')]

for ruta in rutas:
    bpy.ops.wm.open_mainfile(filepath=str(Path(ruta).resolve()))
    escena = bpy.data.scenes.get('RAINLAB_BIO_SCENE') or bpy.context.scene
    print(f'\n=== {Path(ruta).name}   (escena «{escena.name}», {len(escena.objects)} objetos) ===')

    for key, nombre in CLAVES:
        sel = [o for o in escena.objects
               if o.get('module_key') == key and o.get('views') and o.type in {'MESH', 'CURVE'}]
        tris = 0
        for o in sel:
            if o.type == 'MESH':
                o.data.calc_loop_triangles()
                tris += len(o.data.loop_triangles)
        print(f'  {nombre:18} {len(sel):5} objetos  {tris:9} triángulos')

    # ¿Se colaría el atrezzo de estudio? Sólo si llevara las mismas propiedades.
    intrusos = [o.name for o in escena.objects
                if 'STUDIO_' in o.name and o.get('module_key') and o.get('views')]
    print(f'  STUDIO_* que se colarían al GLB: {len(intrusos)}')
    for n in intrusos[:12]:
        print(f'     {n}')
print()
