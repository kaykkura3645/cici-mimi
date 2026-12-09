/* 宠物页：小猫和小狗的家。猫狗的画法和动作原样搬自 Cici 的桌面宠物（Documents/桌面宠物/src/renderer），房间按整屏重新排布。 */
(function(){
// ---- ported from 桌面宠物/src/renderer/sprite.js ----
// 像素小橘猫：全部用代码逐格绘制，没有外部图片。
// 画布是 98x44 的像素网格，每格 SCALE 个屏幕像素。
// 左边 0..57 列是德牧的活动区（dog.js），右边 58..97 列是猫。
// 猫本体占 32x32，左上角在网格 (CAT_X, CAT_Y)，上方留出气泡空间。
const SCALE = 1;
const GRID_W = 98;
const GRID_H = 44;
const DOG_AREA_W = 58;            // 狗的活动区（含溜达空间），也是猫区域的起点
const CAT_FRAME_X = DOG_AREA_W;
const CAT_X = CAT_FRAME_X + 4;
const CAT_Y = 12;

// 开心时飘出来的小图案：爱心、小草莓、小可可（巧克力）。两只宠物共用。
// 字符：h 爱心红，g 叶子绿，r 草莓红，y 草莓籽，c 巧克力块，d 巧克力缝，w 金色包装纸
const TREAT_PAL = {
  h: '#ff5d8f', g: '#4caf50', r: '#e8344e', y: '#ffe08a',
  c: '#8a5232', d: '#4e2a17', w: '#e8c25a', o: '#2b1a12',
};
const TREATS = {
  heart: ['.h.h.', 'hhhhh', '.hhh.', '..h..'],
  strawberry: ['.g.g.', 'rgggr', 'ryrrr', 'rrryr', '.ryr.', '..r..'],
  chocolate: ['ccdcc', 'ccdcc', 'ddddd', 'ccdcc', 'wwwww', 'wwwww'],
};
// 先描一圈深色边（让图案在任何壁纸上都看得清），再填色
function drawTreat(px, x, y, kind) {
  const rows = TREATS[kind];
  if (kind !== 'heart') {
    rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== '.') {
      px(x + i - 1, y + j, TREAT_PAL.o); px(x + i + 1, y + j, TREAT_PAL.o);
      px(x + i, y + j - 1, TREAT_PAL.o); px(x + i, y + j + 1, TREAT_PAL.o);
    } });
  }
  rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== '.') px(x + i, y + j, TREAT_PAL[row[i]]); });
}
// 三个位置轮流冒图案，每飘完一轮换一下顺序
// 小猫冒巧克力（小可可），小狗冒草莓（小草莓），中间夹一颗爱心
function treatKinds(tick, own) {
  const order = [own, 'heart', own];
  const r = Math.floor(tick / 12) % 3;
  return [order[r], order[(r + 1) % 3], order[(r + 2) % 3]];
}

// 饭盆：猫用巧克力色的碗装饼干，狗用草莓粉的碗装狗粮。level 0~3 = 空 ~ 满
const BOWL_PAL = {
  out: '#3b2a20',
  cat: '#8a5232', catHi: '#b97a4f',
  dog: '#e8546e', dogHi: '#f59ab0',
  kibble: '#a0612f', kibbleHi: '#c98a4b',
  cookie: '#e0a862', chip: '#4e2a17',
  white: '#ffffff',
};
// (x, y) 是碗口那一行上方的食物行；碗本身占 y+1 ~ y+4，宽 11
function drawBowl(px, x, y, level, kind) {
  const P = BOWL_PAL;
  const food = (i, j) => (kind === 'cat' ? ((i + j) % 3 === 0 ? P.chip : P.cookie) : ((i + j) % 2 ? P.kibble : P.kibbleHi));
  const rows = [[1, 9], [2, 8], [3, 7]];
  for (let l = 0; l < Math.min(level, 3); l++) {
    const [a, b] = rows[l];
    for (let i = a; i <= b; i++) px(x + i, y - l, food(i, l));
  }
  for (let i = 0; i <= 10; i++) px(x + i, y + 1, P.out);
  px(x, y + 2, P.out); px(x + 10, y + 2, P.out);
  for (let i = 1; i <= 9; i++) px(x + i, y + 2, kind === 'cat' ? P.catHi : P.dogHi);
  px(x + 1, y + 3, P.out); px(x + 9, y + 3, P.out);
  for (let i = 2; i <= 8; i++) px(x + i, y + 3, kind === 'cat' ? P.cat : P.dog);
  for (let i = 2; i <= 8; i++) px(x + i, y + 4, P.out);
  px(x + 5, y + 3, P.white);                 // 碗上一个小白点当装饰
}

const C = {
  out: '#3b2a20',      // 描边
  fur: '#f4a259',      // 橘色毛
  dark: '#d9823b',     // 花纹
  light: '#ffe2b8',    // 肚皮 / 爪子
  pink: '#f28b9b',     // 耳朵内侧 / 鼻子
  blush: '#ff9aa2',    // 腮红
  eye: '#2b2b2b',
  white: '#ffffff',
  kbOut: '#2f3a48',
  kb: '#7d8fa6',
  key: '#d6e0ec',
  keyHit: '#ffd166',
  red: '#e63946',
  heart: '#ff5d8f',
  z: '#8fb8ff',
  blue: '#3d8bfd',
  sweat: '#9fd3ff',
  star: '#ffd166',
  whisker: '#b08a70',
  shadow: 'rgba(0, 0, 0, 0.22)',
  mug: '#f6f1e7',
  mugBand: '#e63946',
  coffee: '#6b3e26',
  steam: 'rgba(255, 255, 255, 0.75)',
  note: '#7a5cff',
  anger: '#ff3b3b',
};

function makeSprite(ctx) {
  let ox = CAT_X;
  let oy = CAT_Y;

  // 在当前原点下画矩形（单位：网格）
  function rect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect((ox + x) * SCALE, (oy + y) * SCALE, w * SCALE, h * SCALE);
  }
  function px(x, y, color) { rect(x, y, 1, 1, color); }
  // 去掉四个角的圆角矩形
  function rrect(x, y, w, h, color) {
    rect(x + 1, y, w - 2, h, color);
    rect(x, y + 1, 1, h - 2, color);
    rect(x + w - 1, y + 1, 1, h - 2, color);
  }
  // 带描边的圆角块：fill 区域是 (x,y,w,h)
  function blob(x, y, w, h, fill) {
    rrect(x - 1, y - 1, w + 2, h + 2, C.out);
    rrect(x, y, w, h, fill);
  }
  // 若干段矩形组成的肢体：先统一画描边，再统一填色，避免描边把相邻段切开
  // 捧东西的小爪子：2x2 浅色，外面一圈圆角描边（blob 在 2x2 时画不出填色）
  function paw(x, y) {
    rrect(x - 1, y - 1, 4, 4, C.out);
    rect(x, y, 2, 2, C.light);
  }
  function limb(segs) {
    for (const [x, y, w, h] of segs) rect(x - 1, y - 1, w + 2, h + 2, C.out);
    for (const [x, y, w, h, c] of segs) rect(x, y, w, h, c || C.fur);
  }
  // 用字符图案画小图标，'#' 为上色
  function glyph(x, y, rows, color) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] === '#') px(x + i, y + j, color);
    });
  }

  // ---------------- 身体部件 ----------------
  function tail(wag) {
    // 横段 + 竖段，wag 为 -1/0/1 让尾巴左右摆
    // 从身后绕出来，往上翘，尾尖往里勾一下
    limb([
      [20, 27, 6, 2],
      [25 + wag, 21, 2, 7],
      [24 + wag, 19, 3, 2, C.dark],
    ]);
  }

  function body(back) {
    blob(10, 19, 12, 12, C.fur);
    if (back) rect(15, 19, 2, 11, C.dark);   // 背面：背上一道花纹
    else rrect(13, 21, 6, 9, C.light);
  }

  function feet() {
    blob(11, 29, 3, 2, C.light);
    blob(18, 29, 3, 2, C.light);
  }

  // twitch: 'left' / 'right' 让一只耳朵往下抖一下
  function ears(twitch, back) {
    for (const mirror of [false, true]) {
      // droop：两只耳朵往外、往下耷拉（饿得蔫蔫的）
      const droop = twitch === 'droop';
      const mx = (x) => (mirror ? 31 - (x - (droop ? 1 : 0)) : x - (droop ? 1 : 0));
      const ty = droop ? 1 : twitch === (mirror ? 'right' : 'left') ? 1 : 0;
      const draw = (x, y, w, color) => {
        for (let i = 0; i < w; i++) px(mx(x + i), y + ty, color);
      };
      // 描边
      draw(8, 2, 2, C.out);
      draw(8, 3, 3, C.out);
      draw(8, 4, 4, C.out);
      draw(8, 5, 5, C.out);
      // 毛色（最后一行压在头顶描边上，让耳朵和头连起来）
      draw(9, 3, 1, C.fur);
      draw(9, 4, 2, C.fur);
      draw(9, 5, 3, C.fur);
      draw(9, 6, 4, C.fur);
      // 粉色内耳（背面看不到）
      if (!back) {
        draw(10, 5, 1, C.pink);
        draw(10, 6, 2, C.pink);
      }
    }
  }

  function head(back) {
    blob(8, 7, 16, 12, C.fur);
    if (back) {
      // 后脑勺：几道横纹
      rect(11, 9, 10, 1, C.dark);
      rect(12, 12, 8, 1, C.dark);
      rect(13, 15, 6, 1, C.dark);
      return;
    }
    // 额头花纹
    rect(12, 7, 1, 2, C.dark);
    rect(15, 7, 2, 2, C.dark);
    rect(19, 7, 1, 2, C.dark);
    // 嘴周浅色
    rrect(12, 14, 8, 4, C.light);
    // 胡须伸出脸外
    rect(4, 14, 3, 1, C.whisker); rect(5, 16, 2, 1, C.whisker);
    rect(25, 14, 3, 1, C.whisker); rect(25, 16, 2, 1, C.whisker);
  }

  // dx：眼珠左右偏移（-1 = 看向左边的小狗）
  function eyes(kind, dy = 0, dx = 0) {
    const y = 11 + dy;
    if (kind === 'open') {
      for (const x of [11 + dx, 19 + dx]) {
        rect(x, y, 2, 3, C.eye);
        px(x, y, C.white);
      }
    } else if (kind === 'closed') {
      rect(10, y + 2, 3, 1, C.eye);
      rect(19, y + 2, 3, 1, C.eye);
    } else if (kind === 'happy') {
      // ^  ^
      for (const x of [10, 19]) {
        px(x, y + 2, C.eye);
        px(x + 1, y + 1, C.eye);
        px(x + 2, y + 2, C.eye);
      }
    } else if (kind === 'half') {
      // 犯困：眼皮耷拉下来一半
      for (const x of [11 + dx, 19 + dx]) {
        rect(x - 1, y + 1, 4, 1, C.out);
        rect(x, y + 2, 2, 1, C.eye);
      }
    } else if (kind === 'angry') {
      // 生气：眼睛 + 往里压的眉毛
      for (const x of [11, 19]) rect(x, y + 1, 2, 2, C.eye);
      px(10, y - 1, C.out); px(11, y, C.out); px(12, y, C.out);
      px(21, y - 1, C.out); px(20, y, C.out); px(19, y, C.out);
    } else if (kind === 'squint') {
      // 困惑：一只眼睁着，一只眯成 >
      rect(11 + dx, y, 2, 3, C.eye);
      px(11 + dx, y, C.white);
      px(19, y, C.eye); px(20, y + 1, C.eye); px(19, y + 2, C.eye);
    } else if (kind === 'down') {
      // 低头看键盘
      for (const x of [11, 19]) rect(x, y + 1, 2, 2, C.eye);
    }
  }

  function face(mouth, cheeks) {
    rect(15, 14, 2, 1, C.pink); // 鼻子
    if (mouth === 'smile') {
      px(14, 15, C.out); px(15, 16, C.out); px(16, 16, C.out); px(17, 15, C.out);
    } else if (mouth === 'open') {
      rect(15, 15, 2, 2, C.out);
      rect(15, 16, 2, 1, C.pink);
    } else if (mouth === 'wavy') {
      px(14, 16, C.out); px(15, 15, C.out); px(16, 16, C.out); px(17, 15, C.out);
    } else if (mouth === 'sad') {
      // 嘴角往下
      px(14, 17, C.out); px(15, 16, C.out); px(16, 16, C.out); px(17, 17, C.out);
    } else if (mouth === 'pout') {
      rect(15, 16, 2, 1, C.out);
    } else if (mouth === 'yawn') {
      rect(14, 15, 4, 3, C.out);
      rect(15, 16, 2, 2, C.pink);
    } else if (mouth === 'sleep') {
      rect(15, 16, 2, 1, C.out);
    } else {
      px(15, 15, C.out); px(16, 15, C.out);
    }
    if (cheeks) {
      rect(9, 14, 2, 1, C.blush);
      rect(21, 14, 2, 1, C.blush);
    }
  }

  // 举着爪子不动（等你回复），dy 让爪子轻轻上下点一点
  function raisedArm(dy) {
    limb([
      [22, 17, 2, 3],
      [24, 12 + dy, 2, 7 - dy],
      [24, 9 + dy, 3, 3, C.light],
    ]);
  }

  // 挠头：爪子搭在头顶右边，上下来回挠
  function scratchArm(frame) {
    const dy = frame ? 1 : 0;
    limb([
      [22, 17, 2, 3],
      [24, 9, 2, 9],
      [20, 6 + dy, 5, 3, C.light],
    ]);
    // 挠出来的小线
    if (frame) { px(18, 4, C.out); px(26, 4, C.out); }
  }

  // 伸懒腰：两只前爪都举过头顶
  function stretchArms() {
    const segs = [[22, 17, 2, 3], [24, 7, 2, 11], [24, 4, 3, 3, C.light]];
    const mirror = segs.map(([x, y, w, h, c]) => [32 - x - w, y, w, h, c]);
    limb([...segs, ...mirror]);
  }

  function wavingArm(frame) {
    // 右前爪举起，在头侧左右摆
    const dx = frame ? 1 : 0;
    limb([
      [22, 17, 2, 3],
      [24 + dx, 12, 2, 7],
      [24 + dx, 9, 3, 3, C.light],
    ]);
  }

  // 舔爪子：右前爪抬到嘴边上下动
  function groomPaw(frame) {
    const dy = frame ? 1 : 0;
    limb([
      [12, 18, 3, 3],
      [13, 14 + dy, 4, 3, C.light],
    ]);
    if (!frame) px(17, 15, C.pink); // 小舌头
  }

  function keyboard(tick) {
    rect(4, 27, 24, 5, C.kbOut);
    rect(5, 28, 22, 3, C.kb);
    // 随机亮起的按键
    for (let row = 0; row < 2; row++) {
      for (let i = 0; i < 10; i++) {
        const x = 6 + i * 2 + (row ? 1 : 0);
        const hit = ((i * 7 + row * 3 + tick * 5) % 13) === 0;
        px(x, 28 + row * 2, hit ? C.keyHit : C.key);
      }
    }
  }

  function typingPaws(tick) {
    const leftUp = tick % 2 === 0;
    blob(10, leftUp ? 24 : 26, 3, 2, C.light);
    blob(19, leftUp ? 26 : 24, 3, 2, C.light);
  }

  // 咖啡杯：pose 'hold' 捧在胸前，'sip' 举到嘴边（只画两只小爪捧着，不画手臂，免得胸前一团乱线）
  function mug(pose, tick) {
    const x = 13;
    const y = pose === 'sip' ? 14 : 21;
    rect(x - 1, y - 1, 8, 7, C.out);
    rect(x, y, 6, 5, C.mug);
    if (pose !== 'sip') rect(x, y, 6, 1, C.coffee);
    rect(x, y + 2, 6, 1, C.mugBand);
    // 杯把
    rect(x + 6, y, 2, 1, C.out); rect(x + 7, y + 1, 1, 2, C.out); rect(x + 6, y + 3, 2, 1, C.out);
    // 捧着杯子的两只爪子
    paw(x - 2, y + 2);
    paw(x + 6, y + 2);
    // 一小缕热气，只飘在杯口上方
    if (pose !== 'sip') {
      const up = tick % 4 < 2 ? 0 : 1;
      px(x + 2, y - 2 - up, C.steam); px(x + 3, y - 3 - up, C.steam);
      if (tick % 6 < 3) { px(x + 4, y - 2, C.steam); }
    }
  }

  // 表情符号：purr 呼噜波浪、angry 生气青筋、hum 音符、shy 小汗滴
  function mark(kind, tick) {
    if (kind === 'purr') {
      const o2 = tick % 4 < 2 ? 0 : 1;
      glyph(26, 10 + o2, ['##..', '..##'], C.dark);
      glyph(1, 11 - o2, ['..##', '##..'], C.dark);
    } else if (kind === 'angry') {
      glyph(21, 2 + (tick % 4 < 2 ? 0 : 1), ['.#.#.', '##.##', '.....', '##.##', '.#.#.'], C.anger);
    } else if (kind === 'hum') {
      const t = tick % 16;
      glyph(25 + Math.floor(t / 6), 6 - Math.floor(t / 3), ['..##', '..#.', '..#.', '###.', '##..'], C.note);
    }
  }

  // 地上的影子，让猫“站”在桌面上而不是飘着
  function shadow() {
    ctx.fillStyle = C.shadow;
    ctx.fillRect((ox + 7) * SCALE, (oy + 31) * SCALE, 18 * SCALE, SCALE);
  }

  // 整只猫，opts 控制表情和动作
  // 双爪捧着一块巧克力豆饼干（和捧咖啡杯一样的位置），up 时举到嘴边咬一口；bite 0~3 越咬越小
  function cookie(bite, up) {
    const x = 13, y = up ? 18 : 21;
    const B = BOWL_PAL;
    const shape = ['.####.', '######', '######', '######', '.####.'];
    const chips = [[1, 1], [4, 2], [2, 3]];
    const bites = [[4, 0], [5, 1], [3, 0], [4, 1], [5, 2], [2, 0], [3, 1], [4, 2], [5, 3]];
    const gone = new Set(bites.slice(0, [0, 2, 5, 9][bite] || 0).map(([i, j]) => i + ',' + j));
    const on = (i, j) => j >= 0 && j < 5 && i >= 0 && i < 6 && shape[j][i] === '#' && !gone.has(i + ',' + j);
    for (let j = -1; j <= 5; j++) for (let i = -1; i <= 6; i++) {
      if (!on(i, j) && (on(i + 1, j) || on(i - 1, j) || on(i, j + 1) || on(i, j - 1))) px(x + i, y + j, C.out);
    }
    for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) if (on(i, j)) {
      px(x + i, y + j, chips.some(([a, b]) => a === i && b === j) ? B.chip : B.cookie);
    }
    paw(x - 2, y + 2);
    paw(x + 6, y + 2);
  }

  function cat(o) {
    if (!o.noShadow) shadow();
    tail(o.wag || 0);
    oy += o.bodyDy || 0;
    body(o.back);
    if (!o.noFeet) feet();
    oy -= o.bodyDy || 0;

    oy += (o.bodyDy || 0) + (o.headDy || 0);
    head(o.back);
    ears(o.twitch, o.back);
    if (!o.back) {
      eyes(o.eyes || 'open', o.eyeDy || 0, o.look || 0);
      face(o.mouth || 'small', o.cheeks);
      if (o.groom !== undefined) groomPaw(o.groom);
      if (o.sweat) { px(6, 8, C.sweat); rect(5, 9, 2, 2, C.sweat); }
    }
    oy -= (o.bodyDy || 0) + (o.headDy || 0);

    oy += o.bodyDy || 0;
    if (o.wave !== undefined) wavingArm(o.wave);
    if (o.arm === 'raise') raisedArm(o.armFrame || 0);
    if (o.arm === 'scratch') scratchArm(o.armFrame || 0);
    if (o.arm === 'stretch') stretchArms();
    oy -= o.bodyDy || 0;
    if (o.mug) mug(o.mug, o.tick || 0);
    if (o.puff) {
      // 鼓起来的腮帮子
      blob(6, 13, 2, 3, C.fur);
      blob(24, 13, 2, 3, C.fur);
    }
    if (o.mark) mark(o.mark, o.tick || 0);
    if (o.cookie !== undefined) cookie(o.cookie, o.cookieUp);
    if (o.bowl !== undefined) drawBowl(px, 11, 26, o.bowl, 'cat');   // 碗挡在脚前面
  }

  // ---------------- 装饰（以猫所在的 40x44 区域左上角为坐标） ----------------
  function atCanvas(fn) {
    const sx = ox, sy = oy;
    ox = CAT_FRAME_X; oy = 0;
    fn();
    ox = sx; oy = sy;
  }

  function bubble(x, y, w, h) {
    rrect(x - 1, y - 1, w + 2, h + 2, C.out);
    rrect(x, y, w, h, C.white);
    // 小尾巴指向猫
    px(x + 1, y + h, C.white);
    px(x + 1, y + h + 1, C.out);
    px(x, y + h, C.out);
    px(x + 2, y + h, C.out);
  }

  function zzz(tick) {
    atCanvas(() => {
      const t = tick % 24;
      const Z = ['#####', '...#.', '..#..', '.#...', '#####'];
      const z = ['###', '.#.', '###'];
      glyph(26 + Math.floor(t / 8), 11 - Math.floor(t / 3), Z, C.z);
      if (t > 10) glyph(33, 5 - Math.floor((t - 10) / 4), z, C.z);
    });
  }

  function hearts(tick) {
    atCanvas(() => {
      const t = tick % 12;
      const [a, b, c] = treatKinds(tick, 'chocolate');
      // 从 y=11 往上飘到 y=0（画布顶），不会被切掉一半
      drawTreat(px, 2, 11 - t, a);
      drawTreat(px, 32, 11 - ((t + 6) % 12), b);
      drawTreat(px, 17, 11 - ((t + 3) % 12), c);
    });
  }

  function alertBubble(tick) {
    atCanvas(() => {
      const bounce = tick % 4 < 2 ? 0 : 1;
      bubble(28, 1 + bounce, 7, 9);
      rect(31, 3 + bounce, 1, 4, C.red);
      rect(31, 8 + bounce, 1, 1, C.red);
      rect(30, 3 + bounce, 3, 1, C.red);
      rect(30, 4 + bounce, 3, 2, C.red);
    });
  }

  function questionBubble(tick) {
    atCanvas(() => {
      const b = tick % 4 < 2 ? 0 : 1;
      bubble(28, 1 + b, 7, 9);
      glyph(29, 2 + b, ['.##.', '#..#', '...#', '..#.', '....', '..#.'], C.blue);
    });
  }

  // 闪闪的小星星；pts 是猫区域坐标（可以是负数，落到狗那边）
  function stars(tick, pts) {
    atCanvas(() => {
      pts.forEach(([x, y], i) => {
        if ((tick + i) % 4 < 2) glyph(x, y, ['.#.', '###', '.#.'], C.star);
        else px(x + 1, y + 1, C.star);
      });
    });
  }

  function dotsBubble(tick) {
    atCanvas(() => {
      bubble(26, 2, 11, 6);
      const n = tick % 4;
      for (let i = 0; i < 3; i++) {
        rect(28 + i * 3, 4, 2, 2, i < n ? C.out : C.key);
      }
    });
  }

  return {
    clear() { ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height); },
    cat, keyboard, typingPaws, zzz, hearts, alertBubble, dotsBubble, questionBubble, stars,
    shift(dy) { oy = CAT_Y + dy; },
  };
}

