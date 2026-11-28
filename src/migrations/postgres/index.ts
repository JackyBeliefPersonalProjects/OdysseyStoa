import * as migration_20261128_182449_initial from './20261128_182449_initial';
import * as migration_20261128_185223_coffee_pack from './20261128_185223_coffee_pack';
import * as migration_20261128_191458_branches from './20261128_191458_branches';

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
    name: '20261128_191458_branches'
  },
];
