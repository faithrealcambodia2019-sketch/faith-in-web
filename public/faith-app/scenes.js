/*
 * Faith App picture engine for the web.
 *
 * A line-by-line port of the iPhone app's SwiftUI picture code:
 *   SceneEngine.swift  (SceneView, ScenePaint, ItemPaint): storybook / Bible scene pictures
 *   Stories.swift      (StoryScene, ScenePainter): the 12 hand-drawn Bible story pictures
 *   SceneNames.swift   (SceneNames.shown): English names for the name tags
 * Same 400 x 300 drawing space, coordinates, colours, gradients, draw order and t-based motion.
 * Plain browser JavaScript, no libraries, no image files.
 *
 * API (window.FaithScenes):
 *   render(canvas, spec, {t = 2, names = true, lang = "km"})  draws one frame now (synchronously).
 *       Returns a Promise that resolves after the final drawing: if the Khmer name-tag font is not
 *       loaded yet, the frame is drawn at once with a fallback font and drawn again when it loads.
 *   attach(canvas, spec, opts) -> stop()   animates at about 30 fps while the canvas is on screen.
 *   renderStory(canvas, key, opts) / attachStory(canvas, key, opts)   the 12 BibleStory pictures.
 *   draw(ctx, width, height, spec, opts) / drawStory(ctx, width, height, key, opts)   low level.
 */
