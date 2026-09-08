"""Repeatable presentation revision: gravel, portable materials, GLB and HD renders.
Run in background Blender with the master .blend open. Does not use the live MCP.
"""
import bpy, bmesh, json, random, math, shutil
from pathlib import Path
from mathutils import Vector, Matrix

ROOT=Path(__file__).resolve().parents[1]
scene=bpy.data.scenes['RAINLAB_SCENE']
bpy.context.window.scene=scene
OUT=ROOT/'deliverables/renders'; WEB=ROOT/'web/public'
OUT.mkdir(exist_ok=True,parents=True)
master=ROOT/'deliverables/RainLab_Northsky_v1.blend'
backup=master.with_name('RainLab_Northsky_before_presentation.blend')
if not backup.exists():shutil.copy2(master,backup)
for col in list(bpy.data.collections):
    if col.name.startswith('RAINLAB_CONTEXT_'):
        for obj in list(col.objects):
            if obj.get('rainlab_owned') or obj.name.startswith('RAINLAB_CONTEXT_CAMERA_'):bpy.data.objects.remove(obj,do_unlink=True)
        bpy.data.collections.remove(col)
for o in list(bpy.data.objects):
    if o.name.startswith('RAINLAB_GRAVEL_'):bpy.data.objects.remove(o,do_unlink=True)
for col in bpy.data.collections:
    if col.name.startswith('RAINLAB_'):col.hide_viewport=False
for o in scene.objects:
    if o.get('rainlab_owned'):o.hide_viewport=False

# The user's gravel revision occupies the bottom 30 mm of the existing root-zone envelope.
# The 800 mm body and upper plant surface remain fixed; growing soil depth is now 320 mm.
for name in ['RAINLAB_MEDIA_REAR','RAINLAB_MEDIA_FRONT']:
    o=bpy.data.objects.get(name)
    if o:o.dimensions.z=.320;o.location.z=.615
gravel=bpy.data.materials.get('RAINLAB_gravel') or bpy.data.materials.new('RAINLAB_gravel')
gravel.use_nodes=True;gravel.diffuse_color=(.27,.25,.20,1)
bs=gravel.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=gravel.diffuse_color;bs.inputs['Roughness'].default_value=.92
rng=random.Random(20260907); bm=bmesh.new()
for iy in range(23):
    for ix in range(25):
        x=-.348+ix*.022+rng.uniform(-.005,.005);y=-.248+iy*.022+rng.uniform(-.005,.005)
        mat=Matrix.Translation((x,y,.440))@Matrix.Diagonal((rng.uniform(.010,.014),rng.uniform(.010,.014),rng.uniform(.008,.014),1))
        bmesh.ops.create_icosphere(bm,subdivisions=2,radius=1,matrix=mat)
data=bpy.data.meshes.new('RAINLAB_GRAVEL_LAYER_DATA');bm.to_mesh(data);bm.free()
o=bpy.data.objects.new('RAINLAB_GRAVEL_LAYER',data);bpy.data.collections['RAINLAB_03_ROOT_ZONE'].objects.link(o);data.materials.append(gravel)
o['rainlab_owned']=True;o['views']='exterior cutaway top elevation exploded';o['source_class']='D';o['assumption']='User-requested visual revision: gravel 425-455 mm, soil 455-775 mm; horticultural performance not validated'
scene['design_revision']='1.1-presentation';scene['gravel_revision_mm']=30
params=json.loads(bpy.data.texts['RAINLAB_PARAMETERS.json'].as_string())
params['presentation_revision']={'gravel_z_mm':[425,455],'soil_z_mm':[455,775],'soil_depth_mm':320,'soil_gross_L':93.184,'horticultural_validation':False}
(ROOT/'config/rainlab_presentation_revision.json').write_text(json.dumps(params['presentation_revision'],indent=2),encoding='utf-8')
text=bpy.data.texts['RAINLAB_PARAMETERS.json'];text.clear();text.write(json.dumps(params,indent=2))

def set_view(view):
    scene.frame_set(1)
    for o in scene.objects:
        visible=o.get('rainlab_owned') and not o.name.startswith('RAINLAB_CONTEXT_') and (o.get('views')=='always' or view in o.get('views','').split())
        # Revision r10: sheet annotation text stays in the scene (editable) but is never
        # rendered — the website copy and ficha carry every figure.
        if o.type=='FONT':visible=False
        o.hide_render=not visible;o.hide_set(not visible)
        if view in ['exterior','cutaway','exploded'] and any(c.name=='RAINLAB_09_DIMENSIONS' for c in o.users_collection):
            o.hide_render=True;o.hide_set(True)
    scene.camera=bpy.data.objects['RAINLAB_CAM_'+view]
