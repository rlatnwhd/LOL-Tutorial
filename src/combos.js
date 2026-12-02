import galio from '../combo/갈리오.mp4?url';
import locke from '../combo/로크.mp4?url';
import aurora from '../combo/오로라.mp4?url';
import hwei1 from '../combo/흐웨이1.mp4?url';
import hwei2 from '../combo/흐웨이2.mp4?url';
import hwei3 from '../combo/흐웨이3.mp4?url';
import hwei4 from '../combo/흐웨이4.mp4?url';
import vex from '../combo/벡스.mp4?url';
import samira from '../combo/사미라.mp4?url';

const combo = (video, sequence) => ({ video, steps: sequence.split(' ') });

export const combos = {
  Galio: [combo(galio, 'E 평 W Q 평')],
  Locke: [combo(locke, 'R QQQ E W 평')],
  Aurora: [combo(aurora, 'R QE Q')],
  Hwei: [
    combo(hwei1, 'WE EW QW R'),
    combo(hwei2, 'WE EQ QQ R'),
    combo(hwei3, 'WE QE EE R'),
    combo(hwei4, 'WE EE QQ R'),
  ],
  Vex: [combo(vex, 'R R W E Q')],
  Samira: [combo(samira, '평 W EQ 평 R')],
};
