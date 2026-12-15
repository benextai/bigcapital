/**
 * Benextai Documents: client RFPs (requests for proposal), an optional step before the quotation on a customer project.
 * Mirrors erp-docs-generator packages/server/migrations/009_rfp.sql. An RFP's reference is the client's, so it takes part in
 * neither uniqueness index (REF_OWN / REF_RECEIVED stay NULL for it).
 */
const TYPES = "'quote', 'po', 'invoice', 'rquote', 'rpo', 'rinvoice'";

exports.up = async function (knex) {
  await knex.raw(
    'ALTER TABLE BX_DOCUMENTS DROP CONSTRAINT documents_type_check',
  );
  await knex.raw(
    `ALTER TABLE BX_DOCUMENTS ADD CONSTRAINT documents_type_check CHECK (type IN (${TYPES}, 'rfp'))`,
  );
};

exports.down = async function (knex) {
  await knex.raw("DELETE FROM BX_DOCUMENTS WHERE type = 'rfp'");
  await knex.raw(
    'ALTER TABLE BX_DOCUMENTS DROP CONSTRAINT documents_type_check',
  );
  await knex.raw(
    `ALTER TABLE BX_DOCUMENTS ADD CONSTRAINT documents_type_check CHECK (type IN (${TYPES}))`,
  );
};
