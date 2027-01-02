import * as migration_20261223_233151_depart from './20261223_233151_depart';
import * as migration_20261224_133513_double_authentification from './20261224_133513_double_authentification';
import * as migration_20261224_134250_blog from './20261224_134250_blog';
import * as migration_20261224_190209_clients from './20261224_190209_clients';
import * as migration_20261224_193417_documents from './20261224_193417_documents';
import * as migration_20261224_202113_espace from './20261224_202113_espace';
import * as migration_20261224_205324_identite from './20261224_205324_identite';
import * as migration_20261224_210000_avis from './20261224_210000_avis';
import * as migration_20261224_220000_pdfs from './20261224_220000_pdfs';
import * as migration_20261224_230000_aide from './20261224_230000_aide';
import * as migration_20261225_000000_appareils from './20261225_000000_appareils';
import * as migration_20261226_142012_journal from './20261226_142012_journal';
import * as migration_20261230_160000_erreurs from './20261230_160000_erreurs';
import * as migration_20270102_180000_besoins from './20270102_180000_besoins';
import * as migration_20270102_210000_besoins_liens from './20270102_210000_besoins_liens';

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
    name: '20261224_134250_blog',
  },
  {
    up: migration_20261224_190209_clients.up,
    down: migration_20261224_190209_clients.down,
    name: '20261224_190209_clients',
  },
  {
    up: migration_20261224_193417_documents.up,
    down: migration_20261224_193417_documents.down,
    name: '20261224_193417_documents',
  },
  {
    up: migration_20261224_202113_espace.up,
    down: migration_20261224_202113_espace.down,
    name: '20261224_202113_espace',
  },
  {
    up: migration_20261224_205324_identite.up,
    down: migration_20261224_205324_identite.down,
    name: '20261224_205324_identite',
  },
  {
    up: migration_20261224_210000_avis.up,
    down: migration_20261224_210000_avis.down,
    name: '20261224_210000_avis',
  },
  {
    up: migration_20261224_220000_pdfs.up,
    down: migration_20261224_220000_pdfs.down,
    name: '20261224_220000_pdfs',
  },
  {
    up: migration_20261224_230000_aide.up,
    down: migration_20261224_230000_aide.down,
    name: '20261224_230000_aide',
  },
  {
    up: migration_20261225_000000_appareils.up,
    down: migration_20261225_000000_appareils.down,
    name: '20261225_000000_appareils',
  },
  {
    up: migration_20261226_142012_journal.up,
    down: migration_20261226_142012_journal.down,
    name: '20261226_142012_journal',
  },
  {
    up: migration_20261230_160000_erreurs.up,
    down: migration_20261230_160000_erreurs.down,
    name: '20261230_160000_erreurs'
  },
  {
    up: migration_20270102_180000_besoins.up,
    down: migration_20270102_180000_besoins.down,
    name: '20270102_180000_besoins'
  },
  {
    up: migration_20270102_210000_besoins_liens.up,
    down: migration_20270102_210000_besoins_liens.down,
    name: '20270102_210000_besoins_liens'
  },
];
