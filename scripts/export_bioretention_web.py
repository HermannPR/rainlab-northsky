"""Export clean web imagery and glTF models; the source .blend is never saved.

La copia de la que sale todo es la de ESTUDIO v02, no la v01. El producto es el
mismo —cero mallas desaparecidas, mismas cuentas de triángulos en casco, capas,
tuberías y drenaje— pero la vegetación cambió de ~2.700 a 17.024 triángulos por
mata, y los WebP que la página ya enseña salieron de ESA escena. El visor tiene
que contar lo mismo que las fotos que tiene al lado.

Con --gltf-only se salta la fase de imágenes. Hace falta: los PNG que escribe ya
no los usa nadie desde que la página pasó a WebP, y volver a generarlos cuesta
~2,5 min por still y resucita assets muertos.
"""
import bpy, sys
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'web/bioretention/assets'
OUT.mkdir(parents=True,exist_ok=True)
GLTF_ONLY='--gltf-only' in sys.argv
bpy.ops.wm.open_mainfile(filepath=str(ROOT/'deliverables/bioretention-studio-v02/RainLab_Bioretention_Studio_v02.blend'))

def flatten_base_colors():
    """Bake node-driven Base Color into a flat factor for glTF.

    Several materials drive Base Color through a ColorRamp (with a noise-fed
    bump alongside it). The exporter cannot express that graph, so it wrote no
    baseColorFactor at all and the browser received pure white. Evaluate each
    ramp at its midpoint, which is the colour the render actually presents, and
    disconnect the link so the factor is exported. This runs on the in-memory
    copy only; the source .blend is never saved.
    """
    for mat in bpy.data.materials:
        if not mat.use_nodes or not mat.node_tree:
            continue
        bsdf = next((n for n in mat.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None)
        if bsdf is None:
            continue
        socket = bsdf.inputs.get('Base Color')
        if socket is None or not socket.is_linked:
            continue
        link = socket.links[0]
        source = link.from_node
        color = None
        if source.type == 'VALTORGB':
            try:
                color = source.color_ramp.evaluate(0.5)
            except Exception:
                color = None
        if color is None:
            try:
                color = source.outputs[link.from_socket.name].default_value
            except Exception:
                color = None
        if color is None:
            print('WEB_MATERIAL_UNRESOLVED '+mat.name,flush=True)
            continue
        socket.default_value=(color[0],color[1],color[2],1.0)
        mat.node_tree.links.remove(link)
        print('WEB_MATERIAL_BAKED '+mat.name+' '+'{:.3f} {:.3f} {:.3f}'.format(*color[:3]),flush=True)

s=bpy.data.scenes['RAINLAB_BIO_SCENE']; bpy.context.window.scene=s
s.render.resolution_x=1400; s.render.resolution_y=1050; s.render.resolution_percentage=100
s.render.film_transparent=True; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'
for o in s.objects:
    if o.type=='FONT' or 'PANEL_BIO_' in o.name or o.name=='RAINLAB_BIO_STUDIO_FLOOR':
        o.driver_remove('hide_render'); o.hide_render=True
if not GLTF_ONLY:
    for frame,name in [(1,'exterior'),(2,'cutaway'),(3,'exploded'),(4,'family'),(5,'connection'),(6,'maintenance')]:
        s.frame_set(frame)
        s.camera=next(m.camera for m in s.timeline_markers if m.frame==frame)
        s.render.filepath=str(OUT/(name+'.png'))
        bpy.ops.render.render(write_still=True)
        print('WEB_IMAGE '+name,flush=True)
flatten_base_colors()  # Only glTF needs flat factors; keep procedural detail in stills.

RIM_LIFT=0.001  # m, hacia arriba (eje Z de Blender)
RIM_OUT=0.001   # m, hacia fuera, según el eje del aro

def separar_aro():
    """Saca del mismo plano al aro y a los paneles del casco.

    Los paneles van de z0 a h, así que su cara superior está en h, y el aro se
    coloca en h - rim_thickness/2 con grosor rim_thickness: las dos caras
    superiores caen en h, y las exteriores en el mismo plano (w/2 el aro en Y,
    l/2 los paneles). Al orbitar eso centellea.

    Sólo se toca el aro. Las capas de medio, el agua y el soporte también
    comparten plano con las caras INTERIORES de los paneles, pero ésas tienen
    normal contraria y el descarte de caras traseras ya elimina una de las dos
    desde cualquier punto de vista; meterlas hacia dentro abriría una rendija
    que en la vista de sección se lee como una línea oscura alrededor del medio.

    Hacia fuera y hacia arriba, nunca hacia dentro: el aro sigue solapando el
    panel 8 mm, así que no se abre rendija y se lee como un labio. Corre sobre
    la copia en memoria; la fuente no se guarda.
    """
    n=0
    for o in s.objects:
        if '_RIM_' not in o.name or not o.get('views') or o.type!='MESH': continue
        o.location.z+=RIM_LIFT
        eje='x' if '_RIM_X_' in o.name else 'y'
        v=getattr(o.location,eje)
        setattr(o.location,eje,v+(RIM_OUT if v>0 else -RIM_OUT))
        n+=1
        print('WEB_RIM_SEPARADO '+o.name,flush=True)
    assert n>=6,'aros separados: %d (se esperaban al menos 6)'%n

separar_aro()

def apagar_transmision():
    """Devuelve el agua a opaca en la copia que va al visor.

    El estudio v02 puso `Transmission Weight` 0,6 (e IOR 1,333) en el agua, y el
    exportador lo traduce a KHR_materials_transmission. En three.js eso basta
    para que el material entre en la lista de transmisivos, y con esa lista no
    vacía el renderer ejecuta `renderTransmissionPass` antes del pase real: vuelve
    a dibujar TODAS las mallas opacas —las 54— en un render target HalfFloat con
    MSAA x4 y mipmaps, en cada frame. Medido en el visor, ese único material es
    todo el coste: 54 -> 108 draw calls, 33.396 -> 152.360 triángulos contados y
    0,27 -> 5,21 ms por frame. No era la vegetación.

    El visor ya enseñaba agua opaca —la v01 la tenía en 0— y los seis stills
    aprobados salen de Cycles sobre el .blend, no de este GLB, así que apagarlo
    no toca ninguna imagen. Corre sobre la copia en memoria; la fuente no se
    guarda.
    """
    n=0
    for mat in bpy.data.materials:
        if not mat.use_nodes or not mat.node_tree: continue
        bsdf=next((x for x in mat.node_tree.nodes if x.type=='BSDF_PRINCIPLED'),None)
        if bsdf is None: continue
        t=bsdf.inputs.get('Transmission Weight')
        if t is None or t.default_value<=0: continue
        print('WEB_TRANSMISION_APAGADA '+mat.name+' %.3f' % t.default_value,flush=True)
        t.default_value=0.0
        n+=1
    print('WEB_TRANSMISION '+str(n)+' materiales apagados',flush=True)

apagar_transmision()

# El bucle de imágenes deja la escena en el frame 6 (mantenimiento) y los
# modelos heredaban ese estado. Salió bien por casualidad; se fija el frame
# ensamblado para que no dependa del orden de las fases.
s.frame_set(1)

# Atrezzo de render que jamás debe entrar al visor. La clave `M` de la escena de
# estudio es la construcción del render exterior/corte y arrastra las tres
# CAREX_*_STUDIO_CUT; la de familia no. Se usa FAMILY_M, y esto es la red: si
# alguna vez vuelve a colarse algo, que reviente aquí y no en la revisión.
RUIDO=('STUDIO_','_MAINT','LEGEND','PANEL_BIO_','STUDIO_FLOOR')

for key,filename,dx in [('FAMILY_M','rainlab-m.glb',0),('FAMILY_S','rainlab-s.glb',1.8),('FAMILY_L','rainlab-l.glb',-1.8)]:
    bpy.ops.object.select_all(action='DESELECT')
    selected=[]
    for o in s.objects:
        if o.get('module_key')!=key or not o.get('views') or o.type not in {'MESH','CURVE'}: continue
        o.driver_remove('hide_viewport'); o.driver_remove('hide_render')
        o.hide_viewport=False; o.hide_render=False; o.hide_set(False)
        o.location.x+=dx; o.select_set(True); selected.append(o)
    bpy.context.view_layer.update()
    colados=sorted(o.name for o in selected if any(r in o.name for r in RUIDO))
    assert not colados,'atrezzo de render en la selección de %s: %s'%(key,colados)
    bpy.ops.export_scene.gltf(filepath=str(OUT/filename),export_format='GLB',use_selection=True,export_extras=True,export_apply=True,export_cameras=False,export_lights=False)
    print('WEB_MODEL '+filename+' '+str(len(selected))+' objetos',flush=True)
print('Source blend was not modified.',flush=True)
