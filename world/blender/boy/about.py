"""Writes boy.json: everything about the clips and the joints that the page has to know. Lengths in metres, glTF axes, frames at 30 per second."""
import json, struct, os, numpy as np
from common import *
import pose, clips, fit, props, rope, garments

def g(v): return [round(float(x), 4) for x in (v[0], v[2], -v[1])]                     # Blender -> glTF
def main(glb=f'{OUT}/boy.glb', out=f'{OUT}/boy.json'):
    rig = pose.Rig(pose.load()); clips.prepare(rig); raw = open(glb, 'rb').read(); n = struct.unpack('<I', raw[12:16])[0]; G = json.loads(raw[20:20 + n]); pr = G['meshes'][0]['primitives'][0]; names = [a['name'] for a in G['animations']]
    W, P, R, B, L, S, N, C = clips.WORK, clips.PULL, clips.RUN, clips.BRACE, clips.LETGO, clips.SIT, clips.NOTICE, clips.SIP; sp = W['spot']; sit = clips.sit_state(rig, 0); br = clips.brace_state(rig, 0); edge = S['edge']
    f = lambda k: dict(frames=(k['n']), seconds=round(k['n'] / 30, 3)); cyc = lambda d, s, n: dict(down=round(d % n, 1), up=round((d + s * n) % n, 1))
    J = dict(units='m', up='+y', faces='+x', hisLeft='-z', fps=30,
        root='on the ground between the feet; in work and notice on top of the plank under his seat; in brace, letgo, sit, cup and sitcup on top of the stone, at the place where he ends up sitting',
        model=dict(file='boy.glb', bytes=len(raw), triangles=G['accessors'][pr['indices']]['count'] // 3, vertices=G['accessors'][pr['attributes']['POSITION']]['count'], joints=len(G['skins'][0]['joints']), drawCalls=1, needs=['EXT_meshopt_compression (MeshoptDecoder)', 'KHR_mesh_quantization'], hint='one SkinnedMesh; set frustumCulled = false, three.js measures its bounds only once'),
        clips=dict(
            work=dict(**f(W), loop=True, hits=list(W['hits']), hitPoint=g(sp), wallX=W['wall'], plank=dict(topY=0, frontX=W['plank'][1], backX=W['plank'][0], depth=round(W['plank'][1] - W['plank'][0], 3), thickness='0.03 to 0.05: the fingers of his left hand curl round the front edge and end under it'), leftHand='on the plank, fingers over its front edge', note='hit = the frame in which the face of the hammer touches the wall; the last third is a rest'),
            notice=dict(**f(N), loop=False, startsIn='work frame 0', endsIn='work frame 0', lightOn=N['light'], flinch=4, looksRound=N['turned'], handUp=N['shade'], shakesHead=list(N['shake']), handDown=[52, 63], light='behind his left shoulder: direction about (-0.6, 0.35, -0.7) seen from his head'),
            pull=dict(**f(P), loop=True, stride=P['S'], speed=round(P['S'] / (P['n'] / 30), 4), contacts=dict(right=cyc(0, .64, 48), left=cyc(24, .64, 48)), strongest=[5, 29], note='stride = way covered in one full loop (two steps); move the ground or the root by this much'),
            run=dict(**f(R), loop=True, stride=R['S'], speed=round(R['S'] / (R['n'] / 30), 4), contacts=dict(right=cyc(0, .36, 20), left=cyc(10, .36, 20))),
            brace=dict(**f(B), loop=True, edgeX=edge, heels=dict(right=[round(B['x'] + .02, 3), 0, .135], left=[round(B['x'] - .085, 3), 0, -.145]), note='the weight pulls him towards +x; coming from run or pull the feet stand about 0.25 in front of the root, let the root make up for it while he skids'),
            letgo=dict(**f(L), loop=False, startsIn='brace frame 0', endsIn='sit frame 0', edgeX=edge, ropeGone=L['release'], stepBack=[7, 15], seatHits=L['seat'], handsLand=L['hands'], legsOverEdge=[34, 44]),
            sit=dict(**f(S), loop=True, seatHeight=0, edgeX=edge, leftHand=g(sit.p['hand_l']), lowestPoint=-.56),
            cup=dict(**f(C), loop=False, startsIn='sitcup frame 0', endsIn='sitcup frame 0', edgeX=edge, atLips=list(C['lips']), sip=[47, 55], downAgain=94),
            sitcup=dict(**f(S), loop=True, seatHeight=0, edgeX=edge, note='sit with the tumbler standing on his thigh')),
        sameRoot='brace, letgo, sit, cup and sitcup share one root and one stone edge (edgeX): start them one after the other without moving him. work and notice share the plank.',
        notes=['brace: the free end of the rope has to drop straight down behind the right fist (rope_hand_back); drawn on in a straight line it would go through his belly',
            'sit -> sitcup: the tumbler appears by its scale, so cut instead of fading (or change while the right hand is out of sight)',
            'work and notice start and end in the same pose, as do brace -> letgo -> sit and sitcup -> cup -> sitcup: a fade of 0.1 s or none at all is enough'],
        bones=dict(rope_shoulder='middle of the rope where it lies on the right shoulder; follows the clothes in pull and run', rope_hand_back='middle of the right fist', rope_hand_front='middle of the left fist', ropeAxis='local +y of the rope bones points along the rope towards the weight', ropeRadius=rope.R, ropeLine=dict(how='points for a curve through them (CatmullRomCurve3, centripetal), from the weight to the loose end: [joint, metres along its local +y]. Put the weight before the first point and let the loose end hang after the last one',
                pull=[['rope_shoulder', .25], ['rope_shoulder', 0], ['rope_hand_back', .05], ['rope_hand_back', 0], ['rope_hand_back', -.05], ['rope_hand_front', .05], ['rope_hand_front', 0], ['rope_hand_front', -.06]],
                run=[['rope_shoulder', .25], ['rope_shoulder', 0], ['rope_hand_back', .05], ['rope_hand_back', 0], ['rope_hand_back', -.06]],
                brace=[['rope_hand_front', .06], ['rope_hand_front', 0], ['rope_hand_front', -.04], ['rope_hand_back', .05], ['rope_hand_back', 0], ['rope_hand_back', -.05]], letgo='as brace until ropeGone'),
            cup='middle of the steel tumbler in the right hand, local +y = its axis, upwards; scale 0 outside cup and sitcup', cupSize=dict(radius=props.CUP['r'], height=props.CUP['h']), hammer='middle of the right fist, local +y = along the handle to the head, +x = the side that strikes; scale 0 outside work and notice', hammerHead=[props.FACE, props.GRIP, 0], cloth=[h for k in fit.HELP.values() for h in k]),
        masks=dict(where='alpha of the vertex colour (COLOR_0.a, vColor.a in three.js); the material is opaque, so it has no other effect', band=0.0, skin=0.5, rest=1.0, glsl='float band = 1.0 - step(0.25, vColor.a); float skin = step(0.25, vColor.a) * (1.0 - step(0.75, vColor.a));'),
        material=dict(color='vertex colour (linear)', normalMap='1024 px, folds, seams, beard, boots', metalnessRoughnessMap='512 px', lime='#d2ff3a', band='#c3c8cc', patka='#0f1013'))
    J['clips'] = {k: v for k, v in J['clips'].items() if k in names}; json.dump(J, open(out, 'w'), indent=1); print(out, 'clips', list(J['clips']), J['model']['triangles'], 'triangles', round(len(raw) / 1024), 'KB')

if __name__ == '__main__': import sys; main(*sys.argv[1:])
