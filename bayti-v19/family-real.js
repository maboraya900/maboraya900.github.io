// ===== عيلة واقعية متحركة: Rocketbox (MIT) + Quaternius UAL (CC0) =====
import * as THREE from 'three';
import { GLTFLoader } from './GLTFLoader.js';
import { clone as skelClone } from './SkeletonUtils.js';
import { MeshoptDecoder } from './meshopt_decoder.module.js';

const Q = new URLSearchParams(location.search);
if (Q.get('fam') !== '0') start();   // العيلة بتتحمّل افتراضي، و?fam=0 بيقفلها

const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
const load = u => new Promise((res, rej) => loader.load(u, res, undefined, rej));

// ربط عظام Quaternius UAL بعظام Rocketbox Bip01 (three بينضّف المسافات لـ underscore)
const UALMAP = {
  'pelvis':'Bip01_Pelvis','spine_01':'Bip01_Spine','spine_02':'Bip01_Spine1','spine_03':'Bip01_Spine2',
  'neck_01':'Bip01_Neck','Head':'Bip01_Head',
  'clavicle_l':'Bip01_L_Clavicle','upperarm_l':'Bip01_L_UpperArm','lowerarm_l':'Bip01_L_Forearm','hand_l':'Bip01_L_Hand',
  'clavicle_r':'Bip01_R_Clavicle','upperarm_r':'Bip01_R_UpperArm','lowerarm_r':'Bip01_R_Forearm','hand_r':'Bip01_R_Hand',
  'thigh_l':'Bip01_L_Thigh','calf_l':'Bip01_L_Calf','foot_l':'Bip01_L_Foot','ball_l':'Bip01_L_Toe0',
  'thigh_r':'Bip01_R_Thigh','calf_r':'Bip01_R_Calf','foot_r':'Bip01_R_Foot','ball_r':'Bip01_R_Toe0',
  'index_01_l':'Bip01_L_Finger0','index_02_l':'Bip01_L_Finger01','index_03_l':'Bip01_L_Finger02',
  'middle_01_l':'Bip01_L_Finger1','middle_02_l':'Bip01_L_Finger11','middle_03_l':'Bip01_L_Finger12',
  'ring_01_l':'Bip01_L_Finger2','ring_02_l':'Bip01_L_Finger21','ring_03_l':'Bip01_L_Finger22',
  'pinky_01_l':'Bip01_L_Finger3','pinky_02_l':'Bip01_L_Finger31','pinky_03_l':'Bip01_L_Finger32',
  'thumb_01_l':'Bip01_L_Finger4','thumb_02_l':'Bip01_L_Finger41','thumb_03_l':'Bip01_L_Finger42',
  'index_01_r':'Bip01_R_Finger0','index_02_r':'Bip01_R_Finger01','index_03_r':'Bip01_R_Finger02',
  'middle_01_r':'Bip01_R_Finger1','middle_02_r':'Bip01_R_Finger11','middle_03_r':'Bip01_R_Finger12',
  'ring_01_r':'Bip01_R_Finger2','ring_02_r':'Bip01_R_Finger21','ring_03_r':'Bip01_R_Finger22',
  'pinky_01_r':'Bip01_R_Finger3','pinky_02_r':'Bip01_R_Finger31','pinky_03_r':'Bip01_R_Finger32',
  'thumb_01_r':'Bip01_R_Finger4','thumb_02_r':'Bip01_R_Finger41','thumb_03_r':'Bip01_R_Finger42'
};

function waitHouse(){
  return new Promise(res => {
    const t = setInterval(() => { if (window.__house && window.__house.scene) { clearInterval(t); res(window.__house); } }, 80);
  });
}

