import * as migration_20261128_182446_initial from './20261128_182446_initial';
import * as migration_20261128_185221_coffee_pack from './20261128_185221_coffee_pack';
import * as migration_20261128_191455_branches from './20261128_191455_branches';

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
    name: '20261128_191455_branches'
  },
];