set_view('cutaway')
scene['rainlab_view']='cutaway'
scene.render.engine='BLENDER_EEVEE'
scene.eevee.shadow_pool_size='512'
scene.eevee.shadow_resolution_scale=.25
scene.eevee.taa_render_samples=32
scene.view_settings.view_transform='AgX';scene.view_settings.exposure=.35
for o in scene.objects:
    if o.get('rainlab_owned') and o.type=='FONT':
        o.data.body=o.data.body.replace('350 mm','320 mm + 30 mm grava')
        if 'TITLE' not in o.name:
            ink=bpy.data.materials.get('RAINLAB_ink') or bpy.data.materials.new('RAINLAB_ink')
            ink.use_nodes=True;bs=ink.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=(.025,.038,.030,1);bs.inputs['Roughness'].default_value=1
            o.data.materials.clear();o.data.materials.append(ink)
for name in ['RAINLAB_KEY','RAINLAB_FILL','RAINLAB_RIM']:
    light=bpy.data.objects.get(name)
    if light:light.data.color=(1,.97,.92)
floor=bpy.data.materials.get('RAINLAB_ground')
if floor:floor.node_tree.nodes.get('Principled BSDF').inputs['Roughness'].default_value=1
scene.render.resolution_percentage=100
bpy.ops.wm.save_as_mainfile(filepath=str(master))

# Export the true cutaway, excluding envelopes and presentation replicas. Flatten only
# procedural shader inputs in temporary material copies; keep source shaders editable.
saved=[];temporary=[]
for obj in scene.objects:
    obj.select_set(False)
    if not obj.get('rainlab_owned') or obj.hide_get() or obj.type not in {'MESH','CURVE'}:continue
    if any(c.name in ['RAINLAB_00_REFERENCE','RAINLAB_08_SERVICE_CLEARANCES','RAINLAB_09_DIMENSIONS','RAINLAB_10_DATA','RAINLAB_11_CAMERAS_LIGHTS','RAINLAB_12_SENSOR_DETAILS','RAINLAB_13_EXPLODED'] for c in obj.users_collection):continue
    if obj.name.startswith(('RAINLAB_FLOW_','RAINLAB_TEMP','RAINLAB_EXP_','RAINLAB_DETAIL_')):continue
    obj.select_set(True)
    for slot in obj.material_slots:
        original=slot.material
        if not original:continue
        copy=original.copy();temporary.append(copy);saved.append((slot,original));slot.material=copy
        if copy.use_nodes:
            bs=copy.node_tree.nodes.get('Principled BSDF')
            if bs:
                for socket in ['Base Color','Normal']:
                    for link in list(bs.inputs[socket].links):copy.node_tree.links.remove(link)
                bs.inputs['Base Color'].default_value=original.diffuse_color
                if 'water' in original.name:
                    copy.animation_data_clear();bs.inputs['Alpha'].default_value=.23
bpy.ops.export_scene.gltf(filepath=str(WEB/'rainlab-northsky.glb'),export_format='GLB',use_selection=True,export_extras=True,export_animations=False,export_cameras=False,export_lights=False)
for slot,original in saved:slot.material=original
for mat in temporary:
    if mat.users==0:bpy.data.materials.remove(mat)
print('PRESENTATION: GLB exported',flush=True)

def render(name, width=3840, height=2880):
    scene.render.resolution_x=width;scene.render.resolution_y=height;scene.render.resolution_percentage=100
    scene.render.image_settings.file_format='PNG';scene.render.filepath=str(OUT/(name+'.png'))
    bpy.ops.render.render(write_still=True)
    shutil.copy2(OUT/(name+'.png'),WEB/(name+'.png'))
    print('PRESENTATION: render '+name,flush=True)

for view in ['exterior','cutaway','top','elevation','exploded','detail']:
    set_view(view);render(view)