// ---- ported from 桌面宠物/src/renderer/dog.js ----
// 像素德国牧羊犬（Q 版）：大头、超大竖耳、背上黑鞍、黑嘴套、蓬松尾巴。
// 依赖 sprite.js 里的 SCALE、C、CAT_Y。
// 本地坐标宽 DW，面朝右；facing = -1 时整体水平镜像。地面在 y=31。
const DW = 47;
const DOG_Y = CAT_Y;

// 德牧配色
const G = {
  out: '#1a100b',
  tan: '#c98a4b',
  light: '#e8b87a',
  shade: '#9a6634',     // 远侧腿
  shadeDark: '#1c140f', // 远侧耳朵
  saddle: '#241a14',    // 背部黑鞍
  mask: '#2a1d16',      // 嘴套 / 耳朵
};

// 五官和道具的颜色
const D = {
  out: '#1a100b',
  nose: '#0d0806',
  tongue: '#ff7a8a',
  sniff: '#b9a18a',
  ball: '#c9e04a',      // 网球
  ballLine: '#ffffff',
};

function makeDog(ctx) {
  let ox = 0;
  let oy = DOG_Y;
  let flip = false;

  function rect(x, y, w, h, color) {
    if (flip) x = DW - x - w;
    ctx.fillStyle = color;
    ctx.fillRect((ox + x) * SCALE, (oy + y) * SCALE, w * SCALE, h * SCALE);
  }
  function px(x, y, color) { rect(x, y, 1, 1, color); }
  function rrect(x, y, w, h, color) {
    if (w <= 2 || h <= 2) return rect(x, y, w, h, color);
    rect(x + 1, y, w - 2, h, color);
    rect(x, y + 1, 1, h - 2, color);
    rect(x + w - 1, y + 1, 1, h - 2, color);
  }
  function glyph(x, y, rows, color) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] === '#') px(x + i, y + j, color);
    });
  }
  // 一组形状共享一条外轮廓：先画所有描边，再画所有填色
  function silhouette(parts) {
    for (const [x, y, w, h, , round] of parts) (round === false ? rect : rrect)(x - 1, y - 1, w + 2, h + 2, D.out);
    for (const [x, y, w, h, c, round] of parts) (round === false ? rect : rrect)(x, y, w, h, c);
  }

  // 长腿、竖耳、背上黑色鞍形毛、黑嘴套、下垂的蓬松尾巴。
  function tri(rows, color) { for (const [y, a, b] of rows) rect(a, y, b - a + 1, 1, color); }

  // Q 版德牧：大头、短嘴、超大竖耳，避免长脸长脖子长腿的“马感”。
  // 竖耳：三角形，顶点 2 像素宽，每两行加宽一格；耳缘深色，内耳棕色。
  function gsdEar(cx, top, far, H = 8) {
    const edge = far ? G.shadeDark : G.mask;
    const inner = far ? G.shade : G.tan;
    rect(cx, top - 1, 2, 1, G.out);
    for (let j = 0; j < H; j++) {
      const l = cx - Math.floor(j / 2);
      const r = cx + 1 + Math.floor(j / 2);
      px(l - 1, top + j, G.out);
      px(r + 1, top + j, G.out);
      rect(l, top + j, r - l + 1, 1, edge);
      if (r - l >= 3 && j < H - 1) rect(l + 1, top + j, r - l - 1, 1, inner);
    }
  }

  // 尾巴：弯刀形，从臀部往下再往上勾，尾尖棕色
  function gsdTail(wag, lying) {
    if (lying) return [[6, 27, 7, 2, G.saddle, false], [4, 26, 3, 2, G.tan, false]];
    const s = wag > 0 ? -1 : wag < 0 ? 1 : 0;
    return [
      [9, 18, 3, 2, G.saddle, false],
      [7 + s, 19, 2, 4, G.saddle, false],
      [6 + 2 * s, 23, 2, 3, G.tan, false],
      [7 + 2 * s, 26, 2, 2, G.tan, false],
    ];
  }

  // 大头 + 短嘴；hy=0 时头顶在 y=7
  function gsdHeadParts(hy, neckTop, neckBottom) {
    const y0 = Math.min(13 + hy, neckTop);
    const y1 = Math.max(16 + hy, neckBottom);
    return [
      [26, y0, 6, y1 - y0, G.tan, false],    // 脖子（藏在头后面）
      [27, 7 + hy, 12, 11, G.tan],           // 头
      [38, 12 + hy, 5, 4, G.mask],           // 短嘴
    ];
  }

  function gsdFace(o, hy) {
    rect(38, 15 + hy, 4, 1, G.tan);          // 下巴棕色
    rect(36, 12 + hy, 2, 4, G.mask);         // 黑色面罩
    rect(41, 12 + hy, 2, 2, D.nose);         // 鼻头
    rect(33, 9 + hy, 2, 1, G.light);         // 眉毛
    const e = o.eyes || 'open';
    if (e === 'open') {
      rect(33, 10 + hy, 2, 3, D.nose);
      px(33, 10 + hy, C.white);
    } else if (e === 'closed') {
      rect(32, 12 + hy, 3, 1, D.nose);
    } else if (e === 'happy') {
      px(32, 12 + hy, D.nose); px(33, 11 + hy, D.nose); px(34, 12 + hy, D.nose);
    } else if (e === 'half') {
      // 蔫蔫的：眼皮耷拉一半
      rect(32, 11 + hy, 3, 1, G.mask);
      rect(33, 12 + hy, 2, 1, D.nose);
    }
    if (o.mouth === 'open') {
      rect(38, 16 + hy, 4, 1, G.out);
      rect(39, 17 + hy, 2, 2, D.tongue);
      rect(39, 19 + hy, 2, 1, G.out);
    } else {
      px(38, 15 + hy, G.out);
    }
    if (o.cheeks) rect(31, 14 + hy, 2, 1, C.blush);
  }

  function gsdStanding(o) {
    const hy = o.headDy || 0;
    const step = o.step || 0;
    gsdEar(28, hy, true);                    // 远侧耳朵
    silhouette([                             // 远侧腿
      [16 - step, 24, 3, 3, G.shade, false], [18 - step, 27, 2, 4, G.shade, false],
      [29 - step, 25, 2, 6, G.shade, false],
    ]);
    silhouette([
      ...gsdTail(o.wag || 0, false),
      [12, 18, 17, 7, G.tan],                // 身体
      [23, 19, 8, 6, G.tan],                 // 胸
      ...gsdHeadParts(hy, 16, 20),
      [12 + step, 24, 4, 3, G.tan, false],   // 近侧后腿：大腿
      [14 + step, 27, 3, 4, G.tan, false],   //           小腿
      [26 + step, 25, 3, 6, G.tan, false],   // 近侧前腿
    ]);
    rect(13, 18, 12, 3, G.saddle);           // 背上的黑鞍
    rect(15, 21, 7, 1, G.saddle);
    rrect(25, 20, 4, 4, G.light);            // 胸口
    rect(14 + step, 30, 3, 1, G.light);
    rect(26 + step, 30, 3, 1, G.light);
    gsdFace(o, hy);
    gsdEar(32, hy, false);
  }

  function gsdLying(o) {
    if (o.rest) return gsdSleeping(o);
    // 狮身人面像式趴卧，抬头看着
    const hy = 6 + (o.headDy || 0);
    // earDroop：耳朵矮一截、往后倒（没精神）
    const ey = o.earDroop ? hy + 3 : hy;
    const eh = o.earDroop ? 5 : 8;
    gsdEar(o.earDroop ? 27 : 28, ey, true, eh);
    silhouette([
      ...gsdTail(0, true),
      [12, 24, 17, 6, G.tan],
      [29, 28, 13, 3, G.tan, false],          // 往前伸的前腿
      ...gsdHeadParts(hy, 23, 25),
    ]);
    rect(13, 24, 12, 2, G.saddle);
    rect(39, 30, 3, 1, G.light);
    gsdFace(o, hy);
    gsdEar(o.earDroop ? 31 : 32, ey, false, eh);
  }

  // 睡觉：身体蜷成一团、背拱起，后腿收在身侧，下巴搁在前爪上，耳朵放松
  function gsdSleeping(o) {
    const breathe = o.headDy || 0;           // 0/1：背随呼吸起伏
    const hy = 12;
    const ey = hy + 7 - 5;                   // 放松的耳朵矮一点（高 6）
    gsdEar(28, ey, true, 6);
    // 身体一层轮廓
    silhouette([
      [7, 27, 7, 2, G.saddle, false],        // 尾巴绕在身后的地上
      [5, 26, 3, 2, G.tan, false],
      [13, 22 - breathe, 17, 8 + breathe, G.tan],  // 蜷起的身体
      [15, 20 - breathe, 12, 3, G.tan],      // 拱起的背
      [36, 28, 9, 2, G.light, false],        // 从下巴底下伸出来的前爪
    ]);
    rect(15, 20 - breathe, 11, 3, G.saddle); // 背上的黑鞍
    rect(14, 23 - breathe, 13, 1, G.saddle);
    // 收在身侧的后腿：一圈描边的大腿 + 露出来的后爪
    rrect(14, 24, 8, 6, G.out);
    rrect(15, 25, 6, 4, G.tan);
    rect(20, 28, 4, 2, G.light);
    px(24, 29, G.out);
    // 头单独一层轮廓，和身体分开
    silhouette([[27, 7 + hy, 12, 11, G.tan], [38, 12 + hy, 5, 4, G.mask]]);
    px(41, 28, G.out); px(43, 28, G.out);    // 前爪的趾缝
    gsdFace({ ...o, mouth: 'closed' }, hy);
    gsdEar(32, ey, false, 6);
  }

  // 德牧坐姿：手工逐像素画的，外轮廓按整个剪影自动描边，避免一块块矩形拼出来的台阶感。
  // 字符：m 耳缘/嘴套  l 浅棕  t 棕  s 背上黑鞍  d 阴影线  n 鼻子；第 0 行是耳尖，最后一行是地面。
  const GSD_SIT = [
    '...............................mm...........',
    '..............................mllm..........',
    '..............................mllm..........',
    '...........................mmmllllm.........',
    '..........................mmmmllllm.........',
    '..........................mmmtlllltm........',
    '.........................mmmmtlllltm........',
    '.........................mmmmtlllltm........',
    '..........................tttttttttt........',
    '.........................tttttttttttt.......',
    '........................ttttttttlltttt......',
    '........................tttttttttttttmmmmn..',
    '........................tttttttttttmmmmmmnn.',
    '.......................sssttttttttmmmmmmmmn.',
    '......................ssstttttttttmmmmmmmm..',
    '.....................ssstttttttllllllllll...',
    '....................sssstttttttlllltlll.....',
    '...................sssstttttttttttt.........',
    '..................ssssttttttttllltt.........',
    '.................sssstttttttttllltt.........',
    '...............sssssssttttttttlllt..........',
    '.............sssssssstttttttttlllt..........',
    '............ssssssttttttttttttlltt..........',
    '...........ttttttttttdttttdtttllt...........',
    '..........ttttttttttttdtttdtttttt...........',
    '..........ttttttttttttdtttdttttttd..........',
    '.........tttttttttttttdtttdttttttd..........',
    '.........tttttttttttttdtttdttttttd..........',
    '.........ttttttttttttdttttdttttttd..........',
    '.........tttttttttttttttttdttttttd..........',
    '.........tttttttttttttttttdttttttd..........',
    '..........tttttlllllllttttlllllltd..........',
    '..........tttttlllllll....llllll.d..........',
  ];
  const GSD_SIT_PAL = { m: G.mask, l: G.light, t: G.tan, s: G.saddle, d: G.shade, n: D.nose };
  const GSD_SIT_TOP = -2;          // 第 0 行在本地坐标的 y

  // 坐姿整体缩小到 85%：以胸口前、地面那一点 (SIT_AX, SIT_AY) 为锚，脚还踩在地上、离小猫的距离差不多。
  // 在格子上做一次最近邻采样（只算一次），之后照常自动描边，所以像素还是整整齐齐的；
  // 五官不缩放，只把位置换算过去，眼睛嘴巴保持原来的像素大小。
  const SIT_SCALE = 0.85;
  const SIT_AX = 30, SIT_AY = 30;
  const sx = (x) => Math.round(SIT_AX + (x - SIT_AX) * SIT_SCALE);
  const sy = (y) => Math.round(SIT_AY + (y - SIT_AY) * SIT_SCALE);
  const GSD_SIT_CELLS = (() => {
    const rows = GSD_SIT.length, cols = GSD_SIT[0].length;
    const cells = [];
    for (let ty = sy(GSD_SIT_TOP) - 1; ty <= sy(GSD_SIT_TOP + rows - 1) + 1; ty++) {
      for (let tx = sx(0) - 1; tx <= sx(cols - 1) + 1; tx++) {
        const x = Math.round(SIT_AX + (tx - SIT_AX) / SIT_SCALE);
        const r = Math.round(SIT_AY + (ty - SIT_AY) / SIT_SCALE) - GSD_SIT_TOP;
        if (r < 0 || r >= rows || x < 0 || x >= cols) continue;
        const ch = GSD_SIT[r][x];
        if (ch === '.') continue;
        // head 区域（耳朵 + 头 + 嘴）可以整体上下偏移，用来做点头、打喷嚏
        cells.push({ x: tx, y: ty, c: GSD_SIT_PAL[ch], head: r <= 17 && x >= 24 });
      }
    }
    return cells;
  })();

  // 把格子画出来：外轮廓 = 任何空格子只要上下左右挨着有色格子，就画成描边色
  function drawCells(list, hdy) {
    const cells = new Map();
    for (const { x, y, c, head } of list) if (!head) cells.set(x + ',' + y, c);
    for (const { x, y, c, head } of list) if (head) cells.set(x + ',' + (y + hdy), c);
    // 头往上抬时，脖子那里会空出一条缝：用头的颜色补上，免得描边画出一条黑线
    if (hdy < 0) {
      for (const { x, y, c, head } of list) {
        if (!head) continue;
        for (let k = hdy + 1; k <= 0; k++) if (!cells.has(x + ',' + (y + k))) cells.set(x + ',' + (y + k), c);
      }
    }
    for (const key of cells.keys()) {
      const [x, y] = key.split(',').map(Number);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (!cells.has((x + dx) + ',' + (y + dy))) px(x + dx, y + dy, G.out);
      }
    }
    for (const [key, c] of cells) {
      const [x, y] = key.split(',').map(Number);
      px(x, y, c);
    }
  }

  function gsdSitting(o) {
    const hdy = o.headDy || 0;
    // 尾巴贴在地上，尾尖跟着摇
    const tipX = sx(o.wag > 0 ? 3 : o.wag < 0 ? 6 : 4);
    silhouette([[sx(7), 28, 4, 2, G.saddle, false], [tipX, 27, 3, 2, G.saddle, false], [tipX - 1, 27, 2, 2, G.tan, false]]);
    drawCells(GSD_SIT_CELLS, hdy);
    gsdSitFace(o, hdy);
  }

  // 坐姿德牧的五官（原图坐标换算到缩小后的位置，随头一起偏移）
  function gsdSitFace(o, hy) {
    const ex = sx(32) - 1, ey = sy(9) + hy;      // 眼睛左上角（往左让一格，别贴着黑嘴套）
    const mx = sx(37), my = sy(13) + hy;         // 嘴的左端
    const e = o.eyes || 'open';
    if (e === 'open') {
      rect(ex, ey, 2, 2, D.nose);
      px(ex + 1, ey, C.white);
    } else if (e === 'closed') {
      rect(ex - 1, ey + 1, 3, 1, D.nose);
    } else if (e === 'happy') {
      px(ex - 1, ey + 1, D.nose); px(ex, ey, D.nose); px(ex + 1, ey + 1, D.nose);
    } else if (e === 'wide') {
      rect(ex - 1, ey - 1, 3, 3, D.nose);
      px(ex, ey - 1, C.white);
    }
    if (o.mouth === 'open' || o.mouth === 'pant') {
      const h = o.mouth === 'pant' ? 3 : 2;
      rect(mx, my, 4, 1, G.out);
      rect(mx + 1, my + 1, 2, h, D.tongue);
      rect(mx + 1, my + 1 + h, 2, 1, G.out);
    } else if (o.mouth === 'yawn') {
      rect(mx - 1, my, 5, 3, G.out);
      rect(mx, my + 1, 3, 2, D.tongue);
    }
    if (o.cheeks) rect(sx(30), sy(12) + hy, 2, 1, C.blush);
    if (o.ear === 'twitch') { const tx = sx(31), ty = sy(-2) + hy; px(tx, ty, G.out); px(tx + 1, ty, G.out); px(tx, ty + 1, G.mask); }
  }

  // 网球：嘴里叼着，或放在地上
  function ball(x, y) {
    rrect(x - 1, y - 1, 6, 6, D.out);
    rrect(x, y, 4, 4, D.ball);
    px(x + 1, y + 1, D.ballLine);
    px(x + 2, y + 2, D.ballLine);
  }

  // 姿势和装饰位置
  // mouthBall：叼球时球的位置（站姿，随 headDy 移动）；snoutX：嘴尖的 x，用来算凑到小猫身边的位置
  const B = { stand: gsdStanding, lie: gsdLying, sit: gsdSitting, sniffDy: 10, sniffY: 27, barkY: -8, waveX: 44, waveY: 14,
    mouthBall: [40, 15], snoutX: 43 };

  return {
    width: DW,
    sniffDy: B.sniffDy,
    snoutX: B.snoutX,
    draw(o) {
      ox = o.x || 0;
      // 地上的影子（不跟着跳）
      ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
      ctx.fillRect((ox + 6) * SCALE, (DOG_Y + 31) * SCALE, 36 * SCALE, SCALE);
      oy = DOG_Y + (o.jump || 0);
      flip = o.facing === -1;
      if (o.pose === 'lie') B.lie(o);
      else if (o.pose === 'sit') B.sit(o);
      else B.stand(o);
      if (o.ball === 'mouth') ball(B.mouthBall[0], B.mouthBall[1] + (o.headDy || 0));
      if (o.ball === 'ground') ball(43, 27);
      if (o.bowl !== undefined) drawBowl(px, 35, 26, o.bowl, 'dog');   // 低头吃，碗挡住嘴尖
      if (o.sniff && o.sniffTick % 2 === 0) {
        px(45, B.sniffY + (o.sniffTick % 4 === 0 ? 0 : 1), D.sniff);
        px(46, B.sniffY - 2, D.sniff);
      }
      flip = false;
      oy = DOG_Y;
    },
    zzz(x, tick) {
      ox = x; oy = DOG_Y;
      const t = tick % 24;
      glyph(40 + Math.floor(t / 8), 14 - Math.floor(t / 3), ['#####', '...#.', '..#..', '.#...', '#####'], C.z);
    },
    hearts(x, tick) {
      ox = x; oy = DOG_Y;
      const t = tick % 12;
      const [a, b, c] = treatKinds(tick + 4, 'strawberry');
      // 本地 y=-12 就是画布顶，起点再低一点，飘到顶为止
      const top = -1;
      drawTreat(px, 16, 8 - t, a);
      drawTreat(px, 34, top - ((t + 6) % 12), b);
      drawTreat(px, 25, top - ((t + 9) % 12), c);
    },
    // 好奇：头顶冒个小问号
    curious(x, tick) {
      ox = x; oy = DOG_Y;
      const y = sy(-9) + (tick % 4 < 2 ? 0 : 1);     // 跟着缩小后的头顶走
      glyph(sx(37), y, ['.##.', '#..#', '..#.', '....', '..#.'], C.blue);
    },
    // 打喷嚏：鼻子前面喷一小团
    sneeze(x) {
      ox = x; oy = DOG_Y;
      glyph(sx(44) + 1, sy(9), ['#.#', '.#.', '#.#'], '#d9d2c5');
    },
    bark(x, tick) {
      ox = x; oy = DOG_Y;
      if (tick % 4 < 2) {
        glyph(B.waveX, B.waveY, ['#', '.', '#'], D.out);
        glyph(B.waveX - 1, B.waveY - 3, ['.#', '#.'], D.out);
      }
      const b = tick % 4 < 2 ? 0 : 1;
      for (const gx of [36, 39]) {
        rect(gx, B.barkY + b, 1, 4, C.red);
        px(gx, B.barkY + 5 + b, C.red);
      }
    },
  };
}

