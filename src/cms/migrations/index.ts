import * as migration_20261223_232148_depart from './20261223_232148_depart';

export const migrations = [
  {
    up: migration_20261223_232148_depart.up,
    down: migration_20261223_232148_depart.down,
    name: '20261223_232148_depart'
  },
];
