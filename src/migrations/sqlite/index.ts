import * as migration_20261128_182446_initial from './20261128_182446_initial';
import * as migration_20261128_185221_coffee_pack from './20261128_185221_coffee_pack';
import * as migration_20261128_191455_branches from './20261128_191455_branches';
import * as migration_20261128_233122_team from './20261128_233122_team';
import * as migration_20261128_235500_rels_cascade from './20261128_235500_rels_cascade';
import * as migration_20261130_232918_media_alt_optional from './20261130_232918_media_alt_optional';
import * as migration_20261130_235446_site_wording from './20261130_235446_site_wording';
import * as migration_20261201_011137_member_video from './20261201_011137_member_video';
import * as migration_20261205_184113_coming_soon from './20261205_184113_coming_soon';
import * as migration_20261205_204905_drag_order from './20261205_204905_drag_order';
import * as migration_20261205_230000_media_refs_set_null from './20261205_230000_media_refs_set_null';

export const migrations = [
  {
    up: migration_20261128_182446_initial.up,
    down: migration_20261128_182446_initial.down,
    name: '20261128_182446_initial',
  },
  {
    up: migration_20261128_185221_coffee_pack.up,
    down: migration_20261128_185221_coffee_pack.down,
    name: '20261128_185221_coffee_pack',
  },
  {
    up: migration_20261128_191455_branches.up,
    down: migration_20261128_191455_branches.down,
    name: '20261128_191455_branches',
  },
  {
    up: migration_20261128_233122_team.up,
    down: migration_20261128_233122_team.down,
    name: '20261128_233122_team',
  },
  {
    up: migration_20261128_235500_rels_cascade.up,
    down: migration_20261128_235500_rels_cascade.down,
    name: '20261128_235500_rels_cascade',
  },
  {
    up: migration_20261130_232918_media_alt_optional.up,
    down: migration_20261130_232918_media_alt_optional.down,
    name: '20261130_232918_media_alt_optional',
  },
  {
    up: migration_20261130_235446_site_wording.up,
    down: migration_20261130_235446_site_wording.down,
    name: '20261130_235446_site_wording',
  },
  {
    up: migration_20261201_011137_member_video.up,
    down: migration_20261201_011137_member_video.down,
    name: '20261201_011137_member_video',
  },
  {
    up: migration_20261205_184113_coming_soon.up,
    down: migration_20261205_184113_coming_soon.down,
    name: '20261205_184113_coming_soon',
  },
  {
    up: migration_20261205_204905_drag_order.up,
    down: migration_20261205_204905_drag_order.down,
    name: '20261205_204905_drag_order',
  },
  {
    up: migration_20261205_230000_media_refs_set_null.up,
    down: migration_20261205_230000_media_refs_set_null.down,
    name: '20261205_230000_media_refs_set_null',
  },
];
