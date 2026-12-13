const request = require('supertest');
const app = require('../../src/app');
const { Product } = require('../../src/models/product');
const { ProductFactory } = require('../factories');
const BASE_URL = '/api/products';

describe('Product Routes', () => {

  
  /**
   * Utility function to bulk create products
   */
  async function createProducts(count = 1) {
    const products = [];
    for (let i = 0; i < count; i++) {
      const productData = ProductFactory.build();
      const product = await Product.create(productData);
      products.push(product);
    }
    return products;
  }
  
  /**
   * Utility function to get product count
   */
  async function getProductCount() {
    const response = await request(app)
      .get(BASE_URL)
      .expect(200);
    return response.body.length;
  }
  
  describe('Basic Endpoints', () => {
    test('should return the index page', async () => {
      const response = await request(app)
        .get('/')
        .expect(200);
      
      expect(response.text).toContain('Product Catalog Administration');
    });
    
    test('should be healthy', async () => {
      const response = await request(app)
        .get(`${BASE_URL}/health`)
        .expect(200);
      
      expect(response.body.message).toBe('OK');
    });
  });

  
  
  describe('CREATE Product', () => {
    test('should create a new product', async () => {
      const testProduct = ProductFactory.build();

      
      const response = await request(app)
        .post(BASE_URL)
        .send(testProduct)
        .expect(201);
      
      // Make sure location header is set
      expect(response.headers.location).toBeDefined();
      
      // Check the data is correct
      const newProduct = response.body;
      expect(newProduct.name).toBe(testProduct.name);
      expect(newProduct.description).toBe(testProduct.description);
      expect(newProduct.price).toBe(testProduct.price);
      expect(newProduct.available).toBe(testProduct.available);
      expect(newProduct.category).toBe(testProduct.category);
      
      
      
      
    });
    
    test('should not create a product without a name', async () => {
      const productData = ProductFactory.build();
      delete productData.name;
      

      
      const response = await request(app)
        .post(BASE_URL)
        .send(productData)
        .expect(400);
      
      expect(response.body.error).toBe('Validation Error');
    });
    
    test('should not create a product with no Content-Type', async () => {
      await request(app)
        .post(BASE_URL)
        .send('bad data')
        .expect(415);
    });
    
    test('should not create a product with wrong Content-Type', async () => {
      await request(app)
        .post(BASE_URL)
        .set('Content-Type', 'text/plain')
        .send('some plain text data')
        .expect(415);
    });

    test('should proceed if content type is correct but has extra parameters', async () => {
      const productData = ProductFactory.build();
      const response = await request(app)
        .post(BASE_URL)
        .set('Content-Type', 'application/json; charset=utf-8')
        .send(productData);

      // We expect a 201, not a 415, because the base type is correct.
      expect(response.status).toBe(201);
    });
  });


  // ADD TEST HERE
  
  
});
describe('Catalog API', () => {
  let hat;
  beforeEach(async () => {
    hat = await Product.create({ ...ProductFactory.build(), name: 'Hat', category: 'CLOTHS', available: false });
    await Product.create({ ...ProductFactory.build(), name: 'Hammer', category: 'TOOLS', available: true });
  });

  test('read by ID', async () => {
    await request(app).get(BASE_URL + '/' + hat.id).expect(200).expect(hat.serialize());
  });
  test('update persists after a new request', async () => {
    const url = BASE_URL + '/' + hat.id;
    const updated = { ...hat.serialize(), price: 42 };
    await request(app).put(url).send(updated).expect(200);
    await request(app).get(url).expect(200).expect(updated);
  });
  test('delete removes the resource', async () => {
    const url = BASE_URL + '/' + hat.id;
    await request(app).delete(url).expect(204);
    await request(app).get(url).expect(404);
  });
  test('list all', async () => {
    const result = await request(app).get(BASE_URL).expect(200);
    expect(result.body.map(p => p.name)).toEqual(['Hat', 'Hammer']);
  });
  test.each([['name', 'Hat'], ['category', 'CLOTHS'], ['available', 'false']])(
    'list by %s', async (key, value) => {
      await request(app).get(BASE_URL).query({ [key]: value }).expect(200).expect([hat.serialize()]);
    });
});
