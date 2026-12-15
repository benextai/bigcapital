/**
 * Benextai Documents (quotations, purchase orders, invoices, the project board) inside the tenant database.
 *
 * The documents service (erp-docs-generator, `bx-docs`) reads and writes these tables; Bigcapital owns the schema so every
 * organization gets it through the normal tenant migrations. Customers and vendors are not copied: `bx_accounts` is a view over
 * `contacts`, so the documents' customer list IS Bigcapital's. Money records (estimates, invoices, bills) stay in Bigcapital's own
 * tables and are linked through `bx_ledger_links`.
 *
 * Mirrors erp-docs-generator packages/server/migrations (PostgreSQL). Its partial unique indexes become generated columns here.
 * Raw SQL names tables in UPPER_CASE because tenant knex runs objection's upper-case snake mapper (the schema builder calls
 * below are mapped the same way); the documents service writes BX_* in its SQL for the same reason.
 */
const TABLES = [
  'bx_ai_config',
  'bx_ledger_links',
  'bx_project_emails',
  'bx_attachments',
  'bx_doc_versions',
  'bx_documents',
  'bx_projects',
  'bx_settings',
];

exports.up = async function (knex) {
  await knex.schema.alterTable('contacts', (table) => {
    table.string('short_name', 120).nullable();
    table.string('signatory', 200).nullable();
    table.string('signatory_title', 200).nullable();
  });

  await knex.schema.createTable('bx_settings', (table) => {
    table.integer('id').primary();
    table.text('data', 'longtext').notNullable();
    table.string('updated_at', 40).notNullable();
  });

  await knex.schema.createTable('bx_projects', (table) => {
    table.string('id', 80).primary();
    table
      .integer('account_id')
      .unsigned()
      .notNullable()
      .references('id')
      .inTable('contacts')
      .onDelete('RESTRICT');
    table.string('name', 200).notNullable();
    table.tinyint('closed').notNullable().defaultTo(0);
    table
      .string('for_project_id', 80)
      .nullable()
      .references('id')
      .inTable('bx_projects')
      .onDelete('SET NULL');
    table.string('tags', 2000).notNullable().defaultTo('[]');
    table.string('contact_name', 200).notNullable().defaultTo('');
    table.string('contact_email', 320).notNullable().defaultTo('');
    table.string('lane', 80).notNullable().defaultTo('');
    table.string('start_date', 10).notNullable().defaultTo('');
    table.string('end_date', 10).notNullable().defaultTo('');
    table.string('created_at', 40).notNullable();
    table.string('updated_at', 40).notNullable();
    table.unique(['account_id', 'name'], { indexName: 'projects_name_unique' });
  });

  await knex.schema.createTable('bx_documents', (table) => {
    table.string('id', 80).primary();
    table
      .string('project_id', 80)
      .notNullable()
      .references('id')
      .inTable('bx_projects')
      .onDelete('RESTRICT');
    table.string('type', 10).notNullable();
    table.string('status', 20).notNullable();
    table.string('ref', 120).notNullable().defaultTo('');
    table.text('party').notNullable();
    table.text('subject').notNullable();
    table.double('total').notNullable().defaultTo(0);
    table.string('currency', 3).notNullable().defaultTo('');
    table.string('doc_date', 10).notNullable().defaultTo('');
    table.string('due', 10).notNullable().defaultTo('');
    table
      .string('revision_of', 80)
      .nullable()
      .references('id')
      .inTable('bx_documents')
      .onDelete('SET NULL');
    table.integer('latest_version').notNullable().defaultTo(0);
    table.string('snap_hash', 64).notNullable().defaultTo('');
    table.integer('rev').notNullable().defaultTo(1);
    table.string('created_at', 40).notNullable();
    table.string('updated_at', 40).notNullable();
    table.text('data', 'longtext').notNullable();
    table.index(['project_id', 'created_at'], 'documents_project');
    table.index(['type', 'status'], 'documents_type_status');
  });
  // our own numbers are unique per type; a number we received is unique within its project (NULL never collides)
  await knex.raw(`ALTER TABLE BX_DOCUMENTS
    ADD COLUMN REF_OWN VARCHAR(120) GENERATED ALWAYS AS (CASE WHEN ref <> '' AND type IN ('quote', 'po', 'invoice') THEN ref END) STORED,
    ADD COLUMN REF_RECEIVED VARCHAR(120) GENERATED ALWAYS AS (CASE WHEN ref <> '' AND type IN ('rquote', 'rpo', 'rinvoice') THEN ref END) STORED,
    ADD UNIQUE INDEX DOCUMENTS_REF_OWN (TYPE, REF_OWN),
    ADD UNIQUE INDEX DOCUMENTS_REF_RECEIVED (TYPE, PROJECT_ID, REF_RECEIVED),
    ADD CONSTRAINT documents_type_check CHECK (type IN ('quote', 'po', 'invoice', 'rquote', 'rpo', 'rinvoice')),
    ADD CONSTRAINT documents_total_check CHECK (total >= 0),
    ADD CONSTRAINT documents_rev_check CHECK (rev >= 1)`);

  await knex.schema.createTable('bx_doc_versions', (table) => {
    table
      .string('doc_id', 80)
      .notNullable()
      .references('id')
      .inTable('bx_documents')
      .onDelete('CASCADE');
    table.integer('n').notNullable();
    table.string('at', 40).notNullable();
    table.string('kind', 10).notNullable();
    table.string('note', 500).notNullable().defaultTo('');
    table.string('ref', 120).notNullable().defaultTo('');
    table.string('status', 20).notNullable();
    table.double('total').notNullable().defaultTo(0);
    table.string('currency', 3).notNullable().defaultTo('');
    table.string('hash', 64).notNullable();
    table.text('exports').notNullable();
    table.text('data', 'longtext').notNullable();
    table.primary(['doc_id', 'n']);
  });

  await knex.schema.createTable('bx_attachments', (table) => {
    table.string('id', 80).primary();
    table
      .string('doc_id', 80)
      .notNullable()
      .references('id')
      .inTable('bx_documents')
      .onDelete('CASCADE');
    table.string('name', 255).notNullable();
    table.string('mime', 100).notNullable();
    table.integer('size').notNullable();
    table.string('label', 80).notNullable().defaultTo('');
    table.string('sha256', 64).notNullable();
    table.string('object_key', 500).notNullable();
    table.string('created_at', 40).notNullable();
    table.index(['doc_id'], 'attachments_doc');
  });

  await knex.schema.createTable('bx_project_emails', (table) => {
    table.string('id', 80).primary();
    table
      .string('project_id', 80)
      .notNullable()
      .references('id')
      .inTable('bx_projects')
      .onDelete('CASCADE');
    table.string('message_id', 300).notNullable().unique();
    table.string('sender', 320).notNullable();
    table.string('subject', 500).notNullable().defaultTo('');
    table.text('snippet').notNullable();
    table.string('received_at', 40).notNullable();
    table.tinyint('is_read').notNullable().defaultTo(0);
    table.index(['project_id', 'received_at'], 'project_emails_project');
  });

  await knex.schema.createTable('bx_ledger_links', (table) => {
    table.string('kind', 10).notNullable();
    table.string('local_id', 80).notNullable();
    table.integer('remote_id').notNullable();
    table.double('total').notNullable().defaultTo(0);
    table.double('paid').notNullable().defaultTo(0);
    table.string('synced_at', 40).notNullable();
    table.primary(['kind', 'local_id']);
    table.unique(['kind', 'remote_id']);
  });

  await knex.schema.createTable('bx_ai_config', (table) => {
    table.integer('id').primary();
    table.string('provider', 20).notNullable();
    table.string('base_url', 500).notNullable().defaultTo('');
    table.string('model', 200).notNullable().defaultTo('');
    table.string('api_key', 500).notNullable().defaultTo('');
    table.string('updated_at', 40).notNullable();
  });

  // Bigcapital's customers and vendors, in the shape the documents service reads. Writes go through Bigcapital's API.
  await knex.raw(`CREATE VIEW BX_ACCOUNTS AS
    SELECT CAST(id AS CHAR) AS id, contact_service AS side, display_name AS name, LOWER(display_name) AS name_key,
      COALESCE(short_name, '') AS short, COALESCE(code, '') AS code,
      CONCAT_WS(', ', NULLIF(billing_address1, ''), NULLIF(billing_address2, ''), NULLIF(billing_address_city, ''), NULLIF(billing_address_country, '')) AS address,
      COALESCE(email, '') AS email, COALESCE(signatory, '') AS signatory, COALESCE(signatory_title, '') AS signatory_title,
      COALESCE(note, '') AS notes, COALESCE(currency_code, '') AS currency_code,
      DATE_FORMAT(created_at, '%Y-%m-%dT%H:%i:%s.000Z') AS created_at,
      DATE_FORMAT(COALESCE(updated_at, created_at), '%Y-%m-%dT%H:%i:%s.000Z') AS updated_at
    FROM CONTACTS WHERE contact_service IN ('customer', 'vendor')`);
};

exports.down = async function (knex) {
  await knex.raw('DROP VIEW IF EXISTS BX_ACCOUNTS');
  for (const t of TABLES) await knex.schema.dropTableIfExists(t);
  await knex.schema.alterTable('contacts', (table) => {
    table.dropColumn('short_name');
    table.dropColumn('signatory');
    table.dropColumn('signatory_title');
  });
};
