/**
 * Routes Index
 * Central export for all route modules
 */

const authRoutes = require('./authRoutes');
const productRoutes = require('./productRoutes');
const cartRoutes = require('./cartRoutes');
const libraryRoutes = require('./libraryRoutes');
const orderRoutes = require('./orderRoutes');

module.exports = {
  authRoutes,
  productRoutes,
  cartRoutes,
  libraryRoutes,
  orderRoutes,
};
