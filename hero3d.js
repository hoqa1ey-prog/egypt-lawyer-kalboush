/* مشهد ثلاثي الأبعاد حقيقي في الواجهة: رزمة أوراق قانونية مؤرخة. يعمل فقط على الشاشات الكبيرة،
   ويسقط بهدوء إلى نسخة CSS ثابتة إذا لم يدعم المتصفح WebGL أو طلب المستخدم تقليل الحركة. */
(async function () {
  var cv = document.querySelector("[data-scene]");
  if (!cv) return;
  if (!window.matchMedia("(min-width: 761px)").matches) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var THREE;
  try { THREE = await import("https://cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js"); }
  catch (e) { return; }

  var host = cv.parentElement;
  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
  } catch (e) { return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0, 7.1);

  scene.add(new THREE.AmbientLight(0xffffff, 1.05));
  var key = new THREE.DirectionalLight(0xfff3e0, 1.15);
  key.position.set(3, 5, 6);
  scene.add(key);
  var rim = new THREE.DirectionalLight(0x8a2b1c, 0.55);
  rim.position.set(-5, -2, 2);
  scene.add(rim);

  var group = new THREE.Group();
  scene.add(group);

  function sheetTexture(kind) {
    var c = document.createElement("canvas");
    c.width = 620; c.height = 820;
    var x = c.getContext("2d");
    x.fillStyle = "#FBF6E8"; x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = "#EFE7D6"; x.fillRect(0, 0, c.width, 14);
    x.strokeStyle = "#DCD2BE"; x.lineWidth = 2; x.strokeRect(1, 1, c.width - 2, c.height - 2);
    x.direction = "rtl";
    x.textAlign = "right";
    x.fillStyle = "#8A2B1C";
    x.font = "600 26px 'IBM Plex Sans Arabic', Tahoma, sans-serif";
    x.fillText(kind === "law" ? "رف التشريعات" : "رف أحكام النقض", c.width - 46, 92);
    x.fillStyle = "#14120F";
    x.font = "700 46px Amiri, 'Times New Roman', serif";
    var lines = kind === "law"
      ? ["قانون ١٦٤ لسنة ٢٠٢٥", "إيجار الأماكن"]
      : ["الطعن ٤٧٦٤ لسنة ٩٦ ق", "الصلح في الشيك"];
    lines.forEach(function (t, i) { x.fillText(t, c.width - 46, 168 + i * 62); });
    x.fillStyle = "#C6B79C";
    for (var i = 0; i < 11; i++) x.fillRect(60, 300 + i * 34, c.width - 120 - (i % 3) * 60, 7);
    x.strokeStyle = "#8A2B1C"; x.lineWidth = 3;
    x.beginPath(); x.arc(c.width - 130, c.height - 130, 62, 0, Math.PI * 2); x.stroke();
    x.fillStyle = "#8A2B1C";
    x.font = "600 22px 'IBM Plex Sans Arabic', Tahoma, sans-serif";
    x.textAlign = "center";
    x.fillText(kind === "law" ? "٢٠٢٥" : "٢٠٢٦", c.width - 130, c.height - 122);
    var tex = new THREE.CanvasTexture(c);
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return tex;
  }

  var geo = new THREE.PlaneGeometry(3.05, 4.05);
  var defs = [
    { tex: sheetTexture("ruling"), rot: -0.10, x: -0.10, y: -0.20, z: 0.00 },
    { tex: null, rot: -0.05, x: -0.05, y: -0.10, z: 0.07 },
    { tex: null, rot: 0.01, x: 0.00, y: 0.00, z: 0.14 },
    { tex: null, rot: 0.06, x: 0.05, y: 0.10, z: 0.21 },
    { tex: sheetTexture("law"), rot: 0.11, x: 0.10, y: 0.20, z: 0.28 }
  ];
  var edgeMat = new THREE.LineBasicMaterial({ color: 0x8a2b1c, transparent: true, opacity: 0.5 });
  defs.forEach(function (d, i) {
    var mat = new THREE.MeshStandardMaterial({
      map: d.tex || null,
      color: d.tex ? 0xffffff : 0xefe6d4,
      roughness: 0.94, metalness: 0.0
    });
    var m = new THREE.Mesh(geo, mat);
    m.position.set(d.x, d.y, d.z);
    m.rotation.z = d.rot;
    group.add(m);
    var edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat);
    edges.position.copy(m.position); edges.rotation.copy(m.rotation);
    group.add(edges);
  });

  group.rotation.set(-0.13, 0.36, 0.0);

  var target = { x: 0.36, y: -0.13 };
  function onMove(e) {
    var r = host.getBoundingClientRect();
    var px = (e.clientX - r.left) / r.width - 0.5;
    var py = (e.clientY - r.top) / r.height - 0.5;
    target.x = 0.36 - px * 0.45;
    target.y = -0.13 - py * 0.3;
  }
  host.addEventListener("pointermove", onMove);
  host.addEventListener("pointerleave", function () { target.x = 0.36; target.y = -0.13; });

  function resize() {
    var w = host.clientWidth || 420, h = cv.clientHeight || 340;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener("resize", resize);

  var raf = null, t0 = performance.now();
  function loop(now) {
    raf = requestAnimationFrame(loop);
    var t = (now - t0) / 1000;
    group.rotation.y += (target.x + Math.sin(t * 0.5) * 0.06 - group.rotation.y) * 0.06;
    group.rotation.x += (target.y + Math.sin(t * 0.37) * 0.03 - group.rotation.x) * 0.06;
    group.position.y = Math.sin(t * 0.6) * 0.06;
    renderer.render(scene, camera);
  }
  document.body.classList.add("has3d");
  raf = requestAnimationFrame(loop);
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { if (raf) { cancelAnimationFrame(raf); raf = null; } }
    else if (!raf) { raf = requestAnimationFrame(loop); }
  });
})();
