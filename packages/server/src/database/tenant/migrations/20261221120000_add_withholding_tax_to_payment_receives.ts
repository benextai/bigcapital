// The customer may withhold part of the payment as tax and pay it to the
// tax authority. The withheld part settles the invoice like cash does, but
// it is debited to the withholding tax account instead of the deposit one.
exports.up = function (knex) {
  return knex.schema.alterTable('payment_receives', (table) => {
    table.decimal('withholding_tax_amount', 13, 3).defaultTo(0);
    table
      .integer('withholding_tax_account_id')
      .unsigned()
      .nullable()
      .references('id')
      .inTable('accounts');
  });
};

exports.down = function (knex) {
  return knex.schema.alterTable('payment_receives', (table) => {
    table.dropForeign(['withholding_tax_account_id']);
    table.dropColumns('withholding_tax_amount', 'withholding_tax_account_id');
  });
};
