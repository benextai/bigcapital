const COLUMNS = [
  'bank_account_holder_name',
  'bank_name',
  'bank_account_number',
  'bank_branch',
  'bank_code', // IFSC / SWIFT / routing code
];

exports.up = function (knex) {
  return knex.schema.alterTable('contacts', (table) => {
    COLUMNS.forEach((c) => table.string(c).nullable());
  });
};

exports.down = function (knex) {
  return knex.schema.alterTable('contacts', (table) => {
    table.dropColumns(...COLUMNS);
  });
};
