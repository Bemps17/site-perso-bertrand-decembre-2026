import * as migration_20261223_233151_depart from './20261223_233151_depart';
import * as migration_20261224_133513_double_authentification from './20261224_133513_double_authentification';
import * as migration_20261224_134250_blog from './20261224_134250_blog';

export const migrations = [
  {
    up: migration_20261223_233151_depart.up,
    down: migration_20261223_233151_depart.down,
    name: '20261223_233151_depart',
  },
  {
    up: migration_20261224_133513_double_authentification.up,
    down: migration_20261224_133513_double_authentification.down,
    name: '20261224_133513_double_authentification',
  },
  {
    up: migration_20261224_134250_blog.up,
    down: migration_20261224_134250_blog.down,
    name: '20261224_134250_blog'
  },
];
