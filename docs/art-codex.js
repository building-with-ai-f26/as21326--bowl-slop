(() => {
  'use strict';

  const codex_common = {
    '#': '#191725', w: '#fff7ea', W: '#ced6df', k: '#302b3b',
    s: '#efad7b', S: '#ffd5a0', d: '#b97055',
    y: '#f7cb39', Y: '#fff08b', q: '#b58121',
    r: '#d52e42', R: '#ff6460', e: '#8c213a',
    b: '#287dc7', B: '#66bcef', n: '#234576',
    g: '#46a65b', G: '#9cdb66', h: '#226143',
    o: '#ee882f', O: '#ffbb61', u: '#ac4c29',
    p: '#8652b3', P: '#b888df', v: '#4f306b',
    a: '#9099a8', A: '#c3cbd3', z: '#535e74',
    c: '#aa6a38', C: '#d79b55', f: '#71432c',
    i: '#ef9daf', I: '#ffe1d7', t: '#62c9c4', T: '#b4f5dc', j: '#7d8997'
  };

  function codex_grid(width) {
    return Array.from({ length: 48 }, () => Array(width).fill('.'));
  }

  function codex_stamp(grid, left, top, rows) {
    rows.forEach((row, rowIndex) => {
      Array.from(row).forEach((pixel, columnIndex) => {
        if (pixel === '.') return;
        const horizontal = left + columnIndex;
        const vertical = top + rowIndex;
        if (horizontal < 0 || horizontal >= grid[0].length || vertical < 0 || vertical >= 48) {
          throw new Error('CODEX pixel outside sprite grid');
        }
        grid[vertical][horizontal] = pixel;
      });
    });
  }

  function codex_compile(rows, width, palette) {
    if (rows.length !== 48 || rows.some(row => row.length !== width)) {
      throw new Error('CODEX sprite must be ' + width + 'x48');
    }
    const runs = [];
    rows.forEach((row, vertical) => {
      let horizontal = 0;
      while (horizontal < width) {
        const pixel = row[horizontal];
        const start = horizontal++;
        while (horizontal < width && row[horizontal] === pixel) horizontal++;
        if (pixel === '.') continue;
        if (!palette[pixel]) throw new Error('Unknown CODEX palette entry: ' + pixel);
        runs.push([palette[pixel], start, vertical, horizontal - start]);
      }
    });
    return runs;
  }

  function codex_paint(runs) {
    for (const [color, horizontal, vertical, length] of runs) {
      ctx.fillStyle = color;
      ctx.fillRect(horizontal, vertical, length, 1);
    }
  }

  const codex_boots = [
    [
      '.....####....####',
      '.....#AA#....#az#',
      '.....#Aa#....#az#',
      '.....#aa#....#zz#',
      '.....#az#....#zz#',
      '.....####....####',
      '.....#kk#....#kk#',
      '.....#zk#....#kk#',
      '.....#zk#....#kk#',
      '.....#zk###..#kk###',
      '....#zkkkk#..#kkkk#',
      '....#######..######'
    ],
    [
      '......####..####',
      '.....#AAa#..#az#',
      '....#AAa#....#az#',
      '...#AAa#......#zz#',
      '..#Aaz#........#zz#',
      '.#####..........####',
      '.#zk#............#kk#',
      '.#zk#.............#kk#',
      '.#kk###............#kk#',
      '.#kkkk#............#kk###',
      '.######............#kkkk#',
      '...................######'
    ],
    [
      '.......####.####',
      '.......#Aa#.#az#',
      '........#Aa##zz#',
      '.........#Aa#z#',
      '.........#AAa#',
      '........#AAa#',
      '.......#zk###',
      '.......#zk#kk#',
      '........###kk#',
      '..........#kk###',
      '..........#kkkk#',
      '..........######'
    ],
    [
      '......####..####',
      '.....#azz#..#AA#',
      '....#azz#....#Aa#',
      '...#azz#......#Aa#',
      '..#azz#........#Aa#',
      '.#####..........####',
      '.#kk#............#zk#',
      '.#kk#.............#zk#',
      '.#kk###............#zk#',
      '.#kkkk#............#zk###',
      '.######............#kkkk#',
      '...................######'
    ],
    [
      '.......####.####',
      '.......#az#.#AA#',
      '........#az##Aa#',
      '.........#az#A#',
      '.........#aAA#',
      '........#aAA#',
      '.......#kk###',
      '.......#kk#zk#',
      '........###zk#',
      '..........#zk###',
      '..........#kkkk#',
      '..........######'
    ],
    [
      '.....#####..#####',
      '....#AAAa#..#aazz#',
      '...#AAAa#....#azz#',
      '..#AAa##......#azz#',
      '..#aa#.........#zz#',
      '..####.........####',
      '..#zk###.....###kk#',
      '..#kkkk#.....#kkkk#',
      '..######.....######',
      '........................',
      '........................',
      '........................'
    ]
  ];

  const codex_skinny = [
    ['......#y#.....#y#', '......#y#.....#y#', '......#w#.....#w#', '......#r#.....#r#', '......#b#.....#b#', '......#w#.....#w#', '.....####....####', '....#Wkk##..#Wkk##', '....#kkkk#..#kkkk#', '....######..######'],
    ['......#y#....#y#', '.....#y#......#y#', '....#w#........#w#', '...#r#..........#r#', '..#b#............#b#', '.#w#..............#w#', '.####..............####', '#Wkk##............#Wkk##', '#kkkk#............#kkkk#', '######............######'],
    ['.......#y#.#y#', '........#y#y#', '.........#w#', '........#r#', '.......#b#', '......#w#', '......####', '......#Wkk##', '.......#kkkk#', '.......######'],
    ['......#y#....#y#', '.....#y#......#y#', '....#W#........#w#', '...#e#..........#r#', '..#n#............#b#', '.#W#..............#w#', '.####..............####', '#kkk##............#Wkk##', '#kkkk#............#kkkk#', '######............######'],
    ['.......#y#.#y#', '........#y#y#', '.........#W#', '........#e#', '.......#n#', '......#W#', '......####', '......#kkk##', '.......#kkkk#', '.......######'],
    ['.....#y#.....#y#', '....#y#.......#y#', '...#w#.........#w#', '..#r#...........#r#', '.#b#.............#b#', '.####...........####', '#Wkk##.........#Wkk##', '#kkkk#.........#kkkk#', '######.........######', '........................']
  ];

  const codex_paws = [
    ['......####...####', '......#Aa#...#az#', '......#Aa#...#az#', '......#Aa#...#az#', '......#Aa#...#az#', '.....#AAa#...#azz#', '...##wWW##..##WWW##', '..#wwwwwW#.#wwwwWW#', '..#ww#wwW#.#ww#WWW#', '..########.########'],
    ['......####...####', '.....#AAa#....#az#', '....#AAa#......#az#', '...#AAa#........#az#', '..#AAa#..........#az#', '.#AAa#............#azz#', '.####..............####', '#wwWW##...........#WWW##', '#ww#wwW#.........#ww#WWW#', '########.........########'],
    ['.......####.####', '........#Aa##az#', '.........#AAaz#', '........#AAaz#', '.......#AAa##', '......#AAa#', '......#####', '.....#wwWW##', '.....#ww#wwW#', '.....########'],
    ['......####...####', '.....#azz#....#Aa#', '....#azz#......#Aa#', '...#azz#........#Aa#', '..#azz#..........#Aa#', '.#azz#............#AAa#', '.####..............####', '#WWW###...........#wwWW##', '#ww#WWW#.........#ww#wwWW#', '########.........########'],
    ['.......####.####', '........#az##Aa#', '.........#azAA#', '........#azAA#', '.......#azA##', '......#azz#', '......#####', '.....#WWW###', '.....#ww#WWW#', '.....########'],
    ['.....#####...#####', '....#AAAa#...#aazz#', '...#AAAa#.....#azz#', '..#AAa##.......#azz#', '.#AAa#..........#azz#', '.#####..........#####', '#wwWW##........#WWW##', '#ww#wwW#......#ww#WWW#', '########......########', '........................']
  ];

  const codex_birdFeet = [
    ['.......#o#...#o#', '.......#o#...#o#', '.......#O#...#o#', '.......#O#...#o#', '.......#o#...#o#', '......#Oo#...#ou#', '.....#OOo#..#oou#', '...##OOoo###OOou###', '..#OOOOoo#.#OOOouu#', '..########.########'],
    ['.......#o#...#o#', '......#O#.....#o#', '.....#O#.......#o#', '....#O#.........#o#', '...#O#...........#o#', '..#Oo#............#ou#', '.#OOo#.............#ou#', '#OOoo###...........#Oou###', '#OOOOoo#...........#OOouu#', '########...........#######'],
    ['........#o#.#o#', '.........#O#o#', '..........#o#', '.........#O#', '........#O#', '.......#Oo#', '......#OOo#', '.....#OOoo###', '.....#OOOOoo#', '.....########'],
    ['.......#o#...#o#', '......#o#.....#O#', '.....#o#.......#O#', '....#o#.........#O#', '...#o#...........#O#', '..#ou#............#Oo#', '.#oou#.............#Oo#', '#Oouu###...........#OOo###', '#OOOouu#...........#OOOOoo#', '########...........#######'],
    ['........#o#.#o#', '.........#o#O#', '..........#o#', '.........#o#', '........#o#', '.......#ou#', '......#oou#', '.....#Oouu###', '.....#OOOouu#', '.....########'],
    ['......#o#....#o#', '.....#O#......#o#', '....#O#........#o#', '...#Oo#.........#ou#', '..#OOo#..........#ou#', '.#OOoo###......###Oou#', '.#OOOOoo#......#OOouu#', '.########......#######', '........................', '........................']
  ];

  const codex_heroes = {
    batman: {
      palette: {}, legs: codex_boots, legTop: 36,
      parts: [
        [3, 19, ['..........####', '........##zkz#', '.......#zzkkk#', '......#zzkkkk#', '.....#zzkkkkk#', '....#zzkkkkkk#', '...#zzkkkkkkk#', '..#zzkkkkkkkk#', '..#zkkkkkkkkk#', '.#zzkkkkkkkkk#', '.#zkkkkkkkkkk#', '#zzkkkkkkkkkk#', '#zkkkkkkkkkkk#', '#kkkkkkkkkkkk#', '###kkk###kkk##', '..#kk#..#kk#', '...##....##']],
        [9, 19, ['....###########', '..##AAaaaaazz##', '.#AAAaaaaaazzz#', '#AAaaaaaaaazzz#', '#Aa##yyyy##azz#', '#Aa#y#yy#y#azz#', '#Aa#y####y#azz#', '#Aa#yy##yy#azz#', '#Aa##yyyy##azz#', '#az#aaaaaazz#z#', '#kk#aaaaaazz#k#', '#zk#aaaaaazz#k#', '#zk#aaaazzaz#k#', '####qqyqqyqq###', '...#yYyyYyyY#', '...#aaazzzzz#', '...##########']],
        [12, 1, ['.#...........#', '.##.........##', '.#z#.......#z#', '.#zz#######zz#', '.#zzzzzzzzzzz#', '.#zAAAAzzzzzz#', '.#zzzzzzzzzzz#', '.#zzzzzzzzzzz#', '.#zwww#zwwwzz#', '.#zz##zzz##zz#', '.#zzzz#zzzzzz#', '..#zzsSssszz#', '..#zSSSssssz#', '..#zSS#sss#z#', '...#SSS###s#', '...#SSSssss#', '....#ssss##', '.....#####']]
      ]
    },
    superman: {
      palette: { a: '#287dc7', A: '#66bcef', z: '#234576' },
      legPalette: { k: '#d52e42', z: '#ff6460' }, legs: codex_boots, legTop: 36,
      parts: [
        [2, 17, ['...........####', '.........##Rre#', '........#RRrre#', '.......#RRrrre#', '......#RRrrrre#', '.....#RRrrrrre#', '....#RRrrrrrre#', '...#RRrrrrrrre#', '..#RRrrrrrrrre#', '..#Rrrrrrrrree#', '.#RRrrrrrrrree#', '.#Rrrrrrrrreee#', '#RRrrrrrrreeee#', '#Rrrrrrrreeeee#', '#rrrrrrreeeeee#', '#rrrrrreeeeeee#', '#rrrrreeeeeeee#', '#rrrreeeeeeeee#', '#rrreeeeeeeeee#', '#rreeeeeeeeeee#', '#reeeeeeeeeeee#', '###############']],
        [8, 19, ['....###########', '..##BBbbbbbbnn##', '.#BBBbbbbbbbbnn#', '#BBbb########bn#', '#Bbb#rYYYYYYr#b#', '#Bbb#rYrYYYYr#b#', '#Bbb#rYYrrrYr#b#', '#Bbb#rYYYYrrr#b#', '#Bbbn#rrYYYr#bn#', '#Bbnnb#rrrr#bbn#', '#Bbnnbb####bbbn#', '#S#nnbbbbbbbbn#S#', '#S#nnnbbbbbbnn#s#', '###nnnyyyyyynn###', '...#rrrYrrrre#', '...#rbbbbbnne#', '...###########']],
        [12, 2, ['....#########', '..##kkkkkkkkk#', '.#kzzkkkkkkkkk#', '#kzkzzkkkkkkkk#', '#kzzkkkSSSSSkk#', '#kkkkSSSSSSSsk#', '#kkkSSSSS#SSsk#', '#kk#SSSSSS#Sss#', '#kkSS#SSSSSSss#', '.#kSSS##SS##ss#', '.#SSSSw#SSw#ss#', '..#SSSSSSSSSSs#', '..#SSSSSSSdsSs#', '...#SSSS#SSSs#', '...#SSSSS##ss#', '....#SSSSSSs#', '.....#sssss#', '......#####']]
      ]
    },
    spongebob: {
      palette: {}, legs: codex_skinny, legTop: 38,
      parts: [
        [4, 26, ['.###...................###', '#Yy#...................#Yy#', '.#y#...................#y#', '.#y#...................#y#', '.#y#...................#y#', '.#y#...................#y#', '.#y#...................#y#', '##y##.................##y##', '#YYY#.................#YYY#', '.###...................###']],
        [6, 7, ['.#######.########.#####', '#YYyyyyy#YYyyyyyy#YYyyy#', '#YYyyyyyyyyyyyyyyyyyyq#', '#Yyqqyyyyyyyyyyyyyqqyq#', '#YqYqyy#y#y#yy#y#y#yyq#', '#Yyyyyyy###yyyy###yyyq#', '#Yyyyy##www####www##yyq#', '#Yyyy#wwwwww##wwwwww#yq#', '#Yyyy#wwBbww##wwBbww#yq#', '#Yyyy#wwb#ww##wwb#ww#yq#', '#Yyyy#wwBwww##wwBwww#yq#', '#Yyyyy#wwww#yy#wwww#yyq#', '#Yyyyyy####yYYy####yyyq#', '#Yyyyyyyyyy#YYy#yyyyyyq#', '#Yyiiiyyyyy#Yyy#yiiiyyq#', '#Yyiuiyyyyyy###yyiuiyq#', '#Yyyyy#yyyyyyyyyy#yyyyq#', '#Yyyyyy##########yyyyyq#', '#Yyyyyyy#w#w#yyyyyyyyyq#', '#Yyqqyyy#w#w#yyyyyqqyyq#', '#YqYqyyyy###yyyyyyqYqyq#', '#Yyyyyyyyyyyyyyyyyyyyyq#', '.######################', '#wwwwwwww#rr#wwwwwwwww#', '#wwwwwww#wrrew#wwwwwww#', '##########rr###########', '#cCcc#ccc#rr#ccc#ccCc#', '#cCcccccc#re#ccccccCc#', '#cCccccccc##cccccccCc#', '#cfccccccccccccccccfc#', '.##########.##########']]
      ]
    },
    aang: {
      palette: { a: '#ee882f', A: '#ffbb61', z: '#ac4c29', k: '#71432c' },
      legPalette: { z: '#d79b55' }, legs: codex_boots, legTop: 36,
      parts: [
        [31, 3, ['.##', '#Cc#', '#Cc#', '#Cc#', '#Cc#', '#Cc#', '#Cc#', '#Cc#', '#Cc#', '#Cc#', '#Cc#', '#Cc#', '#Cc#', '#Cc#', '#Cc#', '#Cc#', '#Cc#', '#Cc#', '#Cc#', '#Cc#', '#Cc#', '#Cc#', '#Cc#', '#Cc#', '#Cc#', '#Cc#', '#Cc#', '#Cc#', '#Cc#', '#Cc#', '#Cc#', '#Cc#', '#Cc#', '#Cc#', '#Cc#', '#Cc#', '#Cc#', '#Cc#', '#Cc#', '.##']],
        [8, 20, ['....###########', '..##OOoyYYyyyyq#', '.#OOOoyYYYyyyyq#', '#OOOoyYYYyyyyyq#', '#OOoyYYYyyyyyyq#', '#OoyYYYyyyyyyyq#', '#OoyYYYyyyyyyyq#', '#OoyYYYyyyyyyyq#', '#OoyYYYyyyyyyq#', '#S#oyYYYyyyyyq###', '#S#ooyYYYyyyyq#SS#', '###oooyYYYyyyq#SS#', '..#OOooyYYYyyq####', '..#OOOooyYYyyq#', '..#OOOoooyyyyq#', '..#############']],
        [11, 3, ['.....########', '...##SSSSSSss##', '..#SSSSSBBSSSss#', '.#SSSSSSBBSSSSss#', '#SSSSSSSBBSSSSSss#', '#SSSSSSSBBSSSSSss#', '#SSSSSBBBBBBSSSss#', '#SSSSSSBBBBSSSSss#', '#SSSSSSSBBSSSSSss#', '#SSS##SSSSSS##Sss#', '#SSwwwwSSSSwwwwss#', '#SSwj#wSSSSwj#wss#', '#SSwwwwSSSSwwwwss#', '.#SSSSSSSdSSSSss#', '.#SSSSSSSSSSSSss#', '..#SSSSS###SSss#', '...#SSSSSSSSss#', '....##SSSSss##', '......######']],
        [27, 29, ['####', '#SSs###', '#SSsCc#', '#######']]
      ]
    },

  };

  const codex_wheels = [
    ['.......######', '.....##YYOOoo##', '....#YO#....#oo#', '...#YO#..#...#ou#', '..#YO#...#....#ou#', '..#YO#...#...##ou#', '..#YO####o###OOu#', '..#YO#..#O#...#ou#', '..#YO#.#..#...#ou#', '...#YO#....#.#ou#', '....#YOOooooou#', '.....##########'],
    ['.......######', '.....##YOOOoo##', '....#YO#..#.#oo#', '...#YO#...#..#ou#', '..#YO#.#..#...#ou#', '..#YO#..##...##ou#', '..#YO#...o###OOu#', '..#YO####O#...#ou#', '..#YO#...#.#..#ou#', '...#YO#..#..##ou#', '....#YOOooooou#', '.....##########']
  ];

  function codex_buildHero(id, definition) {
    const palette = Object.assign({}, codex_common, definition.palette);
    const legPalette = Object.assign({}, palette, definition.legPalette);
    const frames = [];
    for (let pose = 0; pose < 6; pose++) {
      const grid = codex_grid(36);
      const rise = pose === 2 || pose === 4 ? 1 : 0;
      for (const [left, top, rows] of definition.parts) codex_stamp(grid, left, top + rise, rows);
      const legs = codex_grid(36);
      codex_stamp(legs, definition.legLeft || 5, definition.legTop, definition.legs[pose]);
      frames.push([
        codex_compile(grid.map(row => row.join('')), 36, palette),
        codex_compile(legs.map(row => row.join('')), 36, legPalette)
      ]);
    }
    const wheels = id === 'roadrunner' ? codex_wheels.map(rows => {
      const grid = codex_grid(36);
      codex_stamp(grid, 11, 36, rows);
      return codex_compile(grid.map(row => row.join('')), 36, palette);
    }) : null;
    return function codex_drawHero(t = 0, air = false, speed = 0) {
      const phase = ((Math.floor(t * 2 / Math.PI) % 4) + 4) % 4;
      const pose = air ? 5 : Math.abs(speed) < 0.35 ? 0 : phase + 1;
      ctx.save();
      try {
        ctx.imageSmoothingEnabled = false;
        codex_paint(frames[pose][0]);
        codex_paint(wheels && !air && Math.abs(speed) > 8 ? wheels[phase % 2] : frames[pose][1]);
      } finally {
        ctx.restore();
      }
    };
  }

  const codex_villains = {
    batman: {
      glow: [8, 29, '#c783ff'],
      parts: [
        [12, 3, ['..........####', '.......###GGg#', '.....##GGGGggg#', '....#GGGGGgggg#', '...#GGGgggggg#', '..#GGGggggggg#', '..#gggwwwwwwg#', '.#gwwwwwwwwww#', '.#wwwwwwwwwwW#', '.#ww##www##wW#', '#wwwwg#wwg#wW#', '#wwwwwwwwwwwW#', '#wwwdwwwwwwwW#', '.#wr########W#', '.#wrwwwwwwwrW#', '..#wrrrrrrrrW#', '...#wwwwwwwW#', '....##wwwW##', '......####']],
        [13, 22, ['....############', '...#PPpp#gyg#ppv#', '..#PPppp#yoy#ppvv#', '.#PPpppp#OOo#ppvv#', '#PPppppp#OOo#ppvv#', '#Ppppppp#OOo#ppvv#', '#Ppp#ppp#yOo#ppvv#', '#Ppp#ppp#OOo#ppvv#', '#Ppp#ppp#yOo#ppvv#', '#Ppp#ppp#OOo#ppvv#', '####pppp#yOo#ppvv#', '...#pppp#OOo#ppvv#', '...#pppp#OOo#ppvv#', '...#ppppp##ppppvv#', '...#pppppv#ppppvv#', '...#ppppvv#pppvvv#', '...#pppvv#.#ppvvv#', '...#pppvv#.#ppvvv#', '...#pppvv#.#ppvvv#', '..#kkkkkk#.#kkkkkk#', '.#zzkkkkk#.#zkkkkkk#', '.#########.#########']],
        [5, 25, ['.####', '#wwW#', '#wwW#####', '.#wwWPPpv#', '..#######']]
      ]
    },
    superman: {
      glow: [8, 28, '#8eff63'],
      parts: [
        [20, 4, ['....#######', '..##SSSSsss##', '.#SSSSSSSSsss#', '#SSSSSSSSSSsss#', '#SSSSSSSSSSsss#', '#SSSSSSSSSSsss#', '#SSSSSSSSSSsss#', '#SS###SS###sss#', '#SSw#wSSw#wsss#', '#SSSSSSSSSSsss#', '.#SSSdSSSSsss#', '.#SSSSSSSSsss#', '..#SSS###Sss#', '...#SSSSSss#', '....#######']],
        [12, 18, ['.......############', '....###PPppppppppvv###', '..##GGg#PPppppppv#gggg##', '.#GGGGgg#ppppppv#gggggh#', '#GGGGGggg########ggggghh#', '#GGGGGgggGGGGGGgggggghh#', '#GGGgggggGGGGGGgggggghh#', '#GGg##gggGGGGGGggg##ghh#', '#GGg#.#ggGGGGGGggg#.#hh#', '#GGg#.#ggGGGGGGggg#.#hh#', '#####.#gggGGGGgggg#.####', '......#ggggGGggggg#', '......#ppppppppppv#', '......#PPpppppppvv#', '......#GGggg#GGggg#', '......#GGggg#GGggg#', '......#GGggg#GGggg#', '......#GGggg#GGggg#', '......#GGggg#GGggg#', '......#GGggg#GGggg#', '......#GGggg#GGggg#', '.....#GGGggg#GGGggg#', '....#GGGGggg#GGGGggg#', '....########.########']],
        [4, 23, ['..####', '.#GTg#', '#GTGg#', '#GgGg#', '.#Gg#', '.#GGg###', '..#GGggg#', '...######']]
      ]
    },
    spongebob: {
      palette: { g: '#568e52', G: '#8fbc65', h: '#31573f' }, glow: [10, 31, '#f77249'],
      parts: [
        [17, 3, ['##..............##', '#g#............#g#', '#g#............#g#', '.#g#..........#g#', '.#g#..........#g#', '..#g#........#g#', '..#g#........#g#', '...#g#......#g#', '...#g#......#g#', '....##########']],
        [15, 12, ['......######', '....##GGGggg##', '...#GGGGGggggh#', '..#GGGGGGgggggh#', '.#GGGGGGGggggggh#', '.#GGG########ggh#', '#GGGG#YYYYYY#gggh#', '#GGG#YYYYYYYY#gggh#', '#GGG#YYYrrYYY#gggh#', '#GGG#YYYr#YYY#gggh#', '#GGG#YYYrrYYY#gggh#', '#GGGG#YYYYYY#gggh#', '#GGGGG######ggggh#', '#GGGGGGGGgggggggh#', '#GGG#GGGGgggg#gh#', '#GGGG########ggh#', '#GGGG#wwwwww#ggh#', '.#GGGG######gggh#', '.#GGGGGGGgggggh#', '..#GGGGGGggggh#', '...#GGGGggggh#', '....#########', '....#g#...#g#', '....#g#...#g#', '...#g#.....#g#', '..#gg#.....#gg#', '..####.....####']],
        [8, 27, ['.####', '#ggg#', '.#gg######', '..#ggggggg#', '...########']]
      ]
    },
    aang: {
      glow: [9, 29, '#6acbff'],
      parts: [
        [20, 1, ['......##', '.....#yk#', '....#kykk#', '...#kkkkkk#', '...#kkkkkk#', '..#kkkzzkkk#', '..#kkkkkkkk#', '.#kkkkkkkkkk#', '.#kkSSSSSSkk#', '#kkSSSSSSSskk#', '#kkSSSSSSSskk#', '#kkS##SS##skk#', '#kkSy#SSy#skk#', '#kkSSSSSSSskk#', '#kkSSSdSSSskk#', '#kkSSSSSSSskk#', '#kkSSSrrSSskk#', '.#kkSSSSSskk#', '..#kkSSSskk#', '...########']],
        [16, 21, ['......########', '....##eeeyyeee##', '...#RRrreyyerrre#', '..#RRrreeeyerrree#', '.#RRrreeeeeeerrree#', '#RRrreeeeeeeeerrre#', '#Rrre##eeeeee##rre#', '#Rre#.#eeeeee#.#re#', '####..#yyyyyy#..###', '......#rrrree#', '.....#rrrrrree#', '.....#rrrrrree#', '....#rrrrrrreee#', '....#rrrrrrreee#', '...#rrrrrrrreeee#', '...#rrrrrrrreeee#', '..#rrrrrrrrreeeee#', '..#rrrrrrrrreeeee#', '.#rrrrrrrrrreeeeee#', '.#rrrrrrrrrreeeeee#', '.#################', '...#kkkk#..#kkkk#', '..#zkkkk#..#zkkkk#', '..#######..#######']],
        [5, 24, ['..##', '.#Bb#', '#Bwwb#', '.#Bb#', '..#S#######', '..#SSSRrrre#', '...########']]
      ]
    },

  };

  function codex_glow(horizontal, vertical, color, firing) {
    const charge = Math.max(0, Math.min(1, Number(firing) || 0));
    if (!charge) return;
    ctx.save();
    try {
      ctx.fillStyle = color;
      ctx.globalAlpha *= 0.14 + charge * 0.24;
      ctx.beginPath();
      ctx.arc(horizontal, vertical, 2 + charge * 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = Math.min(1, ctx.globalAlpha * 2.6);
      ctx.beginPath();
      ctx.arc(horizontal, vertical, 1 + charge * 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff7d5';
      ctx.fillRect(horizontal - 1, vertical - 1, 2, 2);
      if (charge > 0.65) {
        ctx.fillRect(horizontal - 5, vertical, 2, 1);
        ctx.fillRect(horizontal + 4, vertical, 2, 1);
        ctx.fillRect(horizontal, vertical - 5, 1, 2);
        ctx.fillRect(horizontal, vertical + 4, 1, 2);
      }
    } finally {
      ctx.restore();
    }
  }

  function codex_buildVillain(definition) {
    const palette = Object.assign({}, codex_common, definition.palette);
    const frames = [0, 1].map(bob => {
      const grid = codex_grid(48);
      for (const [left, top, rows] of definition.parts) codex_stamp(grid, left, top + bob, rows);
      return codex_compile(grid.map(row => row.join('')), 48, palette);
    });
    return function codex_drawVillain(t = 0, firing = 0) {
      const bob = Math.sin(t * 3) > 0 ? 1 : 0;
      ctx.save();
      try {
        ctx.imageSmoothingEnabled = false;
        codex_paint(frames[bob]);
        const [horizontal, vertical, color] = definition.glow;
        codex_glow(horizontal, vertical + bob, color, firing);
      } finally {
        ctx.restore();
      }
    };
  }

  const codex_style = { label: 'CODEX', heroes: {}, villains: {} };
  for (const [id, definition] of Object.entries(codex_heroes)) {
    codex_style.heroes[id] = codex_buildHero(id, definition);
  }
  for (const [id, definition] of Object.entries(codex_villains)) {
    codex_style.villains[id] = codex_buildVillain(definition);
  }
  window.ART_STYLES = window.ART_STYLES || {};
  window.ART_STYLES.codex = codex_style;
})();
