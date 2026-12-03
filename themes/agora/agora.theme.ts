// The agora theme. `astryx experimental theme editor` wrote this file once and never changes it again.
// The checked settings live in agora.settings.json and the generated agora.settings.ts;
// change them with `astryx experimental theme editor set agora ...`. Add your own changes below: they win over the settings.
import {defineTheme} from '@astryxdesign/core/theme';
import {agoraSettings} from './agora.settings';

export const agoraTheme = defineTheme({
  extends: agoraSettings,
  name: 'agora',
});
