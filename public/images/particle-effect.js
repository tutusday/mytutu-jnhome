/*
 * 파티클 효과 (particle-effect.js)
 * 꽃잎 / 픽셀 스파클 / 픽셀 파티클 중에서 골라 쓸 수 있어요.
 * ------------------------------------------------------------
 * 이 파일은 한 번만 업로드하면 됩니다. 설정은 HTML에서 바꿔요.
 *
 * [티스토리 적용 방법]
 *   1. 관리자 → 꾸미기 → 스킨 편집 → html 편집 → [파일업로드] 탭에서
 *      이 파일(particle-effect.js)을 업로드합니다.
 *   2. [HTML] 탭에서 </body> 바로 앞에 아래 내용을 붙여넣고 적용합니다.
 *      (바꾸고 싶지 않은 줄은 지워도 돼요. 지운 항목은 기본값으로 동작해요.)
 *
 *   <script>
 *     var PARTICLE_SETTINGS = {
 *       shape: 'petal',                  // 'petal' 꽃잎 / 'sparkle' 픽셀 스파클 / 'pixel' 픽셀 파티클 / 'mix' 스파클+파티클
 *       count: 20,                       // 개수
 *       speed: 0.6,                      // 떨어지는 속도
 *       size: [3, 7],                    // 크기 [가장 작게, 가장 크게]
 *                                        //   꽃잎: 꽃잎 크기 / 스파클·파티클: 픽셀 한 칸 크기
 *                                        //   숫자 하나(예: 2)만 적으면 모두 같은 크기
 *       direction: 'down',               // 'down' 위→아래로 떨어짐 / 'up' 아래→위로 올라감 (스파클, 파티클일 때만)
 *       colors: ['#fff3b0', '#ffeaa0', '#ffd93d', '#ffe066', '#ffd27f', '#f7c46c'], // 색
 *       layer: -1,                       // -1 = 글·위젯 아래 / 9999 = 화면 맨 앞
 *       shade: true                      // 꽃잎 끝이 은은하게 밝아지는 효과 (꽃잎일 때만)
 *     };
 *   </script>
 *   <script src="./images/particle-effect.js"></script>
 *
 * [다른 사이트(라공 등)] 마지막 줄의 경로만 파일을 올린 위치로 바꾸세요.
 *   예: <script src="/js/particle-effect.js"></script>
 *
 * [주의]
 *   - 항목 사이에는 쉼표(,)를 넣고, 마지막 항목 뒤에는 넣지 않아요.
 *   - 글자 값('petal', 색 코드 등)은 따옴표('')로 감싸요.
 *   - 잘못 적은 항목은 자동으로 기본값이 적용돼요.
 *   - 예전 버전의 PETAL_SETTINGS 이름도 그대로 쓸 수 있어요.
 * ------------------------------------------------------------
 */
