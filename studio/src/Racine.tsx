import { Composition } from 'remotion';
import { Fumee } from './compositions/Fumee';
import { TestVille } from './compositions/TestVille';
import { Ep01 } from './episodes/ep01/Ep01';
import { Ep02 } from './episodes/ep02/Ep02';
import { Ep03 } from './episodes/ep03/Ep03';
import { Ep04 } from './episodes/ep04/Ep04';
import { TestBlocs } from './compositions/TestBlocs';
import { TestPerso } from './compositions/TestPerso';
import { TestAnime } from './compositions/TestAnime';
import { TestLion } from './compositions/TestLion';
import { TestDanse } from './compositions/TestDanse';
import { metaEpisode } from './moteur/episode';
const V = { fps: 30, width: 1080, height: 1920 };
export const Racine: React.FC = () => <>
  <Composition id="Fumee" component={Fumee} durationInFrames={30} {...V} />
  <Composition id="TestVille" component={TestVille} durationInFrames={240} {...V} />
  <Composition id="TestBlocs" component={TestBlocs} durationInFrames={120} {...V} />
  <Composition id="TestPerso" component={TestPerso} durationInFrames={480} {...V} />
  <Composition id="TestAnime" component={TestAnime} durationInFrames={360} {...V} />
  <Composition id="TestLion" component={TestLion} durationInFrames={225} {...V} />
  <Composition id="TestDanse" component={TestDanse} durationInFrames={600} {...V} />
  <Composition id="Ep01" component={Ep01} durationInFrames={900} {...V} calculateMetadata={metaEpisode('ep01')} />
  <Composition id="Ep02" component={Ep02} durationInFrames={900} {...V} calculateMetadata={metaEpisode('ep02')} />
  <Composition id="Ep03" component={Ep03} durationInFrames={1170} {...V} calculateMetadata={metaEpisode('ep03')} />
  <Composition id="Ep04" component={Ep04} durationInFrames={1140} {...V} calculateMetadata={metaEpisode('ep04')} />
</>;
