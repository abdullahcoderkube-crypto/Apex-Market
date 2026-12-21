'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('orders');

    const columns = [
      ['jd_shipment_id', { type: Sequelize.STRING, allowNull: true }],
      ['jd_awb', { type: Sequelize.STRING, allowNull: true }],
      ['jd_courier', { type: Sequelize.STRING, allowNull: true }],
      ['jd_label_url', { type: Sequelize.TEXT, allowNull: true }],
    ];

    for (const [name, definition] of columns) {
      if (!table[name]) {
        await queryInterface.addColumn('orders', name, definition);
      }
    }
  },

  async down(queryInterface) {
    const table = await queryInterface.describeTable('orders');

    for (const name of ['jd_label_url', 'jd_courier', 'jd_awb', 'jd_shipment_id']) {
      if (table[name]) {
        await queryInterface.removeColumn('orders', name);
      }
    }
  },
};