async function start(){
  const H = await waitHouse();
  const scene = H.scene;
  const camObj = H.camObj, applyCam = H.applyCam || (()=>{});
  if (Q.get('ui') === '0') {
    document.querySelectorAll('body > *').forEach(el => { if (el.id !== 'c' && el.tagName !== 'SCRIPT') el.style.display = 'none'; });
    scene.traverse(o => { if (o.isMesh && o.material && o.material.map && o.material.map.isCanvasTexture) o.visible = false; });
    if (H.roomLabels) H.roomLabels.forEach(m => m.visible = false);
  }
  document.getElementById('licCredit') && (document.getElementById('licCredit').style.display = 'none');

  // يوسف الكرتوني هو نفسه عضو العيلة، فمستنيين مصدره يتحمّل
  await new Promise(r => { const t0 = Date.now(); const iv = setInterval(() => { if (window.__boySrc || Date.now() - t0 > 15000){ clearInterval(iv); r(); } }, 80); });
  const [gF, gM, gB, gB2, gG, clipsM, clipsF, ual] = await Promise.all([
    load('./fam/father.glb'), load('./fam/mother.glb'), load('./fam/boy.glb'), load('./fam/boy.glb'), load('./fam/girl.glb'),
    load('./rocketbox-clips-male.trim.glb'), load('./fam/clips-female.trim.glb'), load('./fam/ual2.trim.glb')
  ]);

  // ---- نصوص الحركة من Quaternius: نجهّز العالم المرجعي مرة واحدة ----
  const srcBones = {}; ual.scene.traverse(o => { if (o.isBone) srcBones[o.name] = o; });
  const srcRest = {};
  ual.scene.updateMatrixWorld(true);
  ual.scene.traverse(o => { if (o.isBone) srcRest[o.name] = o.getWorldQuaternion(new THREE.Quaternion()); });
  const srcMixer = new THREE.AnimationMixer(ual.scene);
  const srcWorld = {};
  function sampleUAL(name, t){
    const clip = ual.animations.find(a => a.name === name);
    if (!clip) return null;
    srcMixer.stopAllAction();
    const act = srcMixer.clipAction(clip); act.reset(); act.play(); srcMixer.setTime(t);
    ual.scene.updateMatrixWorld(true);
    ual.scene.traverse(o => { if (o.isBone) srcWorld[o.name] = o.getWorldQuaternion(new THREE.Quaternion()); });
    return clip;
  }
  function applyUAL(char, name, t){
    if (!sampleUAL(name, t)) return false;
    const root = char.root;
    root.updateMatrixWorld(true);
    const order = [], restT = {};
    root.traverse(o => { if (o.isBone) { order.push(o); restT[o.name] = o.getWorldQuaternion(new THREE.Quaternion()); } });
    const world = {}; let n = 0;
    for (const b of order){
      const pb = (b.parent && b.parent.isBone) ? b.parent : null;
      const pw = pb ? (world[pb.name] || restT[pb.name]) : new THREE.Quaternion();
      const sn = char.rev[b.name];
      let desired;
      if (sn && srcWorld[sn] && srcRest[sn] && restT[b.name]){
        const delta = srcWorld[sn].clone().multiply(srcRest[sn].clone().invert());
        desired = delta.multiply(restT[b.name].clone()); n++;
      } else {
        desired = pw.clone().multiply(b.quaternion.clone());
      }
      world[b.name] = desired;
      b.quaternion.copy(pw.clone().invert().multiply(desired));
    }
    char.ualBones = n;
    return true;
  }

  const MEMBERS = [
    { id:'father', name:'بابا',  gltf:gF, h:1.80, sex:'male'   },
    { id:'mother', name:'ماما',  gltf:gM, h:1.65, sex:'female' },
    { id:'anas',   name:'أنس',   gltf:gB, h:1.30, sex:'male'   },
    { id:'layan',  name:'ليان',  gltf:gG, h:1.20, sex:'female' },
    { id:'yusuf',  name:'يوسف',  gltf:gB2, h:1.15, sex:'male', cartoon:true }
  ];

  const famG = new THREE.Group(); scene.add(famG);
  const chars = [];
  for (const m of MEMBERS){
    const src = m.cartoon ? skelClone(window.__boySrc || m.gltf.scene)
                          : (m.clone ? skelClone(m.gltf.scene) : m.gltf.scene);
    const holder = new THREE.Group(); holder.add(src); famG.add(holder);
    src.updateMatrixWorld(true);
    let box = new THREE.Box3().setFromObject(src);
    const h0 = box.max.y - box.min.y;
    const s = m.h / h0;
    src.scale.setScalar(s);
    src.updateMatrixWorld(true);
    box = new THREE.Box3().setFromObject(src);
    src.position.y -= box.min.y;           // قدمان على الأرض
    const clipset = (m.sex === 'female') ? clipsF.animations : clipsM.animations;
    const mixer = new THREE.AnimationMixer(src);
    const rev = {}; for (const [k, v] of Object.entries(UALMAP)) rev[v] = k;
    const ch = { id:m.id, name:m.name, root:src, holder, mixer, clips:clipset, rev,
                 h:m.h, scale:+s.toFixed(4), srcHeight:+h0.toFixed(3), actions:{} };
    // تصحيح الطفو: نشغّل الـidle ونقيس ارتفاع أدنى نقطة
    const idle = clipset.find(a => a.name === 'idle') || clipset[0];
    if (idle){ const a = mixer.clipAction(idle); a.play(); mixer.setTime(0.7); src.updateMatrixWorld(true); }
    const footY = () => { const l = src.getObjectByName('Bip01_L_Foot'), r = src.getObjectByName('Bip01_R_Foot'); if (!l || !r) return null; src.updateMatrixWorld(true); return Math.min(l.getWorldPosition(new THREE.Vector3()).y, r.getWorldPosition(new THREE.Vector3()).y); };
    ch.footY0 = footY();   // منسوب القدم وholder في الأصل
    ch.floatFix = ch.footY0 == null ? 0 : +(ch.footY0 - 0.09 * s).toFixed(3);
    if (ch.footY0 != null) src.position.y -= (ch.footY0 - 0.09 * s);
    mixer.stopAllAction();
    chars.push(ch);
  }

  // ---- عفش مرجعي عشان المقاسات تبان ----
  function mkBox(w, h, d, color, x, y, z, parent){
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d),
      new THREE.MeshStandardMaterial({ color, roughness:.85 }));
    m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
  }
  const LIVING = H.PLACED.find(p => p.k === 'living');
  const KIDS   = H.PLACED.find(p => p.k === 'kids');
  const Y1 = H.Y[1];
  const props = new THREE.Group(); scene.add(props);
  // صالة: كنبة + طرابيزة + باب
  const lx = LIVING.x, lz = LIVING.z;
  mkBox(2.0, 0.42, 0.85, 0x8d6e63, lx - 0.9, Y1 + 0.21, lz - 1.15, props);
  mkBox(2.0, 0.34, 0.18, 0x7a5b50, lx - 0.9, Y1 + 0.59, lz - 1.51, props);
  mkBox(1.1, 0.06, 0.6, 0xa1887f, lx - 0.9, Y1 + 0.45, lz - 0.35, props);
  mkBox(0.9, 2.05, 0.10, 0x6d4c41, lx + 1.9, Y1 + 1.025, lz + 1.0, props);   // باب ٢.٠٥م
  // أوضة يوسف: سرير + دولاب
  mkBox(2.0, 0.45, 0.95, 0x9e7b5f, KIDS.x - 0.6, Y1 + 0.225, KIDS.z - 1.1, props);
  mkBox(1.95, 0.12, 0.90, 0xe8e0d0, KIDS.x - 0.6, Y1 + 0.51, KIDS.z - 1.1, props);  // مرتبة
  mkBox(0.08, 0.9, 0.95, 0x7a5b50, KIDS.x - 1.62, Y1 + 0.45, KIDS.z - 1.1, props);  // ظهر السرير
  mkBox(1.2, 2.0, 0.6, 0x8d6e63, KIDS.x + 1.5, Y1 + 1.0, KIDS.z - 1.2, props);

  // ---- التوزيع ----
  const sceneName = Q.get('scene') || 'living';
  const place = {
    living: [[-0.62, -0.45], [0.10, -0.28], [0.72, 0.02], [-0.18, 0.42], [0.42, 0.60]],
    bed:    [[0.10, 0.55], [0.72, 0.30], [1.25, 0.12], [1.70, 0.0], [-0.6, -1.1]],
    lineup: [[-0.70, -0.40], [0.05, -0.20], [-0.30, 0.35], [0.60, 0.05], [1.25, 0.55]],
    pair:   [[0.0, 0.0], [0.0, 0.0], [0.0, 0.0], [0.0, 0.0], [0.62, 0.0]],
    action: [[-0.92, 0.18], [-0.10, 0.18], [0.66, 0.18], [1.24, 0.14], [0.20, 0.62]]
  }[sceneName] || [];
  const base = (sceneName === 'bed') ? KIDS : LIVING;
  chars.forEach((c, i) => {
    const [dx, dz] = place[i] || [0, 0];
    c.holder.position.set(base.x + dx, Y1, base.z + dz);
    c.holder.rotation.y = 0;           // الموديلات بتتطلّع +z، والكاميرا في +z
  });

  // ---- يوسف الكرتوني هو عضو العيلة: ١.١٥ وأخضر في كل المشاهد ----
  let kidCartoon = null, kidTintPx = 0;
  {
    const ky = chars.find(c => c.id === 'yusuf');
    if (ky){
      // لون قميص يوسف يتغيّر في الكود (مفيش لمس لملفات GLB)
      const tint = Q.get('kidshirt') || '#2f7f4f';
      if (tint && !window.__kidTintPx){
        const raw = String(tint);
        const target = new THREE.Color(raw.startsWith('0x') ? '#' + raw.slice(2) : raw);
        const seen = new Set();
        ky.root.traverse(o => {
          if (!o.isMesh || !o.material) return;
          const ms = Array.isArray(o.material) ? o.material : [o.material];
          ms.forEach(m => {
            if (!m.map || !m.map.image || m.name !== 'cm001_body' || seen.has(m.uuid)) return;
            seen.add(m.uuid);
            try {
              const img = m.map.image;
              const cv = document.createElement('canvas');
              cv.width = img.width || img.videoWidth; cv.height = img.height || img.videoHeight;
              const cx = cv.getContext('2d');
              cx.drawImage(img, 0, 0);
              const d = cx.getImageData(0, 0, cv.width, cv.height);
              let n = 0;
              for (let i = 0; i < d.data.length; i += 4){
                const r = d.data[i]/255, g = d.data[i+1]/255, b = d.data[i+2]/255;
                const mx = Math.max(r,g,b), mn = Math.min(r,g,b);
                const sat = mx > 0 ? (mx-mn)/mx : 0;
                if (sat > 0.35 && b >= mx*0.97 && mx > 0.15){
                  d.data[i]   = Math.round(target.r*255);
                  d.data[i+1] = Math.round(target.g*255);
                  d.data[i+2] = Math.round(target.b*255);
                  n++;
                }
              }
              cx.putImageData(d, 0, 0);
              const nt = new THREE.CanvasTexture(cv);
              nt.flipY = m.map.flipY; nt.colorSpace = m.map.colorSpace;
              nt.needsUpdate = true;
              m.map = nt; m.color.set(0xffffff); m.needsUpdate = true;
              kidTintPx = n;
            } catch(e){ kidTintPx = -1; }
          });
        });
        window.__kidTintPx = kidTintPx;
      }
      kidTintPx = window.__kidTintPx || kidTintPx;
      ky.root.updateMatrixWorld(true);
      const b3 = new THREE.Box3().setFromObject(ky.root);
      kidCartoon = { tintPx: kidTintPx, srcH:+ky.srcHeight.toFixed(3), scale:+ky.scale.toFixed(3),
                     finalH:+(b3.max.y-b3.min.y).toFixed(3), minY:+b3.min.y.toFixed(3), floorY:+Y1.toFixed(3) };
    }
  }
  if (sceneName === 'pair') chars.forEach(c => { c.holder.visible = (c.id === 'anas' || c.id === 'yusuf'); });

  function applyOne(id, name, t){
    const c = chars.find(x => x.id === id); if (!c) return;
    c.mixer.stopAllAction();
    const a = c.clips.find(x => x.name === name);
    if (a){ const act = c.mixer.clipAction(a); act.reset(); act.play(); c.mixer.setTime(t || 0.6); }
    else applyUAL(c, name, t || 0.6);
    c.root.updateMatrixWorld(true);
  }

  function playAll(name, t){
    chars.forEach(c => {
      c.mixer.stopAllAction();
      const a = c.clips.find(x => x.name === name);
      if (a){ const act = c.mixer.clipAction(a); act.reset(); act.play(); c.mixer.setTime(t || 0.6); }
      else { applyUAL(c, name, t || 0.6); }
      c.root.updateMatrixWorld(true);
      if (['idle','walk','talk','wave','drink','stroll','idle_breathe'].includes(name) && c.footY0 != null){
        const l = c.root.getObjectByName('Bip01_L_Foot'), r = c.root.getObjectByName('Bip01_R_Foot');
        if (l && r){ const fy = Math.min(l.getWorldPosition(new THREE.Vector3()).y, r.getWorldPosition(new THREE.Vector3()).y); const want = c.holder.position.y + c.footY0; c.root.position.y += (want - fy); c.root.updateMatrixWorld(true); }
      }
    });
  }

  // ---- مشهد السرير: يوسف راقد ----
  function bedScene(){
    const y = chars.find(c => c.id === 'yusuf');
    if (!y) return;
    props.visible = false;                 // العفش المرجعي مكرر مع عفش البيت، فبنخفيه
    const bedTop = 3.92;                   // مرتبة سرير البيت: y من 3.74 لـ3.92
    y.holder.position.set(0.95, bedTop, 2.2);   // مركز سرير البيت في أوضة الأطفال
    y.holder.rotation.y = 0;
    applyUAL(y, 'LayToIdle', 2.0);
    y.root.updateMatrixWorld(true);
    const pel = y.root.getObjectByName('Bip01_Pelvis');
    if (pel){
      const pv = pel.getWorldPosition(new THREE.Vector3());
      y.holder.position.y += (bedTop + 0.13) - pv.y;   // الحوض فوق المرتبة بنص سمك الجسم
    }
    y.root.updateMatrixWorld(true);
    // تصحيح أخير: الجسم ما ينزلش جوه المرتبة (الحوض لوحده مش كفاية مع موديل مختلف)
    const bb = new THREE.Box3().setFromObject(y.root);
    if (bb.min.y < bedTop + 0.02){ y.holder.position.y += (bedTop + 0.02) - bb.min.y; y.root.updateMatrixWorld(true); }
  }

  // ---- كاميرا مشتقّة من حدود المجموعة ----
  function focus(extra){
    famG.updateMatrixWorld(true);
    if (extra && extra.mode === 'room'){
      const t = H.roomTarget(sceneName === 'bed' ? 'kids' : 'living');
      camObj.tx = t.tx; camObj.ty = t.ty - 0.25; camObj.tz = t.tz;
      camObj.yaw = t.yaw; camObj.pitch = 0.42; camObj.dist = t.dist * 0.92;
      H.camera.fov = 46; H.camera.updateProjectionMatrix(); applyCam();
      return { room:t };
    }
    const box = new THREE.Box3().setFromObject(famG);
    const size = new THREE.Vector3(); box.getSize(size);
    const c = new THREE.Vector3(); box.getCenter(c);
    const fov = H.camera.fov * Math.PI / 180;
    const hfov = 2 * Math.atan(Math.tan(fov / 2) * H.camera.aspect);
    const halfW = Math.max(size.x, size.z * 1.2) / 2;
    const pad = parseFloat(Q.get('pad') || '1');
    const dist = ((halfW + 0.75) / Math.tan(hfov / 2) / 1.02) * pad;
    camObj.tx = c.x; camObj.tz = c.z;
    camObj.ty = box.min.y + size.y * 0.45;
    camObj.yaw = 0; camObj.pitch = (extra && extra.pitch) || 0.12; camObj.dist = dist;
    applyCam();
    return { box:{min:box.min.toArray().map(n=>+n.toFixed(2)), max:box.max.toArray().map(n=>+n.toFixed(2))}, dist:+dist.toFixed(2), size:size.toArray().map(n=>+n.toFixed(2)) };
  }

  // ---- لقطات قياس: بابا جنب الباب، يوسف جنب السرير ----
  let camFix = null;
  function setCam(p, t){
    const dx=p[0]-t[0], dy=p[1]-t[1], dz=p[2]-t[2];
    const dist=Math.sqrt(dx*dx+dy*dy+dz*dz);
    H.camObj.tx=t[0]; H.camObj.ty=t[1]; H.camObj.tz=t[2];
    H.camObj.yaw=Math.atan2(dx,dz);
    H.camObj.pitch=Math.asin(dy/dist);
    H.camObj.dist=dist;
    H.camera.fov=46; H.camera.updateProjectionMatrix(); H.applyCam();
  }
  if (sceneName === 'door'){
    chars.forEach(c => { c.holder.visible = false; });
    const f = chars.find(c => c.id === 'father');
    f.holder.visible = true;
    f.holder.position.set(0.92, 0, 4.0 - 0.78);   // GD/2 = 4.0 من عرض البيت
    f.holder.rotation.y = 0;
    playAll('idle', 0.6);
    camFix = { p:[0.92, 1.45, -0.55], t:[0.55, 1.20, 4.0] };
  } else if (sceneName === 'bedside'){
    chars.forEach(c => { c.holder.visible = false; });
    const y2 = chars.find(c => c.id === 'yusuf');
    y2.holder.visible = true;
    y2.holder.position.set(KIDS.x + 0.62, Y1, KIDS.z - 1.1);
    y2.holder.rotation.y = 0;
    playAll('idle', 0.6);
    camFix = { p:[KIDS.x + 1.45, Y1 + 1.35, KIDS.z + 1.15], t:[KIDS.x - 0.35, Y1 + 0.62, KIDS.z - 1.1] };
  }

  if (sceneName === 'pair'){ camFix = { p:[LIVING.x + 0.30, Y1 + 0.95, LIVING.z + 2.35], t:[LIVING.x + 0.30, Y1 + 0.62, LIVING.z] }; }
  if (sceneName === 'bed'){ camFix = { p:[0.95 + 1.75, Y1 + 1.45, 2.2 + 2.05], t:[0.95, Y1 + 0.52, 2.2] }; }

  const clip = Q.get('clip') || 'idle';
  if (sceneName === 'bed'){ playAll('idle', 0.6); bedScene(); }
  else playAll(clip, 0.6);
  if (sceneName === 'action'){
    applyOne('father', 'walk', 0.9);
    applyOne('mother', 'sit_chair_idle', 1.5);
    applyOne('layan', 'wave', 1.1);
    applyOne('anas', 'stroll', 0.8);
  }
  const who = Q.get('who');
  if (who){ playAll('idle', 0.6); const c = chars.find(x => x.id === who); if (c){ c.mixer.stopAllAction(); const a = c.clips.find(x => x.name === 'wave'); if (a){ const act = c.mixer.clipAction(a); act.reset(); act.play(); c.mixer.setTime(parseFloat(Q.get('wt') || '1.1')); } } }
  const camInfo = camFix ? { fixed: camFix } : focus({ mode: (Q.get('view') === 'group' ? 'group' : 'room'), withProps: Q.get('props') === '1', pitch: 0.20 });

  // حركة مستمرة
  let last = performance.now();
  function loop(){
    const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (camFix) setCam(camFix.p, camFix.t);
    if (sceneName !== 'bed') chars.forEach(c => c.mixer.update(dt));
    requestAnimationFrame(loop);
  }
  loop();

  window.__fam = {
    ready: true, scene: sceneName, clip,
    list: chars.map(c => ({ id:c.id, name:c.name, targetH:c.h, srcHeight:c.srcHeight, scale:c.scale, floatFix:c.floatFix, ualBones:c.ualBones || 0 })),
    cam: camInfo, kidCartoon,
    clipsOf: () => chars.map(c => ({ id:c.id, n:c.clips.length, has:['walk','wave','sit_chair_idle','sit_down_chair','drink','talk'].filter(k=>c.clips.some(x=>x.name===k)) })),
    probe: () => {
      const y = chars.find(c => c.id === 'yusuf');
      const bones = []; y.root.traverse(o => { if (o.isBone) bones.push(o.name); });
      y.root.updateMatrixWorld(true);
      const bb = new THREE.Box3().setFromObject(y.root);
      const k = H.kidB && H.kidB();
      const mats = [];
      if (k) k.traverse(o => { if (o.isMesh && o.material){ const m = o.material; mats.push({ mesh:o.name, mat:m.name, col:m.color ? '#'+m.color.getHexString() : '-', map: !!m.map }); } });
      return { boneCount: bones.length, bones: bones.slice(0, 14),
               ybox: [bb.min.toArray().map(n=>+n.toFixed(2)), bb.max.toArray().map(n=>+n.toFixed(2))],
               ypos: y.holder.position.toArray().map(n=>+n.toFixed(2)), kidMats: mats };
    },
    play: (n, t) => { playAll(n, t); return chars.map(c => ({ id:c.id, ok: !!(c.clips.find(x=>x.name===n)) || !!ual.animations.find(a=>a.name===n) })); },
    focus: (e) => focus(e),
    bounds: () => { famG.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(famG); return { min:b.min.toArray().map(n=>+n.toFixed(3)), max:b.max.toArray().map(n=>+n.toFixed(3)) }; },
    pos: (id) => { const c = chars.find(x => x.id === id); return c ? c.holder.position.toArray().map(n=>+n.toFixed(3)) : null; },
    props: { living:[+LIVING.x.toFixed(2), +Y1.toFixed(2), +LIVING.z.toFixed(2)], kids:[+KIDS.x.toFixed(2), +Y1.toFixed(2), +KIDS.z.toFixed(2)] },
    clips: { rocketbox: clipsM.animations.map(a=>a.name), ual: ual.animations.map(a=>a.name) }
  };
  window.__famReadyMs = Math.round(performance.now());
  window.__famReady = true;
}
