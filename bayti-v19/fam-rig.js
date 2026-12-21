/* =====================================================================
   fam-rig.js — العيلة الواقعية (Rocketbox) بحركة حقيقية جوه بليه
   ---------------------------------------------------------------------
   موديلات fam/*.glb عظامها Bip01 ومفيش فيها حركة مخزّنة.
   كليبات الحركة (rocketbox-clips-male.trim.glb و fam/clips-female.trim.glb)
   معمولة على نفس الهيكل: مساراتها بتستهدف «Bip01 Pelvis» بالمسافة.
   three بينضّف المسافات لـ underscore في اسم المسار، فبندي العظام نفسها
   اسم بالـunderscore وبعدها الميكسر بيربط الحركة عادي — من غير أي retarget.
   ===================================================================== */
import * as THREE from './3d/three.module.min.js';
import { GLTFLoader } from './3d/GLTFLoader.js';
import { MeshoptDecoder } from './meshopt_decoder.module.js';

let CLIPS = { male: [], female: [] };
let ready = false;
const rigs = new Set();

export async function loadRigData() {
  if (ready) return true;
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  try {
    const [male, female] = await Promise.all([
      loader.loadAsync('./rocketbox-clips-male.trim.glb'),
      loader.loadAsync('./fam/clips-female.trim.glb'),
    ]);
    CLIPS.male = male.animations || [];
    CLIPS.female = female.animations || [];
    ready = CLIPS.male.length > 0 || CLIPS.female.length > 0;
  } catch (e) {
    console.warn('[بليه] كليبات العيلة مش متاحة', e);
    ready = false;
  }
  return ready;
}

/* أسماء العظام عند three بتبقى underscores، والكليبات كمان — فبنوحّد الاتنين */
function normalizeBoneNames(root) {
  root.traverse((o) => {
    if (o.isBone || o.isObject3D) {
      if (o.name && o.name.indexOf(' ') >= 0) o.name = o.name.replace(/\s+/g, '_');
    }
  });
}

function clipSet(sex) {
  const set = (sex === 'female' ? CLIPS.female : CLIPS.male);
  return set.length ? set : CLIPS.male;
}

export function attachRig(root, opts = {}) {
  if (!root || !ready) return null;
  const sex = opts.sex === 'female' ? 'female' : 'male';
  normalizeBoneNames(root);
  const clips = clipSet(sex);
  const mixer = new THREE.AnimationMixer(root);
  const actions = {};
  for (const c of clips) {
    const a = mixer.clipAction(c);
    a.loop = THREE.LoopRepeat;
    actions[c.name] = a;
  }
  const rig = { root, sex, mixer, actions, current: null, offset: Math.random() * 2.2 };
  play(rig, opts.clip || 'idle');
  rigs.add(rig);
  return rig;
}

export function play(rig, name) {
  if (!rig || !rig.mixer) return;
  const act = rig.actions[name] || rig.actions['idle'] || rig.actions[Object.keys(rig.actions)[0]];
  if (!act || rig.current === act) return;
  if (rig.current) { try { rig.current.fadeOut(.35); } catch (e) {} }
  act.reset();
  act.fadeIn(.35).play();
  rig.mixer.setTime(rig.offset);
  rig.current = act;
}

export function tickRigs(dt) {
  if (!ready) return;
  for (const rig of rigs) {
    if (!rig.mixer) continue;
    try { rig.mixer.update(dt); } catch (e) {}
  }
}

export function rigReady() { return ready; }
