# Éclaire les reliefs de reliefs.mjs : <jeu><n>.webp (modelé, à multiplier) et <jeu><n>-v.webp (reflets, à ajouter).
# blender -b --factory-startup -P reliefs3d.py -- <reliefs> <sortie> <échantillons> <noms>
import bpy, sys, os, json, math, time
import numpy as np
A = sys.argv[sys.argv.index('--') + 1:]; SRC, OUT, SPP, JOBS = A[0], os.path.abspath(A[1]), int(A[2]), A[3].split(','); os.makedirs(OUT, exist_ok=True); S = bpy.context.scene
def rend(nom, spec):
    bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; W, H = json.load(open(f'{SRC}/{nom}.json')); h = np.fromfile(f'{SRC}/{nom}.h', '<f4').reshape(H, W); m = np.fromfile(f'{SRC}/{nom}.m', 'u1').reshape(H, W); st = nom.startswith('totuong'); u = 1 / 100
    x, y = np.meshgrid(np.arange(W), np.arange(H)); co = np.stack([(x - W / 2 + .5) * u, (H / 2 - y - .5) * u, h * u], -1).reshape(-1, 3).astype('f4'); i = (y * W + x)[:-1, :-1]; g = (m[:-1, :-1] & m[1:, :-1] & m[:-1, 1:] & m[1:, 1:]).astype(bool)[...] if st else np.ones_like(i, bool); i = i[g]; q = np.stack([i, i + W, i + W + 1, i + 1], -1)
    me = bpy.data.meshes.new('r'); me.vertices.add(len(co)); me.vertices.foreach_set('co', co.ravel()); me.loops.add(q.size); me.loops.foreach_set('vertex_index', q.ravel().astype('i4')); me.polygons.add(len(q)); me.polygons.foreach_set('loop_start', np.arange(0, q.size, 4, dtype='i4')); me.polygons.foreach_set('loop_total', np.full(len(q), 4, 'i4')); me.polygons.foreach_set('use_smooth', np.ones(len(q), bool)); me.update(); me.validate(); o = bpy.data.objects.new('r', me); S.collection.objects.link(o)
    M = bpy.data.materials.new('m'); M.use_nodes = True; n = M.node_tree; b = n.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (0, 0, 0, 1) if spec else (.8, .8, .8, 1); b.inputs['Roughness'].default_value = .2 if st else .45; b.inputs['Specular IOR Level'].default_value = .9 if spec else 0
    if not spec and st: b.inputs['Subsurface Weight'].default_value = .15; b.inputs['Subsurface Radius'].default_value = (.1, .1, .1)
    t = n.nodes.new('ShaderNodeTexCoord'); no = n.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 5 if st else 38 if nom.startswith('tranh') else 9; no.inputs['Detail'].default_value = 3 if st else 6
    if nom.startswith('sohoa'): mp = n.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.45, 5, 1); mp.inputs['Rotation'].default_value = (0, 0, .3); n.links.new(t.outputs['Object'], mp.inputs[0]); n.links.new(mp.outputs[0], no.inputs[0])   # coups de pinceau
    else: n.links.new(t.outputs['Object'], no.inputs[0])
    bp = n.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .06 if st else .75 if nom.startswith('tranh') else .4; bp.inputs['Distance'].default_value = .05; n.links.new(no.outputs[0], bp.inputs['Height']); n.links.new(bp.outputs[0], b.inputs['Normal']); me.materials.append(M)
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .0 if spec else .55
    def aire(p, t, e):
        from mathutils import Vector
        l = bpy.data.lights.new('a', 'AREA'); l.size = t; l.energy = e; a = bpy.data.objects.new('a', l); a.location = p; a.rotation_euler = (-Vector(p)).to_track_quat('-Z', 'Y').to_euler(); S.collection.objects.link(a)
    if spec: aire((-4, 5, 7), 1.5, 260); aire((4.5, -1, 5), .7, 40)
    else: aire((-5, 6, 7), 2.4, 620); aire((6, -2, 5), 3, 60)
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = max(W, H) * u; o = bpy.data.objects.new('c', c); o.location = (0, 0, 9); S.collection.objects.link(o); S.camera = o
    r = S.render; r.engine = 'CYCLES'; y = S.cycles; y.device = 'CPU'; y.samples = SPP; y.use_denoising = True; y.denoiser = 'OPENIMAGEDENOISE'; y.max_bounces = 3; r.film_transparent = st and not spec; r.resolution_x, r.resolution_y, r.resolution_percentage = W, H, 100; r.threads_mode = 'FIXED'; r.threads = 4; S.view_settings.view_transform = 'Standard'; r.image_settings.file_format = 'WEBP'; r.image_settings.color_mode = 'RGBA' if st and not spec else 'RGB'; r.image_settings.quality = 84; r.filepath = f"{OUT}/{nom}{'-v' if spec else ''}.webp"; bpy.ops.render.render(write_still=True)
for j in JOBS: t0 = time.time(); rend(j, 0); rend(j, 1); print('FAIT', j, round(time.time() - t0), 's', flush=True)
