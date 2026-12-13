const { Given } = require('@cucumber/cucumber');
const axios = require('axios');

Given('the following products', async function (dataTable) {
  const base = new URL(this.parameters.baseUrl);
  if (base.hostname !== '127.0.0.1' || base.port !== '48964') {
    throw new Error('Use the isolated local course server');
  }
  const url = new URL('/api/products', base).href;
  const {data} = await axios.get(url);
  for (const product of data) await axios.delete(url + '/' + product.id);
  for (const row of dataTable.hashes()) {
    await axios.post(url, {...row, price: Number(row.price), available: row.available === 'True'});
  }
});