// ---- 小草莓和小可可的家（整屏版 v2）：沿用桌面宠物 room.js 的配色，更细的像素、更少的杂物 ----
const ROOM = {
  out: '#3b2a20',
  wall: '#fbe7d3', wallStripe: '#f8dfc8', wallDot: '#f3d2b8', ceilShadow: '#f1d6bd',
  wains: '#f1cfa8', wainsHi: '#f8dcbc', wainsLo: '#ddb68c', base: '#c99a6c',
  plank: ['#dcaa79', '#d6a271', '#e0b081', '#d29d6c'], plankGap: '#b98357', plankHi: '#e8bd90',
  rug: '#f6b3c2', rugIn: '#fbd0da', rugEdge: '#e98aa0', rugDot: '#fff3f6', tassel: '#f3c9d3',
  name: '#c0607a', nameShadow: '#f2c6cf', heart: '#ff6f8f',
  winFrame: '#fff7ee', winShade: '#e8d8c8', rod: '#8a5a3a', rodEnd: '#c99a5e',
  curtain: '#f4a6b8', curtainHi: '#fbc3d0', curtainDark: '#e48aa0', tie: '#ffd97a',
  glassHi: 'rgba(255,255,255,0.28)',
  cloud: '#ffffff', sun: '#ffd86b', sunLow: '#ff9f5a', sunRay: '#fff0a8',
  moon: '#fff1a8', star: '#fff6c8', starDim: '#8f96c8', starCore: '#ffffff', starArm: '#ffe48a',
  cloudGrey: '#e4e9ee', cloudRain: '#7f8a96', cloudNight: '#4a5268',
  rain: '#e6f3ff', rainNight: '#9fb4d8', snow: '#ffffff',
  pot: '#d9774e', potHi: '#ec9266', potLo: '#b85f3c', leaf: '#6bbf6a', leafHi: '#8fd88a', leafDark: '#4c9a4f',
  flags: ['#f59ab0', '#9fd8c4', '#ffd97a', '#b9a7f0'],
  wood: '#a3743f', woodHi: '#c99a5e', woodDark: '#7a5230',
  sofa: '#f08aa8', sofaHi: '#ffb0c6', sofaLo: '#d9708f', sofaDeep: '#c25e7e', pillowA: '#fff3b0', pillowAlo: '#f2dc84', pillowB: '#bfe8d8', pillowBlo: '#97d2bd',
  post: '#e2c29a', rope: '#c9a47a', ropeHi: '#eed6b4', pad: '#b9a7f0', padHi: '#d2c6f7', padLo: '#8f7ad6',
  board: '#3f5a4a', boardHi: '#4d6b59', chalk: 'rgba(255,255,255,0.08)',
  bed: '#a3743f', bedHi: '#c99a5e', bedIn: '#f6d3a0', bedInLo: '#e8bd84', bedDot: '#fff3e0',
  shadow: 'rgba(59,42,32,0.16)',
};
const SKY = {
  dawn: ['#f7b6a8', '#ffdcae'], morning: ['#8fd0f5', '#c9ecfb'], afternoon: ['#5fb3ec', '#9fd8f6'],
  dusk: ['#8a74c4', '#f6a160'], night: ['#1f2a5a', '#33427a'],
  cloudy: ['#b3c2cf', '#cfd9e2'], rain: ['#8494a5', '#a2afbd'], storm: ['#4d5566', '#6b7484'], snow: ['#c6d0dc', '#e2e8ef'], nightGrey: ['#262c3e', '#353d52'],
};
function periodOf(hour) {
  if (hour >= 5 && hour < 8) return 'dawn';
  if (hour >= 8 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 19) return 'dusk';
  return 'night';
}
const MOON = ['..###.', '.##...', '##....', '##....', '##....', '.##...', '..###.'];
const FONT = {
  C: ['.###', '#...', '#...', '#...', '#...', '.###'],
  I: ['###', '.#.', '.#.', '.#.', '.#.', '###'],
  M: ['#...#', '##.##', '#.#.#', '#...#', '#...#', '#...#'],
};
const HEART = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'];