(function () {
  "use strict";

  var PI = Math.PI, DEG = PI / 180;

  // MARK: - Colour, noise, maths

  /** rgb(0xRRGGBB, alpha) -> [r, g, b, a] (SwiftUI Color(red:green:blue:).opacity(a)). */
  function rgb(v, a) { return [(v >>> 16) & 255, (v >>> 8) & 255, v & 255, a === undefined ? 1 : a]; }
  /** Color.opacity(x): multiplies the alpha. */
  function op(c, a) { return [c[0], c[1], c[2], c[3] * a]; }
  function css(c) { return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + c[3] + ")"; }
  var WHITE = [255, 255, 255, 1], BLACK = [0, 0, 0, 1];

  /** Swift's Double.rounded() (to nearest, ties away from zero). */
  function sround(x) { return x < 0 ? -Math.round(-x) : Math.round(x); }

  /** Blends two hex colours (SceneEngine.mixHex). */
  function mixHex(a, b, f) {
    function out(x, y) { return Math.max(0, Math.min(255, sround(x + (y - x) * f))); }
    return ((out((a >>> 16) & 255, (b >>> 16) & 255) << 16) | (out((a >>> 8) & 255, (b >>> 8) & 255) << 8) | out(a & 255, b & 255)) >>> 0;
  }

  /** noise / rnd: sin(Double(i * 127 + salt * 311)) * 43758.5453, fractional part. */
  function noise(i, salt) {
    var v = Math.sin(i * 127 + salt * 311) * 43758.5453;
    return v - Math.floor(v);
  }

  function clamp(v, lo, hi) { return Math.min(Math.max(v, lo), hi); }

  /** m * [a b c d e f] (post-multiply, like GraphicsContext.translateBy/scaleBy/rotate). */
  function mul(m, a, b, c, d, e, f) {
    return [m[0] * a + m[2] * b, m[1] * a + m[3] * b, m[0] * c + m[2] * d, m[1] * c + m[3] * d,
      m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]];
  }

  // MARK: - Paths (SwiftUI Path -> Path2D)

  function P() { return new Path2D(); }
  /** addQuadCurve(to: (x, y), control: (cx, cy)) */
  function Q(p, x, y, cx, cy) { p.quadraticCurveTo(cx, cy, x, y); }
  /** addCurve(to: (x, y), control1: (ax, ay), control2: (bx, by)) */
  function CB3(p, x, y, ax, ay, bx, by) { p.bezierCurveTo(ax, ay, bx, by, x, y); }
  /** addArc(center:radius:startAngle:endAngle:clockwise:) in degrees. SwiftUI clockwise == canvas anticlockwise. */
  function ARC(p, cx, cy, r, a0, a1, clockwise) { p.arc(cx, cy, r, a0 * DEG, a1 * DEG, !!clockwise); }

  /** Path(ellipseIn: CGRect) / addEllipse(in:): starts at the right, same direction as CoreGraphics. */
  function addEllipse(p, x, y, w, h) {
    var rx = Math.abs(w) / 2, ry = Math.abs(h) / 2, cx = x + w / 2, cy = y + h / 2;
    p.moveTo(cx + rx, cy);
    p.ellipse(cx, cy, rx, ry, 0, 0, 2 * PI);
    p.closePath();
  }
  function ellipsePath(x, y, w, h) { var p = P(); addEllipse(p, x, y, w, h); return p; }
  function rectPath(x, y, w, h) { var p = P(); p.rect(x, y, w, h); return p; }
  function polyPath(pts) {
    var p = P();
    p.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) p.lineTo(pts[i][0], pts[i][1]);
    p.closePath();
    return p;
  }

  // SwiftUI's default rounded rectangle is the continuous ("squircle") corner. These are the curve
  // constants it uses (checked against Path(roundedRect:cornerRadius:) element dumps), including the
  // way it shortens the corner when a side is too short for the full 1.5287 r run.
  var KA = 1.52866483, KB = 1.08849323, KC = 0.86840689, KD1 = 0.63149399, KD2 = 0.07491100, KE1 = 0.37282401, KE2 = 0.16905899;
  function cornerRun(L, r) {
    var q = L / r;
    if (q >= KA) return [KA * r, KB * r, KC * r];
    var u = Math.max(0, (q - 1) / (KA - 1));
    return [L, (0.96 + u * (KB - 0.96)) * r, (0.82 + u * (KC - 0.82)) * r];
  }
  function addRoundedRect(p, x, y, w, h, r) {
    if (w < 0) { x += w; w = -w; }
    if (h < 0) { y += h; h = -h; }
    r = Math.min(r, w / 2, h / 2);
    if (!(r > 0)) { p.rect(x, y, w, h); return; }
    var X0 = x, Y0 = y, X1 = x + w, Y1 = y + h;
    var v = cornerRun(h / 2, r), z = cornerRun(w / 2, r);
    var dA = KD1 * r, dB = KD2 * r, eA = KE1 * r, eB = KE2 * r;
    p.moveTo(X1, Y0 + h / 2);
    p.lineTo(X1, Y1 - v[0]);
    p.bezierCurveTo(X1, Y1 - v[1], X1, Y1 - v[2], X1 - dB, Y1 - dA);
    p.bezierCurveTo(X1 - eB, Y1 - eA, X1 - eA, Y1 - eB, X1 - dA, Y1 - dB);
    p.bezierCurveTo(X1 - z[2], Y1, X1 - z[1], Y1, X1 - z[0], Y1);
    p.lineTo(X0 + z[0], Y1);
    p.bezierCurveTo(X0 + z[1], Y1, X0 + z[2], Y1, X0 + dA, Y1 - dB);
    p.bezierCurveTo(X0 + eA, Y1 - eB, X0 + eB, Y1 - eA, X0 + dB, Y1 - dA);
    p.bezierCurveTo(X0, Y1 - v[2], X0, Y1 - v[1], X0, Y1 - v[0]);
    p.lineTo(X0, Y0 + v[0]);
    p.bezierCurveTo(X0, Y0 + v[1], X0, Y0 + v[2], X0 + dB, Y0 + dA);
    p.bezierCurveTo(X0 + eB, Y0 + eA, X0 + eA, Y0 + eB, X0 + dA, Y0 + dB);
    p.bezierCurveTo(X0 + z[2], Y0, X0 + z[1], Y0, X0 + z[0], Y0);
    p.lineTo(X1 - z[0], Y0);
    p.bezierCurveTo(X1 - z[1], Y0, X1 - z[2], Y0, X1 - dA, Y0 + dB);
    p.bezierCurveTo(X1 - eA, Y0 + eB, X1 - eB, Y0 + eA, X1 - dB, Y0 + dA);
    p.bezierCurveTo(X1, Y0 + v[2], X1, Y0 + v[1], X1, Y0 + v[0]);
    p.closePath();
  }
  function rrPath(x, y, w, h, r) { var p = P(); addRoundedRect(p, x, y, w, h, r); return p; }

  /** path(pts).trimmedPath(from: 0, to: f) for a closed polygon: an open polyline along its outline. */
  function trimmedPolygon(pts, f) {
    var segs = [], total = 0, i;
    for (i = 0; i < pts.length; i++) {
      var a = pts[i], b = pts[(i + 1) % pts.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      segs.push([a, b, l]);
      total += l;
    }
    var rem = total * f, p = P();
    p.moveTo(pts[0][0], pts[0][1]);
    for (i = 0; i < segs.length; i++) {
      var s = segs[i];
      if (rem >= s[2]) { p.lineTo(s[1][0], s[1][1]); rem -= s[2]; continue; }
      var k = s[2] > 0 ? rem / s[2] : 0;
      p.lineTo(s[0][0] + (s[1][0] - s[0][0]) * k, s[0][1] + (s[1][1] - s[0][1]) * k);
      break;
    }
    return p;
  }

  // MARK: - Graphics context (a value-type GraphicsContext: transform + clips)

  function G(ctx, m, clips) { this.ctx = ctx; this.m = m; this.clips = clips; }
  G.prototype.translate = function (x, y) { return new G(this.ctx, mul(this.m, 1, 0, 0, 1, x, y), this.clips); };
  G.prototype.scale = function (sx, sy) { return new G(this.ctx, mul(this.m, sx, 0, 0, sy, 0, 0), this.clips); };
  G.prototype.rotate = function (rad) {
    var c = Math.cos(rad), s = Math.sin(rad);
    return new G(this.ctx, mul(this.m, c, s, -s, c, 0, 0), this.clips);
  };
  G.prototype.clip = function (p, inverse) {
    return new G(this.ctx, this.m, this.clips.concat([{ m: this.m, p: p, inv: !!inverse }]));
  };
  G.prototype.begin = function () {
    var ctx = this.ctx, m = this.m;
    if (this.clips.length) {
      ctx.save();
      for (var i = 0; i < this.clips.length; i++) {
        var k = this.clips[i], km = k.m;
        ctx.setTransform(km[0], km[1], km[2], km[3], km[4], km[5]);
        if (k.inv) {
          var q = P();
          q.rect(-1e5, -1e5, 2e5, 2e5);
          q.addPath(k.p);
          ctx.clip(q, "evenodd");
        } else {
          ctx.clip(k.p);
        }
      }
    }
    ctx.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]);
    return ctx;
  };
  G.prototype.end = function () { if (this.clips.length) this.ctx.restore(); };
  G.prototype.fill = function (p, col) {
    var ctx = this.begin();
    ctx.fillStyle = css(col);
    ctx.fill(p);
    this.end();
  };
  function addStops(gr, cols) {
    var n = cols.length;
    for (var i = 0; i < n; i++) gr.addColorStop(n === 1 ? 0 : i / (n - 1), css(cols[i]));
  }
  G.prototype.fillLinear = function (p, cols, x0, y0, x1, y1) {
    var ctx = this.begin();
    var gr = ctx.createLinearGradient(x0, y0, x1, y1);
    addStops(gr, cols);
    ctx.fillStyle = gr;
    ctx.fill(p);
    this.end();
  };
  G.prototype.fillRadial = function (p, cols, cx, cy, r) {
    var ctx = this.begin();
    var gr = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    addStops(gr, cols);
    ctx.fillStyle = gr;
    ctx.fill(p);
    this.end();
  };
  /** stroke(path, color, lineWidth, cap, join, dash, dashPhase). Defaults: butt cap, miter join (StrokeStyle). */
  G.prototype.stroke = function (p, col, w, cap, join, dash, phase) {
    var ctx = this.begin();
    ctx.strokeStyle = css(col);
    ctx.lineWidth = w;
    ctx.lineCap = cap || "butt";
    ctx.lineJoin = join || "miter";
    ctx.miterLimit = 10;
    if (dash) { ctx.setLineDash(dash); ctx.lineDashOffset = phase || 0; }
    ctx.stroke(p);
    if (dash) ctx.setLineDash([]);
    this.end();
  };

  // MARK: - Name tags (SceneNames.shown, app font)

  var ENGLISH_NAMES = {"ព្រះយេស៊ូវ":"Jesus","ពេត្រុស":"Peter","ម៉ូសេ":"Moses","ម៉ារា":"Mary","យ៉ូសែប":"Joseph","ប៉ុល":"Paul","សូល":"Saul","ដាវីឌ":"David","អ័ប្រាហាំ":"Abraham","យ៉ាកុប":"Jacob","អេលីយ៉ា":"Elijah","យ៉ូហាន":"John","ផារ៉ោន":"Pharaoh","អើរ៉ុន":"Aaron","យ៉ូស្វេ":"Joshua","អេលីសេ":"Elisha","អ៊ីសាក":"Isaac","អេលី":"Eli","សាំយូអែល":"Samuel","អ័ហាប់":"Ahab","ដានីយ៉ែល":"Daniel","នេប៊ូក្នេសា":"Nebuchadnezzar","អ័ដាម":"Adam","អេវ៉ា":"Eve","អាប់រ៉ាម":"Abram","សូឡូម៉ូន":"Solomon","សាឡូម៉ូន":"Solomon","ស៊ីម៉ូន":"Simon","យូដាស":"Judas","ស៊ីឡាស":"Silas","សារ៉ាយ":"Sarai","ឡុត":"Lot","សារ៉ា":"Sarah","រេបិកា":"Rebekah","ឡាបាន់":"Laban","អេសាវ":"Esau","យូដា":"Judah","រ៉ាហាប":"Rahab","អ៊ីសាយ":"Jesse","យ៉ូអាប់":"Joab","ណាថាន":"Nathan","យេសិបិល":"Jezebel","ណាម៉ាន់":"Naaman","ហេសេគា":"Hezekiah","អេសាយ":"Isaiah","សេដេគា":"Zedekiah","យេរេមា":"Jeremiah","អេសេគាល":"Ezekiel","សាការី":"Zechariah","អេលីសាបិត":"Elizabeth","កាព្រីយ៉ែល":"Gabriel","ហេរ៉ូឌ":"Herod","អនទ្រេ":"Andrew","ម៉ាថា":"Martha","ឡាសារ":"Lazarus","ស្ទេផាន":"Stephen","ភីលីព":"Philip","បាណាបាស":"Barnabas","កាអ៊ីន":"Cain","អេបិល":"Abel","ណូអេ":"Noah","ហាកា":"Hagar","អ៊ីសម៉ាអែល":"Ishmael","រ៉ាជែល":"Rachel","លេអា":"Leah","រូបេន":"Reuben","ប៉ូទីផា":"Potiphar","បេនយ៉ាមីន":"Benjamin","ស៊ីម្មាន":"Simeon","បុត្រីផារ៉ោន":"Pharaoh’s daughter","ម៉ារាម":"Miriam","បេតសាលាល":"Bezalel","អូហូលីអាប់":"Oholiab","កាលែប":"Caleb","បាឡាក":"Balak","បាឡាម":"Balaam","ស៊ីសេរ៉ា":"Sisera","ដេបូរ៉ា":"Deborah","បារ៉ាក":"Barak","យ៉ាអែល":"Jael","គេឌាន":"Gideon","សាំសុន":"Samson","ដេលីឡា":"Delilah","ណាអូមី":"Naomi","នាងរស់":"Ruth","បូអូស":"Boaz","ហាណា":"Hannah","ពេនីណា":"Peninnah","កូលីយ៉ាត់":"Goliath","កូលីយ៉ាត":"Goliath","យ៉ូណាថាន":"Jonathan","ស៊ីបា":"Ziba","មភីបូសែត":"Mephibosheth","អ៊ូរីយ៉ា":"Uriah","បាតសេបា":"Bathsheba","អាប់សាឡុម":"Absalom","អាប់សាឡំម":"Absalom","ហ៊ីរ៉ាម":"Hiram","ម្ចាស់ក្សត្រីសេបា":"Queen of Sheba","រេហូបោម":"Rehoboam","យេរ៉ូបោម":"Jeroboam","ណាបោត":"Naboth","កេហាស៊ី":"Gehazi","អ័ថាលា":"Athaliah","យ៉ូអាស":"Joash","យេហូយ៉ាដា":"Jehoiada","យ៉ូសៀស":"Josiah","ហ៊ីលគីយ៉ា":"Hilkiah","យេហូយ៉ាគីន":"Jehoiachin","យេហូយ៉ាគីម":"Jehoiakim","អេបេឌមេលេក":"Ebed-melech","សាដ្រាក់":"Shadrach","មែសាក់":"Meshach","បេលសាសារ":"Belshazzar","ដារីយុស":"Darius","យ៉ូណាស":"Jonah","នេហេមា":"Nehemiah","សានបាឡាត":"Sanballat","អេសធើរ":"Esther","ម៉ាដេកាយ":"Mordecai","ហាម៉ាន់":"Haman","យ៉ូប":"Job","នីកូដេម":"Nicodemus","យ៉ៃរ៉ុស":"Jairus","បារទីមេ":"Bartimaeus","សាខេ":"Zacchaeus","កៃផា":"Caiaphas","ពីឡាត់":"Pilate","ក្លេវប៉ាស":"Cleopas","ថូម៉ាស":"Thomas","អាណានាស":"Ananias","តាប៊ីថា":"Tabitha","កូនេលាស":"Cornelius","រ៉ូដា":"Rhoda","លីឌា":"Lydia","ដេនីស":"Dionysius","ដាម៉ារីស":"Damaris","អ័គីឡា":"Aquila","ព្រីស៊ីល":"Priscilla","អប៉ូឡូស":"Apollos","អ៊ីយូទីកុស":"Eutychus","ក្មួយប៉ុល":"Paul’s nephew","ពូព្លាស":"Publius","កូរេ":"Korah","មីកាល":"Michal","យេសួរ":"Joshua","សូរ៉ូបាបិល":"Zerubbabel","បារូក":"Baruch","ហូសេ":"Hosea","កូមើរ":"Gomer","យ៉ូអែល":"Joel","អេម៉ុស":"Amos","អូបាឌា":"Obadiah","ណាហ៊ុម":"Nahum","ហាបាគុក":"Habakkuk","សេផានា":"Zephaniah","ម៉ាឡាគី":"Malachi","ម៉ាកុស":"Mark","ធីម៉ូថេ":"Timothy","អេប៉ាប្រាស":"Epaphras","ទីតុស":"Titus","អូនេស៊ីម":"Onesimus","ភីលេម៉ូន":"Philemon","កៃយុស":"Gaius","យេហ៊ូវ":"Jehu","សាសន៍សាម៉ារី":"Samaritan","លេវី":"Levite","សង្ឃ":"Priest","អ្នកច្បាប់":"Lawyer","បុរសរងរបួស":"Injured man","អ្នកសាបព្រោះ":"Sower","អ្នកគង្វាល":"Shepherd","ឪពុក":"Father","កូនពៅ":"Younger son","កូនច្បង":"Older son","បុរសខ្វាក់":"Blind man","បុរសនោះ":"The man","ស្ត្រីនោះ":"The woman","ក្មេងប្រុស":"Boy","ល្ងង់":"Foolish","មានប្រាជ្ញា":"Wise","កូនកំលោះ":"Bridegroom","ចៅហ្វាយ":"Master","ស្ត្រីមេម៉ាយ":"Widow","មន្ត្រី":"Official","មេទ័ព":"Commander"};

  function shownName(n, lang) {
    return lang === "en" && Object.prototype.hasOwnProperty.call(ENGLISH_NAMES, n) ? ENGLISH_NAMES[n] : n;
  }

  // The app's tag font: SF Pro semibold 10 pt with Koh Santepheap Bold for Khmer letters.
  var KHMER_FAMILY = "FaithScenes Khmer";
  var KHMER_RANGE = "U+1780-17FF, U+19E0-19FF, U+200B-200D, U+25CC";
  var TAG_FONT = '600 10px "' + KHMER_FAMILY + '", -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
  // Tag text box as the app measures it: 12 pt tall (SF Pro's 11.93 pt line, rounded to the 2x pixel grid)
  // for Khmer and English alike, with the baseline 9.64 pt below the top of the box (measured on app renders).
  var TAG_TEXT_HEIGHT = 12, TAG_BASELINE = 9.64;

  var scriptSrc = (document.currentScript && document.currentScript.src) || "";
  var FONT_URL = scriptSrc ? new URL("fonts/KohSantepheap-Bold.ttf", scriptSrc).href : "/faith-app/fonts/KohSantepheap-Bold.ttf";
  var fontReady = false, fontPromise = null;
  function ensureFont() {
    if (fontPromise) return fontPromise;
    if (typeof FontFace === "undefined" || !document.fonts) { fontReady = true; fontPromise = Promise.resolve(); return fontPromise; }
    try {
      var face = new FontFace(KHMER_FAMILY, "url(" + JSON.stringify(FONT_URL) + ")", { weight: "100 1000", unicodeRange: KHMER_RANGE });
      document.fonts.add(face);
      fontPromise = face.load().then(function () { fontReady = true; }, function () { fontReady = true; });
    } catch (e) {
      fontReady = true;
      fontPromise = Promise.resolve();
    }
    return fontPromise;
  }

  // MARK: - Scene data (SceneSpec / SceneItem)

  function normalize(spec) {
    spec = spec || {};
    if (spec.__faithScene) return spec;
    var items = (spec.items || []).map(function (it) {
      return {
        k: String(it.k), x: it.x != null ? +it.x : 0.5, y: it.y != null ? +it.y : null, s: it.s != null ? +it.s : null,
        flip: it.flip != null ? !!it.flip : null, n: it.n != null ? String(it.n) : null, c: it.c != null ? String(it.c) : null,
        p: it.p != null ? String(it.p) : null,
      };
    });
    var out = { bg: spec.bg != null ? String(spec.bg) : "hills", time: spec.time != null ? String(spec.time) : "day", fx: spec.fx || [], items: items };
    Object.defineProperty(out, "__faithScene", { value: true });
    return out;
  }

  // MARK: - Palette

  var ROBE_COLORS = {
    red: 0xC0453A, blue: 0x3E6DB5, green: 0x4E8F4A, brown: 0x8B5E3C, purple: 0x7A3E8E,
    white: 0xEDE8DC, gold: 0xD9A43A, grey: 0x8A8D93, gray: 0x8A8D93, orange: 0xD9792E,
    pink: 0xD97A9A, black: 0x3A3A40,
  };
  var SKIN_TONE = rgb(0xB9825A);
  var SKIN_TONES = [0xB9825A, 0xC68F66, 0xA87250, 0xD0A07A];
  var HAIR_TONES = [0x3A2A1E, 0x2A1F18, 0x553722, 0x46301F];
  /** Marker meaning "beard in the person's own hair colour". */
  var OWN_HAIR = 0x3A2A1E;

  function PS(o) {
    var st = {
      robe: 0, h: 78, head: "cloth", headColor: 0xE5DCC8, beard: null, wings: false, glow: false, staff: false,
      sash: null, shield: false, kind: "cloak", crook: false, skin: null, hair: null,
    };
    for (var k in o) st[k] = o[k];
    return st;
  }

  // MARK: - Painter (ScenePaint)

  var BACKDROPS = new Set(["building", "temple", "tower", "wall", "gate", "house", "tent", "tree", "palm", "tomb", "cross", "ark",
    "throne", "statue", "furnace", "ladder", "firepillar", "well", "bed", "boat", "ship", "burningbush", "altar"]);
  var FURNITURE = new Set(["throne", "bed", "chariot", "boat", "ship", "ark"]);

  function SP(g, t, scene, names, lang) {
    this.c = g;
    this.t = t;
    this.scene = scene;
    this.names = names;
    this.lang = lang;
    this.fx = new Set(scene.fx || []);
    this.interior = ["palace", "house", "prison", "cave"].indexOf(scene.bg) >= 0;
    this.ground = scene.bg === "sea" ? 226 : scene.bg === "boat" ? 238 : scene.bg === "heaven" ? 240 : 236;
    this.night = scene.time === "night" || scene.time === "dark";
  }
  var sp = SP.prototype;

  // Primitives

  sp.fill = function (p, col) { this.c.fill(p, col); };
  sp.oval = function (cx, cy, rx, ry, col) { this.fill(ellipsePath(cx - rx, cy - ry, rx * 2, ry * 2), col); };
  sp.rect = function (x, y, w, h, col) { this.fill(rectPath(x, y, w, h), col); };
  sp.poly = function (pts, col) { this.fill(polyPath(pts), col); };
  sp.line = function (a, b, col, w) {
    var p = P(); p.moveTo(a[0], a[1]); p.lineTo(b[0], b[1]);
    this.c.stroke(p, col, w, "round");
  };
  sp.vgrad = function (y0, y1, cols, x, w) {
    if (x === undefined) x = -20;
    if (w === undefined) w = 440;
    this.c.fillLinear(rectPath(x, y0, w, y1 - y0), cols, 0, y0, 0, y1);
  };
  sp.gfill = function (p, y0, y1, cols) { this.c.fillLinear(p, cols, 0, y0, 0, y1); };
  sp.glow = function (cx, cy, r, col) {
    this.c.fillRadial(ellipsePath(cx - r, cy - r, r * 2, r * 2), [col, op(col, 0)], cx, cy, r);
  };
  sp.wavePath = function (y, amp, len, speed, phase) {
    var t = this.t, p = P();
    p.moveTo(-20, y + Math.sin(-20 / len + t * speed + phase) * amp);
    for (var x = -14; x <= 420; x += 6) p.lineTo(x, y + Math.sin(x / len + t * speed + phase) * amp);
    return p;
  };
  sp.band = function (y, amp, len, speed, phase, col) {
    var p = this.wavePath(y, amp, len, speed, phase);
    p.lineTo(420, 320); p.lineTo(-20, 320); p.closePath();
    this.fill(p, col);
  };
  sp.bandEdge = function (y, amp, len, speed, phase, col, w) {
    this.c.stroke(this.wavePath(y, amp, len, speed, phase), col, w, "round", "round");
  };
  sp.drift = function (speed, offset) { return (offset + this.t * speed) % 520 - 60; };

  // Layered landscape helpers.

  sp.ridgePath = function (base, amp, seed, step, sharp) {
    var pts = [], x = -60, i = 0;
    while (x <= 490) { pts.push([x, base - amp * noise(i, seed)]); x += step; i += 1; }
    var p = P();
    p.moveTo(-60, 330); p.lineTo(pts[0][0], pts[0][1]);
    for (var k = 1; k < pts.length; k++) {
      if (sharp) {
        p.lineTo(pts[k][0], pts[k][1]);
      } else {
        Q(p, (pts[k - 1][0] + pts[k][0]) / 2, (pts[k - 1][1] + pts[k][1]) / 2, pts[k - 1][0], pts[k - 1][1]);
      }
    }
    var last = pts[pts.length - 1];
    p.lineTo(last[0], last[1]); p.lineTo(490, 330); p.closePath();
    return p;
  };
  sp.ridgeY = function (x, base, amp, seed, step) {
    // Segment k runs from midpoint(k-1, k) to midpoint(k, k+1) with point k as control.
    var f = (x + 60) / step - 0.5, i = Math.floor(f), u = f - Math.floor(f);
    function y(j) { return base - amp * noise(Math.max(j, 0), seed); }
    var m0 = (y(i) + y(i + 1)) / 2, m1 = (y(i + 1) + y(i + 2)) / 2;
    return (1 - u) * (1 - u) * m0 + 2 * u * (1 - u) * y(i + 1) + u * u * m1;
  };
  /** ridge(base, amp, seed:, step: = 60, sharp: = false, color) */
  sp.ridge = function (base, amp, seed, step, sharp, col) {
    this.fill(this.ridgePath(base, amp, seed, step === undefined ? 60 : step, sharp), col);
  };
  /** ridge(base, amp, seed:, step: = 60, [colors]) */
  sp.ridgeG = function (base, amp, seed, step, cols) {
    this.gfill(this.ridgePath(base, amp, seed, step === undefined ? 60 : step, false), base - amp, 310, cols);
  };
  sp.tufts = function (n, seed, y0, y1, col) {
    var p = P();
    for (var i = 0; i < n; i++) {
      var x = noise(i, seed) * 440 - 20, f = noise(i, seed + 1), y = y0 + f * (y1 - y0), s = 0.7 + f * 0.9;
      p.moveTo(x, y); Q(p, x - 4 * s, y - 6 * s, x - 1 * s, y - 4 * s);
      p.moveTo(x, y); p.lineTo(x + 0.6 * s, y - 8 * s);
      p.moveTo(x, y); Q(p, x + 4.5 * s, y - 5 * s, x + 1.5 * s, y - 4 * s);
    }
    this.c.stroke(p, col, 1.1, "round");
  };
  sp.pebbles = function (n, seed, y0, y1, hex) {
    var p = P(), hi = P();
    for (var i = 0; i < n; i++) {
      var x = noise(i, seed) * 440 - 20, f = noise(i, seed + 1), y = y0 + f * (y1 - y0);
      var r = (1.4 + noise(i, seed + 2) * 2.6) * (0.6 + f);
      addEllipse(p, x - r, y - r * 0.6, 2 * r, 1.2 * r);
      addEllipse(hi, x - r * 0.7, y - r * 0.55, r, r * 0.45);
    }
    this.fill(p, this.shade(hex)); this.fill(hi, this.shade(mixHex(hex, 0xFFFFFF, 0.3)));
  };
  sp.flowers = function (n, seed, y0, y1) {
    var cols = [0xF2D14B, 0xE8738A, 0xFFFFFF, 0xB98AE0];
    var ps = cols.map(function () { return P(); });
    for (var i = 0; i < n; i++) {
      var x = noise(i, seed) * 420 - 10, f = noise(i, seed + 1), y = y0 + f * (y1 - y0), r = 1.4 + f * 1.4;
      addEllipse(ps[i % cols.length], x - r, y - r, 2 * r, 2 * r);
    }
    for (var k = 0; k < ps.length; k++) this.fill(ps[k], this.shade(cols[k], 0.9));
  };
  sp.distantTrees = function (n, base, amp, seed, step, hex, k) {
    var p = P();
    for (var i = 0; i < n; i++) {
      var x = 20 + i * (380 / Math.max(n - 1, 1)) + (noise(i, seed + 9) - 0.5) * 40;
      var y = this.ridgeY(x, base, amp, seed, step) + 2;
      var r = 3.5 + noise(i, seed + 7) * 2.5;
      addEllipse(p, x - r, y - r * 2.1, r * 2, r * 2.4);
      addEllipse(p, x + r * 0.4, y - r * 1.5, r * 1.5, r * 1.7);
    }
    this.fill(p, this.haze(hex, k));
  };

  // Draw

  sp.draw = function () {
    var fx = this.fx, sc = this.scene, self = this, i;
    this.background();
    if (fx.has("rainbow")) this.rainbow();
    if (fx.has("light")) this.lightRays();
    if (fx.has("clouds")) {
      for (i = 0; i < 3; i++) this.softCloud(this.drift(5 + i * 2, i * 170), 44 + i * 22, 0.9);
    }
    if (fx.has("parted")) this.partedSea();
    if (this.wantsBirds()) this.birds();

    // Big scenery first, then people and props in story order, then furniture that
    // sits in front of seated people, then anyone lying down, then flying things.
    var ordered = sc.items.map(function (it, n) { return [it, n, self.rank(it)]; })
      .sort(function (a, b) { return a[2] === b[2] ? a[1] - b[1] : a[2] - b[2]; })
      .map(function (a) { return a[0]; });
    for (i = 0; i < ordered.length; i++) this.drawItem(ordered[i]);
    if (this.names) for (i = 0; i < sc.items.length; i++) this.nameTag(sc.items[i]);

    if (fx.has("glow")) this.glow(200, 140, 170, rgb(0xFFF3C4, 0.35));
    if (fx.has("fire")) this.flames(300, 14, 40);
    if (fx.has("smoke")) this.smoke();
    if (fx.has("waves")) {
      this.band(262, 10, 22, 2.4, 0, rgb(0x2C6FB5, 0.92));
      this.bandEdge(262, 10, 22, 2.4, 0, op(WHITE, 0.35), 1.6);
      this.band(280, 8, 18, 3, 1, rgb(0x4E9BE0, 0.92));
      this.bandEdge(280, 8, 18, 3, 1, op(WHITE, 0.45), 1.4);
    }
    // Rain never falls inside a room; indoor storms show only through the darker light.
    if ((fx.has("rain") || sc.time === "storm") && ["house", "prison", "cave", "palace"].indexOf(sc.bg) < 0) this.rain();
    if (fx.has("snow")) this.snow();
    if (fx.has("wind")) this.wind();
    if (fx.has("sparkles")) this.sparkles();
    if (fx.has("darkness") || (sc.time === "dark" && ["cave", "prison"].indexOf(sc.bg) < 0)) {
      this.rect(-20, -20, 440, 340, rgb(0x05050F, 0.35));
    }
  };

  sp.rank = function (it) {
    if ((it.y || 0) > 0.05) return 4;
    if (BACKDROPS.has(it.k)) return 0;
    if (it.k === "table") return 2;
    if (it.p === "lie" && (this.personStyle(it) != null || it.k === "crowd")) return 3;
    return 1;
  };

  sp.wantsBirds = function () {
    var sc = this.scene;
    return ["day", "dawn", "sunset"].indexOf(sc.time) >= 0
      && ["hills", "field", "sea", "shore", "river", "desert", "wilderness", "road", "valley", "mountain", "garden", "well", "boat"].indexOf(sc.bg) >= 0
      && !sc.items.some(function (it) { return ["bird", "dove", "raven", "locust", "sun", "moon"].indexOf(it.k) >= 0; });
  };

  // Sky and backgrounds

  sp.skyHex = function () {
    switch (this.scene.time) {
      case "sunset": return [0x6E5E9C, 0xE48A6C, 0xF8CC90];
      case "night": return [0x060A24, 0x141C4E, 0x2D3874];
      case "dawn": return [0x8CA6D8, 0xF0B4A6, 0xFCE6B8];
      case "dark": return [0x100E16, 0x1E1A28, 0x2E2638];
      case "storm": return [0x2E3646, 0x56627A, 0x8E9AAC];
      default: return [0x4E94D8, 0x8DC3EC, 0xDDEEF6];
    }
  };
  sp.skyColors = function () { return this.skyHex().map(function (v) { return rgb(v); }); };

  sp.shadeHex = function (v) {
    if (this.night) return mixHex(v, 0x1A2050, 0.55);
    if (this.scene.time === "storm") return mixHex(v, 0x4A5568, 0.35);
    return v;
  };
  sp.shade = function (v, a) { return rgb(this.shadeHex(v), a === undefined ? 1 : a); };

  /** Colour of the air near the horizon, for atmospheric perspective. */
  sp.hazeHex = function () {
    switch (this.scene.time) {
      case "sunset": return 0xF0B89E;
      case "dawn": return 0xF5D4C6;
      case "night": return 0x2D3874;
      case "dark": return 0x2E2638;
      case "storm": return 0x7D889A;
      default: return 0xCFE3F1;
    }
  };
  sp.haze = function (v, k) { return rgb(mixHex(this.shadeHex(v), this.hazeHex(), k)); };

  sp.crescent = function (x, y, r, col) {
    var g = this.c.clip(ellipsePath(x - r * 0.45, y - r * 1.25, r * 1.9, r * 1.9), true);
    g.fill(ellipsePath(x - r, y - r, r * 2, r * 2), col);
  };

  sp.sunDisc = function (x, y, r, warm) {
    this.glow(x, y, r * 5.5, rgb(warm ? 0xFFD49A : 0xFFF6D6, warm ? 0.6 : 0.5));
    this.glow(x, y, r * 2.4, rgb(warm ? 0xFFE2B0 : 0xFFFBE8, 0.85));
    this.oval(x, y, r, r, rgb(warm ? 0xFFE9C2 : 0xFFFBEA));
  };

  sp.skyAndSun = function () {
    var time = this.scene.time, t = this.t, i;
    this.vgrad(-20, this.ground + 30, this.skyColors());
    if (this.fx.has("stars") || this.night) this.stars();
    var hasSunItem = this.scene.items.some(function (it) { return it.k === "sun" || it.k === "moon"; });
    switch (time) {
      case "day": if (!hasSunItem) this.sunDisc(332, 52, 15, false); break;
      case "sunset": if (!hasSunItem) this.sunDisc(300, 134, 21, true); break;
      case "dawn": if (!hasSunItem) this.sunDisc(92, 136, 19, true); break;
      case "night":
        if (!hasSunItem) { this.glow(330, 50, 50, rgb(0xC8D2FF, 0.18)); this.crescent(330, 50, 14, rgb(0xF4F1E0)); }
        break;
      case "storm":
        for (i = 0; i < 4; i++) this.softCloud(this.drift(10, i * 130), 30 + (i % 2) * 20, 1.3);
        break;
    }
    if (["day", "dawn", "sunset"].indexOf(time) >= 0 && !this.fx.has("clouds") && !hasSunItem) {
      this.softCloud(this.drift(1.6, 190), 58, 0.75, 0.95);
      this.softCloud(this.drift(1.1, 300), 104, 0.5, 0.85);
    }
    if (time === "storm" && Math.sin(t * 1.7) > 0.985) this.rect(-20, -20, 440, 340, op(WHITE, 0.35));
  };

  sp.softCloud = function (x, y, s, alpha) {
    if (alpha === undefined) alpha = 1;
    var top, base;
    switch (this.scene.time) {
      case "sunset": top = 0xFFE8D6; base = 0xE5A28E; break;
      case "dawn": top = 0xFFF2E8; base = 0xE6B8B6; break;
      case "night": case "dark": top = 0x4A538A; base = 0x343C6E; break;
      case "storm": top = 0x5C667A; base = 0x3A4252; break;
      default: top = 0xFFFFFF; base = 0xCFE0EF;
    }
    var a = this.scene.time === "night" ? alpha * 0.5 : alpha;
    var puffs = [[-26, 0, 13], [-11, -9, 15], [7, -13, 17], [24, -5, 13], [35, 2, 9]];
    var under = P(), over = P();
    for (var i = 0; i < puffs.length; i++) {
      var dx = puffs[i][0], dy = puffs[i][1], r = puffs[i][2];
      addEllipse(under, x + (dx - r) * s, y + (dy - r + 2.5) * s, 2 * r * s, 2 * r * s);
      var r2 = r * 0.9;
      addEllipse(over, x + (dx - r2 - 1) * s, y + (dy - r2 - 1.5) * s, 2 * r2 * s, 2 * r2 * s);
    }
    addRoundedRect(under, x - 38 * s, y - 2 * s, 80 * s, 13 * s, 6.5 * s);
    this.fill(under, rgb(base, a));
    this.fill(over, rgb(top, a));
  };

  sp.birds = function () {
    var t = this.t, p = P();
    for (var i = 0; i < 3; i++) {
      var x = 64 + i * 20 + Math.sin(t * 0.3 + i) * 4;
      var y = 74 + (i % 2) * 9 - i * 3;
      var f = Math.sin(t * 5 + i * 2) * 1.5, w = 5.2 - i * 0.8;
      p.moveTo(x - w, y - 1 - f); Q(p, x, y, x - w * 0.5, y - 2.4 - f);
      Q(p, x + w, y - 1 - f, x + w * 0.5, y - 2.4 - f);
    }
    this.c.stroke(p, rgb(0x3A3F4A, 0.6), 1.1, "round");
  };

  sp.farHills = function (seed) { this.ridge(152, 34, seed, 72, false, this.haze(0x6F8FAE, 0.5)); };

  sp.background = function () {
    var bg = this.scene.bg, ground = this.ground, t = this.t, self = this, i, k, x, y, w, p;
    var shade = function (v, a) { return self.shade(v, a); };
    switch (bg) {
      case "desert": {
        this.skyAndSun();
        this.ridge(168, 22, 41, 110, false, this.haze(0xD9A878, 0.5));
        this.ridgeG(194, 20, 42, 130, [shade(0xEFCB94), shade(0xDDB57A)]);
        this.ridgeG(ground - 4, 10, 43, 140, [shade(0xEAC48A), shade(0xD3A66A)]);
        var rip = P();
        for (i = 0; i < 9; i++) {
          x = noise(i, 44) * 400; y = ground + 14 + noise(i, 45) * 56; w = 14 + noise(i, 46) * 16;
          rip.moveTo(x - w, y); Q(rip, x + w, y, x, y - 4);
        }
        this.c.stroke(rip, shade(0xC4955C, 0.5), 1);
        this.pebbles(8, 47, ground + 10, 300, 0xA88A64);
        break;
      }
      case "field": {
        this.skyAndSun();
        this.farHills(21);
        this.ridge(186, 22, 22, 90, false, this.haze(0x8CBF74, 0.3));
        this.distantTrees(6, 186, 22, 22, 90, 0x4E8A4E, 0.3);
        this.ridgeG(210, 8, 23, 110, [shade(0xE5CB7C), shade(0xD3AE58)]);
        var rows = P();
        for (k = 0; k < 6; k++) {
          y = 218 + (k * k) * 2.4 + k * 5;
          rows.moveTo(-20, y); Q(rows, 420, y + 2, 200, y - 3);
        }
        this.c.stroke(rows, shade(0xB8923E, 0.45), 1);
        this.tufts(30, 25, ground + 8, 312, shade(0xB08A36));
        break;
      }
      case "garden": {
        this.skyAndSun();
        this.farHills(31);
        this.ridge(190, 18, 32, 90, false, this.haze(0x7DB86A, 0.25));
        for (i = 0; i < 7; i++) {
          x = i * 64 - 6 + noise(i, 34) * 20; y = 206;
          this.rect(x - 2, y - 14, 4, 14, shade(0x6B4A2E));
          this.oval(x, y - 22, 16, 13, shade(0x357F42));
          this.oval(x - 4, y - 25, 9, 7, shade(0x4C9E58));
        }
        this.ridgeG(ground - 12, 6, 33, 100, [shade(0x72BA68), shade(0x4F9E4E)]);
        for (i = 0; i < 5; i++) {
          x = i * 95 + 20;
          this.oval(x, ground - 9, 30, 17, shade(0x3E8E46));
          this.oval(x - 8, ground - 15, 16, 9, shade(0x55A75C));
        }
        this.flowers(28, 35, ground + 10, 300);
        this.tufts(16, 36, ground + 8, 310, shade(0x3E8340));
        break;
      }
      case "hills": case "well": {
        this.skyAndSun();
        this.farHills(11);
        this.ridge(183, 26, 12, 85, false, this.haze(0x86B872, 0.3));
        this.distantTrees(7, 183, 26, 12, 85, 0x4E8A4E, 0.28);
        this.ridgeG(208, 16, 13, 100, [shade(0x8CC470), shade(0x72B05C)]);
        this.ridgeG(ground - 6, 6, 14, 120, [shade(0x74B45E), shade(0x5A984A)]);
        this.tufts(26, 15, ground + 8, 312, shade(0x4A8A3E));
        this.flowers(10, 16, ground + 14, 300);
        if (bg === "well") this.wellShape(332, ground - 4, 0.8);
        break;
      }
      case "mountain": {
        this.skyAndSun();
        this.ridge(142, 44, 51, 52, true, this.haze(0x7A8AA6, 0.55));
        var light = shade(0xA48F78), dark = shade(0x7C6A5A);
        this.poly([[18, ground], [84, 164], [122, 134], [160, 98], [200, 46], [210, 92], [194, 150], [212, ground]], light);
        this.poly([[200, 46], [238, 98], [268, 122], [318, 168], [384, ground], [212, ground], [194, 150], [210, 92]], dark);
        this.poly([[176, 78], [200, 46], [226, 80], [216, 75], [207, 86], [198, 75], [188, 84]], shade(0xF4F0E8));
        this.poly([[200, 46], [226, 80], [216, 75], [207, 86], [204, 62]], shade(0xCFD3DE));
        var strata = P();
        for (i = 0; i < 6; i++) {
          x = 110 + noise(i, 54) * 170; y = 120 + noise(i, 55) * 90;
          strata.moveTo(x, y); strata.lineTo(x + 10 + noise(i, 56) * 12, y + 4);
        }
        this.c.stroke(strata, rgb(0x000000, 0.12), 1.2);
        this.ridge(200, 22, 52, 80, false, this.haze(0x9C8B78, 0.12));
        this.ridgeG(ground - 4, 6, 53, 110, [shade(0xC2AA82), shade(0xA88E66)]);
        this.pebbles(12, 57, ground + 8, 300, 0x8A7A6A);
        this.tufts(8, 58, ground + 10, 300, shade(0x7F8A4A));
        break;
      }
      case "wilderness": {
        this.skyAndSun();
        this.poly([[-20, 182], [-20, 148], [58, 148], [70, 160], [86, 182]], this.haze(0xC08A64, 0.45));
        this.poly([[240, 182], [262, 130], [344, 130], [362, 150], [430, 152], [430, 182]], this.haze(0xC08A64, 0.45));
        this.ridge(186, 14, 61, 100, false, this.haze(0xC9A879, 0.3));
        this.ridgeG(208, 12, 62, 110, [shade(0xD4B27E), shade(0xC4A06C)]);
        this.ridgeG(ground - 4, 6, 63, 120, [shade(0xCDAA76), shade(0xB8925E)]);
        for (i = 0; i < 6; i++) {
          x = noise(i, 64) * 400; y = ground + 4 + noise(i, 65) * 50;
          var s = 0.7 + noise(i, 66) * 0.6;
          this.oval(x, y - 4 * s, 9 * s, 5 * s, shade(0x6E7A40));
          this.oval(x - 4 * s, y - 7 * s, 5 * s, 4 * s, shade(0x86924E));
        }
        this.pebbles(12, 67, ground + 8, 304, 0x9A8060);
        break;
      }
      case "valley": {
        this.skyAndSun();
        this.farHills(71);
        this.poly([[-20, 78], [40, 98], [92, 150], [164, ground], [-20, ground]], shade(0x7E9462));
        this.poly([[40, 98], [92, 150], [164, ground], [126, ground], [72, 160]], shade(0x6A7F52));
        this.poly([[420, 70], [360, 96], [302, 150], [238, ground], [420, ground]], shade(0x8EA470));
        this.poly([[360, 96], [302, 150], [238, ground], [270, ground], [330, 150]], shade(0xA2B884));
        this.ridgeG(ground - 6, 5, 72, 120, [shade(0xA6BA82), shade(0x8DA468)]);
        this.tufts(20, 73, ground + 8, 310, shade(0x6E8A4A));
        break;
      }
      case "road": {
        this.skyAndSun();
        this.farHills(81);
        this.ridge(186, 20, 82, 90, false, this.haze(0x8CBF74, 0.3));
        this.distantTrees(6, 186, 20, 82, 90, 0x4E8A4E, 0.3);
        this.ridgeG(206, 6, 83, 120, [shade(0x98C67C), shade(0x6CA856)]);
        var road = P();
        road.moveTo(190, 204); Q(road, 70, 320, 168, 262);
        road.lineTo(336, 320); Q(road, 212, 204, 236, 262); road.closePath();
        this.gfill(road, 204, 320, [shade(0xE2CA9C), shade(0xCDAE7E)]);
        var ruts = P();
        ruts.moveTo(197, 206); Q(ruts, 160, 320, 190, 262);
        ruts.moveTo(206, 206); Q(ruts, 248, 320, 214, 262);
        this.c.stroke(ruts, shade(0xB89A6E, 0.5), 1.2);
        this.pebbles(10, 84, ground + 6, 306, 0x9A8A78);
        this.tufts(24, 85, ground + 6, 312, shade(0x4E8A3E));
        break;
      }
      case "sea": {
        this.skyAndSun();
        this.poly([[-20, 168], [-20, 156], [30, 150], [70, 156], [110, 168]], this.haze(0x6F8FAE, 0.45));
        this.vgrad(166, 320, [shade(0x76B6E0), shade(0x3480C0), shade(0x1C5A99)]);
        this.glints(172, 230);
        this.band(ground - 22, 4, 26, 1.4, 0, shade(0x4A96D6));
        this.bandEdge(ground - 22, 4, 26, 1.4, 0, op(WHITE, 0.3), 1.2);
        this.band(ground + 30, 5, 22, 1.8, 1, shade(0x2E78BA));
        this.bandEdge(ground + 30, 5, 22, 1.8, 1, op(WHITE, 0.3), 1.2);
        break;
      }
      case "shore": {
        this.skyAndSun();
        p = P();
        p.moveTo(240, 170); Q(p, 420, 138, 330, 140);
        p.lineTo(420, 170); p.closePath();
        this.fill(p, this.haze(0x6F8FAE, 0.45));
        this.vgrad(168, 320, [shade(0x76B6E0), shade(0x3480C0), shade(0x2A6FAE)]);
        this.glints(174, 205);
        this.band(ground - 26, 3, 26, 1.4, 0, shade(0x4A96D6));
        var beach = P();
        beach.moveTo(-20, 320); beach.lineTo(-20, ground - 8);
        Q(beach, 420, ground + 34, 200, ground - 6);
        beach.lineTo(420, 320); beach.closePath();
        var lap = Math.sin(t * 1.2) * 1.5;
        var wet = P(); wet.moveTo(-20, ground - 10 + lap); Q(wet, 420, ground + 32 + lap, 200, ground - 8 + lap);
        this.c.stroke(wet, op(WHITE, 0.75), 2.4);
        this.gfill(beach, ground - 10, 320, [shade(0xF0DCAC), shade(0xDCC08A)]);
        var damp = P(); damp.moveTo(-20, ground - 6); Q(damp, 420, ground + 36, 200, ground - 4);
        this.c.stroke(damp, shade(0xC9A96E, 0.45), 4);
        this.pebbles(9, 92, ground + 16, 304, 0xC9B08A);
        break;
      }
      case "river": {
        this.skyAndSun();
        this.farHills(101);
        this.ridge(180, 20, 102, 90, false, this.haze(0x86B872, 0.3));
        this.distantTrees(6, 180, 20, 102, 90, 0x4E8A4E, 0.3);
        this.ridgeG(ground - 26, 7, 103, 70, [shade(0x90C47A), shade(0x78AE64)]);
        this.vgrad(ground - 13, ground + 11, [shade(0x6FB2E2), shade(0x3A80C0)]);
        for (i = 0; i < 6; i++) this.oval(this.drift(12, i * 80), ground - 2 + (i % 3) * 5, 12, 1.1, op(WHITE, 0.5));
        this.ridgeG(ground + 10, 3, 104, 90, [shade(0x80BA6C), shade(0x62A050)]);
        var reeds = P();
        for (i = 0; i < 14; i++) {
          x = noise(i, 105) * 420 - 10; y = i % 2 === 0 ? ground - 12 : ground + 11;
          var hgt = 8 + noise(i, 106) * 10;
          reeds.moveTo(x, y); Q(reeds, x + 2, y - hgt, x - 1, y - hgt * 0.6);
          reeds.moveTo(x + 3, y); reeds.lineTo(x + 5, y - hgt * 0.7);
        }
        this.c.stroke(reeds, shade(0x4E7E36), 1.4, "round");
        this.tufts(14, 107, ground + 18, 312, shade(0x4A8A3E));
        break;
      }
      case "city": {
        this.skyAndSun();
        this.ridge(168, 20, 111, 90, false, this.haze(0x7FA0B0, 0.5));
        for (i = 0; i < 12; i++) {
          x = i * 38 - 22;
          var hg = 22 + noise(i, 112) * 36;
          this.rect(x, 196 - hg, 34, hg + 10, this.haze(0xD9C6A2, 0.5));
          if (i % 4 === 1) this.oval(x + 17, 196 - hg, 11, 10, this.haze(0xC9B490, 0.5));
        }
        for (i = 0; i < 8; i++) this.building(i);
        this.vgrad(ground - 4, 320, [shade(0xD9C6A0), shade(0xBFA77E)]);
        var paving = P();
        for (k = 0; k < 4; k++) {
          y = ground + 6 + (k * k) * 6 + k * 8;
          paving.moveTo(-20, y); paving.lineTo(420, y);
        }
        for (k = 0; k < 9; k++) {
          x = k * 50 - 10;
          paving.moveTo(200 + (x - 200) * 0.6, ground - 2); paving.lineTo(200 + (x - 200) * 1.6, 320);
        }
        this.c.stroke(paving, shade(0xA88F68, 0.35), 0.8);
        break;
      }
      case "temple":
        this.skyAndSun();
        this.ridge(170, 22, 121, 80, false, this.haze(0x7FA0B0, 0.5));
        this.templeFront();
        break;
      case "palace": this.palace(); break;
      case "house": this.house(); break;
      case "prison": this.prison(); break;
      case "cave": this.cave(); break;
      case "camp": {
        this.skyAndSun();
        this.ridge(158, 26, 131, 80, false, this.haze(0x8A9AAE, 0.5));
        this.ridgeG(194, 12, 132, 100, [this.haze(0xE6C690, 0.25), this.haze(0xDDB880, 0.2)]);
        for (i = 0; i < 7; i++) {
          x = 6 + i * 64 + noise(i, 133) * 14; y = 200;
          this.poly([[x - 13, y], [x, y - 15], [x + 13, y]], this.haze([0xC9A574, 0xB98E5E, 0xD8B888][i % 3], 0.35));
        }
        this.ridgeG(ground - 12, 6, 134, 110, [shade(0xE4C28C), shade(0xD4AE74)]);
        for (i = 0; i < 6; i++) {
          x = 20 + i * 70; y = ground - 6 - noise(i, 4) * 8;
          new IP(this.c.translate(x, y).scale(0.55, 0.55), t, i, this.night).tent([0xD8B888, 0xC9A574, 0xE2C89C][i % 3]);
        }
        this.ridgeG(ground + 8, 4, 135, 120, [shade(0xDDB073), shade(0xCC9E62)]);
        this.pebbles(8, 136, ground + 14, 304, 0xA88A64);
        break;
      }
      case "heaven": {
        this.vgrad(-20, 320, [rgb(0xFFF6DA), rgb(0xFCE6A8), rgb(0xF6D8F0)]);
        for (i = 0; i < 12; i++) {
          var a = i / 12 * 2 * PI + t * 0.03;
          this.fill(polyPath([[200, 50], [200 + Math.cos(a - 0.08) * 420, 50 + Math.sin(a - 0.08) * 420],
            [200 + Math.cos(a + 0.08) * 420, 50 + Math.sin(a + 0.08) * 420]]), rgb(0xFFFFFF, 0.16));
        }
        this.glow(200, 60, 200, rgb(0xFFFFFF, 0.8));
        for (i = 0; i < 7; i++) this.softCloud(i * 66 - 20, ground - 24 + (i % 2) * 6, 0.9, 0.7);
        for (i = 0; i < 9; i++) this.softCloud(i * 52 - 30, ground + 8 + (i % 3) * 7, 1.1);
        this.rect(-20, ground + 22, 440, 100, WHITE);
        break;
      }
      case "boat": {
        this.skyAndSun();
        this.vgrad(ground - 72, 320, [shade(0x76B6E0), shade(0x3480C0), shade(0x1C5A99)]);
        this.glints(ground - 66, ground - 40);
        this.band(ground - 60, 4, 24, 1.6, 0, shade(0x4A96D6));
        var tilt = Math.sin(t * 1.3) * 3;
        var deck = polyPath([[-20, ground - 4 + tilt], [420, ground - 4 - tilt], [420, 320], [-20, 320]]);
        this.gfill(deck, ground - 8, 320, [shade(0xA8774A), shade(0x8A5E36)]);
        for (i = 0; i < 5; i++) {
          y = ground + 10 + (i * i) * 4 + i * 6;
          this.line([-20, y + tilt * 0.6], [420, y - tilt * 0.6], shade(0x6E4524, 0.7), 1.2);
        }
        for (i = 0; i < 9; i++) {
          x = i * 50;
          this.line([x, ground - 34 + tilt * (1 - x / 200)], [x, ground - 4], shade(0x5E3B1E), 3.4);
          this.line([x - 1, ground - 34 + tilt * (1 - x / 200)], [x - 1, ground - 6], shade(0xA0703E, 0.6), 1);
        }
        this.line([-20, ground - 34 + tilt], [420, ground - 34 - tilt], shade(0x5E3B1E), 6);
        this.line([-20, ground - 36 + tilt], [420, ground - 36 - tilt], shade(0xA0703E), 1.5);
        break;
      }
      default:
        this.skyAndSun();
        this.farHills(141);
        this.ridgeG(200, 14, 142, 100, [shade(0x8FC27A), shade(0x74B060)]);
        this.ridgeG(ground - 6, 6, 143, 120, [shade(0x74B45E), shade(0x5A984A)]);
        this.tufts(20, 144, ground + 8, 310, shade(0x4A8A3E));
    }
  };

  sp.glints = function (y0, y1) {
    var p = P(), t = this.t;
    for (var i = 0; i < 14; i++) {
      var x = (noise(i, 150) * 440 + t * 5) % 440 - 20;
      var y = y0 + noise(i, 151) * (y1 - y0), w = 3 + noise(i, 152) * 7 * (0.5 + (y - y0) / Math.max(y1 - y0, 1));
      p.moveTo(x - w, y); p.lineTo(x + w, y);
    }
    this.c.stroke(p, op(WHITE, this.night ? 0.15 : 0.4), 1, "round");
  };

  sp.building = function (i) {
    var ground = this.ground;
    var w = 44 + noise(i, 113) * 12, hgt = 54 + noise(i, 114) * 46;
    var x = i * 54 - 18 + noise(i, 115) * 8, base = ground - 2;
    var walls = [0xE8D6B0, 0xDCC49A, 0xEADFC4, 0xD8BE92];
    var wall = walls[i % walls.length];
    this.rect(x, base - hgt, w, hgt, this.shade(wall));
    this.rect(x + w * 0.78, base - hgt, w * 0.22, hgt, this.shade(mixHex(wall, 0x000000, 0.14)));
    this.rect(x - 2, base - hgt - 4, w + 4, 5, this.shade(mixHex(wall, 0x000000, 0.08)));
    var win = this.night ? rgb(0xF2C46A) : this.shade(0x5E4630);
    for (var r = 0; r < (hgt > 80 ? 2 : 1); r++) {
      var wy = base - hgt + 12 + r * 26;
      this.fill(rrPath(x + 7, wy, 7, 10, 3.5), win);
      this.fill(rrPath(x + w * 0.5, wy, 7, 10, 3.5), win);
    }
    if (i % 2 === 0) {
      var p = P(), dx = x + w * 0.3;
      p.moveTo(dx, base); p.lineTo(dx, base - 14);
      ARC(p, dx + 6, base - 14, 6, 180, 0, false);
      p.lineTo(dx + 12, base); p.closePath();
      this.fill(p, this.shade(0x6B4A2E));
    }
    if (i === 3) {
      this.rect(x + w * 0.25, base - hgt - 22, w * 0.5, 20, this.shade(mixHex(wall, 0xFFFFFF, 0.1)));
      var d = P();
      d.moveTo(x + w * 0.2, base - hgt - 22);
      Q(d, x + w * 0.8, base - hgt - 22, x + w * 0.5, base - hgt - 50);
      d.closePath();
      this.fill(d, this.shade(0x5E8EC0));
    }
    if (i === 5) {
      new IP(this.c.translate(x - 6, base).scale(0.8, 0.8), this.t, 7, this.night).thing("palm");
    }
  };

  sp.templeFront = function () {
    var ground = this.ground, night = this.night, self = this;
    var shade = function (v, a) { return self.shade(v, a); };
    var stone = 0xEFE3C6, warm = 0xD8C69E, i, k, x, y;
    this.rect(84, 84, 232, ground - 104, shade(0xBFAA82));
    this.glow(200, ground - 50, 60, rgb(0xFFE7A0, night ? 0.25 : 0.35));
    var p = P();
    p.moveTo(186, ground - 20); p.lineTo(186, ground - 66);
    ARC(p, 200, ground - 66, 14, 180, 0, false);
    p.lineTo(214, ground - 20); p.closePath();
    this.fill(p, shade(0x6B5238));
    for (i = 0; i < 6; i++) {
      x = 92 + i * 40;
      this.rect(x, 86, 18, ground - 106, shade(stone));
      this.rect(x + 12, 86, 6, ground - 106, shade(mixHex(stone, 0x000000, 0.12)));
      this.rect(x + 2, 86, 2, ground - 106, shade(0xFFFAEE, 0.8));
      this.rect(x - 3, 82, 24, 6, shade(warm));
      this.rect(x - 2, ground - 24, 22, 5, shade(warm));
    }
    this.rect(76, 68, 248, 16, shade(warm));
    for (k = 0; k < 24; k++) this.rect(80 + k * 10.2, 78, 5, 4, shade(0xC4B088));
    this.poly([[70, 70], [200, 28], [330, 70]], shade(warm));
    this.poly([[96, 66], [200, 36], [304, 66]], shade(0xE8DCC0));
    this.rect(60, ground - 20, 280, 7, shade(0xE2D4B2));
    this.rect(50, ground - 13, 300, 7, shade(0xD8C8A6));
    this.rect(40, ground - 6, 320, 6, shade(0xCDBA94));
    this.vgrad(ground, 320, [shade(0xE2D3B0), shade(0xCDB98E)]);
    var tiles = P();
    for (k = 0; k < 10; k++) {
      x = k * 60 - 70;
      tiles.moveTo(200 + (x - 200) * 0.5, ground); tiles.lineTo(200 + (x - 200) * 1.5, 320);
    }
    for (k = 0; k < 4; k++) { y = ground + 10 + (k * k) * 6 + k * 8; tiles.moveTo(-20, y); tiles.lineTo(420, y); }
    this.c.stroke(tiles, shade(0xB09C74, 0.35), 0.8);
  };

  sp.palace = function () {
    var ground = this.ground, night = this.night, c = this.c, i, k, x;
    var dim = night ? 0.3 : 0.0;
    function p(v) { return rgb(mixHex(v, 0x1A1430, dim)); }
    this.vgrad(-20, ground, [p(0x5A3864), p(0x8E5E86)]);
    var lattice = P();
    for (k = 0; k < 14; k++) {
      x = k * 34 - 40;
      lattice.moveTo(x, 30); lattice.lineTo(x + 120, ground - 20);
      lattice.moveTo(x + 120, 30); lattice.lineTo(x, ground - 20);
    }
    c.stroke(lattice, op(WHITE, 0.05), 1);
    [136, 232].forEach(function (wx) {
      var win = P();
      win.moveTo(wx, 150); win.lineTo(wx, 90);
      ARC(win, wx + 16, 90, 16, 180, 0, false);
      win.lineTo(wx + 32, 150); win.closePath();
      this.gfill(win, 74, 150, night ? [rgb(0x0A1033), rgb(0x2A3270)] : [rgb(0x7FB6E8), rgb(0xF6E0B8)]);
      c.stroke(win, p(0xD8C08A), 3);
      this.line([wx + 16, 74], [wx + 16, 150], p(0xD8C08A), 1.6);
    }, this);
    this.rect(-20, ground - 18, 440, 18, p(0x4A2C52));
    this.rect(-20, ground - 19, 440, 2, p(0xD8C08A));
    for (i = 0; i < 5; i++) {
      x = i * 96 - 8;
      this.rect(x, 24, 18, ground - 24, p(0xE9D7A8));
      this.rect(x + 12, 24, 6, ground - 24, p(0xCDB680));
      this.rect(x + 2, 24, 2.5, ground - 24, p(0xF8EED4));
      this.rect(x - 5, 12, 28, 10, p(0xD8C08A));
      this.oval(x - 3, 17, 4, 4, p(0xC4A86E)); this.oval(x + 21, 17, 4, 4, p(0xC4A86E));
      this.rect(x - 4, ground - 8, 26, 8, p(0xD8C08A));
    }
    [0, 1].forEach(function (side) {
      var x0 = side === 0 ? -20 : 420, x1 = side === 0 ? 64 : 336;
      var curtain = P();
      curtain.moveTo(x0, -10); curtain.lineTo(x1, -10);
      Q(curtain, x0, 210, x1, 130);
      curtain.closePath();
      var lo = side === 0 ? x0 : x1, hi = side === 0 ? x1 : x0;
      c.fillLinear(curtain, [p(0x8E2430), p(0xB8404A), p(0x962A36), p(0xC04A52), p(0x8E2430)], lo, 0, hi, 0);
      var fringe = P(); fringe.moveTo(x1, -10); Q(fringe, x0, 210, x1, 130);
      c.stroke(fringe, p(0xE2B84A), 2.5);
      var tx = side === 0 ? 22 : 378;
      this.oval(tx, 128, 6, 4, p(0xE2B84A));
    }, this);
    this.rect(-20, -20, 440, 12, p(0x8E2430));
    this.vgrad(ground, 320, [p(0xCDAA6C), p(0xA8864E)]);
    var tiles = P();
    for (i = 0; i < 12; i++) { tiles.moveTo(i * 44 - 40, ground); tiles.lineTo(i * 80 - 240, 320); }
    for (k = 0; k < 4; k++) { var y = ground + 8 + (k * k) * 6 + k * 7; tiles.moveTo(-20, y); tiles.lineTo(420, y); }
    c.stroke(tiles, op(p(0x8A6A3A), 0.45), 0.8);
    var runner = polyPath([[174, ground], [226, ground], [290, 320], [110, 320]]);
    this.fill(runner, p(0xA0303A));
    c.stroke(polyPath([[178, ground], [222, ground], [282, 320], [118, 320]]), op(p(0xE2B84A), 0.8), 1.4);
  };

  sp.house = function () {
    var ground = this.ground, night = this.night, c = this.c, time = this.scene.time, i, k;
    var dim = night ? 0.32 : 0.0;
    function p(v) { return rgb(mixHex(v, 0x1A1630, dim)); }
    this.vgrad(-20, ground, [p(0xE6D0AA), p(0xCDB089)]);
    for (i = 0; i < 7; i++) this.oval(noise(i, 160) * 400, 40 + noise(i, 161) * 150, 30 + noise(i, 162) * 30, 14 + noise(i, 163) * 12, rgb(0x6B4A2E, 0.035));
    // Window with sky and shutters.
    this.rect(262, 58, 86, 72, p(0x6B4A2E));
    c.fillLinear(rectPath(270, 66, 70, 56), this.skyColors(), 0, 66, 0, 122);
    if (!night && ["storm", "dark"].indexOf(time) < 0) {
      // The hill outside shows only inside the window frame, not across the wall.
      var view = c.clip(rectPath(270, 66, 70, 56));
      view.fill(this.ridgePath(108, 8, 164, 30, false), rgb(0x8CBF74));
      c.fillLinear(polyPath([[270, 122], [340, 122], [250, ground + 40], [120, ground + 40]]),
        [rgb(0xFFF6DA, 0.28), rgb(0xFFF6DA, 0)], 300, 122, 200, ground + 40);
    } else if (night) {
      this.oval(318, 82, 1, 1, WHITE); this.oval(290, 96, 0.8, 0.8, WHITE); this.oval(330, 104, 0.8, 0.8, WHITE);
    }
    this.line([305, 66], [305, 122], p(0x6B4A2E), 3);
    this.poly([[262, 58], [246, 64], [246, 126], [262, 130]], p(0x8A6440));
    this.poly([[348, 58], [364, 64], [364, 126], [348, 130]], p(0x7A5636));
    this.rect(256, 128, 98, 5, p(0x8A6A48));
    // Shelf with pottery.
    this.rect(30, 118, 86, 5, p(0x7A5636));
    this.oval(48, 108, 8, 10, p(0xC9764A)); this.rect(45, 95, 6, 4, p(0xB8653A));
    this.oval(72, 112, 10, 6, p(0xB88A5A));
    this.oval(98, 106, 7, 12, p(0xA86A44)); this.rect(95, 92, 6, 4, p(0x8A5434));
    // Beams.
    this.rect(-20, -20, 440, 34, p(0x6E4E30));
    this.rect(-20, 12, 440, 4, p(0x4E341E));
    for (i = 0; i < 7; i++) this.rect(i * 66 - 8, 14, 14, 9, p(0x5E4028));
    this.rect(-20, ground - 10, 440, 10, p(0xB89A72));
    this.vgrad(ground, 320, [p(0xA8805A), p(0x8A6440)]);
    // Woven rug in perspective.
    this.fill(polyPath([[118, ground + 12], [282, ground + 12], [304, ground + 46], [96, ground + 46]]), p(0x9A4A3A));
    c.stroke(polyPath([[126, ground + 15], [274, ground + 15], [292, ground + 43], [108, ground + 43]]), p(0xD8B878), 1.6);
    for (k = 0; k < 3; k++) {
      var y = ground + 21 + k * 8;
      this.line([116 - k * 4, y], [284 + k * 4, y], p(k === 1 ? 0x3E5E7A : 0xC9A04A), 1.2);
    }
    var fringe = P();
    for (k = 0; k < 22; k++) { var x = 100 + k * 9.5; fringe.moveTo(x, ground + 46); fringe.lineTo(x, ground + 50); }
    c.stroke(fringe, p(0xD8C8A0), 0.9);
    if (night) {
      this.glow(80, 110, 120, rgb(0xFFC870, 0.22));
      this.glow(320, 150, 140, rgb(0xFFC870, 0.15));
    }
  };

  sp.prison = function () {
    var ground = this.ground, night = this.night, c = this.c, row, k, i;
    this.vgrad(-20, ground, [rgb(0x2E2E36), rgb(0x3A3A44)]);
    for (row = 0; row < 10; row++) {
      for (k = 0; k < 9; k++) {
        var x = k * 50 + (row % 2 === 0 ? 0 : 25) - 20, y = row * 24 - 4;
        var tone = mixHex(0x46464F, 0x5A5A64, noise(row * 9 + k, 170));
        this.fill(rrPath(x + 1.2, y + 1.2, 47.6, 21.6, 3), rgb(tone));
        this.rect(x + 3, y + 2, 40, 2, rgb(0xFFFFFF, 0.05));
      }
    }
    this.rect(166, 36, 68, 54, rgb(0x2A2A30));
    this.rect(170, 40, 60, 46, night ? rgb(0x141B48) : rgb(0x9CC6EE));
    if (!night) {
      c.fillLinear(polyPath([[170, 86], [230, 86], [300, ground + 40], [150, ground + 40]]),
        [rgb(0xDDEBFA, 0.25), rgb(0xDDEBFA, 0)], 0, 86, 0, ground + 40);
    }
    for (i = 0; i < 5; i++) this.line([176 + i * 12, 40], [176 + i * 12, 86], rgb(0x1E1E24), 3);
    this.glow(200, 60, 70, rgb(0xC8DDF5, night ? 0.1 : 0.3));
    [52, 352].forEach(function (cx) {
      var chain = P();
      for (var j = 0; j < 6; j++) addEllipse(chain, cx - 2.5, 120 + j * 6, 5, 7);
      c.stroke(chain, rgb(0x7A7D84), 1.4);
      this.rect(cx - 6, 116, 12, 5, rgb(0x5A5A60));
    }, this);
    this.vgrad(ground, 320, [rgb(0x3A3A42), rgb(0x2A2A30)]);
    var straw = P();
    for (i = 0; i < 34; i++) {
      var sx = noise(i, 171) * 420 - 10, sy = ground + 10 + noise(i, 172) * 60, a = noise(i, 173) * 3;
      straw.moveTo(sx, sy); straw.lineTo(sx + 8 * Math.cos(a), sy - 3 * Math.sin(a));
    }
    c.stroke(straw, rgb(0xA8904E, 0.7), 1, "round");
  };

  sp.cave = function () {
    var ground = this.ground, night = this.night, c = this.c, i;
    this.vgrad(-20, 320, [rgb(0x2E2118), rgb(0x4E3A2A)]);
    var opening = ellipsePath(272, 30, 116, 136);
    var g = c.clip(opening);
    g.fillLinear(rectPath(260, 20, 140, 160), this.skyColors(), 0, 30, 0, 170);
    if (!night) g.fill(this.ridgePath(150, 14, 180, 30, false), rgb(0x8CBF74));
    this.glow(330, 96, 96, rgb(0xFFF3C4, night ? 0.1 : 0.3));
    var strata = P();
    for (i = 0; i < 5; i++) {
      var y = 40 + i * 42;
      strata.moveTo(-20, y); Q(strata, 260, y + 10, 120, y - 14);
    }
    c.stroke(strata, rgb(0x1E1510, 0.35), 3);
    this.poly([[-20, -20], [130, -20], [76, 120], [104, 320], [-20, 320]], rgb(0x22180F));
    this.poly([[250, -20], [420, -20], [420, 30], [380, 44], [330, 26], [280, 44], [262, 20]], rgb(0x2A1E14));
    for (i = 0; i < 8; i++) {
      var x = 110 + i * 38, hgt = 14 + noise(i, 181) * 24;
      this.poly([[x - 7, -20], [x + 7, -20], [x + 1, -2 + hgt]], rgb(0x3A2A1E));
    }
    this.ridgeG(ground + 6, 4, 182, 90, [rgb(0x6A5038), rgb(0x4A3626)]);
    this.pebbles(10, 183, ground + 12, 304, 0x5A4634);
  };

  // Effects

  sp.stars = function () {
    var t = this.t, ground = this.ground, p = P(), i;
    for (i = 0; i < 60; i++) {
      var r = 0.6 + noise(i, 4) * 1.2;
      addEllipse(p, noise(i, 1) * 400 - r, noise(i, 2) * (ground - 60) - r, r * 2, r * 2);
    }
    this.fill(p, op(WHITE, 0.75 + 0.2 * Math.sin(t * 1.3)));
    for (i = 0; i < 6; i++) {
      var a = 0.5 + 0.5 * Math.sin(t * (1.4 + noise(i, 3) * 2) + i);
      var x = noise(i + 70, 1) * 400, y = noise(i + 70, 2) * 140;
      this.glow(x, y, 5, op(WHITE, 0.6 * a));
    }
  };

  sp.rainbow = function () {
    var cols = [0xE8505B, 0xF39C34, 0xF7D046, 0x5DBB63, 0x3D8FE0, 0x7B5CC9];
    for (var i = 0; i < cols.length; i++) {
      var p = P();
      ARC(p, 200, this.ground + 20, 190 - i * 8, 180, 0, false);
      this.c.stroke(p, rgb(cols[i], 0.5), 8);
    }
  };

  sp.lightRays = function () {
    var t = this.t;
    for (var i = 0; i < 7; i++) {
      var x = 200 + (i - 3) * 34;
      var sway = Math.sin(t * 0.6 + i) * 6;
      this.c.fillLinear(polyPath([[200 + (i - 3) * 6, -20], [x - 14 + sway, 320], [x + 14 + sway, 320]]),
        [rgb(0xFFF6CF, 0.55), rgb(0xFFF6CF, 0)], 0, -20, 0, 300);
    }
    this.glow(200, -10, 120, rgb(0xFFFFFF, 0.7));
  };

  function strideThrough(a, b, step) {
    var out = [];
    for (var k = 0; ; k++) { var v = a + k * step; if (v > b) break; out.push(v); }
    return out;
  }
  var STEPS_05 = strideThrough(0, 1, 0.05);

  sp.partedSea = function () {
    var t = this.t, c = this.c;
    [-1, 1].forEach(function (side) {
      var inner = side < 0 ? 150 : 250, outer = side < 0 ? -20 : 420, k, j;
      var p = P();
      p.moveTo(outer, 320); p.lineTo(outer, 70);
      for (j = 0; j < STEPS_05.length; j++) {
        k = STEPS_05[j];
        p.lineTo(outer + (inner - outer) * k, 70 + Math.sin(k * 12 + t * 2 * side) * 4);
      }
      p.lineTo(inner + side * -30, 320); p.closePath();
      c.fillLinear(p, [rgb(0x7CC2EE), rgb(0x2E78BA), rgb(0x1A4E8A)], 0, 70, 0, 300);
      var foam = P();
      foam.moveTo(outer, 70);
      for (j = 0; j < STEPS_05.length; j++) {
        k = STEPS_05[j];
        foam.lineTo(outer + (inner - outer) * k, 70 + Math.sin(k * 12 + t * 2 * side) * 4);
      }
      c.stroke(foam, op(WHITE, 0.7), 2.5);
      var streak = P();
      for (k = 0; k < 5; k++) {
        var x = inner + side * (8 + k * 9);
        streak.moveTo(x, 90 + k * 14); streak.lineTo(x - side * 10, 280);
      }
      c.stroke(streak, op(WHITE, 0.15), 2);
    });
  };

  sp.flames = function (y, count, height) {
    var t = this.t;
    for (var i = 0; i < count; i++) {
      var x = i * (440 / count) - 10;
      var h = height * (0.7 + 0.3 * Math.sin(t * 9 + i * 1.7));
      this.poly([[x - 14, y], [x + Math.sin(t * 7 + i) * 5, y - h], [x + 14, y]], rgb(0xF07A2A, 0.9));
      this.poly([[x - 7, y], [x + Math.sin(t * 8 + i) * 3, y - h * 0.6], [x + 7, y]], rgb(0xFFD25A, 0.95));
    }
  };

  sp.smoke = function () {
    for (var i = 0; i < 8; i++) {
      var k = (this.t * 0.12 + i / 8) % 1;
      this.oval(80 + noise(i, 3) * 240 + k * 30, this.ground - k * 220, 24 + k * 30, 16 + k * 20, rgb(0x8A8A8A, 0.35 * (1 - k)));
    }
  };

  sp.rain = function () {
    var p = P(), t = this.t;
    for (var i = 0; i < 60; i++) {
      var x = noise(i, 11) * 440 - 20, y = (noise(i, 12) * 320 + t * 260) % 320 - 10;
      p.moveTo(x, y); p.lineTo(x - 4, y + 10);
    }
    this.c.stroke(p, op(WHITE, 0.4), 1, "round");
  };

  sp.snow = function () {
    var p = P(), t = this.t;
    for (var i = 0; i < 50; i++) {
      var x = noise(i, 13) * 420 + Math.sin(t + i) * 10, y = (noise(i, 14) * 320 + t * 30) % 320;
      addEllipse(p, x - 1.8, y - 1.8, 3.6, 3.6);
    }
    this.fill(p, op(WHITE, 0.9));
  };

  sp.wind = function () {
    var t = this.t;
    for (var i = 0; i < 8; i++) {
      var x = (noise(i, 15) * 400 + t * 160) % 480 - 40, y = 40 + noise(i, 16) * 180;
      var p = P(); p.moveTo(x, y); Q(p, x + 50, y, x + 25, y - 8);
      this.c.stroke(p, op(WHITE, 0.5), 1.5);
    }
  };

  sp.sparkles = function () {
    var t = this.t;
    for (var i = 0; i < 20; i++) {
      var a = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.3);
      var x = noise(i, 17) * 400, y = noise(i, 18) * 260, r = 3 * a;
      this.poly([[x, y - r * 2], [x + r * 0.5, y], [x, y + r * 2], [x - r * 0.5, y]], rgb(0xFFF3B0, a));
      this.poly([[x - r * 2, y], [x, y + r * 0.5], [x + r * 2, y], [x, y - r * 0.5]], rgb(0xFFF3B0, a));
    }
  };

  // Items

  sp.px = function (item) { return 20 + clamp(item.x, 0, 1) * 360; };
  sp.py = function (item) { return Math.max(24, this.ground + 6 - (item.y || 0) * 300); };

  sp.drawItem = function (item) {
    var style = this.personStyle(item);
    var isPerson = style != null || item.k === "crowd";
    var x = this.px(item), y = this.py(item);
    var s = clamp(item.s != null ? item.s : 1, 0.4, 2.2) * (isPerson ? 1.42 : 1.28);
    var g = this.c.translate(x, y).scale(item.flip ? -s : s, s);
    var painter = new IP(g, this.t, Math.trunc(item.x * 1000), this.night);
    var bg = this.scene.bg;
    if (item.p === "sit") {
      var onFurniture = this.scene.items.some(function (o) { return FURNITURE.has(o.k) && Math.abs(o.x - item.x) < 0.09; });
      painter.seat = onFurniture || (item.y || 0) > 0.05 ? 0 : (this.interior || bg === "boat" || bg === "city" || bg === "temple" ? 1 : 2);
    }
    if (style) {
      painter.person(style, item.p != null ? item.p : "stand");
    } else if (item.k === "crowd") {
      // Back row first so the front row overlaps it.
      var order = [1, 3, 0, 2, 4];
      var cols = [0x8B5E3C, 0x5E6E8C, 0xA0522D, 0x6B8E23, 0x7A4E7A];
      var heads = [0xE5DCC8, 0xC9A574, 0xD8CBB0, 0x9AB0D0, 0xD8B0A0];
      for (var n = 0; n < order.length; n++) {
        var i = order[n];
        var dx = (i - 2) * 17, back = i % 2 === 0 ? 0 : -6;
        var cg = g.translate(dx, back).scale(0.6, 0.6);
        var woman = i % 2 === 1;
        new IP(cg, this.t, i * 7 + Math.trunc(item.x * 100), this.night)
          .person(PS({ robe: cols[i], h: woman ? 72 : 78, head: woman ? "veil" : "cloth", headColor: heads[i],
            beard: woman || i === 4 ? null : OWN_HAIR, kind: woman ? "woman" : "cloak" }), item.p != null ? item.p : "stand");
      }
    } else {
      painter.thing(item.k);
    }
  };

  sp.personStyle = function (item) {
    var custom = item.c != null ? ROBE_COLORS[item.c.toLowerCase()] : undefined;
    if (!Object.prototype.hasOwnProperty.call(ROBE_COLORS, item.c != null ? item.c.toLowerCase() : "")) custom = undefined;
    var st;
    switch (item.k) {
      case "man": case "disciple": st = PS({ robe: 0x8B5E3C, beard: OWN_HAIR }); break;
      case "woman": st = PS({ robe: 0x3E6DB5, h: 72, head: "veil", headColor: 0x6C8FC9, kind: "woman" }); break;
      case "child": st = PS({ robe: 0xD9792E, h: 52, head: "hair", kind: "child" }); break;
      case "baby": st = PS({ robe: 0xF2E6CC, h: 26, head: "none", kind: "baby" }); break;
      case "oldman": st = PS({ robe: 0x7A5A3A, head: "cloth", headColor: 0xEDE6D6, beard: 0xEDEDED, staff: true, hair: 0xE6E2DA }); break;
      case "oldwoman": st = PS({ robe: 0x6B5A70, h: 70, head: "veil", headColor: 0xB8B0A8, kind: "woman", hair: 0xD8D4CC }); break;
      case "king": st = PS({ robe: 0x7A3E8E, head: "crown", beard: OWN_HAIR, sash: 0xD9A43A, kind: "royal" }); break;
      case "queen": st = PS({ robe: 0xA8323A, h: 74, head: "crown", sash: 0xD9A43A, kind: "royal" }); break;
      case "priest": st = PS({ robe: 0xEDE8DC, head: "turban", headColor: 0xFFFFFF, beard: 0x5A4030, sash: 0x3E6DB5, kind: "priest" }); break;
      case "soldier": st = PS({ robe: 0xA8323A, head: "helmet", shield: true, kind: "soldier" }); break;
      case "giant": st = PS({ robe: 0x6B6F78, h: 150, head: "helmet", beard: OWN_HAIR, shield: true, kind: "soldier" }); break;
      case "prophet": st = PS({ robe: 0x7A5A3A, head: "hair", beard: OWN_HAIR, staff: true }); break;
      case "shepherd": st = PS({ robe: 0xA8865A, head: "cloth", headColor: 0xD8CBB0, beard: OWN_HAIR, staff: true, crook: true }); break;
      case "fisherman": st = PS({ robe: 0x5E7E9E, head: "cloth", headColor: 0xC9B48E, beard: OWN_HAIR, kind: "plain" }); break;
      case "servant": st = PS({ robe: 0xB59E7E, h: 70, head: "cloth", headColor: 0xD8CBB0, kind: "plain" }); break;
      case "pharisee": st = PS({ robe: 0x2E3E66, head: "turban", headColor: 0xD8CBB0, beard: OWN_HAIR, sash: 0xD9A43A, kind: "pharisee" }); break;
      case "angel": st = PS({ robe: 0xFFFFFF, h: 82, head: "hair", wings: true, glow: true, sash: 0xF2D27A, kind: "angel", hair: 0xE8C56A }); break;
      case "jesus": st = PS({ robe: 0xF4F1E8, head: "longHair", beard: 0x4A3020, glow: true, sash: 0xB8322E, kind: "jesus", skin: 0xB9825A, hair: 0x4A3020 }); break;
      default: return null;
    }
    if (custom !== undefined && item.k !== "jesus" && item.k !== "angel") st.robe = custom;
    return st;
  };

  var measureCtx = null;
  sp.nameTag = function (item) {
    var n = item.n;
    if (n == null || n === "" || !(this.personStyle(item) != null || item.k === "crowd")) return;
    var s = clamp(item.s != null ? item.s : 1, 0.4, 2.2);
    var pose = item.p != null ? item.p : "stand";
    var x = this.px(item);
    var y = this.py(item) + (pose === "lie" ? 8 : 10) * Math.min(s, 1.2) + 2;
    // In English the tag shows the English name (the story data keeps Khmer names).
    var text = shownName(n, this.lang);
    var ctx = this.c.ctx;
    ctx.font = TAG_FONT;
    var width = ctx.measureText(text).width;
    var height = TAG_TEXT_HEIGHT;
    var rx = x - width / 2 - 6, rw = width + 12, rh = height + 2;
    this.c.fill(rrPath(rx, y, rw, rh, rh / 2), op(BLACK, 0.45));
    var g = this.c, c2 = g.begin();
    c2.font = TAG_FONT;
    c2.textAlign = "left";
    c2.textBaseline = "alphabetic";
    c2.fillStyle = "#fff";
    c2.fillText(text, x - width / 2, y + 1 + TAG_BASELINE);
    g.end();
  };

  sp.wellShape = function (x, y, s) {
    new IP(this.c.translate(x, y).scale(s, s), this.t, 1, this.night).thing("well");
  };

  // MARK: - Item painter (local coordinates: origin at the item's feet)

  function IP(g, t, seed, night, seat) {
    this.c = g;
    this.t = t;
    this.seed = seed;
    this.night = night;
    /** What a seated person sits on: 0 nothing (a throne or bed is already there), 1 stool, 2 rock. */
    this.seat = seat === undefined ? 1 : seat;
  }
  var ip = IP.prototype;

  ip.fill = function (p, col) { this.c.fill(p, col); };
  ip.oval = function (cx, cy, rx, ry, col) { this.fill(ellipsePath(cx - rx, cy - ry, rx * 2, ry * 2), col); };
  ip.rect = function (x, y, w, h, col) { this.fill(rectPath(x, y, w, h), col); };
  ip.rrect = function (x, y, w, h, r, col) { this.fill(rrPath(x, y, w, h, r), col); };
  ip.poly = function (pts, col) { this.fill(polyPath(pts), col); };
  ip.line = function (a, b, col, w) {
    var p = P(); p.moveTo(a[0], a[1]); p.lineTo(b[0], b[1]);
    this.c.stroke(p, col, w, "round");
  };
  ip.curve = function (a, ctl, b, col, w) {
    var p = P(); p.moveTo(a[0], a[1]); Q(p, b[0], b[1], ctl[0], ctl[1]);
    this.c.stroke(p, col, w, "round");
  };
  ip.glow = function (cx, cy, r, col) {
    this.c.fillRadial(ellipsePath(cx - r, cy - r, r * 2, r * 2), [col, op(col, 0)], cx, cy, r);
  };
  ip.hex = function (v) { return this.night ? mixHex(v, 0x1A2050, 0.35) : v; };
  ip.col = function (v, a) { return rgb(this.hex(v), a === undefined ? 1 : a); };
  ip.dk = function (v, f) { return this.col(mixHex(v, 0x000000, f === undefined ? 0.18 : f)); };
  ip.lt = function (v, f) { return this.col(mixHex(v, 0xFFFFFF, f === undefined ? 0.25 : f)); };
  ip.on = function (g) { return new IP(g, this.t, this.seed, this.night, this.seat); };
  ip.moved = function (x, y, scale) {
    var g = this.c.translate(x, y);
    if (scale !== undefined && scale !== 1) g = g.scale(scale, scale);
    return this.on(g);
  };
  ip.clipped = function (p) { return this.on(this.c.clip(p)); };
  ip.softShadow = function (w, x) {
    var g = this.c.translate(x || 0, 0).scale(1, 0.2);
    g.fillRadial(ellipsePath(-w, -w, 2 * w, 2 * w), [rgb(0, 0.28), rgb(0, 0.12), rgb(0, 0)], 0, 0, w);
  };
  ip.shadow = function (w) { this.softShadow(w * 1.25); };

  // People
  //
  // People are drawn in "percent of height" units (h = 100) so proportions stay the same at any size.

  ip.person = function (st, pose) {
    var h = st.h;
    if (pose === "lie") {
      this.softShadow(h * 0.56);
      var lg = this.c.translate(h * 0.5, -h * 0.165).rotate(-90 * DEG).scale(0.78, 1);
      this.on(lg).personBody(st, "lie");
      return;
    }
    this.softShadow(h * (st.kind === "baby" ? 0.32 : 0.27));
    if (st.glow) this.glow(0, -h * 0.55, h * 0.8, rgb(0xFFF3C4, 0.5));
    var g = this.c;
    if (st.wings) g = g.translate(0, Math.sin(this.t * 1.8 + this.seed) * 3);
    this.on(g).personBody(st, pose);
  };

  ip.personBody = function (st, pose) {
    var p = this.on(this.c.scale(st.h / 100, st.h / 100));
    if (st.kind === "baby") { p.baby(st); return; }
    var drop = pose === "sit" ? 15 : (pose === "kneel" ? 20 : 0);
    p.moved(0, drop).figure(st, pose, -drop);
  };

  ip.robePath = function (neck, waist, hem, flare, wf, round) {
    var p = P(), mid = (neck + waist) / 2, low = (waist + hem) / 2 - 4;
    p.moveTo(-6 * wf, neck);
    Q(p, -15 * wf, neck + 7, -13 * wf, neck);
    Q(p, -14 * wf, waist, -16.5 * wf, mid);
    Q(p, -flare, hem, -15 * wf, low);
    Q(p, flare, hem, 0, hem + (round ? 6 : 2.5));
    Q(p, 14 * wf, waist, 15 * wf, low);
    Q(p, 15 * wf, neck + 7, 16.5 * wf, mid);
    Q(p, 6 * wf, neck, 13 * wf, neck);
    p.closePath();
    return p;
  };

  ip.figure = function (st, pose, gy) {
    var self = this, t = this.t, seed = this.seed, k, p;
    var kind = st.kind;
    var child = kind === "child";
    var sit = pose === "sit", kneel = pose === "kneel", up = pose === "up", walk = pose === "walk";
    var neck = child ? -66 : -78;
    var waist = child ? -40 : -50;
    var wf = child ? 0.9 : 1.0;
    var short = (kind === "soldier" || child) && !sit && !kneel;
    var hem = gy - 3;
    if (sit) hem = -44;
    if (short) hem = kind === "soldier" ? -30 : -15;
    var flare = kneel ? 25 : (sit ? 17 : (short ? 17 : (kind === "angel" ? 24 : 21)));
    var skinHex = this.hex(st.skin != null ? st.skin : SKIN_TONES[Math.abs(seed) % SKIN_TONES.length]);
    var hairHex = st.hair != null ? st.hair : HAIR_TONES[Math.abs(Math.trunc(seed / 3)) % HAIR_TONES.length];
    var robeHex = st.robe;
    var skin = rgb(skinHex);
    var sandal = this.col(0x5A3A22);
    var holds = (st.staff || kind === "soldier") && !sit && !kneel;

    // Wings behind everything.
    if (st.wings) this.wings();

    // Royal cape.
    if (kind === "royal") {
      var bottom = sit ? gy - 2 : hem;
      p = P();
      p.moveTo(-14, neck + 4); Q(p, -27, bottom, -25, -40);
      p.lineTo(27, bottom); Q(p, 14, neck + 4, 25, -40); p.closePath();
      this.fill(p, this.dk(robeHex, 0.3));
    }

    // Things that hang behind the head (veil, headcloth, long hair).
    var hc = child ? -80 : -88;
    var hs = child ? 1.3 : 1.0;
    var headP = this.moved(0, hc, hs);
    headP.headBack(st, hairHex);

    // Staff or spear sits behind the hand.
    if (holds && st.staff) {
      var sx = up ? 25 : 22, top = up ? -128 : -106, bot = up ? -78 : gy;
      this.line([sx, bot], [sx - 0.5, top], this.col(0x7A5230), 2.8);
      if (st.crook) {
        p = P();
        p.moveTo(sx - 0.5, top + 1); Q(p, sx + 6.5, top - 6, sx - 1, top - 8.5);
        Q(p, sx + 9, top + 2, sx + 11.5, top - 5);
        this.c.stroke(p, this.col(0x7A5230), 2.8, "round");
      } else {
        this.oval(sx - 0.5, top, 2.4, 2.4, this.col(0x6A4426));
      }
    }
    if (holds && kind === "soldier") {
      this.line([23, gy], [23, -122], this.col(0x6B4426), 2.6);
      this.poly([[20.5, -121], [23, -133], [25.5, -121]], this.col(0xB5B9C1));
    }

    // Feet and legs.
    if (short) {
      [-1, 1].forEach(function (side) {
        self.rect(side * 6 - 2.6, hem - 2, 5.2, gy - hem, skin);
        if (kind === "soldier") self.rect(side * 6 - 2.9, gy - 13, 5.8, 12, self.col(0x6B4426));
      });
    }
    if (kneel) {
      this.oval(-17, gy - 2.2, 6, 2.6, sandal);
    } else if (!sit) {
      var sw = walk ? Math.sin(t * 4 + seed) * 3.5 : 0;
      var lx = walk ? -8 - sw : -6.5, rx = walk ? 8 + sw : 6.5;
      [[lx, gy - (walk ? 1.2 : 1.8)], [rx, gy - (walk ? 2.6 : 1.8)]].forEach(function (f) {
        self.oval(f[0], f[1], 5, 2.3, sandal);
        self.oval(f[0], f[1] - 0.8, 3.4, 1.4, skin);
      });
    }

    // Something to sit on.
    if (sit && this.seat === 1) {
      var wood = 0x7A5230;
      this.rect(-13, -37, 3.5, gy + 37, this.dk(wood, 0.2)); this.rect(8.5, -37, 3.5, gy + 37, this.dk(wood, 0.2));
      this.line([-11, gy - 8], [10, gy - 8], this.dk(wood, 0.25), 1.6);
      this.rrect(-16, -41, 30, 5, 1.5, this.col(wood));
    } else if (sit && this.seat === 2) {
      var rock = P();
      rock.moveTo(-20, gy); Q(rock, -12, -42, -21, -38);
      Q(rock, 14, -41, 1, -46); Q(rock, 19, gy, 21, -30); rock.closePath();
      this.fill(rock, this.col(0x9A9088));
      this.clipped(rock).oval(14, -24, 14, 22, rgb(0x000000, 0.15));
    }

    // Robe body.
    var robeP = this.robePath(neck, waist, hem, flare, wf, kneel || sit);
    this.fill(robeP, this.col(robeHex));
    var r = this.clipped(robeP);
    if (kind === "cloak" || kind === "pharisee") {
      var tunic = mixHex(robeHex, 0xEFE6D2, 0.62);
      r.poly([[-4, neck], [4, neck], [6.5, waist], [10, hem + 4], [-10, hem + 4], [-6.5, waist]], this.col(tunic));
      r.c.stroke(trimmedPolygon([[-4, neck], [-6.5, waist], [-10, hem + 4]], 0.66), this.dk(robeHex, 0.25), 1);
      r.c.stroke(trimmedPolygon([[4, neck], [6.5, waist], [10, hem + 4]], 0.66), this.dk(robeHex, 0.25), 1);
    }
    // Light from the upper left: shade the right side, lift the left edge.
    p = P();
    p.moveTo(5, neck - 4); Q(p, 9, hem + 6, 12, (neck + hem) / 2);
    p.lineTo(40, hem + 6); p.lineTo(40, neck - 4); p.closePath();
    r.fill(p, rgb(0x000000, 0.13));
    p = P();
    p.moveTo(-10, neck); Q(p, -16, hem + 6, -12, waist);
    p.lineTo(-40, hem + 6); p.lineTo(-40, neck); p.closePath();
    r.fill(p, rgb(0xFFFFFF, 0.1));
    if (!sit && hem - waist > 20) {
      r.curve([-4, waist + 4], [-7, (waist + hem) / 2], [-8.5, hem], rgb(0x000000, 0.12), 1.3);
      r.curve([5, waist + 4], [7.5, (waist + hem) / 2], [11, hem], rgb(0x000000, 0.12), 1.3);
      r.curve([-12, waist + 8], [-14, (waist + hem) / 2], [-16, hem], rgb(0xFFFFFF, 0.12), 1);
    }
    r.rect(-40, hem - 2.5, 80, 4, rgb(0x000000, 0.12));

    // Garment details by kind.
    switch (kind) {
      case "royal": {
        var gold = this.col(st.sash != null ? st.sash : 0xD9A43A);
        r.rect(-40, hem - 5, 80, 2.6, gold);
        r.rect(-1.7, neck + 3, 3.4, hem - neck, gold);
        for (k = 0; k < 4; k++) r.oval(0, neck + 12 + k * 9, 1.2, 1.2, this.col(0xF4E3A6));
        break;
      }
      case "woman":
        r.rect(-40, hem - 8, 80, 2.2, this.lt(st.headColor, 0.25));
        r.rect(-40, hem - 5, 80, 1, this.col(st.headColor, 0.8));
        break;
      case "priest": {
        var blue = this.col(st.sash != null ? st.sash : 0x3E6DB5);
        r.rect(-11, -70, 22, 32, blue);
        r.c.stroke(rectPath(-11, -70, 22, 32), this.col(0xD9A43A), 1.2);
        this.rrect(-6.5, -69, 13, 13, 1.2, this.col(0xD9A43A));
        var gems = [0xC0392B, 0x2E8B57, 0x3E6DB5, 0x8E44AD, 0xE67E22, 0x16A085, 0xC0392B, 0x2980B9, 0xF1C40F];
        for (k = 0; k < 9; k++) this.rect(-5.2 + (k % 3) * 3.7, -67.6 + Math.trunc(k / 3) * 3.7, 2.8, 2.8, this.col(gems[k]));
        r.rect(-40, hem - 6, 80, 2, blue);
        break;
      }
      case "pharisee":
        [-1, 1].forEach(function (side) {
          for (var j = 0; j < 3; j++) {
            var lxx = side * (flare - 3 - j * 2.2);
            self.line([lxx, hem - 1], [lxx + side * 0.6, hem + 4], self.col(j === 1 ? 0xFFFFFF : 0x3E6DB5), 1);
          }
        });
        r.rect(-40, hem - 6, 80, 1.6, this.col(0xD9A43A));
        break;
      case "soldier": {
        var bronze = 0xB8925A;
        var plate = P();
        plate.moveTo(-13, neck + 3); Q(plate, 13, neck + 3, 0, neck - 1);
        plate.lineTo(12.5, waist + 1); Q(plate, -12.5, waist + 1, 0, waist + 4); plate.closePath();
        this.fill(plate, this.col(bronze));
        this.clipped(plate).rect(4, neck - 4, 12, 40, rgb(0x000000, 0.15));
        this.curve([-6, neck + 10], [-3, neck + 16], [-6, neck + 22], this.lt(bronze, 0.35), 1.2);
        this.curve([6, neck + 10], [3, neck + 16], [6, neck + 22], this.dk(bronze, 0.2), 1.2);
        if (short) for (k = 0; k < 6; k++) this.rrect(-13.2 + k * 4.45, waist + 1, 3.8, 12, 1, this.col(k % 2 === 0 ? 0x8A5A32 : 0x7A4C2A));
        this.rrect(-13.8, waist - 1, 27.6, 3.4, 1.2, this.col(0x6E4A2A));
        break;
      }
      case "jesus": {
        var red = st.sash != null ? st.sash : 0xB8322E;
        var mantle = P();
        mantle.moveTo(-15, neck + 7); Q(mantle, -5, neck + 1, -12, neck);
        Q(mantle, 14.5, waist + 3, 2, neck + 18);
        Q(mantle, flare + 0.5, hem, 17, (waist + hem) / 2);
        mantle.lineTo(Math.max(flare - 10, 6), hem + 1);
        Q(mantle, 2, waist - 1, 8, (waist + hem) / 2);
        Q(mantle, -15, neck + 15, -8, neck + 17);
        mantle.closePath();
        this.fill(mantle, this.col(red));
        var m = this.clipped(mantle);
        m.rect(9, neck, 20, 120, rgb(0x000000, 0.14));
        m.curve([-6, neck + 6], [2, neck + 14], [10, waist + 2], this.dk(red, 0.25), 1.2);
        m.curve([9, waist + 6], [12, (waist + hem) / 2], [12, hem], this.dk(red, 0.25), 1.2);
        break;
      }
    }

    // Belt.
    if (kind !== "soldier" && kind !== "jesus") {
      var beltHex;
      switch (kind) {
        case "woman": beltHex = mixHex(st.headColor, 0x000000, 0.2); break;
        case "angel": case "pharisee": case "priest": beltHex = st.sash != null ? st.sash : 0xD9A43A; break;
        case "royal": beltHex = 0xD9A43A; break;
        default: beltHex = 0x6B4A2E;
      }
      var by = sit ? -54 : waist;
      r.fill(rrPath(-16, by - 2.2, 32, 4.4, 2), this.col(beltHex));
      if (!sit) {
        this.line([3, by + 1.5], [4.5, by + 11], this.col(beltHex), 1.8);
        this.line([5.5, by + 1.5], [8, by + 9], this.col(beltHex), 1.6);
      }
    }

    // Seated: lap and shins come forward.
    if (sit) {
      var lap = rrPath(-13, -53, 41, 13, 6);
      this.fill(lap, this.col(robeHex));
      this.clipped(lap).rect(-20, -44, 60, 6, rgb(0x000000, 0.12));
      this.rrect(17, -46, 11.5, gy + 46 - 1.5, 4, this.dk(robeHex, 0.1));
      this.oval(28.5, gy - 1.8, 5.5, 2.3, sandal);
      this.oval(28.5, gy - 2.6, 3.6, 1.4, skin);
    }

    // Arms.
    var sleeve = kind === "soldier" ? skinHex : this.hex(robeHex);
    function arm(side, elbow, hand) {
      var shx = side * 13.5 * wf, shy = neck + 8;
      var ap = P(); ap.moveTo(shx, shy); Q(ap, hand[0], hand[1], elbow[0], elbow[1]);
      var lw = kind === "soldier" ? 5 : 7.5;
      self.c.stroke(ap, rgb(sleeve), lw, "round", "round");
      if (side > 0) self.c.stroke(ap, op(BLACK, 0.1), lw, "round", "round");
      var dx = hand[0] - elbow[0], dy = hand[1] - elbow[1], len = Math.max(Math.sqrt(dx * dx + dy * dy), 0.01);
      var ux = dx / len, uy = dy / len;
      if (kind === "soldier") {
        var sp2 = P();
        sp2.moveTo(shx - 4.5, shy + 4); Q(sp2, shx + 4.5, shy + 4, shx, shy - 6); sp2.closePath();
        self.fill(sp2, self.col(0xA88452));
      } else {
        self.oval(hand[0] - ux * 2, hand[1] - uy * 2, 4.3, 4.3, rgb(mixHex(sleeve, 0x000000, 0.18)));
      }
      self.oval(hand[0] + ux * 1.2, hand[1] + uy * 1.2, 3.3, 3.5, skin);
    }
    switch (pose) {
      case "up":
        arm(-1, [-22, -84], [-25, -97]); arm(1, [22, -84], [25, -97]);
        break;
      case "kneel":
        arm(-1, [-17, -54], [-2.4, -60]); arm(1, [17, -54], [2.4, -60]);
        p = P();
        p.moveTo(-3, -57); Q(p, 0, -68, -3.2, -64);
        Q(p, 3, -57, 3.2, -64); p.closePath();
        this.fill(p, skin);
        break;
      case "sit":
        arm(-1, [-17, -58], [-2, -55]); arm(1, [17, -58], [13, -55]);
        break;
      case "walk": {
        var sw2 = Math.sin(t * 4 + seed) * 3.5;
        arm(-1, [-18 - sw2 * 0.3, -60], [-16 - sw2, -46]); arm(1, [18 + sw2 * 0.3, -60], [16 + sw2, -46]);
        break;
      }
      default:
        arm(-1, [-19, -60], [-17, -46]);
        if (holds) arm(1, [21, -62], [21.5, -55]);
        else if (Math.abs(seed) % 3 === 1 && pose !== "lie") arm(1, [23, -57], [21, -66]);
        else arm(1, [19, -60], [17, -46]);
    }
    if (st.shield && !up) {
      var br = 0xB08D57;
      this.oval(-17, -50, 11, 13.5, this.col(br));
      this.c.stroke(ellipsePath(-27, -62.5, 20, 25), this.dk(br, 0.3), 1.6);
      this.c.stroke(ellipsePath(-23, -57.5, 12, 15), this.lt(br, 0.3), 1);
      this.oval(-17, -50, 3, 3.6, this.dk(br, 0.25));
      this.oval(-18, -51, 1, 1.2, this.lt(br, 0.5));
    }
    if (kind === "royal") this.oval(0, neck + 2, 8.5, 3.6, this.col(0xD9A43A));

    // Neck and head.
    this.rect(-3.2, neck - 7, 6.4, 9, rgb(mixHex(skinHex, 0x000000, 0.15)));
    headP.head(st, pose, skinHex, hairHex);
  };

  ip.wings = function () {
    var flap = Math.sin(this.t * 2.2 + this.seed) * 5;
    var edge = [[50, -90], [42, -74], [32, -61], [20, -50], [8, -52]];
    var self = this;
    [-1, 1].forEach(function (side) {
      var wing = P();
      wing.moveTo(side * 6, -74);
      Q(wing, side * 58, -108 - flap, side * 22, -114);
      var prev = [58, -108 - flap];
      for (var i = 0; i < edge.length; i++) {
        var e = edge[i];
        var ey = e[1] - flap * (e[1] < -70 ? 0.5 : 0.15);
        Q(wing, side * e[0], ey, side * ((prev[0] + e[0]) / 2 + 5), (prev[1] + ey) / 2 + 6);
        prev = [e[0], ey];
      }
      wing.closePath();
      self.fill(wing, rgb(0xFFFFFF, 0.96));
      self.clipped(wing).oval(side * 20, -66, 26, 20, rgb(0xE9DFC6, 0.6));
      var feathers = P();
      for (var k = 0; k < 3; k++) {
        var ek = edge[k];
        feathers.moveTo(side * 12, -76 + k * 6);
        Q(feathers, side * (ek[0] - 4), ek[1] - flap * 0.4, side * (ek[0] * 0.5), ek[1] - 10);
      }
      self.c.stroke(feathers, rgb(0xD8CCB0), 1);
    });
  };

  /** Parts of the head that fall behind the body (head coordinates: face centre at 0,0, chin at +11). */
  ip.headBack = function (st, hairHex) {
    var p;
    switch (st.head) {
      case "cloth":
        p = P();
        p.moveTo(-11.6, -3); p.lineTo(-16, 21); Q(p, 16, 21, 0, 24);
        p.lineTo(11.6, -3); p.closePath();
        this.fill(p, this.col(st.headColor));
        this.clipped(p).rect(2, -10, 20, 40, rgb(0x000000, 0.12));
        break;
      case "veil":
        p = P();
        p.moveTo(-12, -4); p.lineTo(-19.5, 40); Q(p, 19.5, 40, 0, 44);
        p.lineTo(12, -4); p.closePath();
        this.fill(p, this.col(st.headColor));
        this.clipped(p).rect(3, -10, 20, 60, rgb(0x000000, 0.14));
        break;
      case "longHair":
        p = P();
        p.moveTo(-11, -5); p.lineTo(-13, 19); Q(p, 13, 19, 0, 23);
        p.lineTo(11, -5); p.closePath();
        this.fill(p, this.col(hairHex));
        break;
      case "crown":
        if (st.beard == null) {
          p = P();
          p.moveTo(-11, -4); p.lineTo(-13.5, 21); Q(p, 13.5, 21, 0, 25);
          p.lineTo(11, -4); p.closePath();
          this.fill(p, this.col(hairHex));
        }
        break;
    }
  };

  ip.head = function (st, pose, skinHex, hairHex) {
    var self = this, p, k;
    var skin = rgb(skinHex), skinDk = rgb(mixHex(skinHex, 0x000000, 0.16));
    var hairC = this.col(hairHex);
    var closed = pose === "lie" || pose === "kneel";
    var joy = pose === "up";
    if (["hair", "crown", "turban", "none"].indexOf(st.head) >= 0) {
      this.oval(-9.8, 1, 2.1, 2.9, skin); this.oval(9.8, 1, 2.1, 2.9, skin);
    }
    var face = ellipsePath(-10, -11, 20, 22);
    this.fill(face, skin);
    this.clipped(face).oval(7, 2, 8, 14, rgb(0x000000, 0.07));

    // Eyes, brows, nose, cheeks.
    var eye = rgb(0x2A1A12);
    var brow = rgb(mixHex(this.hex(hairHex), 0x000000, 0.15));
    [-1, 1].forEach(function (side) {
      var ex = side * 3.8, ey = 0.6;
      if (closed) {
        self.curve([ex - 1.6, ey], [ex, ey + 1.4], [ex + 1.6, ey], eye, 0.8);
      } else {
        self.oval(ex, ey, 1.2, 1.55, eye);
        self.oval(ex + 0.4, ey - 0.55, 0.42, 0.42, op(WHITE, 0.9));
        if (st.kind === "woman" || (st.kind === "royal" && st.beard == null)) self.line([side * 4.9, ey - 1], [side * 5.9, ey - 1.8], eye, 0.5);
      }
      var by = joy ? -4.4 : -3.6;
      self.curve([side * 2, by + 0.3], [side * 3.8, by - 0.9], [side * 5.6, by + 0.2], brow, 0.9);
    });
    this.curve([0.2, 1.8], [1.4, 3.4], [-0.3, 3.6], skinDk, 0.75);
    this.oval(-5.8, 3.6, 1.9, 1.2, rgb(0xE0786A, 0.28)); this.oval(5.8, 3.6, 1.9, 1.2, rgb(0xE0786A, 0.28));

    // Beard.
    var mouthY = 5.6;
    if (st.beard != null) {
      var bh = st.beard === OWN_HAIR ? hairHex : st.beard;
      var light = ((bh >>> 16) & 0xFF) > 0xB0;
      var len = light ? 20.0 : 14.5;
      var bp = P();
      bp.moveTo(-9.9, -1);
      Q(bp, 0, len, -10, len - 2);
      Q(bp, 9.9, -1, 10, len - 2);
      bp.lineTo(8.6, 0.6);
      Q(bp, 3.4, 4.0, 7.2, 5.4);
      Q(bp, -3.4, 4.0, 0, 2.6);
      Q(bp, -8.6, 0.6, -7.2, 5.4);
      bp.closePath();
      this.fill(bp, this.col(bh));
      this.clipped(bp).oval(5, len, 10, 7, rgb(0x000000, 0.12));
      if (light) this.curve([-3, 9], [-2, 13], [-3.5, 17], rgb(0x000000, 0.08), 0.8);
      mouthY = 6.4;
    }
    if (joy) {
      this.oval(0, mouthY + 0.4, 1.7, 1.4, rgb(0x6A2A22));
    } else {
      this.curve([-2.2, mouthY], [0, mouthY + 1.4], [2.2, mouthY], st.beard == null ? rgb(0x8A3A2A) : rgb(0xC07A62), 0.85);
    }

    // Head coverings.
    switch (st.head) {
      case "cloth": {
        var cap = P();
        cap.moveTo(-11.7, 1);
        ARC(cap, 0, 0, 11.7, 180, 0, false);
        cap.lineTo(11.7, 1); Q(cap, -11.7, 1, 0, -10.5); cap.closePath();
        this.fill(cap, this.col(st.headColor));
        [-1, 1].forEach(function (side) {
          self.poly([[side * 11.7, 0], [side * 9.6, 0], [side * 10.4, 11], [side * 13.8, 15]], self.col(st.headColor));
        });
        this.poly([[11.7, 0], [9.6, 0], [10.4, 11], [13.8, 15]], rgb(0x000000, 0.12));
        this.clipped(cap).rect(3, -14, 12, 16, rgb(0x000000, 0.1));
        this.curve([-11.6, -3.6], [0, -12.5], [11.6, -3.6], this.col(0x3A2E26), 2);
        break;
      }
      case "veil": {
        p = P();
        p.moveTo(-10.4, 0); ARC(p, 0, -0.5, 10.6, 180, 0, false);
        p.closePath();
        this.fill(p, hairC);
        var hood = P();
        hood.moveTo(-12.9, 22); hood.lineTo(-12.9, 0);
        ARC(hood, 0, 0, 12.9, 180, 0, false);
        hood.lineTo(12.9, 22); hood.lineTo(10.3, 22); hood.lineTo(10.3, 2);
        Q(hood, -10.3, 2, 0, -16); hood.lineTo(-10.3, 22); hood.closePath();
        this.fill(hood, this.col(st.headColor));
        this.clipped(hood).rect(4, -16, 12, 40, rgb(0x000000, 0.12));
        p = P();
        p.moveTo(10.3, 22); p.lineTo(10.3, 2); Q(p, -10.3, 2, 0, -16); p.lineTo(-10.3, 22);
        this.c.stroke(p, this.lt(st.headColor, 0.35), 0.9);
        break;
      }
      case "crown": {
        p = P();
        p.moveTo(-10.4, 1); ARC(p, 0, -0.5, 10.6, 180, 0, false);
        p.lineTo(10.4, 1); Q(p, -10.4, 1, 0, -11); p.closePath();
        this.fill(p, hairC);
        var gold = 0xE8B83A;
        var crown = P();
        crown.moveTo(-9.4, -6); crown.lineTo(-10.2, -16.5); crown.lineTo(-5, -11); crown.lineTo(0, -18.5);
        crown.lineTo(5, -11); crown.lineTo(10.2, -16.5); crown.lineTo(9.4, -6);
        Q(crown, -9.4, -6, 0, -4.4); crown.closePath();
        this.fill(crown, this.col(gold));
        this.clipped(crown).rect(-12, -9.5, 24, 6, rgb(0x000000, 0.1));
        this.clipped(crown).rect(3, -20, 10, 16, rgb(0x000000, 0.1));
        [[-10.2, -16.5], [0.0, -18.5], [10.2, -16.5]].forEach(function (q) { self.oval(q[0], q[1], 1.3, 1.3, self.lt(gold, 0.4)); });
        this.oval(0, -8.4, 1.5, 1.5, this.col(0xC0392B)); this.oval(-5.6, -8.2, 1.1, 1.1, this.col(0x3E6DB5)); this.oval(5.6, -8.2, 1.1, 1.1, this.col(0x3E6DB5));
        break;
      }
      case "helmet": {
        var bronze = 0x9EA4AE;
        p = P();
        p.moveTo(-11.4, -1.5); ARC(p, 0, -2, 11.4, 180, 0, false);
        p.closePath();
        this.fill(p, this.col(bronze));
        this.curve([-7, -9], [-3, -12.5], [2, -12.5], this.lt(bronze, 0.45), 1.2);
        this.rrect(-12.2, -1, 3.6, 9.5, 1.6, this.dk(bronze, 0.12));
        this.rrect(8.6, -1, 3.6, 9.5, 1.6, this.dk(bronze, 0.22));
        this.rrect(-12.6, -3.6, 25.2, 3, 1.5, this.dk(bronze, 0.2));
        var crest = P();
        crest.moveTo(-9.5, -11.5); Q(crest, 9.5, -11.5, 0, -31);
        Q(crest, -9.5, -11.5, 0, -15); crest.closePath();
        this.fill(crest, this.col(0xB8322E));
        var bristle = P();
        for (k = 0; k < 5; k++) { var x = -6 + k * 3; bristle.moveTo(x, -13); bristle.lineTo(x * 1.1, -19); }
        this.c.stroke(bristle, this.dk(0xB8322E, 0.3), 0.8);
        break;
      }
      case "turban":
        if (st.kind === "priest") {
          this.rrect(-10.6, -21, 21.2, 17, 6, this.col(st.headColor));
          this.rect(-11.2, -8, 22.4, 4.6, this.col(mixHex(st.headColor, 0x000000, 0.08)));
          this.curve([-10, -14], [0, -11], [10, -16], rgb(0x000000, 0.1), 0.9);
          this.rrect(-3.6, -12.5, 7.2, 3.4, 0.8, this.col(0xD9A43A));
        } else {
          this.oval(0, -9, 12.4, 6.2, this.col(st.headColor));
          this.oval(0.8, -12.4, 10.6, 5.4, this.lt(st.headColor, 0.12));
          this.curve([-11.4, -8], [-1, -4.4], [10.8, -12], rgb(0x000000, 0.13), 0.9);
          this.curve([-10, -12.5], [0, -9], [9.6, -16], rgb(0x000000, 0.1), 0.9);
          if (st.kind === "pharisee") this.rrect(-1.9, -6.4, 3.8, 3.2, 0.6, rgb(0x2A2A2E));
        }
        break;
      case "hair": {
        var capP = P();
        capP.moveTo(-10.6, -0.5); ARC(capP, 0, -1, 10.8, 180, 0, false);
        capP.lineTo(10.6, -0.5);
        Q(capP, 5, -5.2, 9, -6.5);
        Q(capP, 0, -5.8, 2.5, -3.8);
        Q(capP, -5, -5.2, -2.5, -3.8);
        Q(capP, -10.6, -0.5, -9, -6.5);
        capP.closePath();
        this.fill(capP, hairC);
        if (st.wings) {
          var curls = P();
          for (k = 0; k < 8; k++) {
            var a = PI * (1.05 - k * 0.157);
            addEllipse(curls, Math.cos(a) * 10.4 - 3, -1 - Math.sin(a) * 10.4 - 3, 6, 6);
          }
          this.fill(curls, hairC);
          this.curve([-5, -9], [0, -11.5], [5, -9], this.lt(hairHex, 0.4), 1);
        } else if (st.beard != null) {
          this.oval(-10.2, 1, 2.6, 4.6, hairC); this.oval(10.2, 1, 2.6, 4.6, hairC);
        }
        break;
      }
      case "longHair":
        p = P();
        p.moveTo(-10.9, 3); p.lineTo(-10.9, -1);
        ARC(p, 0, -1, 10.9, 180, 0, false);
        p.lineTo(10.9, 3); Q(p, 0, -6.5, 6, -7.5);
        Q(p, -10.9, 3, -6, -7.5); p.closePath();
        this.fill(p, hairC);
        this.line([0, -11.4], [0, -7], this.lt(hairHex, 0.25), 0.8);
        break;
    }
  };

  ip.baby = function (st) {
    var self = this, k;
    var cloth = 0xF2E6CC;
    var body = rrPath(-21, -84, 42, 82, 21);
    this.fill(body, this.col(cloth));
    var b = this.clipped(body);
    b.rect(4, -90, 30, 100, rgb(0x000000, 0.1));
    for (k = 0; k < 3; k++) b.curve([-24, -46 + k * 14], [0, -36 + k * 14], [24, -54 + k * 14], this.dk(cloth, 0.12), 2);
    var skinHex = this.hex(SKIN_TONES[Math.abs(this.seed) % SKIN_TONES.length]);
    this.oval(0, -66, 13, 13.5, rgb(skinHex));
    this.curve([-3, -78], [2, -83], [4, -77], this.col(0x5A3A22), 2);
    [-1, 1].forEach(function (side) { self.curve([side * 4.5 - 2, -66], [side * 4.5, -64], [side * 4.5 + 2, -66], rgb(0x2A1A12), 1.2); });
    this.oval(-7, -61, 2.4, 1.6, rgb(0xE0786A, 0.35)); this.oval(7, -61, 2.4, 1.6, rgb(0xE0786A, 0.35));
    this.curve([-1.6, -58.5], [0, -57.4], [1.6, -58.5], rgb(0x8A3A2A), 1);
    var p = P();
    ARC(p, 0, -66, 15.5, 160, 20, false);
    this.c.stroke(p, this.col(cloth), 4);
  };

  // Animals and things

  ip.tent = function (base) {
    this.softShadow(46, 4);
    var body = P();
    body.moveTo(-42, 0); Q(body, 0, -52, -20, -18);
    Q(body, 42, 0, 20, -18); body.closePath();
    this.fill(body, this.col(base));
    var b = this.clipped(body);
    var p = P();
    p.moveTo(0, -56); Q(p, 10, 2, 6, -20); p.lineTo(50, 2); p.lineTo(50, -56); p.closePath();
    b.fill(p, rgb(0x000000, 0.14));
    b.rect(-50, -19, 100, 3.6, this.col(0x9A4A3A, 0.85));
    b.rect(-50, -13, 100, 1.6, this.col(0x3E5E8A, 0.7));
    b.rect(-50, -33, 100, 2, this.col(0x9A4A3A, 0.6));
    this.poly([[-9, 0], [0, -28], [9, 0]], this.col(0x3A2A18));
    this.poly([[0, -28], [9, 0], [15, 0], [6, -22]], this.lt(base, 0.15));
    this.line([0, -52], [0, -60], this.col(0x6B4426), 2);
    this.line([-26, -12], [-48, 0], this.col(0x8A7A60), 0.8);
    this.line([26, -12], [48, 0], this.col(0x8A7A60), 0.8);
  };

  ip.thing = function (k) {
    var self = this, t = this.t, seed = this.seed, c = this.c, i, r, x, y, p, w, hh;
    switch (k) {
      case "sheep": case "ram": case "goat": {
        this.softShadow(20);
        var goat = k === "goat";
        var wool = goat ? 0x8A6E54 : 0xF3F0E8;
        var face = goat ? 0x6E5440 : 0x3E3838;
        [-9, -4, 5, 9].forEach(function (lx) { self.line([lx, -8], [lx, -0.5], self.col(0x4A4040), 2.2); });
        if (goat) {
          this.rrect(-15, -23, 29, 14, 7, this.col(wool));
          this.rect(-15, -16, 29, 4, rgb(0x000000, 0.1));
          this.curve([-15, -20], [-19, -26], [-17, -28], this.col(wool), 2);
        } else {
          var puffs = [[-11, -14, 6.5], [-6, -19, 7], [1, -20.5, 7], [8, -18, 6.5], [11, -13, 6], [4, -11, 7], [-4, -11, 7]];
          var under = P(), over = P();
          puffs.forEach(function (q) {
            addEllipse(under, q[0] - q[2], q[1] - q[2] + 1.4, 2 * q[2], 2 * q[2]);
            addEllipse(over, q[0] - q[2] * 0.9 - 0.6, q[1] - q[2] * 0.9 - 0.6, 1.8 * q[2], 1.8 * q[2]);
          });
          this.fill(under, this.dk(wool, 0.14));
          this.fill(over, this.col(wool));
        }
        this.fill(rrPath(10.5, -25, 9, 12, 4.5), this.col(face));
        this.oval(10, -22, 3, 1.6, this.col(face));
        this.oval(16.8, -20.6, 0.9, 0.9, WHITE);
        if (!goat) this.oval(14.8, -25, 4, 2.6, this.col(wool));
        if (k === "ram") c.stroke(ellipsePath(9, -26, 8, 8), this.col(0xC9A574), 2.6);
        if (goat) {
          this.curve([13, -25], [12, -31], [8, -32], this.col(0x4A3828), 1.6);
          this.poly([[16, -14], [18, -14], [17, -9]], this.col(0x4A3828));
        }
        break;
      }
      case "cow": {
        this.softShadow(28);
        var hide = 0x8A5A3A;
        [-14, 10].forEach(function (lx) { self.line([lx, -12], [lx, 0], self.dk(hide, 0.25), 3.2); });
        this.rrect(-22, -31, 42, 21, 9, this.col(hide));
        this.oval(-8, -24, 7, 4.5, this.col(0xF1EEE6)); this.oval(6, -27, 4, 3, this.col(0xF1EEE6));
        [-18, 14].forEach(function (lx) { self.line([lx, -12], [lx, 0], self.col(hide), 3.4); });
        this.rrect(18, -36, 13, 12, 5, this.col(hide));
        this.oval(28, -27, 4.5, 3.6, this.col(0xE2B8A8));
        this.oval(24, -32, 0.9, 0.9, BLACK);
        this.line([19, -36], [15, -41], this.col(0xE0D6C0), 2); this.line([29, -36], [32, -41], this.col(0xE0D6C0), 2);
        this.curve([-22, -26], [-27, -18], [-25, -10], this.dk(hide, 0.2), 1.6);
        break;
      }
      case "donkey": case "horse": {
        this.softShadow(26);
        var bodyHex = k === "donkey" ? 0x8E847A : 0x8A5A32;
        var bodyC = this.col(bodyHex), darkC = this.dk(bodyHex, 0.25);
        this.line([-14, -20], [-13, -0.5], darkC, 3.4); this.line([10, -20], [11, -0.5], darkC, 3.4);
        this.rrect(-21, -35, 38, 17, 8.5, bodyC);
        if (k === "donkey") this.oval(-2, -20.5, 13, 3, this.col(0xC9C0B4, 0.7));
        this.line([-17, -20], [-17, -0.5], bodyC, 3.6); this.line([13, -20], [14, -0.5], bodyC, 3.6);
        [-17, -13, 11, 14].forEach(function (lx) { self.rect(lx - 1.8, -2, 3.6, 2, self.col(0x2E2620)); });
        this.poly([[8, -33], [17, -49], [26, -46], [18, -27]], bodyC);
        this.oval(25, -48, 8, 5, bodyC);
        this.oval(31, -45.5, 4, 3.6, k === "donkey" ? this.col(0xC9C0B4) : this.dk(bodyHex, 0.1));
        this.oval(24.5, -50, 0.9, 0.9, this.col(0x1E1610));
        if (k === "donkey") {
          this.line([21, -52], [19, -62], bodyC, 2.6); this.line([24, -52], [25.5, -62], bodyC, 2.6);
          this.curve([10, -34], [15, -45], [20, -51], darkC, 1.6);
        } else {
          this.line([21, -52], [20, -57], bodyC, 2.4); this.line([24, -52], [24.5, -57], bodyC, 2.4);
          this.curve([9, -33], [14, -46], [20, -52], this.col(0x3A2A1E), 3);
        }
        this.curve([-21, -31], [-27, -25], [-25, -15], k === "donkey" ? darkC : this.col(0x3A2A1E), 2.2);
        break;
      }
      case "camel": {
        this.softShadow(30);
        var chide = 0xC99A5E;
        var cbody = this.col(chide), cdark = this.dk(chide, 0.2);
        [-15, 9].forEach(function (lx) { self.line([lx, -30], [lx + 1, -0.5], cdark, 3.6); });
        var torso = P();
        torso.moveTo(-24, -30); Q(torso, -8, -55, -25, -54);
        Q(torso, 10, -40, 6, -55); Q(torso, 16, -34, 14, -40);
        torso.lineTo(14, -27); Q(torso, -24, -30, -6, -21); torso.closePath();
        this.fill(torso, cbody);
        this.clipped(torso).rect(-30, -32, 50, 10, rgb(0x000000, 0.1));
        [-19, 13].forEach(function (lx) { self.line([lx, -28], [lx, -0.5], cbody, 3.8); self.oval(lx, -14, 2.4, 2.2, cbody); });
        this.rrect(-15, -50, 16, 9, 2.5, this.col(0xA8323A));
        this.rect(-15, -45, 16, 1.6, this.col(0xE2B84A));
        p = P();
        p.moveTo(10, -42); Q(p, 25, -62, 24, -40);
        p.lineTo(31, -60); Q(p, 16, -30, 31, -36); p.closePath();
        this.fill(p, cbody);
        this.oval(30, -62, 7.5, 4.4, cbody);
        this.oval(36, -60.5, 3.4, 3, cdark);
        this.line([26, -65], [25, -69], cbody, 1.8);
        this.oval(30, -63.5, 0.9, 0.9, this.col(0x1E1610));
        this.curve([-24, -30], [-28, -24], [-26, -18], cdark, 1.5);
        break;
      }
      case "lion": {
        this.softShadow(26);
        var breathe = 1 + Math.sin(t * 1.5 + seed) * 0.03;
        var fur = 0xD79A4E;
        [-14, 8].forEach(function (lx) { self.line([lx, -10], [lx, 0], self.dk(fur, 0.15), 4); });
        this.oval(-4, -15, 22, 10 * breathe, this.col(fur));
        [-18, 4].forEach(function (lx) { self.line([lx, -10], [lx, 0], self.col(fur), 4.2); });
        this.curve([-24, -16], [-34, -24], [-32, -8], this.col(fur), 2.5);
        this.oval(-32, -8, 2.6, 2.6, this.col(0x8A4A1E));
        var mane = P();
        for (i = 0; i < 10; i++) {
          var a = i / 10 * 2 * PI;
          addEllipse(mane, 18 + Math.cos(a) * 9 - 6, -22 + Math.sin(a) * 9 - 6, 12, 12);
        }
        this.fill(mane, this.col(0x9A5A24));
        this.oval(20, -21, 8.5, 8.5, this.col(0xE3AA5E));
        this.oval(23, -18, 4, 3, this.col(0xF0C88E));
        this.oval(17, -23, 1.2, 1.2, this.col(0x2A1A10)); this.oval(23, -23, 1.2, 1.2, this.col(0x2A1A10));
        this.oval(23.5, -19.5, 1.4, 1, this.col(0x5A3020));
        break;
      }
      case "dove": case "bird": case "raven": {
        var flap = Math.sin(t * 9 + seed) * 5;
        var bc = k === "raven" ? this.col(0x2A2A30) : (k === "dove" ? rgb(0xFFFFFF) : this.col(0x6A6A70));
        this.poly([[-8, -6], [-14, -9], [-14, -3]], bc);
        this.oval(0, -6, 8, 4.5, bc);
        this.oval(7, -9, 3.5, 3.5, bc);
        this.poly([[10, -9], [14, -8], [10, -7]], this.col(0xE0A040));
        this.oval(8, -9.8, 0.7, 0.7, this.col(0x1A1A1A));
        p = P();
        p.moveTo(-3, -8); Q(p, -10, -17 - flap, -9, -10);
        Q(p, 4, -9, 0, -15 - flap * 0.5); p.closePath();
        this.fill(p, k === "dove" ? rgb(0xEEEAE0) : bc);
        if (k === "dove") this.line([12, -7], [17, -5], this.col(0x5C9A3B), 2);
        break;
      }
      case "fish": {
        var wig = Math.sin(t * 5 + seed) * 2;
        this.poly([[-10, -6], [-18, -12 + wig], [-18, wig]], this.col(0x5A8AB8));
        this.oval(0, -6, 12, 6, this.col(0x6A9AC8));
        this.oval(0, -3.5, 10, 2.4, this.col(0xA8C8E4));
        this.oval(6, -8, 1.5, 1.5, rgb(0x0B1A2A));
        break;
      }
      case "bigfish": {
        var bob = Math.sin(t * 0.9 + seed) * 3;
        var f = this.moved(0, bob);
        f.poly([[-70, -30], [-100, -55], [-92, -30], [-100, -5]], this.col(0x3C5A7D));
        f.oval(0, -30, 75, 28, this.col(0x4A6E96));
        f.oval(-5, -18, 62, 13, this.col(0x8FB3D3));
        f.oval(45, -38, 4, 4, WHITE); f.oval(46, -38, 2, 2, rgb(0x0B1A2A));
        f.curve([70, -26], [58, -18], [46, -22], this.col(0x223B57), 2);
        f.poly([[-10, -56], [10, -72], [14, -54]], this.col(0x3C5A7D));
        break;
      }
      case "snake": {
        var sw = Math.sin(t * 3 + seed) * 3;
        p = P();
        p.moveTo(-24, -3);
        CB3(p, 16, -6, -12, -14 + sw, 4, 6 - sw);
        Q(p, 20, -20, 26, -10);
        c.stroke(p, this.col(0x4E8F3A), 5, "round");
        this.oval(21, -22, 4, 3, this.col(0x3E7A2E));
        this.oval(22, -23, 0.8, 0.8, this.col(0x101010));
        this.line([24, -22], [29, -21], this.col(0xC0392B), 1);
        break;
      }
      case "frog":
        this.oval(0, -6, 9, 6, this.col(0x5DAA4A)); this.oval(-4, -12, 3, 3, this.col(0x5DAA4A)); this.oval(4, -12, 3, 3, this.col(0x5DAA4A));
        this.oval(-4, -12, 1.2, 1.2, BLACK); this.oval(4, -12, 1.2, 1.2, BLACK);
        break;
      case "locust":
        for (i = 0; i < 9; i++) {
          x = noise(i, seed) * 80 - 40 + Math.sin(t * 3 + i) * 6; y = -20 - noise(i, seed + 1) * 60;
          this.oval(x, y, 4, 1.8, this.col(0x7A8A3A));
          this.line([x - 2, y - 1], [x + 3, y - 5 - Math.sin(t * 20 + i) * 2], this.col(0xA8B070, 0.8), 1);
        }
        break;
      case "pig":
        this.softShadow(18);
        this.oval(0, -10, 16, 9, this.col(0xE9A9A0));
        this.oval(14, -12, 6, 5, this.col(0xE9A9A0)); this.oval(19, -12, 2.5, 2.5, this.col(0xD08880));
        this.oval(13, -14, 0.8, 0.8, BLACK);
        [-10, -4, 4, 9].forEach(function (lx) { self.line([lx, -4], [lx, 0], self.col(0xD08880), 2.5); });
        break;
      case "dog":
        this.softShadow(16);
        this.rrect(-12, -14, 22, 9, 4, this.col(0x9A7A5A));
        [-9, -4, 5, 8].forEach(function (lx) { self.line([lx, -6], [lx, 0], self.col(0x9A7A5A), 2.5); });
        this.oval(13, -16, 5, 4.5, this.col(0x9A7A5A)); this.oval(11, -19, 2, 3, this.col(0x6A4A3A));
        this.oval(15, -17, 0.8, 0.8, BLACK);
        this.line([-12, -12], [-17, -18], this.col(0x9A7A5A), 2);
        break;
      case "ark": {
        var abob = Math.sin(t * 1.4) * 2;
        var a2 = this.moved(0, abob);
        var hull = P();
        hull.moveTo(-92, -42); hull.lineTo(92, -42); Q(hull, 70, 0, 88, -6);
        hull.lineTo(-70, 0); Q(hull, -92, -42, -88, -6); hull.closePath();
        a2.fill(hull, this.col(0x8A5A32));
        var h2 = a2.clipped(hull);
        for (i = 0; i < 4; i++) h2.line([-96, -33 + i * 10], [96, -33 + i * 10], this.col(0x6E4524), 1.4);
        h2.rect(-100, -14, 200, 20, rgb(0x000000, 0.14));
        a2.line([-92, -42], [92, -42], this.col(0x5E3A1C), 3);
        a2.rect(-52, -72, 104, 30, this.col(0xA8743F));
        a2.rect(20, -72, 32, 30, rgb(0x000000, 0.1));
        a2.poly([[-62, -70], [0, -94], [62, -70]], this.col(0x6E4524));
        a2.poly([[0, -94], [62, -70], [30, -70]], rgb(0x000000, 0.12));
        for (i = 0; i < 4; i++) a2.rrect(-40 + i * 22, -64, 10, 10, 2, this.col(0x4A2E17));
        break;
      }
      case "boat": case "ship": {
        var big = k === "ship";
        var bbob = Math.sin(t * 1.5 + seed) * 2;
        var b = this.on(c.translate(0, bbob).rotate(Math.sin(t * 1.5) * 2 * DEG));
        w = big ? 70 : 44;
        b.line([0, -18], [0, big ? -110 : -70], this.col(0x5B3B20), 3);
        var sail = P();
        sail.moveTo(2, big ? -106 : -66); Q(sail, big ? 50 : 32, -24, big ? 40 : 26, big ? -70 : -48);
        sail.lineTo(2, -24); sail.closePath();
        b.fill(sail, this.col(0xF4EAD4));
        b.clipped(sail).oval(big ? 40 : 26, -40, 16, 30, rgb(0x000000, 0.08));
        if (big) b.poly([[-2, -100], [-40, -30], [-2, -30]], this.col(0xE8DCC0));
        var bhull = P();
        bhull.moveTo(-w, -20); bhull.lineTo(w, -20); Q(bhull, w * 0.72, 2, w * 0.95, -2);
        bhull.lineTo(-w * 0.72, 2); Q(bhull, -w, -20, -w * 0.95, -2); bhull.closePath();
        b.fill(bhull, this.col(0x7A4A26));
        var bh2 = b.clipped(bhull);
        for (i = 0; i < 3; i++) bh2.line([-w - 4, -13 + i * 6], [w + 4, -13 + i * 6], this.col(0x5E3818), 1);
        bh2.rect(-w, -4, w * 2, 8, rgb(0x000000, 0.15));
        b.line([-w, -20], [w, -20], this.col(0x5A3418), 3);
        b.line([-w, -21.5], [w, -21.5], this.col(0xA0703E), 1);
        break;
      }
      case "tent":
        this.tent(0xD8B888);
        break;
      case "altar":
        this.softShadow(32);
        for (r = 0; r < 3; r++) {
          for (var kk = 0; kk < 3; kk++) {
            x = -26 + kk * 17.3 + (r % 2 === 0 ? 0 : -3); y = -26 + r * 8.7;
            var tone = mixHex(0x8C8074, 0xA89C8E, noise(r * 3 + kk, 40));
            this.rrect(x + 0.6, y + 0.6, 16.1, 7.5, 2, this.col(tone));
          }
        }
        this.rect(8, -26, 20, 26, rgb(0x000000, 0.1));
        break;
      case "fire":
        for (i = 0; i < 3; i++) this.line([(i - 1) * 7 - 5, -1], [(i - 1) * 7 + 5, -4], this.col(0x5A3A22), 2.4);
        for (i = 0; i < 3; i++) {
          hh = 26 * (0.8 + 0.2 * Math.sin(t * 10 + i * 2));
          x = (i - 1) * 8;
          this.poly([[x - 8, 0], [x + Math.sin(t * 8 + i) * 3, -hh], [x + 8, 0]], rgb(0xF07A2A, 0.95));
          this.poly([[x - 4, 0], [x, -hh * 0.6], [x + 4, 0]], rgb(0xFFD25A));
        }
        this.glow(0, -12, 36, rgb(0xFFB347, 0.45));
        break;
      case "burningbush":
        this.glow(0, -24, 50, rgb(0xFFB347, 0.5));
        for (i = 0; i < 6; i++) this.oval(-14 + (i % 3) * 14, -14 - Math.trunc(i / 3) * 14, 12, 10, this.col(i % 2 === 0 ? 0x3E7A3A : 0x4E8A44));
        for (i = 0; i < 5; i++) {
          hh = 30 * (0.75 + 0.25 * Math.sin(t * 9 + i * 1.6));
          x = (i - 2) * 9;
          this.poly([[x - 7, -10], [x + Math.sin(t * 7 + i) * 3, -10 - hh], [x + 7, -10]], rgb(0xF07A2A, 0.9));
          this.poly([[x - 3, -10], [x, -10 - hh * 0.6], [x + 3, -10]], rgb(0xFFE27A));
        }
        break;
      case "tree": {
        this.softShadow(32);
        var sway = Math.sin(t * 0.8 + seed) * 2;
        var bark = 0x6B4426;
        this.poly([[-5, 0], [-3.5, -30], [-11, -46], [-7, -48], [0, -37], [6, -50], [10, -48], [3.5, -30], [5, 0]], this.col(bark));
        this.poly([[1, 0], [1.5, -30], [6, -48], [10, -48], [3.5, -30], [5, 0]], this.dk(bark, 0.2));
        var back = [[-18, -56, 18, 15], [18, -58, 18, 15], [0, -72, 22, 18], [-6, -50, 14, 10], [10, -50, 14, 10]];
        var front = [[-11, -61, 15, 12], [9, -65, 16, 13], [-1, -77, 14, 10]];
        var bp = P(), fp = P();
        back.forEach(function (q) { addEllipse(bp, q[0] + sway - q[2], q[1] - q[3], q[2] * 2, q[3] * 2); });
        front.forEach(function (q) { addEllipse(fp, q[0] + sway - q[2], q[1] - q[3], q[2] * 2, q[3] * 2); });
        this.fill(bp, this.col(0x2F7A44));
        this.fill(fp, this.col(0x3E9B52));
        this.oval(-13 + sway, -66, 7, 4.5, this.col(0x6CC07A, 0.7)); this.oval(4 + sway, -80, 6, 3.6, this.col(0x6CC07A, 0.7));
        break;
      }
      case "palm": {
        this.softShadow(18);
        var trunk = P(); trunk.moveTo(0, 0); Q(trunk, 4, -78, -7, -40);
        c.stroke(trunk, this.col(0x8A6438), 6.5, "round");
        var rings = P();
        for (i = 1; i < 9; i++) {
          var u = i / 9, rx = 2 * (1 - u) * u * -7 + u * u * 4, ry = -78 * u * u - 2 * (1 - u) * u * 40;
          rings.moveTo(rx - 3, ry + 0.8); rings.lineTo(rx + 3, ry - 0.8);
        }
        c.stroke(rings, this.col(0x5E4224), 1.1);
        for (i = 0; i < 7; i++) {
          var an = i / 7 * 2 * PI + 0.3 + Math.sin(t + i) * 0.05;
          var tx = 4 + Math.cos(an) * 36, ty = -72 + Math.sin(an) * 9 + 6;
          var cx = 4 + Math.cos(an) * 18, cy = -92 + Math.sin(an) * 6;
          p = P();
          p.moveTo(4, -78); Q(p, tx, ty, cx, cy - 3);
          Q(p, 4, -76, cx, cy + 4); p.closePath();
          this.fill(p, this.col(i % 2 === 0 ? 0x3F8F48 : 0x2F7A3C));
        }
        this.oval(2, -76, 2.4, 2.4, this.col(0xA0522D)); this.oval(6, -75, 2.4, 2.4, this.col(0x8A4422));
        break;
      }
      case "well": {
        var stoneP = rrPath(-26, -24, 52, 24, 3);
        this.fill(stoneP, this.col(0x9A8A7A));
        var s = this.clipped(stoneP);
        for (r = 0; r < 3; r++) {
          for (var q = 0; q < 5; q++) {
            x = -26 + q * 12 + (r % 2 === 0 ? 0 : 6); y = -24 + r * 8;
            s.c.stroke(rrPath(x, y, 12, 8, 1.5), this.col(0x7A6A5A), 0.8);
          }
        }
        s.rect(10, -24, 20, 24, rgb(0x000000, 0.12));
        this.oval(0, -24, 26, 6, this.col(0xB0A090));
        this.oval(0, -24, 20, 4, this.col(0x2A4A6A));
        this.line([-22, -24], [-22, -56], this.col(0x6B4426), 3); this.line([22, -24], [22, -56], this.col(0x6B4426), 3);
        this.line([-26, -56], [26, -56], this.col(0x6B4426), 4);
        this.line([0, -56], [0, -36], this.col(0x8A7A5A), 1);
        this.rrect(-5, -38, 10, 8, 1.5, this.col(0x8A5A32));
        break;
      }
      case "tower": {
        hh = 150;
        for (i = 0; i < 5; i++) {
          w = 70 - i * 12;
          this.rect(-w / 2, -(i + 1) * hh / 5, w, hh / 5, this.col(i % 2 === 0 ? 0xC9A57A : 0xB8946A));
          this.rect(w / 2 - w * 0.22, -(i + 1) * hh / 5, w * 0.22, hh / 5, rgb(0x000000, 0.12));
        }
        for (i = 0; i < 5; i++) this.rrect(-3, -i * 30 - 18, 6, 8, 3, this.col(0x4A3420));
        break;
      }
      case "wall":
        this.rect(-60, -60, 120, 60, this.col(0xB8885A));
        for (r = 0; r < 5; r++) {
          this.line([-60, -60 + r * 12], [60, -60 + r * 12], this.col(0x8E6440, 0.6), 1);
          for (var wk = 0; wk < 5; wk++) {
            x = -60 + wk * 26 + (r % 2 === 0 ? 0 : 13);
            this.line([x, -60 + r * 12], [x, -48 + r * 12], this.col(0x8E6440, 0.5), 0.8);
          }
        }
        this.rect(-60, -60, 120, 4, this.lt(0xB8885A, 0.15));
        for (i = 0; i < 5; i++) this.rect(-60 + i * 26, -68, 14, 8, this.col(0xB8885A));
        break;
      case "gate":
        this.rect(-44, -80, 88, 80, this.col(0xC9A57A));
        this.rect(22, -80, 22, 80, rgb(0x000000, 0.1));
        p = P();
        p.moveTo(-20, 0); p.lineTo(-20, -44);
        ARC(p, 0, -44, 20, 180, 0, false);
        p.lineTo(20, 0); p.closePath();
        this.fill(p, this.col(0x6B4426));
        for (i = 0; i < 4; i++) this.line([-10 + i * 7, -58], [-10 + i * 7, 0], this.col(0x553418), 1);
        for (i = 0; i < 4; i++) this.rect(-44 + i * 26, -88, 14, 8, this.col(0xC9A57A));
        break;
      case "house": {
        this.softShadow(46, 4);
        var wall = 0xE6D3AE;
        this.rect(-36, -46, 56, 46, this.col(wall));
        this.poly([[20, -46], [38, -52], [38, -6], [20, 0]], this.dk(wall, 0.16));
        this.rect(-38, -51, 60, 6, this.col(0xD2BD94));
        this.poly([[20, -51], [40, -57], [40, -52], [20, -45]], this.dk(0xD2BD94, 0.12));
        for (i = 0; i < 4; i++) this.oval(-30 + i * 15, -43, 1.8, 1.8, this.col(0x6B4A2E));
        p = P();
        p.moveTo(-14, 0); p.lineTo(-14, -18);
        ARC(p, -6, -18, 8, 180, 0, false);
        p.lineTo(2, 0); p.closePath();
        this.fill(p, this.col(0x6B4A2E));
        this.line([-6, -25], [-6, 0], this.col(0x553A22), 0.8);
        this.fill(rrPath(8, -36, 8, 10, 4), this.night ? rgb(0xF2C46A) : this.col(0x5A4028));
        this.poly([[26, -36], [32, -38], [32, -30], [26, -28]], this.night ? rgb(0xE2B45A) : this.col(0x4A3420));
        break;
      }
      case "building": case "temple":
        this.softShadow(68);
        this.rect(-58, -88, 116, 78, this.col(0xD4C49E));
        this.rect(-14, -60, 28, 50, this.col(0x7A6248));
        for (i = 0; i < 5; i++) {
          x = -52 + i * 24;
          this.rect(x, -86, 11, 76, this.col(0xF6EEDA));
          this.rect(x + 7.5, -86, 3.5, 76, rgb(0x000000, 0.1));
          this.rect(x - 2, -88, 15, 3.5, this.col(0xE2D4B4));
        }
        this.rect(-63, -97, 126, 9, this.col(0xE9DDC0));
        for (i = 0; i < 12; i++) this.rect(-60 + i * 10.4, -91, 5, 2.6, this.col(0xCDBC98));
        this.poly([[-67, -97], [0, -122], [67, -97]], this.col(0xE0D2B0));
        this.poly([[-54, -99.5], [0, -117], [54, -99.5]], this.col(0xEDE3CA));
        this.rect(-66, -10, 132, 5, this.col(0xE2D4B2));
        this.rect(-70, -5, 140, 5, this.col(0xD8C9A6));
        break;
      case "throne": {
        this.softShadow(32);
        this.rrect(-32, -6, 64, 6, 1.5, this.col(0xA8761E));
        var tback = P();
        tback.moveTo(-20, -26); tback.lineTo(-20, -60); Q(tback, 20, -60, 0, -86);
        tback.lineTo(20, -26); tback.closePath();
        this.fill(tback, this.col(0xD9A43A));
        p = P();
        p.moveTo(-14, -30); p.lineTo(-14, -58); Q(p, 14, -58, 0, -77);
        p.lineTo(14, -30); p.closePath();
        this.fill(p, this.col(0xA8323A));
        this.oval(0, -66, 2, 2, this.col(0xF4E3A6));
        this.oval(-20, -61, 3, 3, this.col(0xF0C860)); this.oval(20, -61, 3, 3, this.col(0xF0C860));
        this.rrect(-24, -24, 7, 18, 2, this.col(0xA8761E)); this.rrect(17, -24, 7, 18, 2, this.col(0xA8761E));
        this.rrect(-27, -33, 54, 10, 3, this.col(0xC08A2A));
        this.rrect(-23, -36, 46, 5, 2.5, this.col(0xB8323E));
        this.rrect(-31, -45, 8, 15, 3, this.col(0xD9A43A)); this.rrect(23, -45, 8, 15, 3, this.col(0xC8942E));
        break;
      }
      case "table":
        this.softShadow(46);
        this.rect(-36, -22, 5, 22, this.col(0x6E4524)); this.rect(31, -22, 5, 22, this.col(0x5E3A1E));
        this.rrect(-42, -28, 84, 6, 2, this.col(0x8A5A32));
        p = P();
        p.moveTo(-39, -28); p.lineTo(39, -28); p.lineTo(37, -15);
        Q(p, -37, -15, 0, -11); p.closePath();
        this.fill(p, this.col(0xF0E8D8));
        [-24, -8, 8, 24].forEach(function (lx) { self.line([lx, -24], [lx * 1.04, -15], self.col(0xD8CCB4), 0.8); });
        this.rect(-42, -29, 84, 1.6, this.lt(0xF0E8D8, 0.4));
        break;
      case "bread":
        for (i = 0; i < 3; i++) {
          x = (i - 1) * 12; y = -6 - (i % 2) * 4;
          this.oval(x, y, 8, 5, this.col(0xD9A45E));
          this.oval(x - 1, y - 1.6, 5.5, 2.4, this.col(0xE8BE7E));
          this.line([x - 3, y - 1], [x - 1, y + 1], this.col(0xA8763E), 0.8); this.line([x + 1, y - 1], [x + 3, y + 1], this.col(0xA8763E), 0.8);
        }
        break;
      case "basket":
        this.poly([[-16, -18], [16, -18], [12, 0], [-12, 0]], this.col(0xB8864A));
        for (r = 0; r < 3; r++) this.line([-14, -14 + r * 5], [14, -14 + r * 5], this.col(0x8A5A2A), 1);
        this.oval(-5, -19, 6, 3, this.col(0xD9A45E)); this.oval(6, -20, 5, 3, this.col(0x8AA8C8));
        break;
      case "jar": {
        this.softShadow(12);
        var clay = 0xC9764A;
        var jbody = P();
        jbody.moveTo(-4.5, -27); Q(jbody, -11.5, -14, -12, -24);
        Q(jbody, -5, 0, -11, -3); jbody.lineTo(5, 0);
        Q(jbody, 11.5, -14, 11, -3); Q(jbody, 4.5, -27, 12, -24); jbody.closePath();
        this.curve([-4.5, -30], [-11, -30], [-9, -21], this.dk(clay, 0.1), 1.8);
        this.curve([4.5, -30], [11, -30], [9, -21], this.dk(clay, 0.1), 1.8);
        this.fill(jbody, this.col(clay));
        var j = this.clipped(jbody);
        j.rect(3, -30, 12, 32, rgb(0x000000, 0.15));
        j.rect(-12, -17, 24, 1.8, this.col(0xEED8A8, 0.8));
        j.oval(-5, -16, 2.5, 6, rgb(0xFFFFFF, 0.15));
        this.rect(-4.5, -32, 9, 6, this.col(0xB8653A));
        this.rrect(-6, -34, 12, 2.6, 1.3, this.col(0xA85A32));
        break;
      }
      case "lamp":
        this.glow(10, -14, 20, rgb(0xFFD27A, 0.6));
        this.oval(0, -6, 10, 5, this.col(0xC9764A));
        this.oval(-2, -8, 6, 2, this.col(0xDC9A6E));
        this.poly([[8, -8], [14, -10], [10, -5]], this.col(0xC9764A));
        this.poly([[11, -11], [13, -20 - Math.sin(t * 10) * 2], [15, -11]], rgb(0xFFC04A));
        this.poly([[12, -11], [13, -16 - Math.sin(t * 10) * 1.5], [14, -11]], rgb(0xFFF0B0));
        break;
      case "cross":
        this.softShadow(20);
        this.rect(-4, -110, 8, 110, this.col(0x6B4426));
        this.rect(-30, -90, 60, 8, this.col(0x6B4426));
        this.rect(1, -110, 3, 110, rgb(0x000000, 0.15));
        this.rect(-30, -84, 60, 2, rgb(0x000000, 0.15));
        break;
      case "tomb": {
        var trock = 0x9C8F82;
        this.oval(0, -30, 60, 40, this.col(trock));
        this.rect(-60, -30, 120, 30, this.col(trock));
        this.oval(20, -40, 40, 30, rgb(0x000000, 0.08));
        this.oval(-6, -22, 18, 22, this.col(0x2E2622));
        this.rect(-24, -2, 36, 2, this.col(0x2E2622));
        this.oval(36, -18, 18, 18, this.col(0xB5A898));
        this.oval(31, -23, 7, 5, rgb(0xFFFFFF, 0.18));
        break;
      }
      case "stone": case "rock": {
        var bigr = k === "rock";
        w = bigr ? 26 : 12; hh = bigr ? 22 : 13;
        this.softShadow(w * 1.1);
        p = P();
        p.moveTo(-w, -1);
        Q(p, -w * 0.55, -hh * 0.85, -w * 1.02, -hh * 0.6);
        Q(p, w * 0.35, -hh, -w * 0.1, -hh * 1.12);
        Q(p, w, -2, w * 1.05, -hh * 0.75);
        Q(p, -w, -1, 0, 2);
        p.closePath();
        this.fill(p, this.col(0x9A9088));
        var rr = this.clipped(p);
        rr.oval(w * 0.55, -hh * 0.1, w * 0.95, hh * 0.75, rgb(0x000000, 0.15));
        rr.oval(-w * 0.35, -hh * 0.72, w * 0.38, hh * 0.17, rgb(0xFFFFFF, 0.25));
        if (bigr) rr.curve([w * 0.1, -hh * 0.9], [w * 0.25, -hh * 0.5], [w * 0.05, -hh * 0.2], rgb(0x000000, 0.18), 1);
        break;
      }
      case "star": {
        var pulse = 1 + Math.sin(t * 2) * 0.1;
        this.glow(0, 0, 40 * pulse, rgb(0xFFF3C4, 0.7));
        for (i = 0; i < 4; i++) {
          var len = (i % 2 === 0 ? 22.0 : 12) * pulse;
          this.on(c.rotate(i * 45 * DEG)).poly([[0, -len], [2.5, 0], [0, len], [-2.5, 0]], rgb(0xFFF8E0));
        }
        break;
      }
      case "sun":
        this.glow(0, 0, 70, rgb(0xFFE7A8, 0.55));
        this.glow(0, 0, 34, rgb(0xFFF6D5, 0.9));
        this.oval(0, 0, 19, 19, rgb(0xFFEFB8));
        this.oval(-2, -2, 15, 15, rgb(0xFFFAE6));
        break;
      case "moon": {
        this.glow(0, 0, 36, rgb(0xF4F1E0, 0.22));
        var mg = c.clip(ellipsePath(-9, -21, 30, 30), true);
        mg.fill(ellipsePath(-16, -16, 32, 32), rgb(0xF4F1E0));
        this.on(mg).oval(-8, 4, 3, 3, rgb(0xD8D2BC, 0.7));
        break;
      }
      case "manger":
        this.poly([[-22, -18], [22, -18], [16, 0], [-16, 0]], this.col(0x8A5A32));
        this.poly([[6, -18], [22, -18], [16, 0], [4, 0]], rgb(0x000000, 0.12));
        this.line([-20, 0], [-24, 4], this.col(0x6E4524), 2); this.line([20, 0], [24, 4], this.col(0x6E4524), 2);
        for (i = 0; i < 8; i++) this.line([-18 + i * 5, -18], [-16 + i * 5, -23], this.col(0xE0C060), 1.5);
        this.glow(0, -20, 26, rgb(0xFFE7A0, 0.6));
        this.oval(0, -21, 11, 5, this.col(0xF2E6CC)); this.oval(7, -23, 3.5, 3.5, SKIN_TONE);
        break;
      case "crown":
        this.poly([[-14, 0], [-14, -14], [-7, -7], [0, -16], [7, -7], [14, -14], [14, 0]], this.col(0xE8B83A));
        this.rect(-14, -4, 28, 4, this.col(0xC8962A));
        this.oval(0, -6, 1.8, 1.8, this.col(0xC0392B));
        break;
      case "scroll":
        this.rect(-14, -22, 28, 18, this.col(0xF4E8C8));
        this.rrect(-18, -26, 6, 26, 3, this.col(0x8A5A32)); this.rrect(12, -26, 6, 26, 3, this.col(0x8A5A32));
        for (i = 0; i < 3; i++) this.line([-9, -18 + i * 5], [9, -18 + i * 5], this.col(0x8A7A6A), 1);
        break;
      case "tablets":
        [-1, 1].forEach(function (side) {
          var tp = P(), tx2 = side < 0 ? -26 : 2;
          tp.moveTo(tx2, 0); tp.lineTo(tx2, -30);
          ARC(tp, tx2 + 12, -30, 12, 180, 0, false);
          tp.lineTo(tx2 + 24, 0); tp.closePath();
          self.fill(tp, self.col(0xB8B0A4));
          for (var n = 0; n < 4; n++) self.line([side < 0 ? -22 : 6, -32 + n * 7], [side < 0 ? -6 : 22, -32 + n * 7], self.col(0x7A7268), 1.2);
        });
        break;
      case "ladder":
        this.glow(0, -120, 60, rgb(0xFFF3C4, 0.5));
        this.line([-12, 0], [-6, -220], rgb(0xF2D27A), 3); this.line([12, 0], [6, -220], rgb(0xF2D27A), 3);
        for (i = 0; i < 14; i++) { y = -i * 16 - 8; this.line([-12 + i * 0.43, y], [12 - i * 0.43, y], rgb(0xF2D27A), 2); }
        break;
      case "firepillar":
        for (i = 0; i < 10; i++) {
          y = -i * 18;
          this.oval(Math.sin(t * 4 + i) * 4, y - 10, 18 - i * 0.6, 12, rgb(i % 2 === 0 ? 0xF07A2A : 0xFFB347, 0.85));
        }
        this.glow(0, -90, 70, rgb(0xFFB347, 0.35));
        break;
      case "cloud": {
        var cpuffs = [[-22, -9, 13], [-8, -17, 15], [9, -20, 16], [24, -11, 12]];
        var cu = P(), co = P();
        cpuffs.forEach(function (q) {
          addEllipse(cu, q[0] - q[2], q[1] - q[2] + 2.5, 2 * q[2], 2 * q[2]);
          addEllipse(co, q[0] - q[2] * 0.9 - 1, q[1] - q[2] * 0.9 - 1.5, 1.8 * q[2], 1.8 * q[2]);
        });
        addRoundedRect(cu, -34, -12, 70, 12, 6);
        this.fill(cu, rgb(this.night ? 0x5A6290 : 0xD6E4F0, 0.95));
        this.fill(co, rgb(this.night ? 0x7A82B0 : 0xFFFFFF, 0.96));
        break;
      }
      case "sword":
        this.line([0, -4], [0, -46], this.col(0xC9CDD5), 4);
        this.line([0.8, -8], [0.8, -44], this.col(0xEEF0F4), 1);
        this.line([-8, -10], [8, -10], this.col(0xD9A43A), 3);
        break;
      case "sling": {
        var sa = t * 9;
        this.line([0, -10], [Math.cos(sa) * 14, -10 + Math.sin(sa) * 6], this.col(0x5B3B20), 1.5);
        this.oval(Math.cos(sa) * 14, -10 + Math.sin(sa) * 6, 3, 3, this.col(0x777777));
        break;
      }
      case "harp":
        this.curve([-10, 0], [-16, -30], [6, -44], this.col(0xB8864A), 4);
        this.line([-10, 0], [10, -4], this.col(0xB8864A), 4);
        this.line([10, -4], [6, -44], this.col(0xB8864A), 3);
        for (i = 0; i < 5; i++) this.line([-8 + i * 3.5, -2], [-4 + i * 2.5, -34 + i * 2], this.col(0xF2E6CC), 0.8);
        break;
      case "spear":
        this.line([0, 0], [0, -70], this.col(0x6B4426), 3);
        this.poly([[-3, -70], [0, -82], [3, -70]], this.col(0xA9ADB5));
        break;
      case "trumpet":
        this.line([-14, -10], [8, -16], this.col(0xE6C27A), 3);
        this.poly([[8, -22], [16, -24], [16, -8], [8, -10]], this.col(0xE6C27A));
        break;
      case "coins": case "money":
        for (i = 0; i < 5; i++) {
          x = (i - 2) * 6; y = -3 - (i % 2) * 3;
          this.oval(x, y, 5, 3, this.col(0xC8962A)); this.oval(x, y - 0.8, 5, 2.6, this.col(0xE8B83A)); this.oval(x - 1, y - 1.4, 2, 0.9, this.col(0xFFE7A0));
        }
        break;
      case "net":
        for (i = 0; i < 6; i++) {
          this.line([-24 + i * 9, 0], [-20 + i * 7, -22], this.col(0x8A7A5A), 1);
          this.line([-24, -i * 4], [24, -i * 4], this.col(0x8A7A5A), 1);
        }
        for (i = 0; i < 4; i++) this.oval(-12 + i * 8, -6, 4, 2, this.col(0x8AA8C8));
        break;
      case "cup":
        this.poly([[-8, -22], [8, -22], [4, -10], [-4, -10]], this.col(0xD9A43A));
        this.poly([[2, -22], [8, -22], [4, -10], [1, -10]], rgb(0x000000, 0.12));
        this.rect(-1.5, -10, 3, 8, this.col(0xD9A43A)); this.rect(-7, -3, 14, 3, this.col(0xD9A43A));
        break;
      case "statue": {
        this.rect(-14, -20, 28, 20, this.col(0x8A7A6A));
        var sgold = this.col(0xE0B040);
        this.oval(0, -150, 10, 11, sgold);
        this.poly([[-14, -138], [14, -138], [12, -100], [-12, -100]], this.col(0xC9CDD5));
        this.poly([[-12, -100], [12, -100], [10, -60], [-10, -60]], this.col(0xB87333));
        this.rect(-10, -60, 8, 40, this.col(0x6A6A70)); this.rect(2, -60, 8, 40, this.col(0x6A6A70));
        break;
      }
      case "furnace":
        this.rrect(-50, -90, 100, 90, 10, this.col(0x7A5A4A));
        for (r = 0; r < 6; r++) this.line([-50, -78 + r * 14], [50, -78 + r * 14], this.col(0x5E4436, 0.6), 1);
        p = P();
        p.moveTo(-26, 0); p.lineTo(-26, -40);
        ARC(p, 0, -40, 26, 180, 0, false);
        p.lineTo(26, 0); p.closePath();
        this.fill(p, rgb(0xF07A2A));
        this.glow(0, -30, 60, rgb(0xFFB347, 0.55));
        for (i = 0; i < 4; i++) {
          x = (i - 1.5) * 12; hh = 40 * (0.8 + 0.2 * Math.sin(t * 9 + i));
          this.poly([[x - 6, 0], [x, -hh], [x + 6, 0]], rgb(0xFFE27A));
        }
        break;
      case "wheat":
        for (i = 0; i < 5; i++) {
          x = (i - 2) * 6 + Math.sin(t + i) * 1.5;
          this.line([x, 0], [x, -30], this.col(0xC9A04A), 1.5);
          this.oval(x, -34, 2.5, 6, this.col(0xE0B84A));
          this.line([x - 2, -36], [x - 4, -40], this.col(0xE0B84A), 0.7); this.line([x + 2, -36], [x + 4, -40], this.col(0xE0B84A), 0.7);
        }
        break;
      case "vine":
        this.line([0, 0], [0, -40], this.col(0x6B4426), 3);
        for (i = 0; i < 4; i++) this.oval(i % 2 === 0 ? -10 : 10, -24 - i * 6, 8, 5, this.col(0x4E8F3A));
        for (i = 0; i < 6; i++) this.oval(-4 + (i % 3) * 4, -14 - Math.trunc(i / 3) * 4, 2.5, 2.5, this.col(0x6A3A8A));
        break;
      case "covenantark":
        this.glow(0, -24, 40, rgb(0xFFE7A0, 0.5));
        this.rect(-24, -30, 48, 24, this.col(0xD9A43A));
        this.rect(10, -30, 14, 24, rgb(0x000000, 0.1));
        this.rect(-26, -32, 52, 4, this.col(0xE8C060));
        this.line([-34, -14], [34, -14], this.col(0x8A5A2A), 3);
        [-1, 1].forEach(function (side) { self.poly([[side * 6, -32], [side * 20, -48], [side * 18, -32]], self.col(0xE8C060)); });
        break;
      case "chariot":
        c.stroke(ellipsePath(-24, -28, 28, 28), this.col(0x5A3A20), 3);
        this.line([-10, -28], [-10, 0], this.col(0x5A3A20), 1.2); this.line([-24, -14], [4, -14], this.col(0x5A3A20), 1.2);
        this.rect(-30, -40, 40, 18, this.col(0x8A5A32));
        this.rect(-30, -40, 40, 3, this.col(0xD9A43A));
        this.on(c.translate(34, 0)).thing("horse");
        break;
      case "firechariot":
        this.glow(0, -30, 70, rgb(0xFFB347, 0.55));
        for (i = 0; i < 8; i++) {
          x = (i - 4) * 10; hh = 30 * (0.7 + 0.3 * Math.sin(t * 9 + i));
          this.poly([[x - 7, -10], [x + Math.sin(t * 7 + i) * 4, -10 - hh], [x + 7, -10]], rgb(0xF07A2A, 0.9));
        }
        c.stroke(ellipsePath(-26, -26, 26, 26), rgb(0xFFD25A), 3);
        this.rect(-30, -36, 40, 14, rgb(0xFFB347));
        for (i = 0; i < 2; i++) {
          x = 30 + i * 18;
          this.oval(x, -34, 14, 7, rgb(0xFF8A3A, 0.9));
          this.poly([[x + 10, -38], [x + 16, -52], [x + 20, -36]], rgb(0xFFD25A));
        }
        break;
      case "goldcalf":
        this.rect(-18, -10, 36, 10, this.col(0x9A8A7A));
        this.rrect(-14, -32, 26, 14, 6, rgb(0xE8B83A));
        [-10, -4, 4, 8].forEach(function (lx) { self.line([lx, -20], [lx, -10], rgb(0xD9A43A), 3); });
        this.oval(15, -34, 6, 5, rgb(0xE8B83A));
        this.line([13, -38], [10, -43], rgb(0xE8B83A), 2); this.line([17, -38], [20, -43], rgb(0xE8B83A), 2);
        this.oval(-4, -28, 7, 2.4, rgb(0xFFE7A0, 0.6));
        this.glow(0, -24, 30, rgb(0xFFE07A, 0.35));
        break;
      case "bones":
        for (i = 0; i < 6; i++) {
          x = (i - 3) * 14; y = -3 - (i % 2) * 4;
          this.line([x - 6, y], [x + 6, y + (i % 2 === 0 ? -2 : 2)], this.col(0xEDE6D6), 3);
          this.oval(x - 6, y, 2, 2, this.col(0xEDE6D6)); this.oval(x + 6, y + (i % 2 === 0 ? -2 : 2), 2, 2, this.col(0xEDE6D6));
        }
        break;
      case "chains":
        for (i = 0; i < 6; i++) c.stroke(ellipsePath(-18 + i * 6, -6 - (i % 2) * 2, 8, 5), this.col(0x8A8D93), 1.6);
        break;
      case "door":
        this.rrect(-16, -54, 32, 54, 3, this.col(0x6B4A2E));
        for (i = 0; i < 3; i++) this.line([-8 + i * 8, -52], [-8 + i * 8, -2], this.col(0x553A22), 0.8);
        this.oval(9, -26, 2, 2, this.col(0xD9A43A));
        break;
      case "bed":
        this.softShadow(40);
        this.rect(-36, -14, 72, 8, this.col(0x8A5A32));
        this.rect(-36, -19, 72, 6, this.col(0xEDE8DC));
        this.rect(-36, -14.5, 72, 1.5, rgb(0x000000, 0.1));
        this.oval(-28, -21, 8, 4, this.col(0xF4F1E8));
        this.line([-34, -6], [-34, 0], this.col(0x6E4524), 3); this.line([34, -6], [34, 0], this.col(0x6E4524), 3);
        break;
      case "fruit":
        this.oval(-4, -8, 6, 6, this.col(0xD94848));
        this.oval(5, -7, 5, 5, this.col(0xE8A030));
        this.oval(-6, -10, 1.8, 1.4, rgb(0xFFFFFF, 0.35));
        this.line([-4, -14], [-2, -17], this.col(0x4E8F3A), 1.5);
        break;
      default:
        this.oval(0, -8, 8, 8, this.col(0xC9A574));
    }
  };

  // MARK: - Story pictures (Stories.swift ScenePainter)

  var STORIES = ["creation", "noah", "abraham", "joseph", "moses", "jericho", "david", "daniel", "jonah", "birth", "cross", "paul"];
  var hx = rgb;
  var STORY_SKIN = hx(0xB9825A);

  function SPainter(g, t) { this.c = g; this.t = t; }
  var st = SPainter.prototype;

  st.sky = function (cols) { this.c.fillLinear(rectPath(-20, -20, 440, 340), cols, 0, 0, 0, 300); };
  st.oval = function (cx, cy, rx, ry, col) { this.c.fill(ellipsePath(cx - rx, cy - ry, rx * 2, ry * 2), col); };
  st.poly = function (pts, col) { this.c.fill(polyPath(pts), col); };
  st.rect = function (x, y, w, h, col) { this.c.fill(rectPath(x, y, w, h), col); };
  st.line = function (a, b, col, w) {
    var p = P(); p.moveTo(a[0], a[1]); p.lineTo(b[0], b[1]);
    this.c.stroke(p, col, w, "round");
  };
  st.glow = function (cx, cy, r, col) {
    this.c.fillRadial(ellipsePath(cx - r, cy - r, r * 2, r * 2), [col, op(col, 0)], cx, cy, r);
  };
  /** Rolling ground or sea surface. */
  st.band = function (y, amp, len, speed, phase, col) {
    var t = this.t, p = P();
    p.moveTo(-10, 320);
    for (var x = -10; x <= 410; x += 6) p.lineTo(x, y + Math.sin(x / len + t * speed + phase) * amp);
    p.lineTo(410, 320);
    p.closePath();
    this.c.fill(p, col);
  };
  st.stars = function (n, maxY, seed) {
    var t = this.t;
    for (var i = 0; i < n; i++) {
      var x = noise(i, seed) * 400, y = noise(i, seed + 1) * maxY;
      var a = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * (1.5 + noise(i, seed + 2) * 2) + i));
      var r = 0.7 + noise(i, seed + 3) * 1.4;
      this.oval(x, y, r, r, op(WHITE, a));
    }
  };
  /** A simple robed figure standing on `ground`. */
  st.person = function (x, ground, h, robe, cloth) {
    this.poly([[x - h * 0.12, ground - h * 0.78], [x + h * 0.12, ground - h * 0.78],
      [x + h * 0.21, ground], [x - h * 0.21, ground]], robe);
    this.oval(x, ground - h * 0.88, h * 0.1, h * 0.11, STORY_SKIN);
    if (cloth) {
      var p = P();
      ARC(p, x, ground - h * 0.88, h * 0.115, 180, 0, false);
      p.lineTo(x + h * 0.13, ground - h * 0.74);
      p.lineTo(x - h * 0.13, ground - h * 0.74);
      p.closePath();
      this.c.fill(p, cloth);
    }
  };
  st.cloud = function (x, y, s, col) {
    this.oval(x, y, 26 * s, 13 * s, col);
    this.oval(x + 18 * s, y - 8 * s, 20 * s, 15 * s, col);
    this.oval(x + 36 * s, y, 22 * s, 12 * s, col);
  };
  st.bird = function (x, y, s, col) {
    var flap = Math.sin(this.t * 8 + x) * 3 * s;
    var p = P();
    p.moveTo(x - 8 * s, y - flap);
    Q(p, x, y, x - 4 * s, y - 4 * s);
    Q(p, x + 8 * s, y - flap, x + 4 * s, y - 4 * s);
    this.c.stroke(p, col, 1.6 * s, "round");
  };
  st.moving = function (speed, offset, span) {
    return (offset + this.t * speed) % (span === undefined ? 480 : span) - 40;
  };

  st.draw = function (story) {
    switch (story) {
      case "creation": this.creation(); break;
      case "noah": this.noah(); break;
      case "abraham": this.abraham(); break;
      case "joseph": this.joseph(); break;
      case "moses": this.moses(); break;
      case "jericho": this.jericho(); break;
      case "david": this.david(); break;
      case "daniel": this.daniel(); break;
      case "jonah": this.jonah(); break;
      case "birth": this.birth(); break;
      case "cross": this.cross(); break;
      case "paul": this.paul(); break;
    }
  };

  st.creation = function () {
    var t = this.t, i;
    this.sky([hx(0x0B1240), hx(0x3A2C78), hx(0xF2A65A)]);
    this.stars(50, 150, 3);
    // Light with turning rays.
    var r = this.c.translate(120, 120).rotate(t * 0.15);
    for (i = 0; i < 12; i++) {
      var ray = r.rotate(i * 30 * DEG);
      var p = P(); p.moveTo(0, 0); p.lineTo(-9, -110); p.lineTo(9, -110); p.closePath();
      ray.fill(p, hx(0xFFE9A8, 0.18));
    }
    this.glow(120, 120, 70, hx(0xFFF1B8, 0.9));
    this.oval(120, 120, 26, 26, hx(0xFFF6D5));
    // Moon.
    this.oval(320, 62, 18, 18, hx(0xF4F1E0));
    this.oval(328, 56, 16, 16, hx(0x2A2366));
    this.band(240, 6, 60, 0, 0, hx(0x4E9A5B));
    this.band(258, 5, 45, 0, 2, hx(0x2F7A45));
    // Tree.
    this.rect(286, 196, 9, 50, hx(0x6B4426));
    this.oval(290, 186, 30, 24, hx(0x3E9B52));
    this.oval(276, 196, 18, 15, hx(0x4BAF60));
    this.oval(306, 196, 18, 15, hx(0x4BAF60));
    for (i = 0; i < 4; i++) this.oval(280 + i * 9, 190 + (i % 2) * 8, 3, 3, hx(0xE0483E));
    for (i = 0; i < 3; i++) this.bird(this.moving(22, i * 50), 80 + i * 14, 1, hx(0xFFFFFF, 0.8));
  };

  st.noah = function () {
    var t = this.t, c = this.c, i;
    this.sky([hx(0x7FB6E8), hx(0xCFE6F7)]);
    var colors = [0xE8505B, 0xF39C34, 0xF7D046, 0x5DBB63, 0x3D8FE0, 0x7B5CC9];
    for (i = 0; i < colors.length; i++) {
      var rad = 170 - i * 8;
      var ap = P(); ARC(ap, 210, 250, rad, 180, 0, false);
      c.stroke(ap, hx(colors[i], 0.55), 8);
    }
    this.cloud(this.moving(6, 40), 50, 1.1, op(WHITE, 0.9));
    this.cloud(this.moving(6, 300), 80, 0.8, op(WHITE, 0.85));
    this.band(232, 5, 30, 1.4, 0, hx(0x2C6FB5));
    // Ark bobbing.
    var bob = Math.sin(t * 1.6) * 3;
    var a = c.translate(0, bob).rotate(Math.sin(t * 1.6) * 1.2 * DEG);
    var hull = polyPath([[80, 196], [320, 196], [300, 236], [100, 236]]);
    a.fill(hull, hx(0x8A5A32));
    for (i = 0; i < 3; i++) {
      var y = 204 + i * 10;
      var lp = P(); lp.moveTo(90, y); lp.lineTo(312, y);
      a.stroke(lp, hx(0x6E4524), 1.5);
    }
    a.fill(rectPath(130, 160, 140, 36), hx(0xA8743F));
    a.fill(polyPath([[118, 162], [200, 132], [282, 162]]), hx(0x6E4524));
    for (i = 0; i < 4; i++) a.fill(rectPath(146 + i * 30, 170, 14, 12), hx(0x4A2E17));
    this.band(244, 5, 26, 1.9, 1, hx(0x3A86D0));
    this.band(262, 4, 22, 2.4, 2, hx(0x4E9BE0));
    // Dove with olive leaf.
    var dx = 200 + Math.sin(t * 0.6) * 120, dy = 90 + Math.sin(t * 1.2) * 14;
    this.oval(dx, dy, 9, 5, WHITE);
    this.oval(dx + 8, dy - 3, 4, 4, WHITE);
    this.bird(dx - 1, dy - 1, 1.3, WHITE);
    this.line([dx + 11, dy - 2], [dx + 17, dy + 1], hx(0x5C9A3B), 2.5);
  };

  st.abraham = function () {
    this.sky([hx(0x050A24), hx(0x1A2156), hx(0x45397A)]);
    this.stars(140, 220, 9);
    this.glow(330, 60, 26, hx(0xFFFFFF, 0.25));
    this.band(236, 8, 70, 0, 0, hx(0x2A2548));
    this.band(258, 5, 50, 0, 2, hx(0x1A1733));
    // Tent with lamp light.
    this.poly([[270, 250], [320, 190], [370, 250]], hx(0xC9A574));
    this.poly([[310, 250], [320, 214], [330, 250]], hx(0x3A2A18));
    this.glow(320, 238, 22, hx(0xFFC76A, 0.6));
    // Abraham looking up, with staff.
    this.person(130, 246, 64, hx(0x7A5A3A), hx(0xD9CBB0));
    this.line([152, 190], [156, 247], hx(0x5B3B20), 3);
  };

  st.joseph = function () {
    var t = this.t, c = this.c, i;
    this.sky([hx(0xF6B26B), hx(0xFCE2A6)]);
    this.glow(300, 70, 60, hx(0xFFF4C2, 0.9));
    this.oval(300, 70, 22, 22, hx(0xFFF8DC));
    // Pyramids.
    this.poly([[30, 220], [110, 120], [190, 220]], hx(0xE1B370));
    this.poly([[110, 120], [190, 220], [140, 220]], hx(0xC7955A));
    this.poly([[150, 220], [215, 140], [280, 220]], hx(0xE7BE7F));
    this.poly([[215, 140], [280, 220], [240, 220]], hx(0xCFA066));
    this.band(222, 6, 60, 0, 0, hx(0xEBC283));
    this.band(250, 6, 40, 0, 2, hx(0xDDAE6B));
    // Palm.
    this.line([350, 252], [342, 175], hx(0x7A5632), 6);
    for (i = 0; i < 5; i++) {
      var ang = i * 0.75 - 1.6 + Math.sin(t + i) * 0.05;
      var fp = P();
      fp.moveTo(342, 175);
      Q(fp, 342 + Math.cos(ang) * 40, 175 + Math.sin(ang) * 22 + 14, 342 + Math.cos(ang) * 20, 175 + Math.sin(ang) * 26 - 8);
      c.stroke(fp, hx(0x3F8F48), 6, "round");
    }
    // Joseph in his coat of many colours.
    var x = 250, g = 262, h = 80;
    var robe = polyPath([[x - h * 0.12, g - h * 0.78], [x + h * 0.12, g - h * 0.78], [x + h * 0.21, g], [x - h * 0.21, g]]);
    var rc = c.clip(robe);
    var stripes = [0xD94848, 0xF1A23A, 0xF4D35E, 0x5CB85C, 0x3E8ED0, 0x8E5CC9];
    for (i = 0; i < 9; i++) rc.fill(rectPath(x - 20, g - h * 0.78 + i * 7, 40, 7), hx(stripes[i % 6]));
    this.oval(x, g - h * 0.88, h * 0.1, h * 0.11, STORY_SKIN);
    this.oval(x, g - h * 0.93, h * 0.1, h * 0.06, hx(0x2E2016));
    // Camels in the distance.
    for (i = 0; i < 2; i++) {
      var cx = this.moving(8, i * 30 + 10);
      this.oval(cx, 206, 9, 5, hx(0x9A6B3A));
      this.oval(cx - 2, 202, 4, 4, hx(0x9A6B3A));
      this.line([cx + 7, 204], [cx + 11, 196], hx(0x9A6B3A), 2.5);
      this.line([cx - 5, 209], [cx - 5, 216], hx(0x9A6B3A), 1.5);
      this.line([cx + 5, 209], [cx + 5, 216], hx(0x9A6B3A), 1.5);
    }
  };

  st.moses = function () {
    var t = this.t, c = this.c, self = this, i;
    this.sky([hx(0x2B3E6B), hx(0x6C7FA8), hx(0xD9C29A)]);
    this.glow(200, 40, 90, hx(0xFFE7A8, 0.35));
    // Dry path through the sea.
    this.poly([[170, 140], [230, 140], [300, 300], [100, 300]], hx(0xD8B57E));
    // Walls of water.
    [-1, 1].forEach(function (side) {
      var p = P();
      var inner = side < 0 ? 170 : 230;
      var outer = side < 0 ? -10 : 410;
      p.moveTo(outer, 300);
      p.lineTo(outer, 110);
      for (var j = 0; j < STEPS_05.length; j++) {
        var k = STEPS_05[j];
        var xx = outer + (inner - outer) * k;
        p.lineTo(xx, 110 + Math.sin(k * 12 + t * 2 * side) * 4);
      }
      p.lineTo(inner, 140);
      p.lineTo(side < 0 ? 100 : 300, 300);
      p.closePath();
      c.fillLinear(p, [hx(0x5FB0E8), hx(0x1E5F9E)], 0, 110, 0, 300);
      for (var n = 0; n < 6; n++) {
        var fy = 130 + n * 28 + Math.sin(t * 1.5 + n) * 4;
        var fx = side < 0 ? 60 + n * 8 : 340 - n * 8;
        self.oval(fx, fy, 18, 2, op(WHITE, 0.25));
      }
    });
    // People crossing.
    var robes = [0x8B5E3C, 0x5E6E8C, 0xA0522D, 0x6B8E23, 0x7A4E7A];
    for (i = 0; i < 5; i++) {
      var k = (t * 0.05 + i * 0.2) % 1;
      var y = 290 - k * 140, sc = 1 - k * 0.6;
      this.person(200 + Math.sin(i * 2) * 30 * sc, y, 26 * sc, hx(robes[i], 0.9));
    }
    // Moses on a rock with raised staff.
    this.poly([[20, 300], [40, 250], [110, 246], [130, 300]], hx(0x7D6A55));
    this.person(78, 250, 70, hx(0xB89466), hx(0xEDE3CE));
    this.line([92, 196], [110, 150], hx(0x5B3B20), 3.5);
  };

  st.jericho = function () {
    var t = this.t, c = this.c, self = this, i, row, k;
    this.sky([hx(0xE9875A), hx(0xF6CF8F)]);
    this.glow(80, 80, 50, hx(0xFFF0C0, 0.8));
    this.band(220, 4, 80, 0, 0, hx(0xC9A16A));
    // Walls and towers.
    var stone = hx(0xB8885A), dark = hx(0x8E6440);
    this.rect(150, 120, 240, 100, stone);
    [150, 270, 360].forEach(function (tx) {
      self.rect(tx, 96, 34, 124, stone);
      for (var b = 0; b < 3; b++) self.rect(tx + b * 12, 88, 8, 8, stone);
    });
    for (row = 0; row < 8; row++) {
      var y = 124 + row * 12;
      this.line([150, y], [390, y], op(dark, 0.5), 1);
      for (k = 0; k < 10; k++) {
        var x = 150 + k * 24 + (row % 2 === 0 ? 0 : 12);
        this.line([x, y], [x, y + 12], op(dark, 0.4), 1);
      }
    }
    // Cracks and falling stones.
    var cp = P();
    cp.moveTo(230, 120); cp.lineTo(222, 150);
    cp.lineTo(236, 172); cp.lineTo(226, 210);
    c.stroke(cp, hx(0x4A2E17), 2.5);
    for (i = 0; i < 6; i++) {
      var kk = (t * 0.6 + i * 0.37) % 1;
      var sy = 120 + kk * kk * 110, sx = 210 + noise(i, 4) * 50 + kk * (noise(i, 5) - 0.5) * 40;
      var s = c.translate(sx, sy).rotate(kk * 4);
      s.fill(rectPath(-6, -4, 12, 8), op(stone, 1 - kk * 0.3));
    }
    this.oval(230, 222, 40, 6, hx(0xA07850, 0.6));
    // Priests with horns.
    for (i = 0; i < 3; i++) {
      var px = 40 + i * 34;
      this.person(px, 262, 56, hx(0xEDE6D6), hx(0x3E6DB5));
      this.line([px + 6, 220], [px + 24, 212], hx(0xE6C27A), 3.5);
    }
    this.band(262, 3, 50, 0, 0, hx(0xB58E5A));
  };

  st.david = function () {
    var t = this.t, c = this.c, i;
    this.sky([hx(0x8EC5F0), hx(0xDDEFFB)]);
    this.cloud(this.moving(5, 80), 50, 1, WHITE);
    this.band(200, 10, 60, 0, 0, hx(0x8DBF72));
    this.band(236, 6, 50, 0, 1, hx(0x6AA857));
    // Goliath.
    var gx = 300, g = 250, h = 190;
    this.person(gx, g, h, hx(0x6B6F78));
    var hp = P();
    ARC(hp, gx, g - h * 0.9, h * 0.11, 180, 0, false);
    hp.closePath();
    c.fill(hp, hx(0xA9ADB5));
    this.line([gx, g - h * 1.03], [gx, g - h * 1.08], hx(0xC0392B), 4);
    this.oval(gx - 30, g - h * 0.5, 22, 30, hx(0xB08D57));
    this.oval(gx - 30, g - h * 0.5, 8, 10, hx(0x8A6B3A));
    this.line([gx + 30, g - h * 1.05], [gx + 34, g], hx(0x5B3B20), 4);
    this.poly([[gx + 26, g - h * 1.05], [gx + 30, g - h * 1.15], [gx + 34, g - h * 1.05]], hx(0xA9ADB5));
    // David with a spinning sling.
    var dx = 100, dg = 256;
    this.person(dx, dg, 62, hx(0xC98B4A));
    var hand = [dx + 10, dg - 50];
    var ang = t * 9;
    var tip = [hand[0] + Math.cos(ang) * 20, hand[1] + Math.sin(ang) * 10 - 10];
    this.line(hand, tip, hx(0x5B3B20), 1.6);
    this.oval(tip[0], tip[1], 3.5, 3.5, hx(0x777777));
    for (i = 0; i < 5; i++) this.oval(70 + i * 9, 262 + (i % 2) * 3, 4, 3, hx(0x9A9A9A));
  };

  st.daniel = function () {
    var t = this.t, c = this.c, i;
    this.sky([hx(0x2A1C14), hx(0x4A3324)]);
    // Opening and light from above.
    this.oval(200, 10, 60, 20, hx(0xBFE3FF));
    c.fillLinear(polyPath([[150, 10], [250, 10], [300, 270], [100, 270]]),
      [hx(0xFFF3C4, 0.65), hx(0xFFF3C4, 0.05)], 0, 10, 0, 270);
    for (i = 0; i < 10; i++) {
      var y = (i * 30 + t * 8) % 250 + 20;
      this.oval(170 + noise(i, 7) * 60, y, 1.4, 1.4, op(WHITE, 0.6));
    }
    this.band(262, 4, 40, 0, 0, hx(0x5E4430));
    // Rock walls.
    this.poly([[-10, 0], [90, 0], [60, 120], [80, 300], [-10, 300]], hx(0x3A2819));
    this.poly([[410, 0], [310, 0], [340, 140], [320, 300], [410, 300]], hx(0x3A2819));
    // Daniel praying in the light.
    this.person(200, 262, 74, hx(0x7A3E8E), hx(0xE8DCC0));
    this.oval(200, 225, 6, 8, STORY_SKIN);
    // Sleeping lions.
    this.lion(110, 258, false);
    this.lion(296, 262, true);
    this.lion(250, 286, false, 0.8);
  };

  st.lion = function (x, y, flip, s) {
    if (s === undefined) s = 1;
    var l = this.c.translate(x, y).scale(flip ? -s : s, s);
    var breathe = 1 + Math.sin(this.t * 1.5 + x) * 0.03;
    l.fill(ellipsePath(-34, -14 * breathe, 68, 26 * breathe), hx(0xD79A4E));
    l.fill(ellipsePath(14, -30, 38, 36), hx(0x9A5A24));
    l.fill(ellipsePath(22, -22, 24, 22), hx(0xE3AA5E));
    var e1 = P(); e1.moveTo(27, -12); e1.lineTo(32, -12);
    l.stroke(e1, hx(0x3A2010), 1.4);
    var e2 = P(); e2.moveTo(36, -12); e2.lineTo(41, -12);
    l.stroke(e2, hx(0x3A2010), 1.4);
    l.fill(ellipsePath(32, -6, 5, 4), hx(0x3A2010));
    var tail = P(); tail.moveTo(-32, 0); Q(tail, -50, 4, -44, -14);
    l.stroke(tail, hx(0xD79A4E), 3);
    l.fill(ellipsePath(-55, 0, 8, 8), hx(0x9A5A24));
  };

  st.jonah = function () {
    var t = this.t, c = this.c, i;
    this.sky([hx(0x5D6D86), hx(0x8F9DB2)]);
    // Rain.
    for (i = 0; i < 30; i++) {
      var x = noise(i, 11) * 420, y = (noise(i, 12) * 90 + t * 160) % 100;
      this.line([x, y], [x - 3, y + 8], op(WHITE, 0.4), 1);
    }
    // Underwater.
    c.fillLinear(rectPath(-10, 96, 420, 220), [hx(0x2F86B8), hx(0x0B2E57)], 0, 96, 0, 300);
    this.band(96, 6, 24, 2.5, 0, hx(0x3A96C8));
    // Boat on the stormy surface.
    var b = c.translate(300, 92 + Math.sin(t * 2) * 3).rotate(Math.sin(t * 2) * 6 * DEG);
    b.fill(polyPath([[-36, -6], [36, -6], [26, 10], [-26, 10]]), hx(0x7A4A26));
    var mast = P(); mast.moveTo(0, -6); mast.lineTo(0, -46);
    b.stroke(mast, hx(0x5B3B20), 2.5);
    b.fill(polyPath([[2, -44], [26, -12], [2, -12]]), hx(0xEDE3CE));
    // Big fish.
    var fx = 170 + Math.sin(t * 0.5) * 30, fy = 200 + Math.sin(t * 0.9) * 6;
    var f = c.translate(fx, fy);
    f.fill(polyPath([[-110, 0], [-150, -30], [-140, 0], [-150, 30]]), hx(0x3C5A7D));
    f.fill(ellipsePath(-125, -42, 220, 84), hx(0x4A6E96));
    f.fill(ellipsePath(-110, 0, 190, 40), hx(0x8FB3D3));
    f.fill(ellipsePath(52, -20, 10, 10), WHITE);
    f.fill(ellipsePath(55, -17, 5, 5), hx(0x0B1A2A));
    var mouth = P(); mouth.moveTo(94, 6); Q(mouth, 60, 12, 78, 16);
    f.stroke(mouth, hx(0x223B57), 2);
    f.fill(polyPath([[-20, -40], [10, -62], [16, -38]]), hx(0x3C5A7D));
    // Bubbles.
    for (i = 0; i < 8; i++) {
      var k = (t * 0.25 + i * 0.125) % 1;
      this.oval(fx + 100 + Math.sin(k * 8 + i) * 6, fy - 10 - k * 100, 2 + noise(i, 3) * 3, 2 + noise(i, 3) * 3, op(WHITE, 0.5 * (1 - k)));
    }
    for (i = 0; i < 5; i++) this.line([30 + i * 80, 300], [36 + i * 80 + Math.sin(t + i) * 6, 262], hx(0x2E7D5B), 4);
  };

  st.birth = function () {
    var t = this.t, c = this.c, i;
    this.sky([hx(0x0A1033), hx(0x26306A), hx(0x4A4E8C)]);
    this.stars(70, 170, 21);
    // The star.
    var pulse = 1 + Math.sin(t * 2) * 0.08;
    this.glow(200, 48, 60 * pulse, hx(0xFFF3C4, 0.6));
    for (i = 0; i < 4; i++) {
      var s = c.translate(200, 48).rotate(i * 45 * DEG);
      var len = (i % 2 === 0 ? 34.0 : 18.0) * pulse;
      s.fill(polyPath([[0, -len], [3, 0], [0, len], [-3, 0]]), hx(0xFFF8E0));
    }
    c.fillLinear(polyPath([[196, 60], [204, 60], [220, 200], [180, 200]]),
      [hx(0xFFF3C4, 0.45), hx(0xFFF3C4, 0)], 0, 60, 0, 200);
    // Town on the hills.
    for (i = 0; i < 6; i++) {
      var x = 10 + i * 26;
      this.rect(x, 186 - noise(i, 2) * 20, 22, 40, hx(0x1C1F44));
      if (i % 2 === 0) this.rect(x + 8, 196 - noise(i, 2) * 20, 5, 6, hx(0xFFD27A, 0.8));
    }
    this.band(222, 6, 60, 0, 0, hx(0x1F2A4F));
    this.band(262, 4, 50, 0, 1, hx(0x2E2A3A));
    // Stable.
    this.poly([[140, 172], [200, 138], [260, 172]], hx(0x6B4426));
    this.rect(150, 170, 100, 92, hx(0x3E2A1A));
    this.rect(150, 170, 6, 92, hx(0x6B4426));
    this.rect(244, 170, 6, 92, hx(0x6B4426));
    this.glow(200, 236, 46, hx(0xFFD98A, 0.55));
    // Mary, Joseph and the manger.
    this.person(172, 262, 50, hx(0x3E6DB5), hx(0x5C8BD6));
    this.person(230, 262, 58, hx(0x8B5E3C), hx(0xC9A574));
    this.poly([[186, 244], [214, 244], [210, 258], [190, 258]], hx(0x8A5A32));
    this.oval(200, 243, 11, 5, hx(0xF2E1B8));
    this.oval(205, 241, 3.5, 3.5, STORY_SKIN);
    // Sheep.
    var xs = [100, 300, 330];
    for (i = 0; i < xs.length; i++) {
      var y = 264 + (i % 2) * 6;
      this.oval(xs[i], y, 12, 8, hx(0xEDEDED));
      this.oval(xs[i] + 11, y - 3, 5, 4, hx(0x3A3A3A));
    }
  };

  st.cross = function () {
    var t = this.t, c = this.c, i;
    this.sky([hx(0xF4A3A0), hx(0xF8C98A), hx(0xFDE7B0)]);
    var rise = 160 - Math.min(t % 40, 20) * 0.6;
    this.glow(300, rise, 110, hx(0xFFF6D0, 0.9));
    this.oval(300, rise, 26, 26, hx(0xFFF9E6));
    this.cloud(this.moving(5, 60), 60, 1, op(WHITE, 0.7));
    // Hill with three crosses.
    var hill = P();
    hill.moveTo(-10, 230); Q(hill, 220, 230, 90, 120);
    hill.lineTo(220, 300); hill.lineTo(-10, 300); hill.closePath();
    c.fill(hill, hx(0x7A6A6A));
    [[60, 46], [100, 64], [140, 46]].forEach(function (q) {
      var x = q[0], h = q[1];
      var base = x === 100 ? 172 : 186;
      this.rect(x - 2.5, base - h, 5, h, hx(0x3B2A2A));
      this.rect(x - h * 0.3, base - h * 0.75, h * 0.6, 4.5, hx(0x3B2A2A));
    }, this);
    this.band(240, 5, 60, 0, 0, hx(0x6A9A5A));
    // Empty tomb with the stone rolled away.
    this.oval(300, 250, 80, 56, hx(0x9C8F82));
    this.oval(296, 252, 26, 30, hx(0x2E2622));
    this.glow(296, 252, 40, hx(0xFFF6D0, 0.5));
    this.oval(350, 262, 22, 24, hx(0xB5A898));
    this.oval(346, 256, 8, 8, hx(0xC9BEB0));
    this.band(278, 3, 40, 0, 2, hx(0x5B8C4E));
    for (i = 0; i < 7; i++) {
      var x2 = 20 + i * 55;
      this.line([x2, 286], [x2, 276], hx(0x3F7A3A), 1.5);
      this.oval(x2, 274, 3.5, 3.5, hx([0xF4F4F4, 0xF7D046, 0xE8738A][i % 3]));
    }
    for (i = 0; i < 2; i++) this.bird(this.moving(18, i * 30 + 100), 70 + i * 12, 1, hx(0x5A4A4A));
  };

  st.paul = function () {
    var t = this.t, c = this.c, i;
    this.sky([hx(0x6FB3E8), hx(0xBFE2F7)]);
    this.glow(80, 60, 50, hx(0xFFF6CF, 0.9));
    this.oval(80, 60, 18, 18, hx(0xFFFBE6));
    // Far islands with a dotted route.
    this.oval(60, 170, 60, 14, hx(0x7DAE7A));
    this.oval(350, 166, 50, 12, hx(0x7DAE7A));
    var route = P();
    route.moveTo(70, 158); Q(route, 340, 154, 200, 80);
    c.stroke(route, hx(0xC0392B, 0.7), 2, "round", "miter", [4, 6], -t * 10);
    this.band(176, 3, 30, 1, 0, hx(0x3B88C4));
    // Ship.
    var bob = Math.sin(t * 1.4) * 3;
    var s = c.translate(200, 214 + bob).rotate(Math.sin(t * 1.4) * 2 * DEG);
    s.fill(polyPath([[-80, 0], [80, 0], [60, 26], [-62, 26]]), hx(0x7A4A26));
    s.fill(polyPath([[80, 0], [98, -14], [86, 4]]), hx(0x7A4A26));
    var mast = P(); mast.moveTo(0, 0); mast.lineTo(0, -100);
    s.stroke(mast, hx(0x5B3B20), 4);
    var sail = P();
    sail.moveTo(-46, -92); sail.lineTo(46, -92);
    Q(sail, 46, -18, 62 + Math.sin(t * 2) * 4, -55);
    sail.lineTo(-46, -18);
    Q(sail, -46, -92, -30 + Math.sin(t * 2) * 4, -55);
    s.fill(sail, hx(0xF1E6CF));
    s.fill(rectPath(-46, -60, 92, 8), hx(0xC0392B, 0.8));
    for (i = 0; i < 6; i++) {
      var oar = P(); oar.moveTo(-50 + i * 20, 18); oar.lineTo(-58 + i * 20 + Math.sin(t * 3) * 4, 40);
      s.stroke(oar, hx(0x5B3B20), 2);
    }
    this.band(236, 5, 28, 1.8, 1, hx(0x2E7AB8));
    this.band(258, 4, 22, 2.3, 2, hx(0x3F8FCF));
    for (i = 0; i < 3; i++) this.bird(this.moving(25, i * 40 + 200), 70 + i * 10, 1, hx(0xFFFFFF, 0.9));
  };

  // MARK: - Canvas plumbing and public API

  /** Seconds like the app's TimelineView: timeIntervalSinceReferenceDate mod 3600. */
  function appTime() { return ((Date.now() / 1000) - 978307200) % 3600; }

  /** Draws into ctx at width x height device pixels, 400 x 300 space scaled to fill and centred (SceneView.canvas). */
  function frame(ctx, width, height, paint) {
    var s = Math.max(width / 400, height / 300);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, width, height);
    var g = new G(ctx, [s, 0, 0, s, (width - 400 * s) / 2, (height - 300 * s) / 2], []);
    paint(g);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  function draw(ctx, width, height, spec, opts) {
    opts = opts || {};
    var sc = normalize(spec);
    var t = opts.t != null ? +opts.t : 2, names = opts.names !== false, lang = opts.lang || "km";
    frame(ctx, width, height, function (g) { new SP(g, t, sc, names, lang).draw(); });
  }

  function drawStory(ctx, width, height, key, opts) {
    opts = opts || {};
    var t = opts.t != null ? +opts.t : 2;
    frame(ctx, width, height, function (g) { new SPainter(g, t).draw(String(key)); });
  }

  /** Sizes the canvas backing store from its CSS box x devicePixelRatio. Returns [w, h] or null. */
  function fit(canvas) {
    var cw = canvas.clientWidth, ch = canvas.clientHeight;
    var w, h;
    if (cw > 0 && ch > 0 && canvas.isConnected) {
      var dpr = window.devicePixelRatio || 1;
      w = Math.max(1, Math.round(cw * dpr));
      h = Math.max(1, Math.round(ch * dpr));
      if (canvas.width !== w) canvas.width = w;
      if (canvas.height !== h) canvas.height = h;
    } else {
      w = canvas.width; h = canvas.height;
    }
    return w > 0 && h > 0 ? [w, h] : null;
  }

  function hasTags(sc, names) {
    if (!names) return false;
    return sc.items.some(function (it) { return it.n; });
  }

  function paintCanvas(canvas, painter) {
    var size = fit(canvas);
    if (!size) return;
    var ctx = canvas.getContext("2d");
    if (ctx) painter(ctx, size[0], size[1]);
  }

  function render(canvas, spec, opts) {
    opts = opts || {};
    var sc = normalize(spec);
    var token = {};
    canvas.__faithScenesToken = token;
    var tags = hasTags(sc, opts.names !== false);
    if (tags) ensureFont();
    paintCanvas(canvas, function (ctx, w, h) { draw(ctx, w, h, sc, opts); });
    if (tags && !fontReady) {
      return fontPromise.then(function () {
        if (canvas.__faithScenesToken === token) paintCanvas(canvas, function (ctx, w, h) { draw(ctx, w, h, sc, opts); });
      });
    }
    return Promise.resolve();
  }

  function renderStory(canvas, key, opts) {
    canvas.__faithScenesToken = {};
    paintCanvas(canvas, function (ctx, w, h) { drawStory(ctx, w, h, key, opts); });
    return Promise.resolve();
  }

  var reduceMQ = typeof window.matchMedia === "function" ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;

  /** Animates at about 30 fps while the canvas is on screen; still (t = 2) with reduced motion. */
  function animate(canvas, opts, paint, prepare) {
    opts = opts || {};
    var token = {};
    canvas.__faithScenesToken = token;
    var stopped = false, visible = false, raf = 0, last = -1e9;
    if (prepare) prepare();
    function still() { paintCanvas(canvas, function (ctx, w, h) { paint(ctx, w, h, 2); }); }
    function tick(now) {
      raf = 0;
      if (stopped || !visible || (reduceMQ && reduceMQ.matches)) return;
      if (now - last >= 1000 / 30 - 4) {
        last = now;
        var t = appTime();
        paintCanvas(canvas, function (ctx, w, h) { paint(ctx, w, h, t); });
      }
      raf = requestAnimationFrame(tick);
    }
    function start() { if (!raf && !stopped && visible && !(reduceMQ && reduceMQ.matches)) raf = requestAnimationFrame(tick); }
    function onMotion() {
      if (stopped) return;
      if (reduceMQ.matches) { if (raf) { cancelAnimationFrame(raf); raf = 0; } still(); } else start();
    }
    // First frame at once, so the picture is never blank.
    if (reduceMQ && reduceMQ.matches) still();
    else paintCanvas(canvas, function (ctx, w, h) { paint(ctx, w, h, appTime()); });
    var io = null;
    if (typeof IntersectionObserver === "function") {
      io = new IntersectionObserver(function (entries) {
        for (var i = 0; i < entries.length; i++) visible = entries[i].isIntersecting;
        if (visible) start(); else if (raf) { cancelAnimationFrame(raf); raf = 0; }
      }, { threshold: 0 });
      io.observe(canvas);
    } else {
      visible = true;
      start();
    }
    if (reduceMQ) {
      if (reduceMQ.addEventListener) reduceMQ.addEventListener("change", onMotion); else if (reduceMQ.addListener) reduceMQ.addListener(onMotion);
    }
    return function stop() {
      stopped = true;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      if (io) io.disconnect();
      if (reduceMQ) {
        if (reduceMQ.removeEventListener) reduceMQ.removeEventListener("change", onMotion); else if (reduceMQ.removeListener) reduceMQ.removeListener(onMotion);
      }
    };
  }

  function attach(canvas, spec, opts) {
    opts = opts || {};
    var sc = normalize(spec);
    var tags = hasTags(sc, opts.names !== false);
    return animate(canvas, opts, function (ctx, w, h, t) {
      draw(ctx, w, h, sc, { t: t, names: opts.names, lang: opts.lang });
    }, function () { if (tags) ensureFont(); });
  }

  function attachStory(canvas, key, opts) {
    return animate(canvas, opts, function (ctx, w, h, t) { drawStory(ctx, w, h, key, { t: t }); });
  }

  window.FaithScenes = {
    render: render,
    attach: attach,
    renderStory: renderStory,
    attachStory: attachStory,
    draw: draw,
    drawStory: drawStory,
    stories: STORIES.slice(),
    shownName: shownName,
    fontReady: function () { return ensureFont(); },
  };
})();
