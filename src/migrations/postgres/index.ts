import * as migration_20261128_182449_initial from './20261128_182449_initial';
import * as migration_20261128_185223_coffee_pack from './20261128_185223_coffee_pack';

export const migrations = [
  {
    up: migration_20261128_182449_initial.up,
    down: migration_20261128_182449_initial.down,
    name: '20261128_182449_initial',
  },
  {
    up: migration_20261128_185223_coffee_pack.up,
    down: migration_20261128_185223_coffee_pack.down,
    name: '20261128_185223_coffee_pack'
  },
];
