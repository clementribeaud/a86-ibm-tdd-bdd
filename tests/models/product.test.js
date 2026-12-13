const { Product, Category } = require('../../src/models/product');
const { sequelize } = require('../../src/database/connection');
const { ProductFactory } = require('../factories');

describe('Product Model', () => {


  
  describe('Product Creation', () => {
    test('should create a product and assert that it exists', () => {
      const productData = {
        name: 'Fedora',
        description: 'A red hat',
        price: 12.50,
        available: true,
        category: Category.CLOTHS
      };
      
      const product = new Product(productData);
      
      expect(product).toBeDefined();
      expect(product.id).toBeNull(); // Not saved yet
      expect(product.name).toBe('Fedora');
      expect(product.description).toBe('A red hat');
      expect(product.available).toBe(true);
      expect(product.price).toBe(12.50);
      expect(product.category).toBe(Category.CLOTHS);
    });
    
    test('should add a product to the database', async () => {
      // Check database is empty
      const products = await Product.findAll();
      expect(products).toEqual([]);
      
      // Create product using factory
      const productData = ProductFactory.build();
      delete productData.id; // Remove ID so database assigns one
      
      const product = await Product.create(productData);
      
      // Assert that it was assigned an id and shows up in the database
      expect(product.id).toBeDefined();
      
      const allProducts = await Product.findAll();
      expect(allProducts.length).toBe(1);
      
      // Check that it matches the original product
      const newProduct = allProducts[0];
      expect(newProduct.name).toBe(productData.name);
      expect(newProduct.description).toBe(productData.description);
      expect(parseFloat(newProduct.price)).toBe(productData.price);
      expect(newProduct.available).toBe(productData.available);
      expect(newProduct.category).toBe(productData.category);
    });
  });
  
  //
  // ADD YOUR TEST CASES HERE
  //

  
  
});
describe('Persisted catalog', () => {
  let hat;
  beforeEach(async () => {
    hat = await Product.create(ProductFactory.build()).then(item =>
      item.update({ name: 'Hat', category: Category.CLOTHS, available: false }));
    await Product.create({ ...ProductFactory.build(), name: 'Hammer', category: Category.TOOLS, available: true });
  });

  test('read by ID', async () => {
    expect((await Product.findByPk(hat.id)).serialize()).toEqual(hat.serialize());
  });
  test('update a product', async () => {
    await hat.update({ description: 'Blue hat' });
    expect((await hat.reload()).description).toBe('Blue hat');
  });
  test('delete only the selected product', async () => {
    await hat.destroy();
    expect(await Product.findByPk(hat.id)).toBeNull();
    expect(await Product.count()).toBe(1);
  });
  test('list all products', async () => {
    expect((await Product.findAll()).map(p => p.name).sort()).toEqual(['Hammer', 'Hat']);
  });
  test.each([
    ['findByName', 'Hat'],
    ['findByCategory', Category.CLOTHS],
    ['findByAvailability', false]
  ])('%s returns only matching products', async (method, value) => {
    const matches = await Product[method](value);
    expect(matches.map(p => p.id)).toEqual([hat.id]);
  });
});
