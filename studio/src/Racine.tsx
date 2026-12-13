import { Composition } from 'remotion';
import { Fumee } from './compositions/Fumee';
import { TestVille } from './compositions/TestVille';
import { Ep01 } from './episodes/ep01/Ep01';
import { Ep02 } from './episodes/ep02/Ep02';
import { Ep03 } from './episodes/ep03/Ep03';
import { Ep04 } from './episodes/ep04/Ep04';
import { TestGenres } from './compositions/TestGenres';
import { Ep05 } from './episodes/ep05/Ep05';
import { Ep06 } from './episodes/ep06/Ep06';
import { Ep07 } from './episodes/ep07/Ep07';
import { Ep08 } from './episodes/ep08/Ep08';
import { Ep09 } from './episodes/ep09/Ep09';
import { Ep10 } from './episodes/ep10/Ep10';
import { Ep11 } from './episodes/ep11/Ep11';
import { Ep12 } from './episodes/ep12/Ep12';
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
  <Composition id="Ep05" component={Ep05} durationInFrames={1050} {...V} calculateMetadata={metaEpisode('ep05')} />
  <Composition id="Ep06" component={Ep06} durationInFrames={1030} {...V} calculateMetadata={metaEpisode('ep06')} />
  <Composition id="Ep07" component={Ep07} durationInFrames={1020} {...V} calculateMetadata={metaEpisode('ep07')} />
  <Composition id="Ep08" component={Ep08} durationInFrames={900} {...V} calculateMetadata={metaEpisode('ep08')} />
  <Composition id="Ep09" component={Ep09} durationInFrames={960} {...V} calculateMetadata={metaEpisode('ep09')} />
  <Composition id="Ep10" component={Ep10} durationInFrames={960} {...V} calculateMetadata={metaEpisode('ep10')} />
  <Composition id="Ep11" component={Ep11} durationInFrames={960} {...V} calculateMetadata={metaEpisode('ep11')} />
  <Composition id="Ep12" component={Ep12} durationInFrames={900} {...V} calculateMetadata={metaEpisode('ep12')} />
  <Composition id="TestGenres" component={TestGenres} durationInFrames={360} {...V} />
</>;