set_view('cutaway');cam=bpy.data.objects['RAINLAB_CAM_cutaway'];old_matrix=cam.matrix_world.copy();old_scale=cam.data.ortho_scale
cam.location=(1.5,-3,.95);cam.rotation_euler=(Vector((.03,0,.4))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=1.45
for o in scene.objects:
    if any(c.name=='RAINLAB_07_PLANT' for c in o.users_collection):o.hide_render=True
render('hydraulics');cam.matrix_world=old_matrix;cam.data.ortho_scale=old_scale

# Architectural concept scenes: independent repeated modules, no shared plumbing.
set_view('exterior')
assembly=[o for o in scene.objects if not o.hide_render and o.type in {'MESH','CURVE'} and not any(c.name in ['RAINLAB_09_DIMENSIONS','RAINLAB_11_CAMERAS_LIGHTS'] for c in o.users_collection)]
def material(name,color):
    m=bpy.data.materials.new('RAINLAB_CONTEXT_'+name);m.diffuse_color=(*color,1);m.use_nodes=True
    bs=m.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=(*color,1);bs.inputs['Roughness'].default_value=.85
    return m
stone=material('stone',(.45,.43,.36));wood=material('wood',(.23,.12,.055));white=material('plaster',(.69,.67,.59));dark=material('metal',(.045,.052,.04))
def cube(col,name,loc,size,mat):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name='RAINLAB_CONTEXT_'+name;o.dimensions=size;o.data.materials.append(mat)
    for c in list(o.users_collection):c.objects.unlink(o)
    col.objects.link(o);o['rainlab_owned']=True
    bevel=o.modifiers.new('Soft edges','BEVEL');bevel.width=.01;bevel.segments=2
    return o
for context in ['hotel','plaza']:
    col=bpy.data.collections.new('RAINLAB_CONTEXT_'+context);scene.collection.children.link(col)
    for idx,offset in enumerate([(1.6,0,0),(-1.6,0,0),(0,2,0)] if context=='hotel' else [(1.8,0,0),(-1.8,0,0),(0,2.2,0),(1.8,2.2,0),(-1.8,2.2,0)]):
        for original in assembly:
            o=original.copy();o.data=original.data;col.objects.link(o);o.name='RAINLAB_CONTEXT_'+context+'_'+str(idx)+'_'+original.name
            o.parent=None;o.matrix_world=Matrix.Translation(offset)@original.matrix_world;o.animation_data_clear();o.hide_render=False;o.hide_set(False)
    cube(col,'paving',(0,0,-.065),(14,14,.1),stone)
    if context=='hotel':
        cube(col,'facade',(0,3.6,1.8),(10,.2,3.6),white)
        for x in [-3,-1,1,3]:cube(col,'window',(x,3.48,1.7),(1.35,.06,2.2),dark)
        for x in [-3,3]:
            cube(col,'bench',(x,-1.4,.43),(1.5,.55,.10),wood)
            for dx in [-.6,.6]:cube(col,'bench_leg',(x+dx,-1.4,.20),(.06,.45,.4),dark)
    else:
        for x in [-3.6,3.6]:
            cube(col,'bench',(x,1,.45),(.65,2.8,.12),wood)
            for y in [0,2]:cube(col,'support',(x,y,.20),(.5,.12,.4),dark)
        for x in range(-5,6):cube(col,'paving_joint',(x,0,-.008),(.009,12,.003),dark)
    cam_data=bpy.data.cameras.new('RAINLAB_CONTEXT_CAMERA_'+context);cam=bpy.data.objects.new(cam_data.name,cam_data);col.objects.link(cam)
    cam.location=(6,-9,5.5);cam.rotation_euler=(Vector((0,.8,.6))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=9.5;scene.camera=cam
    render(context,3840,2160)
    for o in col.objects:o.hide_render=True;o.hide_set(True)
set_view('cutaway')
scene.render.resolution_x=3840;scene.render.resolution_y=2880
# Keep the editable sidebar source synchronized with the scene revision.
controls=bpy.data.texts.get('RAINLAB_CONTROLS.py')
if controls:
    controls.clear();controls.write((ROOT/'scripts/blender_controls.py').read_text(encoding='utf-8'))
bpy.ops.wm.save_as_mainfile(filepath=str(master))
# Reopen the saved deliverable and report actual invariants.
bpy.ops.wm.open_mainfile(filepath=str(master))
obj=bpy.data.objects['RAINLAB_GRAVEL_LAYER']
checks={'gravel_vertices':len(obj.data.vertices),'soil_depth_mm':round(bpy.data.objects['RAINLAB_MEDIA_REAR'].dimensions.z*1000),'body_mm':[round(v*1000) for v in bpy.data.objects['RAINLAB_BODY_ENVELOPE'].dimensions],'renders':{p.name:p.stat().st_size for p in OUT.glob('*.png') if p.stem in ['exterior','cutaway','top','elevation','exploded','detail','hydraulics','hotel','plaza']},'reopened':True}
(ROOT/'reports/presentation-revision.json').write_text(json.dumps(checks,indent=2),encoding='utf-8')
print('PRESENTATION COMPLETE '+json.dumps(checks),flush=True)
