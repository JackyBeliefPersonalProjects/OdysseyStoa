import * as migration_20261128_182449_initial from './20261128_182449_initial';
import * as migration_20261128_185223_coffee_pack from './20261128_185223_coffee_pack';
import * as migration_20261128_191458_branches from './20261128_191458_branches';
import * as migration_20261128_233130_team from './20261128_233130_team';
import * as migration_20261129_041633_matchmaking_themes from './20261129_041633_matchmaking_themes';
import * as migration_20261130_232935_media_alt_optional from './20261130_232935_media_alt_optional';
import * as migration_20261130_235450_site_wording from './20261130_235450_site_wording';
import * as migration_20261201_011139_member_video from './20261201_011139_member_video';
import * as migration_20261205_184114_coming_soon from './20261205_184114_coming_soon';
import * as migration_20261205_204906_drag_order from './20261205_204906_drag_order';

export const migrations = [
  {
    up: migration_20261128_182449_initial.up,
    down: migration_20261128_182449_initial.down,
    name: '20261128_182449_initial',
  },
  {
    up: migration_20261128_185223_coffee_pack.up,
    down: migration_20261128_185223_coffee_pack.down,
    name: '20261128_185223_coffee_pack',
  },
  {
    up: migration_20261128_191458_branches.up,
    down: migration_20261128_191458_branches.down,
    name: '20261128_191458_branches',
  },
  {
    up: migration_20261128_233130_team.up,
    down: migration_20261128_233130_team.down,
    name: '20261128_233130_team',
  },
  {
    up: migration_20261129_041633_matchmaking_themes.up,
    down: migration_20261129_041633_matchmaking_themes.down,
    name: '20261129_041633_matchmaking_themes',
  },
  {
    up: migration_20261130_232935_media_alt_optional.up,
    down: migration_20261130_232935_media_alt_optional.down,
    name: '20261130_232935_media_alt_optional',
  },
  {
    up: migration_20261130_235450_site_wording.up,
    down: migration_20261130_235450_site_wording.down,
    name: '20261130_235450_site_wording',
  },
  {
    up: migration_20261201_011139_member_video.up,
    down: migration_20261201_011139_member_video.down,
    name: '20261201_011139_member_video',
  },
  {
    up: migration_20261205_184114_coming_soon.up,
    down: migration_20261205_184114_coming_soon.down,
    name: '20261205_184114_coming_soon',
  },
  {
    up: migration_20261205_204906_drag_order.up,
    down: migration_20261205_204906_drag_order.down,
    name: '20261205_204906_drag_order'
  },
];