(function () {
  // ===== 기본값 (HTML에 설정이 없거나 잘못 적혔을 때 사용) =====
  var DEFAULTS = {
    shape: 'petal',
    count: 20,
    speed: 0.6,
    size: [3, 7],     // 꽃잎 기본 크기
    pixel: [1, 1],    // 스파클·파티클 기본 크기 (픽셀 한 칸)
    direction: 'down',
    colors: ['#fff3b0', '#ffeaa0', '#ffd93d', '#ffe066', '#ffd27f', '#f7c46c'],
    layer: -1,
    shade: true
  };
  // ============================================================

  // ===== 픽셀 패턴 ('#' = 칠하는 칸, '.' = 빈칸) =====
  // weight: 숫자가 클수록 자주 나와요
  var SPARKLES = [
    { weight: 1, rows: [            // 8방향 별 (11칸)
      '#.........#',
      '.#...#...#.',
      '..#..#..#..',
      '...#.#.#...',
      '....###....',
      '.####.####.',
      '....###....',
      '...#.#.#...',
      '..#..#..#..',
      '.#...#...#.',
      '#.........#'
    ]},
    { weight: 1, rows: [            // 빛 반짝이 (9칸)
      '....#....',
      '....#....',
      '....#....',
      '...###...',
      '#########',
      '...###...',
      '....#....',
      '....#....',
      '....#....'
    ]},
    { weight: 2, rows: [            // 4방향 별 (7칸)
      '...#...',
      '...#...',
      '..#.#..',
      '##...##',
      '..#.#..',
      '...#...',
      '...#...'
    ]},
    { weight: 2, rows: [            // 점선 십자 (5칸)
      '..#..',
      '.....',
      '#.#.#',
      '.....',
      '..#..'
    ]},
    { weight: 2, rows: [            // X자 반짝이 (5칸)
      '#...#',
      '.#.#.',
      '..#..',
      '.#.#.',
      '#...#'
    ]},
    { weight: 3, rows: [            // 작은 십자 (3칸)
      '.#.',
      '###',
      '.#.'
    ]}
  ];

  var PIXELS = [
    { weight: 1, rows: [            // 큰 원 (15칸)
      '.....#####.....',
      '...##.....##...',
      '..#.........#..',
      '.#...........#.',
      '.#...........#.',
      '#.............#',
      '#.............#',
      '#.............#',
      '#.............#',
      '#.............#',
      '.#...........#.',
      '.#...........#.',
      '..#.........#..',
      '...##.....##...',
      '.....#####.....'
    ]},
    { weight: 2, rows: [            // 중간 원 (7칸)
      '..###..',
      '.#...#.',
      '#.....#',
      '#.....#',
      '#.....#',
      '.#...#.',
      '..###..'
    ]},
    { weight: 2, rows: [            // 작은 원 (5칸)
      '.###.',
      '#...#',
      '#...#',
      '#...#',
      '.###.'
    ]},
    { weight: 2, rows: [            // 꽉 찬 다이아몬드 (5칸)
      '..#..',
      '.###.',
      '#####',
      '.###.',
      '..#..'
    ]},
    { weight: 3, rows: [            // 네모 점 (2칸)
      '##',
      '##'
    ]},
    { weight: 3, rows: [            // 점 (1칸)
      '#'
    ]}
  ];
  // ============================================================

  // 실수로 두 번 넣어도 한 번만 실행되게
  if (window.__particleEffectLoaded) return;
  window.__particleEffectLoaded = true;

  // 움직임 줄이기 설정을 켠 방문자에게는 표시하지 않음
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // 패턴 글자를 칸 좌표로 바꿔 둠 (가운데 기준)
  function compile(list) {
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var rows = list[i].rows, cells = [];
      var cx = Math.floor((rows[0].length - 1) / 2), cy = Math.floor((rows.length - 1) / 2);
      for (var y = 0; y < rows.length; y++) {
        for (var x = 0; x < rows[y].length; x++) {
          if (rows[y].charAt(x) === '#') cells.push([x - cx, y - cy]);
        }
      }
      for (var k = 0; k < list[i].weight; k++) out.push(cells);
    }
    return out;
  }
  var SPARKLE_CELLS = compile(SPARKLES);
  var PIXEL_CELLS = compile(PIXELS);
  var MIX_CELLS = SPARKLE_CELLS.concat(PIXEL_CELLS);

  // HTML의 설정을 읽고, 잘못된 값은 기본값으로 바꿈
  function isNum(v) { return typeof v === 'number' && isFinite(v); }
  function isArr(v) { return Object.prototype.toString.call(v) === '[object Array]'; }
  function readSettings() {
    var src = window.PARTICLE_SETTINGS || window.PETAL_SETTINGS;
    var u = (typeof src === 'object' && src) || {};
    var s = {};

    var shapes = { petal: 1, sparkle: 1, pixel: 1, mix: 1 };
    s.shape = typeof u.shape === 'string' && shapes[u.shape] ? u.shape : DEFAULTS.shape;
    s.count = isNum(u.count) && u.count >= 1 ? Math.min(Math.round(u.count), 300) : DEFAULTS.count;
    s.speed = isNum(u.speed) && u.speed > 0 ? u.speed : DEFAULTS.speed;

    s.direction = u.direction === 'up' ? 'up' : 'down';

    // 크기 읽기: [최소, 최대] 또는 숫자 하나
    function range(v) {
      if (isArr(v) && isNum(v[0]) && isNum(v[1]) && v[0] > 0 && v[1] >= v[0]) return [v[0], v[1]];
      if (isNum(v) && v > 0) return [v, v];
      return null;
    }
    function px(v) { return Math.max(1, Math.min(Math.round(v), 10)); }

    // 꽃잎 크기
    s.size = range(u.size) || DEFAULTS.size;

    // 스파클·파티클 크기: size를 픽셀 한 칸 크기로 사용
    // (예전 설정처럼 pixel 항목이 따로 있으면 그걸 먼저 사용)
    var pr = range(u.pixel) || (s.shape !== 'petal' ? range(u.size) : null);
    s.pixel = pr ? [px(pr[0]), px(pr[1])] : DEFAULTS.pixel;

    var cols = [];
    if (isArr(u.colors)) {
      for (var i = 0; i < u.colors.length; i++) {
        if (typeof u.colors[i] === 'string' && u.colors[i].replace(/\s/g, '') !== '') cols.push(u.colors[i]);
      }
    } else if (typeof u.colors === 'string' && u.colors !== '') {  // 색을 하나만 적은 경우
      cols.push(u.colors);
    }
    s.colors = cols.length ? cols : DEFAULTS.colors;

    s.layer = isNum(u.layer) ? Math.round(u.layer) : DEFAULTS.layer;
    s.shade = typeof u.shade === 'boolean' ? u.shade : DEFAULTS.shade;
    return s;
  }

  // 꽃잎 모양 그리기: 아래쪽은 뾰족, 위쪽 끝은 살짝 갈라진 벚꽃잎 모양
  function petalPath(ctx, r) {
    ctx.beginPath();
    ctx.moveTo(0, r);
    ctx.bezierCurveTo(-r * 0.95, r * 0.35, -r * 0.85, -r * 0.75, -r * 0.3, -r);
    ctx.quadraticCurveTo(-r * 0.12, -r * 0.95, 0, -r * 0.72);
    ctx.quadraticCurveTo(r * 0.12, -r * 0.95, r * 0.3, -r);
    ctx.bezierCurveTo(r * 0.85, -r * 0.75, r * 0.95, r * 0.35, 0, r);
    ctx.closePath();
  }

  function start() {
    var S = readSettings();
    var isPetal = S.shape === 'petal';
    var goUp = !isPetal && S.direction === 'up';   // 픽셀이 아래에서 위로 올라가는지
    var cellsList = S.shape === 'sparkle' ? SPARKLE_CELLS : S.shape === 'pixel' ? PIXEL_CELLS : MIX_CELLS;

    // 캔버스를 코드가 직접 만들어서 붙임
    var c = document.createElement('canvas');
    c.id = 'particle-effect-canvas';
    c.setAttribute('aria-hidden', 'true');
    c.style.cssText =
      'position:fixed;top:0;left:0;width:100%;height:100%;' +
      'pointer-events:none;z-index:' + S.layer + ';';
    document.body.appendChild(c);

    var ctx = c.getContext('2d'), w, h, ps = [];
    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);   // 고화질 화면에서도 선명하게
      w = window.innerWidth; h = window.innerHeight;
      c.width = w * dpr; c.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
    }

    function make(fromTop) {
      return {
        x: Math.random() * w,
        y: fromTop ? (goUp ? h + 30 : -30) : Math.random() * h,
        r: S.size[0] + Math.random() * (S.size[1] - S.size[0]),
        vy: (0.3 + Math.random()) * S.speed,
        sway: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.03,
        flip: Math.random() * Math.PI * 2,
        flipSpeed: 0.02 + Math.random() * 0.03,
        tw: Math.random() * Math.PI * 2,          // 반짝임 시작 시점
        twSpeed: 0.03 + Math.random() * 0.05,     // 반짝이는 속도
        unit: S.pixel[0] + Math.floor(Math.random() * (S.pixel[1] - S.pixel[0] + 1)),  // 이 반짝이의 픽셀 크기
        cells: cellsList[Math.floor(Math.random() * cellsList.length)],
        color: S.colors[Math.floor(Math.random() * S.colors.length)]
      };
    }

    function drawPetal(p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(Math.cos(p.flip), 1);  // 앞뒤로 뒤집히며 팔랑이는 효과
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = p.color;
      petalPath(ctx, p.r);
      ctx.fill();
      if (S.shade) {                   // 끝으로 갈수록 은은하게 밝게
        var g = ctx.createLinearGradient(0, p.r, 0, -p.r);
        g.addColorStop(0, 'rgba(255,255,255,0)');
        g.addColorStop(0.45, 'rgba(255,255,255,0)');
        g.addColorStop(1, 'rgba(255,255,255,0.45)');
        ctx.globalAlpha = 1;
        ctx.fillStyle = g;
        petalPath(ctx, p.r);
        ctx.fill();
      }
      ctx.restore();
    }

    function drawPixel(p) {
      var u = p.unit;
      var gx = Math.round(p.x / u) * u, gy = Math.round(p.y / u) * u;  // 칸에 맞춰 또각또각 움직임
      ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(p.tw));       // 깜빡깜빡 반짝임
      ctx.fillStyle = p.color;
      for (var k = 0; k < p.cells.length; k++) {
        ctx.fillRect(gx + p.cells[k][0] * u, gy + p.cells[k][1] * u, u, u);
      }
      ctx.globalAlpha = 1;
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < ps.length; i++) {
        var p = ps[i];
        if (isPetal) {
          p.y += p.vy;
          p.x += Math.sin(p.sway += 0.02) * 0.5;   // 살랑살랑 좌우로 흔들림
          p.rot += p.spin;
          p.flip += p.flipSpeed;
        } else {
          p.y += (goUp ? -p.vy : p.vy) * 0.6;       // 픽셀은 조금 더 천천히 (up이면 위로)
          p.x += Math.sin(p.sway += 0.02) * 0.3;
          p.tw += p.twSpeed;
        }
        if (goUp ? p.y < -30 : p.y > h + 30) ps[i] = p = make(true);   // 화면 밖으로 나가면 반대편에서 다시 시작
        if (isPetal) drawPetal(p); else drawPixel(p);
      }
      requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener('resize', resize);
    for (var i = 0; i < S.count; i++) ps.push(make(false));
    draw();
  }

  if (document.body) start();
  else document.addEventListener('DOMContentLoaded', start);
})();