// 按屏幕大小排布（W×H 个格子）
function layoutFor(W, H) {
  const wide = W > 170;
  const floorY = wide ? Math.round(H * 0.6) : H - 96;
  const L = { W, H, wide, floorY };
  if (wide) {
    L.win = { x: Math.round(W * 0.1), y: 34, w: 70, h: floorY - 34 - 34 };
    L.board = { x: Math.round(W * 0.5), y: 36, w: 60, h: 40 };
    L.sofa = { x: Math.round(W * 0.08), w: 72 };
    L.tree = { x: W - 50, w: 36 };
  } else {
    L.win = { x: 9, y: 34, w: 52, h: floorY - 34 - 40 };
    L.board = { x: 70, y: 38, w: W - 74, h: 36 };
    L.sofa = { x: 6, w: 60 };
    L.tree = { x: W - 38, w: 32 };
  }
  L.names = { cx: Math.round(W / 2), y: 14 };
  L.treeTop = floorY - 44;
  L.cat = { x: L.tree.x + Math.round(L.tree.w / 2) - 16, y: L.treeTop - 31 };
  const dogGround = wide ? H - 24 : floorY + 50;
  L.dog = { x: wide ? Math.round(W * 0.36) : 8, y: dogGround - 31 };
  L.bed = { x: L.dog.x + 3, y: dogGround - 7, w: 50 };
  L.rug = wide ? { cx: Math.round(W * 0.5), cy: dogGround + 2, rx: Math.round(W * 0.26), ry: 11 } : { cx: Math.round(W / 2), cy: H - 17, rx: 56, ry: 11 };
  L.toys = wide ? { x: Math.round(W * 0.62), y: H - 18 } : { x: 46, y: H - 20 };
  L.plant = { x: W - 22, y: H - 26 };
  return L;
}

