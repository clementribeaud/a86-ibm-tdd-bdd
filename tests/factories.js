const { faker } = require('@faker-js/faker');
const { Product, Category } = require('../src/models/product');

class ProductFactory {
  static build() {
    return {
      name: faker.commerce.productName(),
      description: faker.commerce.productDescription().slice(0, 250),
      price: Number(faker.commerce.price({ min: 1, max: 100 })),
      available: faker.datatype.boolean(),
      category: faker.helpers.arrayElement(Object.values(Category))
    };
  }
  
}

module.exports = { ProductFactory };