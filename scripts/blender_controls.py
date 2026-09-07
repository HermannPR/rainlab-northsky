"""Run this embedded Text once after reopening to enable the RainLab sidebar.
No network access. All interaction is local and hardware writes stay disabled.
"""
import bpy
import sys
import types
import json
from datetime import datetime, timezone

if 'rainlab_demo_embedded' not in sys.modules:
    module=types.ModuleType('rainlab_demo_embedded'); sys.modules[module.__name__]=module
    exec(bpy.data.texts['RAINLAB_DEMO_SOURCE.py'].as_string(),module.__dict__)
demo=sys.modules['rainlab_demo_embedded']
VIEWS=('exterior','cutaway','top','elevation','exploded','detail','hotel','plaza')

def set_view(view):
    if view not in VIEWS: raise ValueError(view)
    scene=bpy.data.scenes['RAINLAB_SCENE']
    for o in scene.objects:
        if not o.get('rainlab_owned') and not o.name.startswith('RAINLAB_CONTEXT_'):continue
        views=o.get('views','')
        if o.name.startswith('RAINLAB_CONTEXT_'):
            visible=any(c.name=='RAINLAB_CONTEXT_'+view for c in o.users_collection)
        else:
            product_view='exterior' if view in ('hotel','plaza') else view
            visible=views=='always' or product_view in views.split()
            if product_view in ('exterior','cutaway','exploded') and any(c.name=='RAINLAB_09_DIMENSIONS' for c in o.users_collection):visible=False
        o.hide_render=not visible
        o.hide_set(not visible)
    scene.camera=bpy.data.objects[('RAINLAB_CONTEXT_CAMERA_' if view in ('hotel','plaza') else 'RAINLAB_CAM_')+view]
    scene.render.resolution_x=3840
    scene.render.resolution_y=2160 if view in ('hotel','plaza') else 2880
    scene['rainlab_view']=view
    if bpy.context.window:
        bpy.context.window.scene=scene
        for area in bpy.context.screen.areas:
            if area.type=='VIEW_3D': area.spaces.active.region_3d.view_perspective='CAMERA'
    return view

def update_state(payload):
    s=bpy.data.objects['RAINLAB_STATE']
    original=json.dumps(payload,ensure_ascii=False,allow_nan=False)
    try: age=demo.validate_payload(payload)
    except (ValueError,KeyError,TypeError):
        s['pump_command']=False; s['valve_command']=False; s['quality']='INVALID'
        s['alarm_code']='INVALID_PAYLOAD'; update_labels(); raise
    s['original_payload_json']=original
    s['source_mode']=payload['source_mode']; s['hardware_writes_enabled']=False
    s['timestamp_utc']=payload['timestamp_utc']; s['data_age_s']=age
    s['quality']=json.dumps(payload['quality'])
    valid_ec5=payload['quality']['ec5']=='valid'; valid_pls=payload['quality']['pls']=='valid'
    s['ec5_valid']=valid_ec5; s['pls_valid']=valid_pls
    if valid_pls:
        s['water_level_mm']=float(payload['water_level_mm'])
        s['water_volume_gross_L']=float(payload['water_level_mm'])*.4125
    if valid_ec5:s['theta_vwc']=float(payload['theta_vwc'])
    s['pump_command']=bool(payload.get('pump_command',False)) and valid_ec5 and valid_pls
    s['valve_command']=bool(payload.get('valve_command',False)) and valid_ec5 and valid_pls
    s['pump_feedback_valid']=payload.get('pump_feedback') is not None
    s['pump_feedback']=bool(payload.get('pump_feedback',False))
    s['alarm_code']=payload.get('alarm_code','OK') if valid_ec5 and valid_pls else 'SENSOR_INVALID'
    s['overflow_main']=bool(payload.get('overflow_main',False))
    s['overflow_backup']=bool(payload.get('overflow_backup',False))
    if valid_pls and s['water_level_mm']>290:s['alarm_code']='ABOVE_TANK_CEILING'
    # Invalid data hides the old water geometry instead of presenting it as current.
    s['water_visible']=bool(valid_pls and s['water_level_mm']>0)
    bpy.data.objects['RAINLAB_WATER'].update_tag()
    s.update_tag(); bpy.context.view_layer.update()
    update_labels()
    return dict(s.items())

def update_labels():
    s=bpy.data.objects['RAINLAB_STATE']; h=s['water_level_mm']
    mode=s.get('source_mode','DEMO')
    for view in VIEWS:
        o=bpy.data.objects.get('RAINLAB_DEMO_'+view)
        if o:o.data.body='DEMO — datos sintéticos' if mode=='DEMO' else mode+' — sin control físico'
    water=bpy.data.objects.get('RAINLAB_WATER_READOUT')
    if water:
        water.data.body=('h %.0f mm  ·  Z %.0f mm  ·  %.2f L brutos'%(h,55+h,h*.4125)) if s.get('pls_valid') else 'PLS: SIN DATO VÁLIDO — agua oculta'
    notes=[('PUMP_COMMAND','Orden bomba: '+('ON' if s['pump_command'] else 'OFF')),
           ('PUMP_FEEDBACK','Marcha: '+(('ON' if s['pump_feedback'] else 'OFF') if s.get('pump_feedback_valid') else 'sin dato')),
           ('VALVE_COMMAND','Válvula: '+('ABIERTA' if s['valve_command'] else 'CERRADA')),
           ('QUALITY','Calidad: '+('VÁLIDA' if s.get('ec5_valid') and s.get('pls_valid') else 'INVÁLIDA')),
           ('OVERFLOW','Rebose: '+('RESPALDO' if s['overflow_backup'] else 'PRINCIPAL' if s['overflow_main'] else 'NO'))]
    for name,body in notes:
        o=bpy.data.objects.get('RAINLAB_'+name)
        if o:o.data.body=body