function makeHome(ctx) {
  const rect = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  const px = (x, y, c) => rect(x, y, 1, 1, c);
  const box = (x, y, w, h, fill) => { rect(x - 1, y - 1, w + 2, h + 2, ROOM.out); rect(x, y, w, h, fill); };
  // 带圆角描边、高光和暗面的块
  function block(x, y, w, h, base, hi, lo) {
    rect(x, y - 1, w, h + 2, ROOM.out); rect(x - 1, y, w + 2, h, ROOM.out);
    rect(x, y, w, h, base);
    if (hi) { rect(x, y, w, 1, hi); rect(x, y, 1, h, hi); }
    if (lo) { rect(x, y + h - 1, w, 1, lo); rect(x + w - 1, y, 1, h, lo); }
  }
  const ellipse = (cx, cy, rx, ry, c) => {
    for (let y = -ry; y <= ry; y++) { const half = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y / ry) ** 2))); if (half > 0) rect(cx - half, cy + y, half * 2, 1, c); }
  };
  const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

  function walls(L) {
    const { W, H, floorY } = L;
    rect(0, 0, W, floorY, ROOM.wall);
    for (let x = 0; x < W; x += 8) rect(x, 0, 4, floorY - 18, ROOM.wallStripe);     // 竖条墙纸
    for (let y = 24; y < floorY - 22; y += 10) for (let x = 6 + ((y / 10) % 2 ? 4 : 0); x < W; x += 8) px(x, y, ROOM.wallDot);
    rect(0, 0, W, 1, ROOM.ceilShadow);
    // 护墙板：一格一格的方框，有高光和暗边
    const wy = floorY - 18;
    rect(0, wy - 1, W, 1, ROOM.base); rect(0, wy, W, 18, ROOM.wains); rect(0, wy, W, 1, ROOM.wainsHi);
    for (let x = 3; x + 14 < W; x += 18) {
      rect(x, wy + 4, 14, 1, ROOM.wainsLo); rect(x, wy + 4, 1, 10, ROOM.wainsLo);
      rect(x, wy + 14, 14, 1, ROOM.wainsHi); rect(x + 13, wy + 4, 1, 11, ROOM.wainsHi);
    }
    rect(0, floorY - 2, W, 2, ROOM.base);
    // 木地板：每块板子颜色略有不同，板缝错开
    for (let y = floorY, row = 0; y < H; y += 5, row++) {
      let x = -((row * 13) % 29);
      for (let i = 0; x < W; i++) {
        const len = 22 + Math.floor(hash(row, i) * 16);
        rect(x, y, len, 4, ROOM.plank[Math.floor(hash(i, row + 7) * 4)]);
        rect(x, y, len, 1, ROOM.plankHi);
        if (hash(row + 3, i) > 0.55) rect(x + 5 + Math.floor(hash(i, row) * 10), y + 2, 4, 1, ROOM.plankGap);  // 木纹
        rect(x + len - 1, y, 1, 4, ROOM.plankGap);
        x += len;
      }
      rect(0, y + 4, W, 1, ROOM.plankGap);
    }
  }

  function bunting(L, tick) {
    const { W } = L;
    const sag = (x) => 3 + Math.round(2 * Math.sin((Math.PI * x) / W));
    for (let x = 0; x < W; x++) px(x, sag(x), ROOM.rod);
    let i = 0;
    for (let x = 4; x < W - 4; x += 8, i++) {
      const y = sag(x) + 1 + ((Math.floor(tick / 6) + i) % 6 === 0 ? 1 : 0);
      const c = ROOM.flags[i % ROOM.flags.length];
      rect(x, y, 5, 2, c); rect(x + 1, y + 2, 3, 1, c); px(x + 2, y + 3, c);
      px(x, y, 'rgba(255,255,255,0.35)');
    }
  }

  function cloud(cx, cy, color, dot) {
    for (const [dx, dy] of [[2, 0], [3, 0], [1, 1], [2, 1], [3, 1], [4, 1], [0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [5, 2], [6, 2]]) dot(cx + dx, cy + dy, color);
  }
  const mix = (a, b, t) => '#' + [1, 3, 5].map((k) => Math.round(parseInt(a.substr(k, 2), 16) * (1 - t) + parseInt(b.substr(k, 2), 16) * t).toString(16).padStart(2, '0')).join('');

  function windowPane(L, tick, env) {
    const { x, y, w, h } = L.win;
    const night = env.period === 'night', clear = env.weather === 'sunny';
    // 窗框（有厚度：下边和右边一道暗面）
    rect(x - 2, y - 2, w + 4, h + 4, ROOM.out);
    rect(x - 1, y - 1, w + 2, h + 2, ROOM.winFrame);
    rect(x - 1, y + h, w + 2, 1, ROOM.winShade); rect(x + w, y - 1, 1, h + 2, ROOM.winShade);
    const gx = x + 2, gy = y + 2, gw = w - 4, gh = h - 4;
    const [top, bottom] = clear ? SKY[env.period] : (night ? SKY.nightGrey : SKY[env.weather]);
    for (let i = 0; i < 5; i++) rect(gx, gy + Math.floor((gh * i) / 5), gw, Math.ceil(gh / 5) + 1, mix(top, bottom, i / 4));
    const inGlass = (xx, yy) => xx >= gx && xx < gx + gw && yy >= gy && yy < gy + gh;
    const dot = (xx, yy, c) => { if (inGlass(xx, yy)) px(xx, yy, c); };
    if (clear) {
      if (night) {
        MOON.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '#') dot(gx + 5 + i, gy + 4 + j, ROOM.moon); });
        const stars = [[gw - 8, 4, 16, 0, true], [gw - 18, 11, 20, 7, false], [6, gh - 9, 14, 3, true], [gw - 6, gh - 12, 18, 11, false], [18, 6, 12, 5, false], [gw - 24, gh - 5, 22, 9, true], [26, gh - 16, 15, 2, false]];
        for (const [sx, sy, per, off, big] of stars) {
          const kk = (tick + off) % per, cx = gx + sx, cy = gy + sy;
          if (kk < per * 0.45) dot(cx, cy, ROOM.starDim);
          else if (big && kk >= per * 0.6 && kk < per * 0.85) {
            dot(cx, cy, ROOM.starCore);
            for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(cx + dx, cy + dy, ROOM.starArm);
          } else dot(cx, cy, ROOM.star);
        }
      } else {
        const pos = { dawn: [4, gh - 12], morning: [5, 5], afternoon: [gw - 13, 5], dusk: [gw - 13, gh - 12] }[env.period];
        const sunC = env.period === 'dawn' || env.period === 'dusk' ? ROOM.sunLow : ROOM.sun;
        const [sx, sy] = [gx + pos[0], gy + pos[1]];
        for (let yy = 0; yy < 7; yy++) for (let xx = 0; xx < 7; xx++) if ((xx - 3) ** 2 + (yy - 3) ** 2 <= 10) dot(sx + xx, sy + yy, sunC);
        if (Math.floor(tick / 4) % 2) for (const [dx, dy] of [[-2, 3], [8, 3], [3, -2], [3, 8]]) dot(sx + dx, sy + dy, ROOM.sunRay);
        cloud(gx + (Math.floor(tick / 10) % (gw + 10)) - 8, gy + Math.round(gh * 0.45), ROOM.cloud, dot);
        cloud(gx + ((Math.floor(tick / 14) + 20) % (gw + 10)) - 8, gy + Math.round(gh * 0.72), ROOM.cloud, dot);
      }
    } else {
      const cc = night ? ROOM.cloudNight : env.weather === 'storm' ? '#5a6272' : env.weather === 'rain' ? ROOM.cloudRain : ROOM.cloudGrey;
      const drift = Math.floor(tick / 16) % (gw + 10);
      cloud(gx + drift - 8, gy + 3, cc, dot); cloud(gx + ((drift + 22) % (gw + 10)) - 8, gy + 9, cc, dot); cloud(gx + ((drift + 11) % (gw + 10)) - 8, gy + 16, cc, dot);
      if (env.weather === 'rain' || env.weather === 'storm') {
        const rc = night ? ROOM.rainNight : ROOM.rain;
        for (let i = 0; i < (env.weather === 'storm' ? 40 : 26); i++) { const rx = gx + ((i * 7 + 3) % gw), ry = gy + ((i * 11 + tick * 3) % gh); dot(rx, ry, rc); dot(rx, ry + 1, rc); dot(rx, ry + 2, rc); }
      }
      if (env.weather === 'storm') {
        // 闪电：每 40 帧左右劈一下，连闪两次
        const t = tick % 44;
        if (t < 2 || (t > 3 && t < 5)) {
          let bx = gx + Math.floor(gw * (0.25 + ((Math.floor(tick / 44) * 37) % 50) / 100)), by = gy;
          const path = [[0, 1], [0, 1], [-1, 1], [-1, 1], [0, 1], [2, 0], [1, 1], [0, 1], [-1, 1], [0, 1], [-1, 1], [0, 1]];
          for (const [dx, dy] of path) { bx += dx; by += dy; dot(bx, by, '#fff6c0'); dot(bx + 1, by, '#fffbe6'); }
        }
      }
      if (env.weather === 'snow') {
        for (let i = 0; i < 22; i++) { const fy = gy + ((i * 9 + Math.floor(tick / 2)) % gh), fx = gx + ((i * 6 + 1) % gw) + (Math.floor((tick + i * 3) / 6) % 2); dot(fx, fy, ROOM.snow); }
      }
    }
    // 玻璃上的两道斜反光
    for (let i = 0; i < 7; i++) { dot(gx + 4 + i, gy + gh - 5 - i, ROOM.glassHi); dot(gx + 8 + i, gy + gh - 5 - i, ROOM.glassHi); }
    // 窗格：竖一道、横一道
    const mx = x + Math.floor(w / 2);
    rect(mx - 1, y, 2, h, ROOM.winFrame); rect(mx + 1, y, 1, h, ROOM.winShade);
    const my = y + Math.floor(h * 0.42);
    rect(x, my, w, 2, ROOM.winFrame); rect(x, my + 2, w, 1, ROOM.winShade);
    // 窗台
    rect(x - 5, y + h + 1, w + 10, 4, ROOM.out); rect(x - 4, y + h + 1, w + 8, 2, ROOM.winFrame); rect(x - 4, y + h + 3, w + 8, 1, ROOM.winShade);
    // 窗帘杆
    rect(x - 8, y - 6, w + 16, 2, ROOM.rod); box(x - 10, y - 7, 3, 3, ROOM.rodEnd); box(x + w + 7, y - 7, 3, 3, ROOM.rodEnd);
    // 两片窗帘：有褶子，腰上系黄色蝴蝶结
    const tieR = Math.floor(h * 0.62) + 4;
    for (const side of [0, 1]) {
      for (let r = 0; r < h + 6; r++) {
        const yy = y - 4 + r;
        let cw = 11;
        if (r > tieR - 4 && r < tieR + 4) cw = 6;
        else if (r >= tieR + 4) cw = Math.min(11, 6 + Math.floor((r - tieR - 4) / 2));
        const x0 = side ? x + w + 6 - cw : x - 6;
        rect(x0, yy, cw, 1, ROOM.curtain);
        for (let f = 2; f < cw - 1; f += 4) { px(x0 + f, yy, ROOM.curtainHi); px(x0 + f + 1, yy, ROOM.curtainDark); }
        px(side ? x0 : x0 + cw - 1, yy, ROOM.curtainDark);
      }
      // 收窄的地方系一条同色的布带，不用扣子
      const x0b = side ? x + w : x - 6, ty = y - 4 + tieR - 1;
      rect(x0b, ty, 6, 3, ROOM.out); rect(x0b, ty + 1, 6, 1, ROOM.curtainDark); px(x0b + 1, ty + 1, ROOM.curtainHi);
    }
  }

  // 墙上：CICI ♥ MIMI
  function names(L) {
    const seq = [...'CICI'].map((c) => [FONT[c], ROOM.name]).concat([[HEART, ROOM.heart]], [...'MIMI'].map((c) => [FONT[c], ROOM.name]));
    const gap = (g, i) => (g === HEART || (seq[i + 1] && seq[i + 1][0] === HEART) ? 4 : 1);
    const width = seq.reduce((n, [g], i) => n + g[0].length + (i < seq.length - 1 ? gap(g, i) : 0), 0);
    let x = L.names.cx - Math.floor(width / 2);
    const y = L.names.y;
    seq.forEach(([g, c], i) => {
      g.forEach((row, j) => { for (let k = 0; k < row.length; k++) if (row[k] === '#') px(x + k + 1, y + j + 1, ROOM.nameShadow); });
      g.forEach((row, j) => { for (let k = 0; k < row.length; k++) if (row[k] === '#') px(x + k, y + j, c); });
      if (g === HEART) px(x + 1, y + 1, '#ffc2d1');
      x += g[0].length + gap(g, i);
    });
  }

  function board(L) {
    const { x, y, w, h } = L.board;
    // 挂绳
    const cx = x + Math.floor(w / 2);
    for (let i = 0; i <= 8; i++) { px(cx - i, y - 5 + Math.floor(i / 2), ROOM.out); px(cx + i, y - 5 + Math.floor(i / 2), ROOM.out); }
    box(cx - 1, y - 7, 2, 2, ROOM.rodEnd);
    block(x, y, w, h, ROOM.wood, ROOM.woodHi, ROOM.woodDark);
    rect(x + 3, y + 3, w - 6, h - 6, ROOM.out);
    rect(x + 4, y + 4, w - 8, h - 8, ROOM.board);
    rect(x + 4, y + 4, w - 8, 1, ROOM.boardHi);
    for (let i = 0; i < 4; i++) rect(x + 7 + i * 10, y + h - 9 + (i % 2), 6, 1, ROOM.chalk);
    rect(x + 1, y + h + 1, w - 2, 2, ROOM.woodDark);
    rect(x + 6, y + h + 1, 4, 1, '#ffffff'); rect(x + 13, y + h + 1, 3, 1, '#ffd97a'); rect(x + 19, y + h + 1, 3, 1, '#f59ab0');
  }

  // 落在地板上的光：白天是窗户透进来的暖光，晚上是淡淡的月光
  function windowLight(L, env) {
    if (env.weather !== 'sunny') return;
    const { x, w } = L.win, fy = L.floorY;
    ctx.fillStyle = env.period === 'night' ? 'rgba(170,190,255,0.10)' : 'rgba(255,236,170,0.20)';
    for (let j = 0; j < 44; j++) ctx.fillRect(x + 4 + Math.floor(j * 0.8), fy + j, w - 8, 1);
  }

  function sofa(L) {
    const { x, w } = L.sofa, fy = L.floorY;
    ctx.fillStyle = ROOM.shadow; ctx.fillRect(x - 2, fy + 3, w + 6, 3);
    const top = fy - 22;
    block(x + 2, top, w - 4, 14, ROOM.sofa, ROOM.sofaHi, ROOM.sofaLo);          // 靠背
    for (let i = x + 9; i < x + w - 6; i += 12) { px(i, top + 5, ROOM.sofaDeep); px(i + 6, top + 9, ROOM.sofaDeep); }   // 拉扣
    block(x + 4, top + 12, w - 8, 9, ROOM.sofa, ROOM.sofaHi, ROOM.sofaLo);      // 坐垫
    rect(x + Math.floor(w / 2), top + 13, 1, 7, ROOM.sofaLo);
    block(x - 1, top + 6, 7, 17, ROOM.sofaLo, ROOM.sofa, ROOM.sofaDeep);        // 扶手
    block(x + w - 6, top + 6, 7, 17, ROOM.sofaLo, ROOM.sofa, ROOM.sofaDeep);
    block(x + 9, top + 4, 11, 9, ROOM.pillowA, '#fffbe0', ROOM.pillowAlo);      // 抱枕
    block(x + w - 21, top + 5, 10, 8, ROOM.pillowB, '#dff5ec', ROOM.pillowBlo);
    for (const lx of [x + 2, x + w - 4]) rect(lx, fy, 2, 3, ROOM.woodDark);
  }

  function catTree(L) {
    const { x, w } = L.tree, fy = L.floorY, top = L.treeTop;
    ctx.fillStyle = ROOM.shadow; ctx.fillRect(x - 3, fy + 9, w + 8, 3);
    const post = x + Math.floor(w / 2) - 3;
    rect(post - 1, top + 3, 8, fy + 6 - top - 3, ROOM.out);
    for (let y = top + 3; y < fy + 6; y++) { rect(post, y, 6, 1, y % 2 ? ROOM.rope : ROOM.post); px(post, y, ROOM.ropeHi); px(post + 5, y, ROOM.rope); }
    const pad = (px0, py, pw) => { block(px0, py, pw, 4, ROOM.pad, ROOM.padHi, ROOM.padLo); for (let i = px0 + 2; i < px0 + pw - 2; i += 3) px(i, py + 2, ROOM.padHi); };
    pad(x - 2, top, w + 4);                       // 顶层（猫坐这里）
    pad(x + 8, top + 22, w - 6);
    pad(x - 4, fy + 6, w + 8);                    // 底座
    rect(x + w - 1, top + 26, 1, 7, '#ffd97a'); block(x + w - 2, top + 33, 3, 3, '#ffd97a', '#fff0b0', '#e8c25a');
  }

  function rug(L) {
    const { cx, cy, rx, ry } = L.rug;
    ellipse(cx, cy, rx + 1, ry + 1, ROOM.rugEdge);
    ellipse(cx, cy, rx, ry, ROOM.rug);
    ellipse(cx, cy, rx - 6, ry - 3, ROOM.rugIn);
    ellipse(cx, cy, rx - 12, ry - 6, ROOM.rug);
    for (let a = 0; a < 30; a++) { const t = (a / 30) * Math.PI * 2; px(cx + Math.round((rx - 3) * Math.cos(t)), cy + Math.round((ry - 1.5) * Math.sin(t)), ROOM.rugDot); }
    for (const s of [-1, 1]) for (let j = -3; j <= 3; j += 2) rect(cx + s * (rx + 2) - (s < 0 ? 2 : 0), cy + j, 3, 1, ROOM.tassel);
  }

  function dogBed(L) {
    const { x, y, w } = L.bed, hh = 10, cx = x + w / 2;
    ctx.fillStyle = ROOM.shadow; ctx.fillRect(x + 2, y + hh, w - 4, 2);
    for (let j = 0; j < hh; j++) {
      const kk = 1 - ((j - 4.5) / 5) ** 2, half = Math.round((w / 2) * Math.sqrt(Math.max(0, kk)));
      rect(cx - half - 1, y + j, half * 2 + 2, 1, ROOM.out);
      rect(cx - half, y + j, half * 2, 1, j < 2 ? ROOM.bedHi : j > 7 ? ROOM.bed : j > 5 ? ROOM.bedInLo : ROOM.bedIn);
    }
    for (let i = x + 8; i < x + w - 6; i += 7) px(i, y + 4, ROOM.bedDot);
  }

  function toys(L) {
    const { x, y } = L.toys;
    ellipse(x + 3, y + 3, 4, 3, ROOM.out); ellipse(x + 3, y + 3, 3, 2, '#b9a7f0');      // 毛线团
    rect(x + 1, y + 2, 4, 1, '#d6ccf7'); rect(x + 2, y + 4, 3, 1, '#8f7ad6');
    for (let i = 0; i < 7; i++) px(x + 7 + i, y + 5 + (i % 3 === 1 ? 1 : 0), '#b9a7f0');
    const bx = x + 22, by = y + 2;                                                    // 骨头
    rect(bx - 1, by, 10, 3, ROOM.out);
    for (const [dx, dy] of [[-2, -1], [-2, 2], [8, -1], [8, 2]]) rect(bx + dx - 1, by + dy - 1, 4, 4, ROOM.out);
    rect(bx, by + 1, 8, 1, '#fff3e0');
    for (const [dx, dy] of [[-2, -1], [-2, 2], [8, -1], [8, 2]]) rect(bx + dx, by + dy, 2, 2, '#fff3e0');
  }

  // 绿植：几片带叶脉的大叶子从花盆里长出来，风一吹轻轻摆
  function leaf(bx, by, ang, len, wid, sway) {
    const ca = Math.cos(ang + sway), sa = Math.sin(ang + sway);
    const cells = new Map();
    for (let t = 0; t <= len; t += 0.5) {
      const half = wid * Math.sin(Math.PI * Math.min(1, t / len)) * (t < len * 0.25 ? t / (len * 0.25) * 0.9 + 0.1 : 1);
      for (let s = -half; s <= half; s += 0.5) {
        const xx = Math.round(bx + ca * t - sa * s), yy = Math.round(by + sa * t + ca * s);
        const side = s < 0 ? 'hi' : 'lo';
        const key = xx + ',' + yy;
        if (!cells.has(key) || side === 'hi') cells.set(key, Math.abs(s) < 0.6 ? 'rib' : side);
      }
    }
    for (const key of cells.keys()) {
      const [xx, yy] = key.split(',').map(Number);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!cells.has((xx + dx) + ',' + (yy + dy))) px(xx + dx, yy + dy, ROOM.out);
    }
    for (const [key, k] of cells) {
      const [xx, yy] = key.split(',').map(Number);
      px(xx, yy, k === 'rib' ? ROOM.leafDark : k === 'hi' ? ROOM.leafHi : ROOM.leaf);
    }
  }
  function plant(L, tick) {
    const { x, y } = L.plant;
    ctx.fillStyle = ROOM.shadow; ctx.fillRect(x - 1, y + 14, 20, 2);
    const sw = (Math.floor(tick / 10) % 2 ? 0.05 : -0.05);
    const cx = x + 8, cy = y + 1;
    // 茎
    for (const [dx, h2] of [[-3, 10], [0, 16], [3, 12], [5, 7]]) rect(cx + dx, cy - h2, 1, h2, ROOM.leafDark);
    leaf(cx - 3, cy - 9, -2.5, 9, 3.2, sw);
    leaf(cx + 3, cy - 11, -0.6, 9, 3.2, -sw);
    leaf(cx, cy - 15, -1.75, 10, 3.6, sw);
    leaf(cx + 5, cy - 6, -0.15, 8, 2.8, -sw);
    leaf(cx - 2, cy - 4, -2.9, 8, 2.8, sw);
    // 花盆：上宽下窄，盆沿、一道花纹、亮面暗面
    for (let j = 0; j < 13; j++) {
      const inset = Math.floor(j / 4);
      rect(x - 1 + inset, y + j, 18 - inset * 2, 1, ROOM.out);
      rect(x + inset, y + j, 16 - inset * 2, 1, ROOM.pot);
      px(x + inset, y + j, ROOM.potHi); px(x + 15 - inset, y + j, ROOM.potLo);
    }
    rect(x - 1, y + 13, 18 - 6, 1, ROOM.out);
    rect(x - 2, y - 1, 20, 4, ROOM.out); rect(x - 1, y, 18, 2, ROOM.potHi); rect(x - 1, y + 2, 18, 1, ROOM.potLo);
    for (let i = x + 2; i < x + 14; i += 3) { px(i, y + 7, '#f6c7a8'); px(i + 1, y + 8, '#f6c7a8'); }
  }

  return {
    draw(L, tick, env) {
      walls(L);
      bunting(L, tick);
      names(L);
      windowPane(L, tick, env);
      board(L);
      windowLight(L, env);
      sofa(L);
      catTree(L);
      rug(L);
      dogBed(L);
      toys(L);
      plant(L, tick);
    },
  };
}
// ---- 大脑：沿用桌面宠物 pet.js 的动作，改成手机上「点一下 → 浮窗 → 喂饭 / 摸摸」 ----
function mountPets(root, api) {
  const canvas = document.createElement('canvas');
  canvas.className = 'pr-canvas';
  root.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const boardEl = document.createElement('div'); boardEl.className = 'pr-board'; root.appendChild(boardEl);
  const popEl = document.createElement('div'); popEl.className = 'pr-pop'; popEl.hidden = true; root.appendChild(popEl);

  const cat = makeSprite(ctx);
  const dog = makeDog(ctx);
  const home = makeHome(ctx);

  const FPS = 8;
  const HAPPY_TICKS = 18, EAT_TICKS = 32, FULL_TICKS = 16, PET_TICKS = 28;
  const JUMP = [1, -2, -4, -5, -4, -2, 0, 1, 0];
  let tick = 0, L = null, k = 4, dpr = 1, offX = 0, offY = 0;
  const happyStart = { cat: -999, dog: -999 };
  const petStart = { cat: -999, dog: -999 };
  const nextBlink = { cat: Date.now() + 3000, dog: Date.now() + 4200 };
  const catIdle = { action: 'sit', until: 0, start: 0 };
  const dogIdle = { action: 'watch', until: 0, start: 0, phase: null, target: 0, t: 0 };
  const feed = { cat: -999, dog: null };
  const dogS = { x: 0, facing: 1 };
  let popFor = null;

  // ---------- 小猫侧面（新画的，配色和桌面宠物的小猫一样），用来下地走路、找小狗玩 ----------
  const CAT_SIDE = {"walk0": ["................offo..offo....", "...............ofdfo..opffo...", "...............ofdffoofppfo...", "................ooofffffoo....", "...oo...........offfddffffo...", "..oddo.........offffdffffffo..", "..oddo.........offfffffffffo..", ".offo.........offffffffwefffo.", ".offo.........offffffffeellfo.", ".offo...oooooooffffffffeelllpo", "..offooofdffdffofffffbbflllllo", "..offofffdffdffoffffffffllloo.", "...offffffffffffofffffffffo...", "...offfffffffffffoofffffoo....", "...offfffffffffffffooooo......", "....offffffffffffffo..........", ".....offlllllllllfffo.........", ".....oddfllllllldoffo.........", ".....oddoffooooddoffo.........", ".....ollollo..ollollo.........", "......oo.oo....oo.oo..........", ".............................."], "walk1": ["................offo..offo....", "...............ofdfo..opffo...", "...............ofdffoofppfo...", "................ooofffffoo....", "..oo............offfddffffo...", ".oddo..........offffdffffffo..", ".oddo..........offfffffffffo..", "offo..........offffffffwefffo.", "offo..........offffffffeellfo.", ".offo...oooooooffffffffeelllpo", ".offo.oofdffdffofffffbbflllllo", "..offofffdffdffoffffffffllloo.", "...offffffffffffofffffffffo...", "...offfffffffffffoofffffoo....", "...offfffffffffffffooooo......", "....offffffffffffffoo.........", "....odfflllllllllfoffo........", "....oddofllllllloooffo........", "....olloooffooddo.ollo........", ".....oo..olloollo..oo.........", "..........oo..oo..............", ".............................."], "walk2": ["................offo..offo....", "...............ofdfo..opffo...", "...............ofdffoofppfo...", "................ooofffffoo....", "...oo...........offfddffffo...", "..oddo.........offffdffffffo..", "..oddo.........offfffffffffo..", ".offo.........offffffffwefffo.", ".offo.........offffffffeellfo.", ".offo...oooooooffffffffeelllpo", "..offooofdffdffofffffbbflllllo", "..offofffdffdffoffffffffllloo.", "...offffffffffffofffffffffo...", "...offfffffffffffoofffffoo....", "...offfffffffffffffooooo......", "....offffffffffffffo..........", ".....offlllllllllfffo.........", ".....oddfllllllldoffo.........", ".....oddoffooooddoffo.........", ".....ollollo..ollollo.........", "......oo.oo....oo.oo..........", ".............................."], "walk3": ["................offo..offo....", "...............ofdfo..opffo...", "...............ofdffoofppfo...", "................ooofffffoo....", "..oo............offfddffffo...", ".oddo..........offffdffffffo..", ".oddo..........offfffffffffo..", "offo..........offffffffwefffo.", "offo..........offffffffeellfo.", ".offo...oooooooffffffffeelllpo", ".offo.oofdffdffofffffbbflllllo", "..offofffdffdffoffffffffllloo.", "...offffffffffffofffffffffo...", "...offfffffffffffoofffffoo....", "...offfffffffffffffooooo......", "....offffffffffffffo..........", ".....offlllllllllffo..........", "......odfllllllldffo..........", "......odlloooooolffo..........", "......ollo......ollo..........", ".......oo........oo...........", ".............................."], "stand": ["................offo..offo....", "...............ofdfo..opffo...", "...............ofdffoofppfo...", "................ooofffffoo....", "...oo...........offfddffffo...", "..oddo.........offffdffffffo..", "..oddo.........offfffffffffo..", ".offo.........offffffffwefffo.", ".offo.........offffffffeellfo.", ".offo...oooooooffffffffeelllpo", "..offooofdffdffofffffbbflllllo", "..offofffdffdffoffffffffllloo.", "...offffffffffffofffffffffo...", "...offfffffffffffoofffffoo....", "...offfffffffffffffooooo......", "....offffffffffffffo..........", ".....offlllllllllfffo.........", ".....oddfllllllldoffo.........", ".....oddoffooooddoffo.........", ".....ollollo..ollollo.........", "......oo.oo....oo.oo..........", ".............................."], "standHappy": ["................offo..offo....", "...............ofdfo..opffo...", "...............ofdffoofppfo...", "................ooofffffoo....", "...oo...........offfddffffo...", "..oddo.........offffdffffffo..", "..oddo.........offfffffffffo..", ".offo.........offffffffeffffo.", ".offo.........offfffffefellfo.", ".offo...ooooooofffffffffllllpo", "..offooofdffdffofffffbbflllllo", "..offofffdffdffoffffffffllloo.", "...offffffffffffofffffffffo...", "...offfffffffffffoofffffoo....", "...offfffffffffffffooooo......", "....offffffffffffffo..........", ".....offlllllllllfffo.........", ".....oddfllllllldoffo.........", ".....oddoffooooddoffo.........", ".....ollollo..ollollo.........", "......oo.oo....oo.oo..........", ".............................."], "standTalk": ["................offo..offo....", "...............ofdfo..opffo...", "...............ofdffoofppfo...", "................ooofffffoo....", "...oo...........offfddffffo...", "..oddo.........offffdffffffo..", "..oddo.........offfffffffffo..", ".offo.........offffffffwefffo.", ".offo.........offffffffeellfo.", ".offo...oooooooffffffffeelllpo", "..offooofdffdffofffffbbflllllo", "..offofffdffdffoffffffffllooo.", "...offffffffffffofffffffffopo.", "...offfffffffffffoofffffoo.o..", "...offfffffffffffffooooo......", "....offffffffffffffo..........", ".....offlllllllllfffo.........", ".....oddfllllllldoffo.........", ".....oddoffooooddoffo.........", ".....ollollo..ollollo.........", "......oo.oo....oo.oo..........", ".............................."], "standClosed": ["................offo..offo....", "...............ofdfo..opffo...", "...............ofdffoofppfo...", "................ooofffffoo....", "...oo...........offfddffffo...", "..oddo.........offffdffffffo..", "..oddo.........offfffffffffo..", ".offo.........offfffffffffffo.", ".offo.........offfffffeeellfo.", ".offo...ooooooofffffffffllllpo", "..offooofdffdffofffffbbflllllo", "..offofffdffdffoffffffffllloo.", "...offffffffffffofffffffffo...", "...offfffffffffffoofffffoo....", "...offfffffffffffffooooo......", "....offffffffffffffo..........", ".....offlllllllllfffo.........", ".....oddfllllllldoffo.........", ".....oddoffooooddoffo.........", ".....ollollo..ollollo.........", "......oo.oo....oo.oo..........", ".............................."], "crouch": ["..............................", ".................o......o.....", "................ofo....ofo....", "................offo..offo....", "...............ofdfo..opffo...", "...............ofdffoofppfo...", "................ooofffffoo....", "................offfddffffo...", "...............offffdffffffo..", "...............offfffffffffo..", "..............offffffffwefffo.", "........oooooooffffffffeellfo.", "ooo...oofdffdfoffffffffeelllpo", "dddooofffdffdffofffffbbflllllo", "oofffffffffffffoffffffffllloo.", "..ooffffffffffffofffffffffo...", "...offfffffffffffoofffffoo....", "....offffffffffffffooooo......", ".....offlllllllllfffo.........", ".....ollfffffffflollo.........", "......ooooooooooo.oo..........", ".............................."], "loaf": ["..............................", "..............................", "..............................", ".................o......o.....", "................ofo....ofo....", "................offo..offo....", "...............ofdfo..opffo...", "...............ofdffoofppfo...", "................ooofffffoo....", "................offfddffffo...", "...............offffdffffffo..", "...............offfffffffffo..", "........ooooooofffffffffffffo.", "......oofdffdfofffffffeeellfo.", ".....offfdffdfofffffffffllllpo", "....offffffffffofffffbbflllllo", "...offfffffffffoffffffffllloo.", "...offffffffffffofffffffffo...", "....offffffffffffoofffffoo....", "....offflllllllllfdooooo......", ".....oofffffffffdoo...........", ".......oooooooooo............."], "loafOpen": ["..............................", "..............................", "..............................", ".................o......o.....", "................ofo....ofo....", "................offo..offo....", "...............ofdfo..opffo...", "...............ofdffoofppfo...", "................ooofffffoo....", "................offfddffffo...", "...............offffdffffffo..", "...............offfffffffffo..", "........oooooooffffffffwefffo.", "......oofdffdfoffffffffeellfo.", ".....offfdffdfoffffffffeelllpo", "....offffffffffofffffbbflllllo", "...offfffffffffoffffffffllloo.", "...offffffffffffofffffffffo...", "....offffffffffffoofffffoo....", "....offflllllllllfdooooo......", ".....oofffffffffdoo...........", ".......oooooooooo............."]};
  const CSP = { o: C.out, f: C.fur, d: C.dark, l: C.light, p: C.pink, e: C.eye, w: C.white, b: C.blush };
  function drawSide(frame, gx, gy, faceLeft) {
    const rows = CAT_SIDE[frame];
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(gx + 4, gy + 20, 22, 1);
    rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) { const c = CSP[r[x]]; if (c) { ctx.fillStyle = c; ctx.fillRect(gx + (faceLeft ? 29 - x : x), gy + y, 1, 1); } } });
    // 胡须
    ctx.fillStyle = C.whisker;
    const wx = faceLeft ? gx - 1 : gx + 29, wd = faceLeft ? -1 : 1;
    ctx.fillRect(wx, gy + 10, 2 * wd, 1); ctx.fillRect(wx, gy + 12, 2 * wd, 1);
  }
  const heartAt = (x, y) => { for (const [dx, dy] of [[0, 0], [2, 0], [0, 1], [1, 1], [2, 1], [1, 2]]) { ctx.fillStyle = '#ff5d8f'; ctx.fillRect(x + dx, y + dy, 1, 1); } };

  // ---------- 小猫下来找小狗玩 ----------
  let vis = null;                                   // { kind, phase, t, x, y, face }
  let nextVisit = 8 * 14;                           // 第一次大约 14 秒后
  const floorY = () => L.dog.y + 31;                // 小狗脚踩的那一行
  const dogSnout = () => L.dog.x + dogS.x + 40;
  function startVisit(kind) {
    const k2 = kind || pick([['boop', 3], ['rub', 2], ['play', 2], ['nap', 1.5]]);
    vis = { kind: k2, phase: 'down', t: tick, x: L.cat.x + 1, y: L.cat.y + 11, face: true, sx: L.cat.x + 1, sy: L.cat.y + 11 };
    dogIdle.action = 'watch'; dogIdle.until = Infinity; dogIdle.phase = null;
    talk([['cat', pick([['我下来啦！', 1], ['小狗～我来找你玩', 1], ['嘿咻！', 1]])]]);
  }
  function endVisit() { vis = null; nextVisit = tick + Math.round(rand(40, 90) * FPS); dogIdle.until = 0; catIdle.until = 0; }
  function updateVisit() {
    if (!vis) return;
    const t = tick - vis.t, G = floorY() - 20;
    const landX = Math.min(L.tree.x - 6, L.W - 34);
    if (vis.phase === 'down') {                     // 从猫爬架上跳下来：一条抛物线
      const p = Math.min(1, t / 10);
      vis.x = Math.round(vis.sx + (landX - vis.sx) * p);
      vis.y = Math.round(vis.sy + (G - vis.sy) * p - 14 * Math.sin(Math.PI * p));
      if (p >= 1) { vis.phase = 'walk'; vis.t = tick; }
      return;
    }
    const target = vis.kind === 'nap' ? dogSnout() + 2 : vis.kind === 'play' ? dogSnout() + 14 : dogSnout() + 1;
    if (vis.phase === 'walk') {
      vis.y = G; vis.face = true;
      if (vis.x > target) vis.x -= 1; else if (vis.x < target) vis.x += 1;
      if (vis.x === target) { vis.phase = 'act'; vis.t = tick; actLines(vis.kind); }
      return;
    }
    if (vis.phase === 'act') {
      const dur = { boop: 28, rub: 36, play: 40, nap: 90 }[vis.kind];
      if (vis.kind === 'rub') vis.x = target + [0, 1, 2, 3, 2, 1][Math.floor(t / 2) % 6];
      if (vis.kind === 'play') {
        const k2 = t % 20;
        vis.y = G - (k2 >= 10 && k2 < 16 ? [2, 5, 6, 5, 2, 0][k2 - 10] : 0);
        vis.x = target - (k2 >= 10 && k2 < 16 ? k2 - 9 : k2 >= 16 ? 6 : 0);
      }
      if (t >= dur) { vis.phase = 'back'; vis.t = tick; if (vis.kind !== 'nap') talk([['cat', pick([['回去啦～', 1], ['下次再玩！', 1]])], ['dog', pick([['拜拜～', 1], ['汪！', 1]])]]); }
      return;
    }
    if (vis.phase === 'back') {
      vis.y = G; vis.face = false;
      vis.x += 1;
      if (vis.x >= landX) { vis.phase = 'up'; vis.t = tick; vis.sx = vis.x; vis.sy = G; }
      return;
    }
    if (vis.phase === 'up') {
      const p = Math.min(1, t / 10), tx = L.cat.x + 1, ty = L.cat.y + 11;
      vis.x = Math.round(vis.sx + (tx - vis.sx) * p);
      vis.y = Math.round(vis.sy + (ty - vis.sy) * p - 14 * Math.sin(Math.PI * p));
      vis.face = tx < vis.sx;
      if (p >= 1) endVisit();
    }
  }
  function drawVisitCat() {
    const t = tick - vis.t;
    const walkF = 'walk' + (Math.floor(tick / 1) % 4);
    let f = 'stand';
    if (vis.phase === 'down' || vis.phase === 'up') f = 'walk1';
    else if (vis.phase === 'walk' || vis.phase === 'back') f = walkF;
    else if (vis.kind === 'boop') f = t < 6 ? 'stand' : t % 12 < 6 ? 'standHappy' : 'standClosed';
    else if (vis.kind === 'rub') f = t % 4 < 2 ? 'standHappy' : 'standClosed';
    else if (vis.kind === 'play') f = t % 20 < 10 ? 'crouch' : t % 20 < 16 ? 'walk1' : 'standHappy';
    else if (vis.kind === 'nap') f = t < 8 ? 'loafOpen' : 'loaf';
    drawSide(f, vis.x, vis.y, vis.face);
    if (vis.phase === 'act' && vis.kind === 'boop' && t >= 6) heartAt(vis.x - 2, vis.y - 4 - (Math.floor(t / 3) % 4));
    if (vis.phase === 'act' && vis.kind === 'rub' && t % 8 < 5) heartAt(vis.x + 10, vis.y - 5);
    if (vis.phase === 'act' && vis.kind === 'nap' && t > 10) {
      const z = t % 24; ctx.fillStyle = C.z;
      for (const [dx, dy] of [[0, 0], [1, 0], [2, 0], [1, 1], [0, 2], [1, 2], [2, 2]]) ctx.fillRect(vis.x + 14 + dx + Math.floor(z / 8), vis.y - 2 - Math.floor(z / 3) + dy, 1, 1);
    }
  }

  // ---------- 对话框 ----------
  const bub = {};
  for (const who of ['cat', 'dog']) { const b = document.createElement('div'); b.className = 'pr-say ' + who; b.hidden = true; root.appendChild(b); bub[who] = { el: b, until: 0 }; }
  let sayQueue = [], lastSay = -999;
  function talk(lines, force) {
    if (!force && (tick - lastSay < 8 * FPS || sayQueue.length)) return;
    let delay = 0;
    for (const [who, text] of lines) { sayQueue.push({ who, text, at: tick + delay }); delay += Math.round(2.2 * FPS); }
    lastSay = tick + delay;
  }
  function headPos(who) {
    if (who === 'cat') {
      if (vis) return { x: vis.x + (vis.face ? 8 : 22), y: vis.y - 1 };
      return { x: L.cat.x + 16, y: L.cat.y + 1 };
    }
    const lying = lastDogPose === 'lie';
    return { x: L.dog.x + dogS.x + (lying ? 32 : 30), y: L.dog.y + (lying ? 8 : -2) };
  }
  function updateBubbles() {
    while (sayQueue.length && sayQueue[0].at <= tick) {
      const q = sayQueue.shift(); const b = bub[q.who];
      b.el.textContent = q.text; b.el.hidden = false; b.until = tick + Math.round(2.1 * FPS);
      const other = bub[q.who === 'cat' ? 'dog' : 'cat']; other.el.hidden = true;
    }
    for (const who of ['cat', 'dog']) {
      const b = bub[who];
      if (!b.el.hidden && tick > b.until) b.el.hidden = true;
      if (b.el.hidden) continue;
      const h = headPos(who), p = g2css(h.x, h.y);
      const w = b.el.offsetWidth, hh = b.el.offsetHeight, rw = root.clientWidth;
      const left = Math.max(6, Math.min(rw - w - 6, p.x - w / 2));
      b.el.style.left = left + 'px'; b.el.style.top = Math.max(6, p.y - hh - 8) + 'px';
      b.el.style.setProperty('--tail', Math.max(10, Math.min(w - 14, p.x - left - 4)) + 'px');
    }
  }
  function actLines(kind) {
    const L2 = {
      boop: [['cat', '碰碰鼻子～'], ['dog', '嘿嘿，好痒！']],
      rub: [['cat', '蹭蹭～'], ['dog', '你好软呀'], ['cat', '呼噜呼噜']],
      play: [['dog', '接球！'], ['cat', '看我的！']],
      nap: [['cat', '借你肚子睡一下'], ['dog', '好暖和…'], ['cat', 'zZ']],
    }[kind];
    talk(L2, true);
  }
  const WEATHER_LINES = {
    sunny: [['cat', '太阳好暖和～'], ['dog', '想出去散步！']],
    night: [['cat', '星星好亮～'], ['dog', '月亮出来啦']],
    cloudy: [['cat', '阴天最适合睡觉'], ['dog', '会不会下雨呀？']],
    rain: [['cat', '下雨了，今天不出门'], ['dog', '想去踩水坑！']],
    snow: [['dog', '下雪啦！！'], ['cat', '好冷，我要钻被窝']],
    storm: [['dog', '打雷了…呜呜'], ['cat', '别怕，我陪着你']],
  };
  let lastWeather = null, lastDogPose = 'sit', weatherOverride = null;

  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (weights) => {
    let r = Math.random() * weights.reduce((s, [, w]) => s + w, 0);
    for (const [kk, w] of weights) if ((r -= w) < 0) return kk;
    return weights[0][0];
  };
  function blinking(who, now) {
    if (now <= nextBlink[who]) return false;
    if (now > nextBlink[who] + 180) nextBlink[who] = now + 2500 + Math.random() * 3500;
    return true;
  }
  function jumpAt(t) { const j = JUMP[t % JUMP.length]; return { lift: Math.min(0, j), squash: j > 0 ? 1 : 0 }; }
  const st = () => api.state();
  const hungry = (who) => st()[who].full < 30;
  const asleep = () => api.env().sleepy;

  // ================= 小猫 =================
  function catMode() {
    if (tick - feed.cat < EAT_TICKS + FULL_TICKS) return 'eat';
    if (tick - petStart.cat < PET_TICKS) return 'purr';
    if (tick - happyStart.cat < HAPPY_TICKS) return 'happy';
    if (asleep()) return 'sleep';
    if (hungry('cat')) return 'hungry';
    return 'idle';
  }
  function catIdleAction(now) {
    if (now < catIdle.until) return;
    catIdle.action = pick([['sit', 4], ['look', 2], ['groom', 1.5], ['twitch', 1.2], ['coffee', 1.5], ['yawn', 0.8], ['hum', 1]]);
    const dur = { sit: rand(2500, 5000), look: rand(1500, 3000), groom: rand(1800, 3000), twitch: 400, coffee: 6000, yawn: 1600, hum: rand(3000, 4500) };
    catIdle.until = now + dur[catIdle.action];
    catIdle.start = tick;
    const CL = { coffee: [['cat', '咖啡时间～'], ['dog', '我也想喝一口！']], hum: [['cat', '啦啦啦～']], yawn: [['cat', '好困哦…']], groom: [['cat', '洗洗脸～']], look: [['cat', '小狗在干嘛呢？']] }[catIdle.action];
    if (CL && Math.random() < 0.55) talk(CL);
  }
  function drawCat(mode, now, info) {
    cat.shift(0);
    const wag = [0, 1, 0, -1][Math.floor(tick / 3) % 4];
    switch (mode) {
      case 'idle': {
        catIdleAction(now);
        const a = catIdle.action, kk = tick - catIdle.start;
        if (a === 'groom') cat.cat({ headDy: 1, eyes: 'closed', wag, groom: Math.floor(tick / 2) % 2 });
        else if (a === 'coffee') {
          const phase = kk % 48;
          if (phase >= 12 && phase < 24) cat.cat({ eyes: 'closed', cheeks: true, wag, mug: 'sip', tick });
          else if (phase >= 24 && phase < 36) cat.cat({ eyes: 'happy', mouth: 'smile', cheeks: true, wag, mug: 'hold', tick, mark: 'purr' });
          else cat.cat({ eyes: blinking('cat', now) ? 'closed' : 'open', wag, mug: 'hold', tick });
        } else if (a === 'yawn') {
          cat.cat({ headDy: kk < 6 ? -1 : 0, eyes: 'closed', mouth: kk < 10 ? 'yawn' : 'small', wag, twitch: kk > 9 ? 'left' : undefined });
        } else if (a === 'hum') {
          cat.cat({ eyes: 'happy', mouth: 'smile', look: Math.floor(kk / 4) % 2 ? 1 : -1, wag, tick, mark: 'hum' });
        } else {
          const lookAtDog = a === 'look' || info.dogHappy;
          cat.cat({ headDy: tick % 16 < 8 ? 0 : 1, eyes: blinking('cat', now) ? 'closed' : 'open', look: lookAtDog ? -1 : 0,
            twitch: a === 'twitch' ? (tick % 2 ? 'left' : 'right') : undefined, wag });
        }
        break;
      }
      case 'hungry': {
        const sigh = tick % 40 >= 32;
        cat.cat({ headDy: sigh ? 3 : 2, eyes: sigh ? 'closed' : 'half', mouth: 'sad', twitch: 'droop', wag: 0 });
        break;
      }
      case 'sleep':
        cat.cat({ headDy: 2 + (tick % 16 < 8 ? 0 : 1), eyes: 'closed', mouth: 'sleep' });
        cat.zzz(tick);
        break;
      case 'purr':
        cat.cat({ eyes: 'happy', mouth: 'smile', cheeks: true, headDy: tick % 8 < 4 ? 0 : 1,
          twitch: tick % 12 === 0 ? 'right' : undefined, wag: [0, 1][Math.floor(tick / 2) % 2], tick, mark: 'purr' });
        if (tick - petStart.cat > PET_TICKS / 2) cat.hearts(tick);
        break;
      case 'happy': {
        const { lift, squash } = jumpAt(tick - happyStart.cat);
        cat.shift(lift);
        cat.cat({ headDy: squash, eyes: 'happy', mouth: 'open', cheeks: true, wag: tick % 2 ? 1 : -1 });
        cat.shift(0);
        cat.hearts(tick);
        break;
      }
      case 'eat': {
        const kk = tick - feed.cat;
        if (kk < EAT_TICKS) {
          const bite = kk % 8 < 3;
          cat.cat({ eyes: bite ? 'closed' : 'happy', mouth: 'small', cheeks: true, headDy: !bite && tick % 4 < 2 ? 1 : 0, wag,
            cookie: Math.min(3, Math.floor(kk / 8)), cookieUp: bite, bowl: Math.max(1, 3 - Math.floor(kk / 11)) });
        } else {
          cat.cat({ eyes: 'happy', mouth: 'smile', cheeks: true, wag: tick % 2 ? 1 : -1, bowl: 0, tick, mark: 'purr' });
          cat.hearts(tick);
        }
        break;
      }
    }
  }

  // ================= 小狗 =================
  const HOME_X = 0;
  function walkTo(target) {
    if (dogS.x === target) return true;
    const dir = target > dogS.x ? 1 : -1;
    dogS.facing = dir;
    if (tick % 2 === 0) dogS.x += dir;
    return dogS.x === target;
  }
  function walkPose(extra = {}) {
    const step = [0, 1, 0, -1][tick % 4];
    return { pose: 'stand', step, wag: [1, -1][tick % 2], headDy: tick % 4 === 1 ? 1 : 0, ...extra };
  }
  function dogIdleAction(now) {
    if (now < dogIdle.until) return;
    const prev = dogIdle.action;
    let next;
    do {
      next = pick([['watch', 3], ['pant', 1.2], ['yawn', 0.7], ['curious', catIdle.action === 'coffee' ? 4 : 0.8],
        ['sneeze', 0.4], ['sniff', 0.8], ['wander', 1.5], ['dribble', 1], ['chase', 0.5], ['lie', 1.2],
        ['nap', 0.6], ['window', 1], ['shake', 0.6]]);
    } while (next === prev && next !== 'watch');
    dogIdle.action = next;
    const dur = { watch: rand(3000, 6000), pant: rand(2000, 3500), yawn: 1800, curious: rand(1800, 2800), sneeze: 1500,
      sniff: rand(1800, 3000), chase: rand(2600, 3000), lie: rand(6000, 10000), nap: rand(8000, 14000), window: rand(4000, 6500), shake: 2400 };
    if (next === 'wander' || next === 'dribble') {
      dogIdle.phase = 'go';
      const span = L && L.wide ? [-12, -6, 8, 16, 24, 30] : [-4, -2, 2, 6, 10, 14];
      dogIdle.target = span[Math.floor(Math.random() * span.length)];
      dogIdle.until = Infinity;
    } else dogIdle.until = now + dur[next];
    dogIdle.start = tick;
    const DL = { sneeze: [['dog', '阿嚏！'], ['cat', '长命百岁！']], chase: [['dog', '尾巴别跑！'], ['cat', '…它又在追尾巴了']], window: [['dog', '外面有小鸟！']], shake: [['dog', '抖抖抖～']],
      dribble: [['dog', '球球！']], curious: [['dog', '那是什么？']], nap: [['dog', '眯一会儿…']], pant: [['dog', '哈～哈～']] }[next];
    if (DL && Math.random() < 0.5) talk(DL);
  }
  function dogFrame(now) {
    const base = () => ({ x: dogS.x, facing: dogS.facing });
    const wagFast = [1, -1][tick % 2];
    const fd = feed.dog;
    if (fd) {
      if (fd.phase === 'go') {
        if (walkTo(HOME_X)) { fd.phase = 'eat'; fd.t = tick; }
        return { act: 'walk', draw: { ...base(), ...walkPose() } };
      }
      dogS.facing = 1;
      const kk = tick - fd.t;
      if (fd.phase === 'eat') {
        if (kk >= EAT_TICKS) { fd.phase = 'full'; fd.t = tick; }
        return { act: 'eat', draw: { ...base(), pose: 'stand', headDy: dog.sniffDy + (tick % 4 < 2 ? 0 : 1), eyes: 'closed', wag: wagFast, bowl: Math.max(1, 3 - Math.floor(kk / 11)) } };
      }
      if (kk >= FULL_TICKS) feed.dog = null;
      return { act: 'happy', draw: { ...base(), pose: 'sit', eyes: 'happy', mouth: 'pant', cheeks: true, wag: wagFast, bowl: 0 } };
    }
    if (tick - petStart.dog < PET_TICKS) {
      if (!walkTo(dogS.x)) {}
      return { act: 'petted', draw: { ...base(), pose: 'sit', eyes: 'happy', mouth: 'pant', cheeks: true, wag: wagFast, headDy: tick % 4 < 2 ? 0 : 1 } };
    }
    if (tick - happyStart.dog < HAPPY_TICKS) {
      dogS.facing = 1;
      return { act: 'happy', draw: { ...base(), pose: 'sit', eyes: 'happy', mouth: 'open', cheeks: true, wag: wagFast } };
    }
    if (vis) {
      if (!walkTo(HOME_X)) return { act: 'walk', draw: { ...base(), ...walkPose() } };
      dogS.facing = 1;
      const t = tick - vis.t;
      if (vis.phase === 'act') {
        if (vis.kind === 'play') { const pounce = t % 20; return { act: 'play', draw: { ...base(), pose: 'stand', ball: 'ground', eyes: 'happy', mouth: 'open', wag: wagFast, headDy: pounce < 6 ? 3 : 0 } }; }
        if (vis.kind === 'nap') return { act: t > 12 ? 'sleep' : 'lie', draw: { ...base(), pose: 'lie', rest: t > 12, eyes: t > 12 ? 'closed' : 'happy', headDy: tick % 16 < 8 ? 0 : 1, wag: 0 } };
        return { act: vis.kind === 'rub' ? 'petted' : 'sit', draw: { ...base(), pose: 'sit', eyes: 'happy', mouth: 'pant', cheeks: true, wag: wagFast, headDy: tick % 4 < 2 ? 0 : 1 } };
      }
      return { act: 'sit', draw: { ...base(), pose: 'sit', eyes: blinking('dog', now) ? 'closed' : 'open', wag: vis.phase === 'walk' ? wagFast : 0, ear: tick % 20 === 0 ? 'twitch' : undefined } };
    }
    if (asleep()) {
      if (!walkTo(HOME_X)) return { act: 'walk', draw: { ...base(), ...walkPose() } };
      dogS.facing = 1;
      return { act: 'sleep', draw: { ...base(), pose: 'lie', rest: true, eyes: 'closed', headDy: tick % 16 < 8 ? 0 : 1 } };
    }
    if (hungry('dog')) {
      if (!walkTo(HOME_X)) return { act: 'walk', draw: { ...base(), ...walkPose() } };
      dogS.facing = 1;
      const sigh = tick % 48 >= 38;
      return { act: 'hungry', draw: { ...base(), pose: 'lie', earDroop: true, eyes: sigh ? 'closed' : 'half', headDy: sigh ? 5 : 4, wag: 0 } };
    }
    dogIdleAction(now);
    const a = dogIdle.action, kk = tick - dogIdle.start;
    const blink = blinking('dog', now) ? 'closed' : 'open';
    if (a === 'wander' || a === 'dribble') {
      const ball = a === 'dribble' ? { ball: 'ground' } : {};
      if (dogIdle.phase === 'go') {
        if (walkTo(dogIdle.target)) { dogIdle.phase = 'play'; dogIdle.t = tick; }
        return { act: 'walk', draw: { ...base(), ...walkPose(ball) } };
      }
      if (dogIdle.phase === 'play') {
        const k2 = tick - dogIdle.t;
        if (k2 > 20) dogIdle.phase = 'back';
        if (a === 'dribble') {
          const pounce = k2 % 10;
          return { act: 'play', draw: { ...base(), pose: 'stand', ball: 'ground', eyes: 'happy', mouth: 'open', wag: wagFast, headDy: pounce < 4 ? 3 : 0, jump: pounce >= 5 && pounce < 8 ? -2 : 0 } };
        }
        return { act: 'sniff', draw: { ...base(), pose: 'stand', headDy: dog.sniffDy + (tick % 4 < 2 ? 0 : 1), wag: tick % 4 < 2 ? 1 : 0, sniff: true, sniffTick: tick } };
      }
      if (walkTo(HOME_X)) { dogIdle.until = 0; dogS.facing = 1; }
      return { act: 'walk', draw: { ...base(), ...walkPose(ball) } };
    }
    if (!walkTo(HOME_X)) return { act: 'walk', draw: { ...base(), ...walkPose() } };
    dogS.facing = 1;
    const sitBase = { ...base(), pose: 'sit' };
    switch (a) {
      case 'chase':
        return { act: 'chase', draw: { ...base(), pose: 'stand', facing: Math.floor(kk / 6) % 2 ? -1 : 1, jump: kk % 6 < 2 ? -1 : 0, eyes: 'happy', mouth: 'open', wag: wagFast, step: [0, 1, 0, -1][Math.floor(kk / 2) % 4] } };
      case 'lie':
        return { act: 'lie', draw: { ...base(), pose: 'lie', eyes: blink, headDy: tick % 32 < 16 ? 0 : 1, wag: kk % 20 < 4 ? wagFast : 0 } };
      case 'nap':
        return { act: 'nap', draw: { ...base(), pose: 'lie', rest: true, eyes: 'closed', headDy: tick % 16 < 8 ? 0 : 1 } };
      case 'window':
        return { act: 'sit', draw: { ...sitBase, facing: -1, eyes: blink, ear: kk % 14 === 0 ? 'twitch' : undefined, wag: kk % 24 < 4 ? wagFast : 0, headDy: Math.floor(kk / 10) % 2 } };
      case 'shake':
        if (kk < 12) return { act: 'shake', draw: { ...base(), x: dogS.x + (tick % 2 ? 1 : -1), pose: 'stand', eyes: 'closed', wag: wagFast, headDy: tick % 2 } };
        return { act: 'sit', draw: { ...sitBase, eyes: 'happy', mouth: 'pant', wag: wagFast } };
      case 'pant':
        return { act: 'sit', draw: { ...sitBase, eyes: 'happy', mouth: 'pant', wag: wagFast, headDy: tick % 4 < 2 ? 0 : 1 } };
      case 'yawn':
        return { act: 'sit', draw: { ...sitBase, eyes: 'closed', mouth: kk < 10 ? 'yawn' : 'closed', headDy: kk < 10 ? -1 : 0 } };
      case 'curious':
        return { act: 'curious', draw: { ...sitBase, eyes: 'wide', ear: kk % 8 < 2 ? 'twitch' : undefined, headDy: Math.floor(kk / 6) % 2 } };
      case 'sneeze': {
        const achoo = kk >= 6 && kk < 9;
        return { act: achoo ? 'sneeze' : 'sit', draw: { ...sitBase, eyes: 'closed', mouth: achoo ? 'open' : 'closed', headDy: kk < 6 ? -1 : achoo ? 2 : 0 } };
      }
      case 'sniff':
        return { act: 'sniff', draw: { ...base(), pose: 'stand', headDy: dog.sniffDy + (tick % 4 < 2 ? 0 : 1), wag: tick % 4 < 2 ? 1 : 0, sniff: true, sniffTick: tick } };
      default:
        return { act: 'sit', draw: { ...sitBase, eyes: blink, wag: tick % 24 < 6 ? wagFast : 0, headDy: tick % 32 < 16 ? 0 : 1, ear: tick % 50 === 0 ? 'twitch' : undefined } };
    }
  }
  function drawDogDecor(act) {
    if (act === 'sleep' || act === 'nap') dog.zzz(dogS.x, tick + 8);
    if (act === 'happy') dog.hearts(dogS.x, tick);
    if (act === 'petted' && tick % 6 < 4) dog.hearts(dogS.x, tick);
    if (act === 'curious') dog.curious(dogS.x, tick);
    if (act === 'sneeze') dog.sneeze(dogS.x);
  }

  // ================= 画面 =================
  function resize() {
    const r = root.getBoundingClientRect();
    if (!r.width || !r.height) return false;
    dpr = window.devicePixelRatio || 1;
    k = r.width >= 700 ? 4 : 3;
    const W = Math.max(90, Math.floor(r.width / k)), H = Math.max(120, Math.floor(r.height / k));
    if (!L || L.W !== W || L.H !== H) L = layoutFor(W, H);
    canvas.width = W * k * dpr; canvas.height = H * k * dpr;
    canvas.style.width = W * k + 'px'; canvas.style.height = H * k + 'px';
    offX = Math.floor((r.width - W * k) / 2); offY = Math.floor(r.height - H * k);
    canvas.style.left = offX + 'px'; canvas.style.top = offY + 'px';
    placeBoard();
    return true;
  }
  const g2css = (gx, gy) => ({ x: offX + gx * k, y: offY + gy * k });
  function placeBoard() {
    const b = L.board, p = g2css(b.x + 6, b.y + 5);
    Object.assign(boardEl.style, { left: p.x + 'px', top: p.y + 'px', width: (b.w - 11) * k + 'px', height: (b.h - 10) * k + 'px' });
  }
  function frame() {
    if (!root.offsetWidth) return;            // 不在宠物页就不画
    if (!L && !resize()) return;
    const now = Date.now();
    const env = currentEnv();
    if (env.weather !== lastWeather) { if (lastWeather !== null || Math.random() < 0.6) talk(WEATHER_LINES[env.weather === 'sunny' && env.period === 'night' ? 'night' : env.weather] || [], lastWeather !== null); lastWeather = env.weather; }
    // 小猫要不要下来：两只都醒着、没在吃饭、没饿
    const busy = tick - feed.cat < EAT_TICKS + FULL_TICKS || feed.dog || tick - petStart.cat < PET_TICKS || tick - petStart.dog < PET_TICKS;
    if (!vis && !busy && !env.sleepy && !hungry('cat') && !hungry('dog') && !popFor && tick >= nextVisit) startVisit();
    if (vis && (env.sleepy && vis.kind !== 'nap')) { /* 半夜了就回去睡 */ }
    updateVisit();
    if (!vis && !busy && tick % (FPS * 45) === FPS * 20) {
      if (hungry('cat') || hungry('dog')) talk([hungry('cat') ? ['cat', '肚子咕咕叫…'] : ['dog', '饭饭呢…'], hungry('dog') ? ['dog', '我也饿了…'] : ['cat', '有人在吗？']]);
      else if (!env.sleepy) talk(pick([[WEATHER_LINES[env.weather === 'sunny' && env.period === 'night' ? 'night' : env.weather] || [], 1], [[['dog', '汪！'], ['cat', '喵～']], 1], [[['cat', '今天也要开开心心'], ['dog', '嗯嗯！']], 1], [[['dog', 'Cici 和 Mimi 什么时候回来？'], ['cat', '快了快了']], 1]]));
    }
    const df = dogFrame(now);
    lastDogPose = df.draw.pose;
    const cm = catMode();
    const s = k * dpr;
    ctx.setTransform(s, 0, 0, s, 0, 0);
    ctx.clearRect(0, 0, L.W, L.H);
    home.draw(L, tick, env);
    // 狗：本地坐标 x=0 在 L.dog.x，地面在本地 y=DOG_Y+31
    ctx.setTransform(s, 0, 0, s, L.dog.x * s, (L.dog.y - DOG_Y) * s);
    dog.draw(df.draw);
    drawDogDecor(df.act);
    // 猫：本地 (0,0) 在 L.cat
    if (vis) { ctx.setTransform(s, 0, 0, s, 0, 0); drawVisitCat(); }
    else {
      ctx.setTransform(s, 0, 0, s, (L.cat.x - CAT_X) * s, (L.cat.y - CAT_Y) * s);
      drawCat(cm, now, { dogHappy: df.act === 'happy' || df.act === 'petted' });
    }
    if (env.weather === 'storm') { const t2 = tick % 44; if (t2 < 2 || (t2 > 3 && t2 < 5)) { ctx.setTransform(s, 0, 0, s, 0, 0); ctx.fillStyle = 'rgba(255,255,240,0.13)'; ctx.fillRect(0, 0, L.W, L.H); } }
    updateBubbles();
    tick++;
  }

  function currentEnv() {
    const e = api.env();
    if (weatherOverride && Date.now() < weatherOverride.until) return { ...e, weather: weatherOverride.w };
    weatherOverride = null;
    return e;
  }
  // ================= 点一下 → 浮窗 =================
  function hit(cx, cy) {
    const gx = (cx - offX) / k, gy = (cy - offY) / k;
    if (vis) { if (gx >= vis.x && gx <= vis.x + 30 && gy >= vis.y - 2 && gy <= vis.y + 21) return 'cat'; }
    else { const c = L.cat; if (gx >= c.x + 4 && gx <= c.x + 28 && gy >= c.y && gy <= c.y + 32) return 'cat'; }
    const d = L.dog, dx = d.x + dogS.x; if (gx >= dx + 6 && gx <= dx + 44 && gy >= d.y - 2 && gy <= d.y + 32) return 'dog';
    const w = L.win; if (gx >= w.x && gx <= w.x + w.w && gy >= w.y && gy <= w.y + w.h) return 'window';
    return null;
  }
  const esc = (t) => String(t).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  function mood(p) {
    return p.full < 25 ? '肚子咕咕叫，饿扁了…' : p.joy < 25 ? '有点无聊，想要人陪' : p.full >= 80 && p.joy >= 80 ? '吃饱饱，心情超好！' : p.full < 50 ? '可以吃点东西了' : p.joy < 50 ? '摸摸我嘛' : '懒洋洋的，很舒服';
  }
  function renderPop() {
    if (!popFor) { popEl.hidden = true; return; }
    const p = st()[popFor];
    const bar = (label, v, col) => `<div class="pr-bar"><span>${label}</span><i><b style="width:${v}%;background:${v < 25 ? '#e8546e' : col}"></b></i><span>${v}</span></div>`;
    popEl.innerHTML = `<h3><button type="button" class="pr-name" data-rename="${popFor}">${esc(p.name)}</button></h3>
      ${bar('饱饱', p.full, '#f4a259')}${bar('开心', p.joy, '#ff8fab')}
      <p class="pr-mood">${mood(p)}</p>
      <div class="pr-btns"><button type="button" data-do="feed" ${p.full >= 95 ? 'disabled' : ''}>${p.full >= 95 ? '吃饱啦' : '喂饭'}</button><button type="button" data-do="pet">摸摸</button><button type="button" data-do="close">关闭</button></div>`;
    popEl.hidden = false;
    // 浮窗放在它头顶上方；放不下就放在下面
    const a = popFor === 'cat' ? (vis ? { x: vis.x + 15, top: vis.y, bottom: vis.y + 21 } : { x: L.cat.x + 16, top: L.cat.y + 2, bottom: L.cat.y + 32 }) : { x: L.dog.x + dogS.x + 26, top: L.dog.y + 2, bottom: L.dog.y + 31 };
    const rw = root.clientWidth, pw = Math.min(260, rw - 24);
    popEl.style.width = pw + 'px';
    const ph = popEl.offsetHeight;
    const c = g2css(a.x, a.top);
    let left = Math.max(12, Math.min(rw - pw - 12, c.x - pw / 2));
    let top = c.y - ph - 10;
    if (top < 12) top = g2css(0, a.bottom).y + 10;
    popEl.style.left = left + 'px'; popEl.style.top = top + 'px';
  }
  function renderBoard() {
    const s = st();
    const W = { feed: '喂了', pet: '摸了', play: '陪玩了' };
    const ago = (ts) => { const m = Math.round((Date.now() - ts) / 6e4); return m < 1 ? '刚刚' : m < 60 ? `${m}分钟前` : m < 1440 ? `${Math.round(m / 60)}小时前` : `${Math.round(m / 1440)}天前`; };
    const warn = ['cat', 'dog'].filter((w) => s[w].full < 30).map((w) => `${esc(s[w].name)}饿了`).join('，');
    const lines = (s.log || []).slice(0, L && L.wide ? 5 : 3).map((l) => `<p>${esc(l.who || '')} ${W[l.act] || ''}${esc((s[l.pet] || {}).name || '')}<span> ${ago(l.ts)}</span></p>`).join('');
    boardEl.innerHTML = `<h4>${warn ? `<em>${warn}，快喂饭！</em>` : '今日记录'}</h4>${lines || '<p>还没有人喂过它们</p>'}`;
  }
  function play(who, act) {
    if (who === 'cat' && vis) { vis = null; nextVisit = tick + 60 * FPS; }
    if (act === 'feed') { if (who === 'cat') feed.cat = tick; else feed.dog = { phase: 'go', t: tick }; }
    else petStart[who] = tick;
    catIdle.until = 0; dogIdle.until = Infinity; dogIdle.until = 0;
    const me = (api.me && api.me()) || '';
    sayQueue = [];
    if (act === 'feed') talk(who === 'cat' ? [['cat', `谢谢${me}！好好吃～`], ['dog', '我也要！']] : [['dog', '好吃！再来一碗！'], ['cat', `${me}偏心～`]], true);
    else talk(who === 'cat' ? [['cat', '呼噜呼噜～']] : [['dog', '再摸摸嘛！']], true);
  }
  let press = null;
  root.addEventListener('pointerdown', (e) => { if (e.target === canvas) press = { x: e.clientX, y: e.clientY }; });
  root.addEventListener('pointerup', (e) => {
    if (!press || e.target !== canvas) { press = null; return; }
    const moved = Math.hypot(e.clientX - press.x, e.clientY - press.y) > 8; press = null;
    if (moved) return;
    const r = root.getBoundingClientRect();
    const who = hit(e.clientX - r.left, e.clientY - r.top);
    if (who === 'window') {
      const order = ['sunny', 'cloudy', 'rain', 'snow', 'storm'];
      const cur = currentEnv().weather;
      weatherOverride = { w: order[(order.indexOf(cur) + 1) % order.length], until: Date.now() + 40e3 };
      return;
    }
    popFor = who; renderPop();
    if (who) talk([[who, who === 'cat' ? pick([['喵？', 1], ['叫我吗？', 1]]) : pick([['汪！', 1], ['在这儿！', 1]])]], true);
    if (who) happyStart[who] = tick - HAPPY_TICKS + 6;      // 点到它，它会轻轻蹦一下
  });
  popEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-do]');
    const rn = e.target.closest('[data-rename]');
    if (rn) { api.rename(rn.dataset.rename); return; }
    if (!b || !popFor) return;
    const who = popFor, act = b.dataset.do;
    popFor = null; popEl.hidden = true;
    if (act === 'close') return;
    play(who, act);
    api.act(who, act);
  });

  const ro = new ResizeObserver(() => { L = null; resize(); if (popFor) renderPop(); });
  ro.observe(root);
  setInterval(frame, 1000 / FPS);
  setInterval(() => { if (root.offsetWidth && L) renderBoard(); }, 30e3);
  return {
    refresh() { if (!L) resize(); if (L) { renderBoard(); if (popFor) renderPop(); } },
    close() { popFor = null; popEl.hidden = true; },
    play,
    visit(kind) { if (L) startVisit(kind); },
    weather(w) { weatherOverride = { w, until: Date.now() + 60e3 }; },
  };
}
window.mountPets=mountPets;})();
