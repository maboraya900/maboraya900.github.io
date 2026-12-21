// ===== نظام حركة الطفل: طبقة كليبات حقيقية + IK على الذراع + أوضاع لمس قابلة لإعادة الاستخدام =====
// كل وضع (gesture) دالة بتاخد معاملات وبترجّع مواصفات لكل إيد: هدف، اتجاه الصوابع، اتجاه الكف، وقبضة الصوابع.
// الخطوة في wudu-steps.js بتسمّي الوضع بس، فأي مجموعة خطوات جديدة (صلاة، حركات يومية) تبقى بيانات مش كود.

export function createChildMotion(THREE, opt){
  const kid = opt.kid;            // مجموعة الطفل في المشهد
  const model = opt.model;        // GLB scene
  const clips = opt.clips || [];  // AnimationClip[]
  const meshes = [];              // SkinnedMeshes للقياس بالشعاع
  const B = {};                   // العظام بالاسم
  model.traverse(o => {
    if (o.isBone) B[o.name] = o;
    if (o.isSkinnedMesh || o.isMesh) meshes.push(o);
  });
  const bn = (n) => B[n] || null;
  const S = (s) => s === 'L' ? 'Bip01_L_' : 'Bip01_R_';
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const Q = () => new THREE.Quaternion();

  // ---- مرجع الكف: محاور محلية ثابتة من وضع الراحة ----
  const HANDS = {};
  for (const s of ['L', 'R']){
    const hand = bn(S(s) + 'Hand');
    const mid = bn(S(s) + 'Finger2'), idx = bn(S(s) + 'Finger1'), pnk = bn(S(s) + 'Finger4');
    const thumb = bn(S(s) + 'Finger0');
    const o = new THREE.Vector3(), q = Q();
    hand.getWorldPosition(o); hand.getWorldQuaternion(q);
    const qi = q.clone().invert();
    const toLocal = (bone) => { const p = new THREE.Vector3(); bone.getWorldPosition(p); return p.sub(o).applyQuaternion(qi); };
    const u = toLocal(mid).normalize();                        // اتجاه الصوابع
    const v = toLocal(idx).sub(toLocal(pnk)).normalize();      // عرض الكف (من الخنصر للسبابة)
    let w = new THREE.Vector3().crossVectors(u, v).normalize(); // عمودي على الكف
    // اتجاه الكف (ناحية راحة اليد) = الناحية اللي فيها الإبهام
    const tw = new THREE.Vector3(); thumb.getWorldPosition(tw); tw.sub(o).applyQuaternion(qi);
    if (tw.dot(w) < 0) w.negate();
    const vv = new THREE.Vector3().crossVectors(w, u).normalize();
    HANDS[s] = { hand, upper: bn(S(s) + 'UpperArm'), fore: bn(S(s) + 'Forearm'),
      fingers: [0,1,2,3,4].map(i => bn(S(s) + 'Finger' + i)).filter(Boolean),
      finger2: [1,2,3,4].map(i => bn(S(s) + 'Finger' + i + '1')).filter(Boolean),
      finger3: [1,2,3,4].map(i => bn(S(s) + 'Finger' + i + '2')).filter(Boolean),
      thumb: bn(S(s) + 'Finger0'), thumb2: bn(S(s) + 'Finger01'),
      u, v: vv, w, half: 0.042, sx: s === 'L' ? 1 : -1 };
  }
  const UPPER = ['L','R'].map(s => HANDS[s].upper);
  const FORE  = ['L','R'].map(s => HANDS[s].fore);

  // ---- مراسي الجسم: نقاط سطح حقيقية بالشعاع على الشبكة ----
  const ray = new THREE.Raycaster(); ray.firstHitOnly = false;
  const head = bn('Bip01_Head'), neck = bn('Bip01_Neck');
  const spine2 = bn('Bip01_Spine2'), spine1 = bn('Bip01_Spine1');
  const tmp = new THREE.Vector3();
  const worldAxis = (ax) => { const q = kid.getWorldQuaternion(Q()); return ax.clone().applyQuaternion(q).normalize(); };
  function cast(from, dir, len){
    ray.set(from, dir.normalize());
    ray.far = len;
    const hits = ray.intersectObjects(meshes, false);
    return hits.length ? hits[0].point.clone() : null;
  }
  function headCenter(out){ return head.getWorldPosition(out || new THREE.Vector3()); }

  const ANCHOR = {
    // سطح الوش من قدام عند ارتفاع العينين
    face(){ const c = headCenter(); const f = worldAxis(V(0,0,1)); const up = worldAxis(V(0,1,0));
      const h = cast(c.clone().add(f.clone().multiplyScalar(0.35)).add(up.clone().multiplyScalar(0.015)), f.clone().negate(), 0.6);
      return h || c.clone().add(f.multiplyScalar(0.085)); },
    // قمة الراس من فوق
    crown(){ const c = headCenter(); const up = worldAxis(V(0,1,0));
      return cast(c.clone().add(up.clone().multiplyScalar(0.30)), up.clone().negate(), 0.5) || c.clone().add(up.multiplyScalar(0.10)); },
    // الودن من الجنب
    ear(side){ const c = headCenter(); const sx = worldAxis(V(side === 'L' ? 1 : -1, 0, 0));
      return cast(c.clone().add(sx.clone().multiplyScalar(0.25)), sx.clone().negate(), 0.4) || c.clone().add(sx.multiplyScalar(0.075)); },
    // نقطة على الساعد
    forearm(side, t){ const h = HANDS[side]; const a = new THREE.Vector3(), b = new THREE.Vector3();
      h.fore.getWorldPosition(a); h.hand.getWorldPosition(b);
      return a.lerp(b, t == null ? 0.55 : t); },
    // سطح القدم من فوق
    foot(side){ const f = bn(S(side) + 'Foot'); const p = new THREE.Vector3(); f.getWorldPosition(p);
      const up = worldAxis(V(0,1,0));
      return cast(p.clone().add(up.clone().multiplyScalar(0.22)).add(new THREE.Vector3(0,0,0.02)), up.clone().negate(), 0.45) || p.clone().add(up.multiplyScalar(0.03)); },
    chest(){ return spine2.getWorldPosition(new THREE.Vector3()); },
    chin(){ return bn('Bip01_MJaw') ? bn('Bip01_MJaw').getWorldPosition(new THREE.Vector3()) : headCenter(); }
  };
  // ---- حل الذراع: IK بالتكرار (CCD) + ضبط اتجاه الكف + قبضة الصوابع ----
  const _p = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _q = Q(), _pq = Q();
  function rotateWorld(bone, q){
    bone.parent.getWorldQuaternion(_pq);
    const lq = _pq.clone().invert().multiply(q).multiply(_pq);
    bone.quaternion.premultiply(lq);
    bone.updateMatrixWorld(true);
  }
  function ccd(joints, eff, target, iters){
    for (let it = 0; it < (iters || 8); it++){
      for (let j = joints.length - 1; j >= 0; j--){
        const J = joints[j];
        J.updateWorldMatrix(true, false);
        eff.getWorldPosition(_p); J.getWorldPosition(_a);
        _a.subVectors(_p, _a); if (_a.lengthSq() < 1e-9) continue;
        _b.subVectors(target, J.getWorldPosition(new THREE.Vector3()));
        if (_b.lengthSq() < 1e-9) continue;
        _q.setFromUnitVectors(_a.normalize(), _b.normalize());
        rotateWorld(J, _q);
      }
    }
  }
  function twistTo(up, fore, handBone, pole){
    const s = new THREE.Vector3(), e = new THREE.Vector3(), w = new THREE.Vector3();
    up.getWorldPosition(s); fore.getWorldPosition(e); handBone.getWorldPosition(w);
    const axis = w.clone().sub(s); if (axis.lengthSq() < 1e-9) return; axis.normalize();
    const off = e.clone().sub(s); off.sub(axis.clone().multiplyScalar(off.dot(axis)));
    const want = pole.clone(); want.sub(axis.clone().multiplyScalar(want.dot(axis)));
    if (off.lengthSq() < 1e-9 || want.lengthSq() < 1e-9) return;
    _q.setFromUnitVectors(off.normalize(), want.normalize());
    rotateWorld(up, _q);
  }
  function orientHand(side, spec){
    const h = HANDS[side];
    const u = val(spec.fingers).clone().normalize();
    let w = val(spec.palm).clone().normalize();
    w.sub(u.clone().multiplyScalar(w.dot(u)));
    if (w.lengthSq() < 1e-9) w.set(0, -1, 0).sub(u.clone().multiplyScalar(u.y * -1)); w.normalize();
    const v = new THREE.Vector3().crossVectors(w, u).normalize();
    const Md = new THREE.Matrix4().makeBasis(v, w, u);
    const Ml = new THREE.Matrix4().makeBasis(h.v, h.w, h.u);
    const qw = new THREE.Quaternion().setFromRotationMatrix(Md)
      .multiply(new THREE.Quaternion().setFromRotationMatrix(Ml).invert());
    h.hand.parent.getWorldQuaternion(_pq);
    h.hand.quaternion.copy(_pq.invert().multiply(qw));
    h.hand.updateMatrixWorld(true);
  }
  function curlFingers(side, spec){
    const h = HANDS[side], c = spec.curl || 0;
    const per = spec.curlFinger || null;   // قبضة منفصلة لصباع واحد (الودن)
    for (let i = 0; i < h.fingers.length; i++){
      const f = h.fingers[i];
      let amt = c;
      if (per && i === 1) amt = per[0];
      if (per && i === 2) amt = per[1];
      if (per && i === 3) amt = per[2];
      if (per && i === 4) amt = per[3];
      f.rotation.x = -amt;
      const j2 = bn(f.name.replace('Finger', 'Finger') + '1');
      const j3 = bn(f.name + '1');
    }
    // سلاميات تانية وتالتة
    for (let i = 1; i <= 4; i++){
      const a = bn(S(side) + 'Finger' + i + '1'), b2 = bn(S(side) + 'Finger' + i + '2');
      const amt = (per ? per[i-1] : c);
      if (a) a.rotation.x = -amt * 0.85;
      if (b2) b2.rotation.x = -amt * 0.6;
    }
    if (h.thumb){ h.thumb.rotation.x = -(spec.thumb == null ? 0.25 : spec.thumb); h.thumb.rotation.z = (spec.thumbZ == null ? 0.5 : spec.thumbZ) * (side === 'L' ? 1 : -1); }
    if (h.thumb2) h.thumb2.rotation.x = -(spec.thumb == null ? 0.25 : spec.thumb) * 0.8;
  }
  // ---- IK للرجل: القدم تطلع تلقى الإيد (غسل الرجل) ----
  function solveLegTo(side, target){
    const th = bn(S(side) + 'Thigh'), ca = bn(S(side) + 'Calf'), ft = bn(S(side) + 'Foot');
    if (!th || !ca || !ft) return null;
    ccd([th, ca], ft, target, 10);
    // بطن القدم لتحت شوية
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.5, 0, 0));
    ft.quaternion.multiply(q);
    ft.updateMatrixWorld(true);
    return ft.getWorldPosition(new THREE.Vector3()).distanceTo(target);
  }
  const REACH = {};
  const vars = { tap: 0 };
  const KIDHOME = kid.position.clone();
  const FOOTHOME = {};
  const val = (x) => (typeof x === 'function') ? x() : x;
  function solveHand(spec){
    const side = spec.side, h = HANDS[side];
    if (!h || !h.upper || !h.fore || !h.hand) return null;
    const target = val(spec.target);
    const F = val(spec.fingers).clone().normalize();
    const wrist = target.clone().sub(F.clone().multiplyScalar(h.half));
    // مسافة الوصول: لو الهدف بعيد عن الكتف أكتر من طول الدراع، نسجّلها
    const sh = h.upper.getWorldPosition(new THREE.Vector3());
    const lmax = sh.distanceTo(h.fore.getWorldPosition(new THREE.Vector3())) +
                 h.fore.getWorldPosition(new THREE.Vector3()).distanceTo(h.hand.getWorldPosition(new THREE.Vector3()));
    REACH[side] = { need: sh.distanceTo(wrist), max: lmax, over: sh.distanceTo(wrist) - lmax };
    ccd([h.upper, h.fore], h.hand, wrist, 10);
    if (spec.pole) twistTo(h.upper, h.fore, h.hand, val(spec.pole));
    ccd([h.upper, h.fore], h.hand, wrist, 3);
    orientHand(side, spec);
    curlFingers(side, spec);
    return REACH[side];
  }
  // ---- أطراف الصوابع (للقياس واللمس: صباع في الودن) ----
  const TIPS = {};
  for (const s of ['L','R']){
    TIPS[s] = [];
    for (let i = 0; i <= 4; i++){
      const a = bn(S(s) + 'Finger' + i + '1'), b2 = bn(S(s) + 'Finger' + i + '2');
      if (!a || !b2) { TIPS[s].push(null); continue; }
      const pa = a.getWorldPosition(new THREE.Vector3()), pb = b2.getWorldPosition(new THREE.Vector3());
      const q = b2.getWorldQuaternion(Q());
      const dir = pb.clone().sub(pa).normalize().applyQuaternion(q.invert());
      const t = new THREE.Object3D(); t.position.copy(dir.multiplyScalar(0.019)); b2.add(t);
      TIPS[s].push(t);
    }
  }
  const tipWorld = (s, i) => { const t = TIPS[s][i]; if (!t) return null; return t.getWorldPosition(new THREE.Vector3()); };

  // ---- الأوضاع: كل وضع دالة بترجّع مواصفات الإيدين ----
  const AX = () => ({ F: worldAxis(V(0,0,1)), U: worldAxis(V(0,1,0)), R: worldAxis(V(-1,0,0)) });
  const GESTURES = {
    // الكفين متقابلين قدام الصدر/البطن — غسل الكفين
    palmsTogether(p){
      p = p || {}; const { F, U, R } = AX();
      const c = ANCHOR.chest().add(F.clone().multiplyScalar(p.fwd == null ? 0.145 : p.fwd))
        .add(U.clone().multiplyScalar(p.up == null ? -0.085 : p.up));
      const gap = p.gap == null ? 0.014 : p.gap;
      const fu = U.clone().multiplyScalar(Math.cos(p.tilt || 0.25)).add(F.clone().multiplyScalar(Math.sin(p.tilt || 0.25))).normalize();
      const tL = c.clone().sub(R.clone().multiplyScalar(gap)), tR = c.clone().add(R.clone().multiplyScalar(gap));
      const curl = p.curl == null ? 0.55 : p.curl;
      return [
        { side:'L', target: tL, fingers: fu.clone(), palm: R.clone(), curl,
          probe:{ p: tR.clone(), n: R.clone() },
          pole: R.clone().add(U.clone().multiplyScalar(-1)) },
        { side:'R', target: tR, fingers: fu.clone(), palm: R.clone().multiplyScalar(-1), curl,
          probe:{ p: tL.clone(), n: R.clone().multiplyScalar(-1) },
          pole: R.clone().multiplyScalar(-1).add(U.clone().multiplyScalar(-1)) }
      ];
    },
    // راحة الإيد على الوش: الكعب عند الجبهة والصوابع للدقن أو العكس
    palmOnFace(p){
      p = p || {}; const { F, U, R } = AX();
      const side = p.side || 'R';
      const surf = ANCHOR.face();
      const slide = p.slide || 0;                                  // 0 = تحت، 1 = فوق
      const target = surf.clone().add(F.clone().multiplyScalar(0.011))
        .add(U.clone().multiplyScalar(-0.02 + slide * 0.045));
      return [{ side, target,
        fingers: U.clone().multiplyScalar(p.fingersUp === false ? -1 : 1),
        palm: F.clone().multiplyScalar(-1),
        probe:{ p: surf.clone(), n: F.clone().multiplyScalar(-1) },
        curl: 0.12, thumb: 0.1, thumbZ: 0.9,
        pole: R.clone().multiplyScalar(side === 'R' ? -1 : 1).add(U.clone().multiplyScalar(-0.6)) }];
    },
    // إيد بتقبض الساعد التاني: الأول نرفع الإيد الممدودة، وبعدين التانية تقبض وتزحلق
    gripForearm(p){
      p = p || {}; const { F, U, R } = AX();
      let hand = p.hand || 'R';
      if (p.alternate) hand = ((vars.tap | 0) % 2 === 0) ? 'R' : 'L';
      const other = hand === 'R' ? 'L' : 'R';
      const t = p.t == null ? 0.5 : p.t;
      const c = ANCHOR.chest();
      const sideSign = (sd) => sd === 'R' ? 1 : -1;             // +R = يمين الطفل
      // الإيد الممدودة: ساعد أفقي قدام الصدر، الكف لفوق
      const present = {
        side: other,
        target: () => c.clone().add(F.clone().multiplyScalar(p.fwd == null ? 0.175 : p.fwd))
          .add(R.clone().multiplyScalar(sideSign(other) * (p.across == null ? 0.055 : p.across)))
          .add(U.clone().multiplyScalar(-(p.down == null ? 0.065 : p.down))),
        fingers: R.clone().multiplyScalar(sideSign(other)),
        palm: U.clone(),
        curl: 0.18, thumb: 0.15, thumbZ: 0.6,
        pole: R.clone().multiplyScalar(sideSign(other)).add(U.clone().multiplyScalar(-1))
      };
      const gripPoint = () => ANCHOR.forearm(other, t);
      const toHand = () => HANDS[hand].upper.getWorldPosition(new THREE.Vector3()).sub(gripPoint()).normalize();
      return [ present, {
        side: hand,
        target: () => gripPoint().add(toHand().multiplyScalar(0.030)),
        fingers: () => ANCHOR.forearm(other, Math.min(1, t + 0.12)).sub(ANCHOR.forearm(other, Math.max(0, t - 0.12))).normalize(),
        palm: () => toHand().multiplyScalar(-1),
        probe: () => ({ p: gripPoint().add(toHand().multiplyScalar(0.028)), n: toHand().multiplyScalar(-1) }),
        curl: 0.95, thumb: 0.5, thumbZ: 0.8,
        pole: () => toHand().multiplyScalar(-0.4).add(U.clone().multiplyScalar(-1))
      } ];
    },
    // راحة الإيد على قمة الراس وتزحلق من الجبهة للقفا
    palmOnCrown(p){
      p = p || {}; const { F, U, R } = AX();
      const side = p.side || 'R';
      const slide = p.slide == null ? 0.35 : p.slide;               // 0 = جبهة، 1 = قفا
      const crown = ANCHOR.crown();
      const target = crown.clone().add(U.clone().multiplyScalar(0.010))
        .add(F.clone().multiplyScalar(-0.03 + slide * 0.06));
      return [{ side, target,
        fingers: F.clone().multiplyScalar(-1),                        // الصوابع للقفا
        palm: U.clone().multiplyScalar(-1),
        probe:{ p: crown.clone(), n: U.clone().multiplyScalar(-1) },
        curl: 0.10, thumb: 0.15, thumbZ: 0.7,
        pole: R.clone().multiplyScalar(side === 'R' ? -1 : 1).add(U.clone().multiplyScalar(-0.3)) }];
    },
    // السبابتين في الودنين والإبهام ورا
    fingersInEars(p){
      p = p || {}; const { F, U, R } = AX();
      const out = [];
      for (const side of ['L','R']){
        // الودن بتيجي من الأوضة (نقطة اللمس الحقيقية)، ولو مجاتش نقدّرها من الراس
        const inj = (p.ears || []).find(e => e && e.side === side);
        const ear = (inj && inj.p) ? new THREE.Vector3(inj.p.x, inj.p.y, inj.p.z) : ANCHOR.ear(side);
        const sideOut = R.clone().multiplyScalar(side === 'R' ? -1 : 1);
        out.push({ side,
          target: ear.clone().add(sideOut.clone().multiplyScalar(0.012)),
          fingers: U.clone(), palm: sideOut.clone().multiplyScalar(-1),
          probe:{ p: ear.clone(), n: sideOut.clone().multiplyScalar(-1) },
          curl: 1.15, curlFinger: [0.12, 0.05, 1.2, 1.25], thumb: 0.2, thumbZ: 0.55,
          tip: { finger: 1, at: ear.clone().add(sideOut.clone().multiplyScalar(0.004)) },
          pole: sideOut.clone().multiplyScalar(0.5).add(U.clone().multiplyScalar(-1)) });
      }
      return out;
    },
    // إيد على القدم
    // الإيد ماسكة الكوز فوق القدم — المية بتنزل من الكوز على القدم
    holdOverFoot(p){
      p = p || {}; const { F, U, R } = AX();
      const ft = bn('Bip01_R_Foot').getWorldPosition(new THREE.Vector3());
      const t = ft.clone().add(U.clone().multiplyScalar(p.h == null ? 0.50 : p.h))
        .add(F.clone().multiplyScalar(p.fwd == null ? 0.03 : p.fwd));
      const hip = bn('Bip01_L_Thigh').getWorldPosition(new THREE.Vector3());
      const lt = hip.clone().add(R.clone().multiplyScalar(-0.115)).add(U.clone().multiplyScalar(-0.115));
      return [{ side:'R', target:t,
        fingers: F.clone().multiplyScalar(0.8).add(U.clone().multiplyScalar(-1)).normalize(),
        palm: R.clone().multiplyScalar(-1),
        curl: 0.8, thumb: 0.55, thumbZ: 0.5,
        pole: R.clone().multiplyScalar(-1).add(U.clone().multiplyScalar(-0.5)) },
        // الإيد التانية سايبة على جنبه، مش متنية على بطنه
        { side:'L', target: lt,
          fingers: U.clone().multiplyScalar(-1).add(F.clone().multiplyScalar(0.15)).normalize(),
          palm: R.clone(),
          curl: 0.3, thumb: 0.25,
          pole: R.clone().multiplyScalar(-1) }];
    },
    palmOnFoot(p){
      p = p || {}; const { F, U, R } = AX();
      const side = p.side || 'R';
      const surf = ANCHOR.foot(side);
      return [{ side,
        target: surf.clone().add(U.clone().multiplyScalar(0.012)).add(F.clone().multiplyScalar(0.005)),
        fingers: F.clone(), palm: U.clone().multiplyScalar(-1),
        probe:{ p: surf.clone(), n: U.clone().multiplyScalar(-1) },
        curl: 0.65, thumb: 0.45, thumbZ: 0.8,
        pole: R.clone().multiplyScalar(side === 'R' ? -1 : 1).add(U.clone().multiplyScalar(-0.8)) }];
    },
    // ==== أوضاع عامة للخطوات الجاية (صلاة، سنن، حركات يومية) ====
    handsOnChest(p){ p = p || {}; const { F, U, R } = AX();
      const c = ANCHOR.chest().add(F.clone().multiplyScalar(p.fwd == null ? 0.11 : p.fwd)).add(U.clone().multiplyScalar(p.up == null ? -0.06 : p.up));
      const g = p.gap == null ? 0.055 : p.gap;
      return [ { side:'L', target: c.clone().add(R.clone().multiplyScalar(-g)), fingers: U.clone(), palm: F.clone().multiplyScalar(-1), curl: 0.5, pole: R.clone().add(U.clone().multiplyScalar(-1)) },
               { side:'R', target: c.clone().add(R.clone().multiplyScalar(g)),  fingers: U.clone(), palm: F.clone().multiplyScalar(-1), curl: 0.5, pole: R.clone().multiplyScalar(-1).add(U.clone().multiplyScalar(-1)) } ]; },
    // إيد تحت الصنبور بباطن لفوق وإيد فوقها بتفرك ضهرها
    handInHand(p){ p = p || {}; const { F, U, R } = AX();
      // المكان هو اللي بيقول الإيد تروح فين (p.at). من غير p.at: قدام الصدر على مسافة متناول اليد.
      const sp = (p.at && typeof p.at.clone === 'function')
        ? p.at.clone()
        : ANCHOR.chest().clone().add(F.clone().multiplyScalar(0.34)).add(U.clone().multiplyScalar(0.08));
      const drop = p.drop == null ? -0.225 : p.drop;
      const slide = p.slide == null ? 0 : p.slide;
      const base = sp.clone().add(U.clone().multiplyScalar(drop)).add(F.clone().multiplyScalar(0.030));
      const lo = base.clone();
      const hi = base.clone().add(U.clone().multiplyScalar(0.030)).add(R.clone().multiplyScalar(slide*0.026));
      return [
        { side:'L', target: lo, fingers: F.clone(), palm: U.clone(), curl: p.curl == null ? 0.26 : p.curl,
          probe:{ p: hi.clone(), n: U.clone() },
          pole: R.clone().add(U.clone().multiplyScalar(-1)) },
        { side:'R', target: hi, fingers: F.clone(), palm: U.clone().multiplyScalar(-1), curl: p.curl == null ? 0.30 : p.curl,
          probe:{ p: lo.clone(), n: U.clone().multiplyScalar(-1) },
          pole: R.clone().multiplyScalar(-1).add(U.clone().multiplyScalar(-1)) }
      ]; },
    palmsUp(p){ p = p || {}; const { F, U, R } = AX();
      const c = ANCHOR.chest().add(F.clone().multiplyScalar(p.fwd == null ? 0.16 : p.fwd)).add(U.clone().multiplyScalar(p.up == null ? -0.10 : p.up));
      const g = p.gap == null ? 0.075 : p.gap;
      return [ { side:'L', target: c.clone().add(R.clone().multiplyScalar(-g)), fingers: F.clone(), palm: U.clone(), curl: 0.25, pole: R.clone().add(U.clone().multiplyScalar(-1)) },
               { side:'R', target: c.clone().add(R.clone().multiplyScalar(g)),  fingers: F.clone(), palm: U.clone(), curl: 0.25, pole: R.clone().multiplyScalar(-1).add(U.clone().multiplyScalar(-1)) } ]; },
    handOnChest(p){ p = p || {}; const { F, U, R } = AX(); const side = p.side || 'R';
      const c = ANCHOR.chest().add(F.clone().multiplyScalar(0.085)).add(R.clone().multiplyScalar(side === 'R' ? 0.055 : -0.055)).add(U.clone().multiplyScalar(-0.03));
      return [{ side, target: c, fingers: U.clone().multiplyScalar(0.4).add(F.clone().multiplyScalar(0.9)).normalize(), palm: F.clone().multiplyScalar(-1), curl: 0.3, pole: R.clone().multiplyScalar(side === 'R' ? -1 : 1).add(U.clone().multiplyScalar(-1)) }]; }
  };
  // ---- طبقة الكليبات: كليب حقيقي أساس، والأوضاع فوقه ----
  // الكليبات اتعملت على هيكل الكبير: نكبّر حركة الحوض بنسبة طول حوض الطفل (0.79) عشان ما يغرقش
  const PELVIS_RATIO = (() => {
    const pv = bn('Bip01_Pelvis'); if (!pv) return 1;
    const y = pv.getWorldPosition(new THREE.Vector3()).y;
    return y > 0.05 ? +(y / 0.8952).toFixed(3) : 1;
  })();
  for (const c of clips){
    for (const tr of c.tracks){
      if (/Pelvis\.position$/.test(tr.name)){
        for (let i = 1; i < tr.values.length; i += 3) tr.values[i] *= PELVIS_RATIO;
      }
    }
  }
  const mixer = new THREE.AnimationMixer(model);
  const ACT = {};
  for (const c of clips) ACT[c.name] = mixer.clipAction(c);
  let base = null, baseName = '';
  function setBase(name, t, freeze, fade){
    const a = ACT[name]; if (!a) return false;
    if (base === a){ if (freeze) { a.paused = true; a.time = t || 0; } return true; }
    a.reset(); a.enabled = true; a.setEffectiveWeight(1); a.play();
    if (freeze) { a.paused = true; a.time = t || 0; } else { a.paused = false; a.time = t || 0; }
    if (base) base.fadeOut(fade == null ? 0.5 : fade);
    a.fadeIn(fade == null ? 0.5 : fade);
    base = a; baseName = name; return true;
  }

  // ---- بيانات الخطوات: كل خطوة = كليب أساس + وضع + معاملات (بيانات، مش كود) ----
  // أي مجموعة خطوات جديدة (صلاة، سنن، حركات يومية) تتضاف هنا كصفوف.
  // أي حاجة المكان عايز يمرّرها للوضع (زي مكان الحوض) تتخزن هنا — الموديول مبيعرفش أثاث المكان
  const STEPEXTRA = {};
  const STEPDEF = {
    hands: { base:'idle_breathe', gesture:'handInHand', loop:true,
      args:(t)=>({ drop:-0.225, slide:Math.sin(t*1.7), curl:0.28 + Math.sin(t*4.2)*0.06 }),
      overlay:{ spx:0.16, chx:0.34, nkx:-0.10, hdx:-0.55, hdy:0.0 } },
    face: { base:'idle_breathe', gesture:'palmOnFace', loop:true,
      args:(t)=>({ side:'R', slide:0.5 + Math.sin(t*1.35)*0.45 }),
      overlay:{ spx:0.04, chx:0.02, nkx:-0.06, hdx:-0.34, hdy:-0.06 } },
    arms: { base:'idle_breathe', gesture:'gripForearm', loop:true,
      args:(t)=>{ const u = (Math.sin(t*0.9)*0.5+0.5); return { hand:'L', t:0.18 + u*0.64, fwd:0.10, down:0.10, across:0.22 }; },
      overlay:{ spx:0.03, spz:0.03, chx:0.02, nkx:-0.06, hdy:-0.18, hdx:-0.38 } },
    head: { base:'idle_breathe', gesture:'palmOnCrown', loop:true,
      args:(t)=>({ side:'R', slide:0.5 + Math.sin(t*1.1)*0.45 }),
      overlay:{ spx:0.02, nkx:-0.04, hdx:-0.22, hdy:-0.05 } },
    ears: { base:'idle_breathe', gesture:'fingersInEars', loop:true,
      args:(t)=>({ wob:Math.sin(t*3.4)*0.004 }),
      overlay:{ spx:0.01, nkx:-0.02, hdx:-0.10 } },
    // ٦ الرجلين: قرفصاء حقيقية — الحوض ينزل والقدمان ثابتين على الأرض والجذع ينثني فوق القدم
    feet: { base:'idle_breathe', gesture:'holdOverFoot', loop:true,
      args:(t)=>({ side:'R' }),
      // واقف على رجله الشمال — اليمين مرفوعة قدامه: الفخذ لفوق شوية والركبة بتتنى والساق بتتدلى
      legPose:{ side:'R', hip:[0, 0.75, 0.40], knee:[0, 0.40, 0], ankle:[0, 0, 0] },
      lookAt:'foot',
      overlay:{ spx:0.10, chx:0.06, nkx:-0.06, hdx:-0.10, hdy:0.02 } },
    rest: { base:'idle_breathe', gesture:null, overlay:{} }
  };
  let cur = 'rest', lastSpecs = [], lastMeasure = {}, LEGERR = null;

  function applyOverlay(def){
    const o = def.overlay || {};
    // ملاحظة مهمة: إشارة ميل الراس (hdx) في الأوضاع دي معكوسة — القيمة الموجبة ترفع الراس لفوق
    // ومش بتنزّله. أي وضع من ٢ لـ ٦ عايز يبص على إيده لازم hdx بالسالب (زي خطوة ١: -0.55).
    const put = (name, x, y, z) => { const b = bn(name); if (!b || (!x && !y && !z)) return;
      b.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(x||0, y||0, z||0))); };
    put('Bip01_Spine1', o.spx, 0, o.spz);
    put('Bip01_Spine2', o.chx, 0, o.chz);
    put('Bip01_Neck', o.nkx, o.nky, 0);
    put('Bip01_Head', o.hdx, o.hdy, o.hdz);
    if (def.lift){
      const th = bn(S(def.lift.side) + 'Thigh'), ca = bn(S(def.lift.side) + 'Calf'), ft = bn(S(def.lift.side) + 'Foot');
      const q = (x) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, 0, 0));
      if (th) th.quaternion.multiply(q(def.lift.thigh));
      if (ca) ca.quaternion.multiply(q(def.lift.calf));
      if (ft) ft.quaternion.multiply(q(def.lift.foot));
    }
  }

  function setStep(key){
    const def = STEPDEF[key] || STEPDEF.rest;
    cur = key;
    const fz = def.freezeAt != null;
    setBase(def.base || 'idle_breathe', fz ? def.freezeAt : 0, fz, 0.55);
    mixer.update(0.001); kid.updateMatrixWorld(true);
    for (const sd of ['L','R']){ const f = bn(S(sd) + 'Foot'); FOOTHOME[sd] = f ? f.getWorldPosition(new THREE.Vector3()) : null; }
    if (def.gesture) {
      // نرتّب الوضع على طول عشان أول فريم مايبقاش في الهوا
      for (let i = 0; i < 6; i++) update(1/60, i/60);
    }
  }

  let clock = 0;
  function update(dt, tOverride){
    clock += dt;
    const t = tOverride == null ? clock : tOverride;
    mixer.update(dt);
    kid.updateMatrixWorld(true);
    const def = STEPDEF[cur] || STEPDEF.rest;
    applyOverlay(def);
    kid.updateMatrixWorld(true);
    if (def.hipsDrop){
      kid.position.y = KIDHOME.y + def.hipsDrop; kid.updateMatrixWorld(true);
      for (const sd of ['L','R']) if (FOOTHOME[sd]){ const p = FOOTHOME[sd].clone(); p.y = KIDHOME.y + 0.03; solveLegTo(sd, p); }
      kid.updateMatrixWorld(true);
    }
    if (def.legIK){
      const L2 = def.legIK;
      let tgt = (typeof L2.at === 'function') ? L2.at() : null;
      if (!tgt){
        const sh = HANDS[L2.side].upper.getWorldPosition(new THREE.Vector3());
        const F = worldAxis(V(0,0,1)), U = worldAxis(V(0,1,0)), R = worldAxis(V(-1,0,0));
        tgt = sh.clone().add(F.clone().multiplyScalar(L2.fwd == null ? 0.20 : L2.fwd))
          .add(U.clone().multiplyScalar(-(L2.down == null ? 0.32 : L2.down)))
          .add(R.clone().multiplyScalar(L2.sideOff == null ? -0.05 : L2.sideOff));
      }
      LEGERR = solveLegTo(L2.side, tgt);
      kid.updateMatrixWorld(true);
    }
    if (def.legPose){                       // وضع الرجل بزوايا المفاصل — من غير IK
      const LP = def.legPose;
      const TN = (typeof window !== 'undefined' && window.__legTune && window.__legTune.side === LP.side) ? window.__legTune : LP;
      const setJ = (nm, r) => {
        if (!r) return; const bo = bn(nm); if (!bo) return;
        if (!bo.userData.restQ) bo.userData.restQ = bo.quaternion.clone();
        bo.quaternion.copy(bo.userData.restQ).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0], r[1], r[2], 'XYZ')));
      };
      setJ(S(LP.side) + 'Thigh', TN.hip); setJ(S(LP.side) + 'Calf', TN.knee); setJ(S(LP.side) + 'Foot', TN.ankle);
      kid.updateMatrixWorld(true);
    }
    lastSpecs = [];
    if (def.gesture && GESTURES[def.gesture]){
      const args = Object.assign({}, (typeof def.args === 'function') ? def.args(t) : (def.args || {}), STEPEXTRA[cur] || {});
      const specs = GESTURES[def.gesture](args);
      for (const sp of specs){
        if (sp.extra) continue;
        solveHand(sp);
        if (sp.tip){                       // صباع في الودن: نكمّل بالصباعة نفسها
          const h = HANDS[sp.side], chain = [bn(S(sp.side)+'Finger'+sp.tip.finger), bn(S(sp.side)+'Finger'+sp.tip.finger+'1'), bn(S(sp.side)+'Finger'+sp.tip.finger+'2')].filter(Boolean);
          const tipObj = TIPS[sp.side][sp.tip.finger];
          if (chain.length === 3 && tipObj) ccd(chain, tipObj, sp.tip.at, 8);
        }
        lastSpecs.push(sp);
      }
    }
    // الراس يتبع الإيدين في كل خطوة — مكان واحد هنا، مش إعداد لكل خطوة
    if (def.gesture && def.look !== false && HANDS.L && HANDS.R){
      const l = HANDS.L.hand.getWorldPosition(new THREE.Vector3());
      const r = HANDS.R.hand.getWorldPosition(new THREE.Vector3());
      let mid = l.add(r).multiplyScalar(0.5);
      // خطوة القدم: يبص على القدم اللي بيغسلها، مش على نص الطريق بين إيديه
      if (def.lookAt === 'foot'){ const fb = bn('Bip01_R_Foot'); if (fb) mid = fb.getWorldPosition(new THREE.Vector3()); }
      const head = bn('Bip01_Head');
      if (head){
        const local = head.worldToLocal(mid.clone());
        const yawRaw = Math.atan2(local.x, Math.abs(local.z) < 1e-4 ? 1e-4 : local.z);
        const pitchRaw = Math.atan2(-local.y, Math.hypot(local.x, local.z));
        const clamp = (v, a) => Math.max(-a, Math.min(a, v));
        const yaw = clamp(yawRaw, 0.85), pitch = clamp(pitchRaw, 0.55);   // الراس ما تطلعش للسقف ولا تدخل في الصدر
        head.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-pitch*0.8, yaw*0.8, 0, 'YXZ')));
      }
    }
    kid.updateMatrixWorld(true);
    return lastSpecs;
  }

  // ---- القياس: المسافة من الكف للسطح واتجاهه ----
  function measure(){
    const out = {};
    const palmW = (s) => { const h = HANDS[s]; const p = h.hand.getWorldPosition(new THREE.Vector3());
      const u = h.u.clone().applyQuaternion(h.hand.getWorldQuaternion(Q()));
      return { c: p.add(u.multiplyScalar(h.half)), u, w: h.w.clone().applyQuaternion(h.hand.getWorldQuaternion(Q())) }; };
    for (const sp of lastSpecs){
      const s = sp.side, pw = palmW(s);
      const r = { reach: REACH[s] ? +REACH[s].over.toFixed(3) : null };
      const pr = sp.probe ? val(sp.probe) : null;
      if (pr){
        r.gapMm = +((pw.c.distanceTo(pr.p) - 0.009) * 1000).toFixed(1);
        r.facing = +pw.w.dot(pr.n.clone().normalize()).toFixed(2);
      }
      if (sp.tip){
        const tw = tipWorld(s, sp.tip.finger);
        r.tipMm = tw ? +(tw.distanceTo(sp.tip.at) * 1000).toFixed(1) : null;
      }
      out[s] = r;
    }
    if (lastSpecs.length === 2 && cur === 'hands'){
      const a = palmW('L'), b = palmW('R');
      out.palmsApartMm = +((a.c.distanceTo(b.c) - 0.018) * 1000).toFixed(1);
    }
    out.legErr = LEGERR == null ? null : +LEGERR.toFixed(3);
    lastMeasure = out;
    return out;
  }

  function setStepArgs(key, extra){ STEPEXTRA[key] = Object.assign({}, STEPEXTRA[key] || {}, extra || {}); }
  function handsWorld(){
    const out = {};
    for (const sd of ['L','R']){
      const h = HANDS && HANDS[sd] && HANDS[sd].hand;
      out[sd] = h ? h.getWorldPosition(new THREE.Vector3()) : null;
    }
    out.mid = (out.L && out.R) ? out.L.clone().add(out.R).multiplyScalar(0.5) : (out.L || out.R);
    return out;
  }
  return { vars, PELVIS_RATIO, mixer, ACT, setStep, setStepArgs, handsWorld, setBase, update, measure, GESTURES, STEPDEF, HANDS, TIPS, tipWorld, get specs(){ return lastSpecs; },
    ANCHOR, REACH, bones:B, meshes, get step(){ return cur; }, get base(){ return baseName; } };
}