SCENARIOS=['Espera húmeda','Demanda de riego','Pulso y pausa','Nivel bajo','Lluvia y rebose','Fallo EC-5','Fallo PLS','Mantenimiento']
def scenario(index):
    p=demo.payload()
    if index==1:p=demo.payload(theta=.22,pump=True)
    elif index==2:p=demo.payload(h=199.515,theta=.24,alarm='SOAK')
    elif index==3:p=demo.payload(h=120,theta=.22,alarm='LOW_WATER')
    elif index==4:
        p=demo.payload(h=260,theta=.34);p['overflow_main']=True;p['overflow_backup']=False
    elif index==5:p=demo.payload(ec5='invalid',alarm='SENSOR_INVALID')
    elif index==6:p=demo.payload(pls='invalid',alarm='SENSOR_INVALID')
    elif index==7:p=demo.payload(alarm='MAINTENANCE')
    p['scenario_name']=SCENARIOS[index]
    update_state(p)
    bpy.data.objects['RAINLAB_STATE']['scenario']=SCENARIOS[index]

def frame_handler(scene, depsgraph=None):
    if scene.name=='RAINLAB_SCENE' and scene.get('rainlab_play_demo',False):
        index=min(7,max(0,(scene.frame_current-1)//60)); scenario(index)

class RAINLAB_OT_view(bpy.types.Operator):
    bl_idname='rainlab.view';bl_label='Vista RainLab';bl_options={'REGISTER'}
    view:bpy.props.StringProperty()
    def execute(self,context):set_view(self.view);return {'FINISHED'}

class RAINLAB_OT_scenario(bpy.types.Operator):
    bl_idname='rainlab.scenario';bl_label='Escenario DEMO'
    index:bpy.props.IntProperty(default=0)
    def execute(self,context):
        context.scene['rainlab_play_demo']=False; scenario(self.index);return {'FINISHED'}

class RAINLAB_OT_water(bpy.types.Operator):
    bl_idname='rainlab.water';bl_label='Aplicar nivel DEMO'
    level:bpy.props.FloatProperty(name='Nivel sobre fondo (mm)',default=200,min=0,max=400)
    def execute(self,context):update_state(demo.payload(h=self.level));return {'FINISHED'}
    def invoke(self,context,event):return context.window_manager.invoke_props_dialog(self)

class RAINLAB_OT_play(bpy.types.Operator):
    bl_idname='rainlab.play';bl_label='Activar secuencia DEMO'
    def execute(self,context):context.scene['rainlab_play_demo']=True;context.scene.frame_set(1);return {'FINISHED'}

class RAINLAB_PT_controls(bpy.types.Panel):
    bl_label='RainLab Northsky';bl_idname='RAINLAB_PT_controls';bl_space_type='VIEW_3D';bl_region_type='UI';bl_category='RainLab'
    def draw(self,context):
        layout=self.layout
        s=bpy.data.objects.get('RAINLAB_STATE')
        if not s:return
        layout.label(text='DEMO · sin escrituras físicas',icon='LOCKED')
        for view,title in zip(VIEWS,['Exterior','Corte funcional','Planta acotada','Alzado técnico','Mantenimiento','Instrumentación','Terraza de hotel','Plaza pública']):
            layout.operator('rainlab.view',text=title).view=view
        layout.separator();layout.operator('rainlab.water')
        for i,title in enumerate(SCENARIOS):layout.operator('rainlab.scenario',text=title).index=i
        layout.operator('rainlab.play',text='Secuencia: activar, luego Espacio')
        layout.label(text='h: %.1f mm / %.2f L brutos'%(s['water_level_mm'],s['water_volume_gross_L']))
        layout.label(text='Alarma: '+s['alarm_code'])
        plant=bpy.data.objects.get('RAINLAB_NORTHSKY')
        if plant:
            layout.prop(plant,'["height_mm"]',text='Altura arbusto (mm)')
            layout.prop(plant,'["canopy_diameter_mm"]',text='Copa (mm)')

def register():
    for cls in (RAINLAB_OT_view,RAINLAB_OT_scenario,RAINLAB_OT_water,RAINLAB_OT_play,RAINLAB_PT_controls):
        old=getattr(bpy.types,cls.__name__,None)
        if old:bpy.utils.unregister_class(old)
        bpy.utils.register_class(cls)
    for handler in list(bpy.app.handlers.frame_change_post):
        if handler.__name__=='frame_handler' and handler.__module__==__name__:bpy.app.handlers.frame_change_post.remove(handler)
    bpy.app.handlers.frame_change_post.append(frame_handler)
    bpy.app.driver_namespace['rainlab_set_view']=set_view
    bpy.app.driver_namespace['rainlab_update_state']=update_state
    bpy.app.driver_namespace['rainlab_scenario']=scenario
    update_labels()

register()
