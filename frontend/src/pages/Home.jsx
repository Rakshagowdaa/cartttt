import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { getAllProducts, searchProducts, filterByCategory } from '../services/productService';
import { addToCart } from '../services/cartService';
import { addToWishlist } from '../services/wishlistService';

const CATEGORIES = ['All', 'Electronics', 'Fashion', 'Footwear', 'Groceries', 'Accessories'];

function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [cartMsg, setCartMsg] = useState({});
  const [wishlistedIds, setWishlistedIds] = useState(new Set());

  const location = useLocation();
  const navigate = useNavigate();

  const handleAddToWishlist = async (product) => {
    const userStr = localStorage.getItem('user');
    if (!userStr) {
      navigate('/login');
      return;
    }
    const user = JSON.parse(userStr);
    try {
      await addToWishlist(user.id, product.id);
      setWishlistedIds((prev) => new Set([...prev, product.id]));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add to wishlist');
    }
  };

  
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get('search') || '';
    setSearchQuery(q);
  }, [location.search]);

  useEffect(() => {
    fetchProducts();
  }, [searchQuery, selectedCategory]);

  const fetchProducts = async () => {
    setLoading(true);
    setError('');
    try {
      let res;
      if (searchQuery.trim()) {
        res = await searchProducts(searchQuery);
      } else if (selectedCategory !== 'All') {
        res = await filterByCategory(selectedCategory);
      } else {
        res = await getAllProducts();
      }
      setProducts(res.data);
    } catch (err) {
      setError('Could not load products. Please make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async (product) => {
    const userStr = localStorage.getItem('user');
    if (!userStr) {
      navigate('/login');
      return;
    }
    const user = JSON.parse(userStr);
    try {
      await addToCart(user.id, product.id, 1);
      setCartMsg((prev) => ({ ...prev, [product.id]: 'Added!' }));
      setTimeout(() => {
        setCartMsg((prev) => ({ ...prev, [product.id]: '' }));
      }, 2000);
    } catch (err) {
      setCartMsg((prev) => ({ ...prev, [product.id]: 'Failed' }));
      setTimeout(() => {
        setCartMsg((prev) => ({ ...prev, [product.id]: '' }));
      }, 2000);
    }
  };

  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    setSearchQuery('');
    navigate('/');
  };

  return (
    <div className="container mt-5 pt-4">

      {/* Page Header */}
      <div className="mb-5 text-center">
        <h2 className="fw-bold display-6 mb-2">Discover Our Products</h2>
        <p className="text-muted fs-5">Premium quality goods just for you</p>
      </div>

      {/* Category Filter */}
      <div className="mb-4 d-flex flex-wrap gap-2" id="categoryFilter">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            id={`cat-${cat}`}
            onClick={() => handleCategoryChange(cat)}
            className={`btn btn-sm ${
              selectedCategory === cat && !searchQuery
                ? 'btn-dark'
                : 'btn-outline-secondary'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Active filter label */}
      {searchQuery && (
        <div className="mb-3">
          <span className="badge bg-secondary fs-6">
            Search: "{searchQuery}"
          </span>
          <button
            className="btn btn-link btn-sm text-danger ms-2 p-0"
            onClick={() => { setSearchQuery(''); navigate('/'); }}
          >
            Clear
          </button>
        </div>
      )}

      {/* Loading / Error */}
      {loading && (
        <div className="text-center py-5">
          <div className="spinner-border text-dark" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2 text-muted">Loading products...</p>
        </div>
      )}

      {error && !loading && (
        <div className="alert alert-warning" role="alert">
          <strong>⚠️ {error}</strong>
        </div>
      )}

      {/* No Products */}
      {!loading && !error && products.length === 0 && (
        <div className="text-center py-5">
          <p className="text-muted fs-5">No products found.</p>
          <button className="btn btn-outline-dark" onClick={() => { setSearchQuery(''); setSelectedCategory('All'); navigate('/'); }}>
            Show All Products
          </button>
        </div>
      )}

      {/* Product Grid */}
      {!loading && !error && products.length > 0 && (
        <div className="row g-4">
          {products.map((product) => (
            <div key={product.id} className="col-12 col-sm-6 col-lg-4">
              <div className="card h-100 shadow-sm border sc-product-card position-relative">
                {/* Wishlist Button */}
                <button 
                  type="button"
                  className="btn position-absolute top-0 end-0 m-3 p-0 rounded-circle shadow-sm border-0 d-flex align-items-center justify-content-center"
                  onClick={() => handleAddToWishlist(product)}
                  style={{ zIndex: 10, width: '36px', height: '36px', background: 'rgba(255, 255, 255, 0.95)' }}
                  title="Add to Wishlist"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill={wishlistedIds.has(product.id) ? "#dc2626" : "rgba(220, 38, 38, 0.15)"} stroke="#dc2626" strokeWidth="2">
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                  </svg>
                </button>

                {/* Product Image */}
                <Link to={`/product/${product.id}`} className="overflow-hidden">
                  <img
                    src={product.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80'}
                    className="card-img-top sc-product-img"
                    alt={product.name}
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80';
                    }}
                  />
                </Link>

                <div className="card-body d-flex flex-column p-4">
                  {/* Category badge */}
                  {product.category && (
                    <span className="badge bg-light text-secondary border mb-2 text-uppercase tracking-wider" style={{ width: 'fit-content', fontSize: '0.7rem', fontWeight: 600 }}>
                      {product.category}
                    </span>
                  )}

                  <h6 className="card-title fw-bold mb-1">
                    <Link to={`/product/${product.id}`} className="text-dark text-decoration-none sc-product-link">
                      {product.name}
                    </Link>
                  </h6>

                  <p className="text-muted small mb-3 flex-grow-1" style={{ fontSize: '0.85rem', lineHeight: '1.4' }}>
                    {product.description
                      ? product.description.length > 80
                        ? product.description.substring(0, 80) + '...'
                        : product.description
                      : 'No description available.'}
                  </p>

                  <div className="d-flex justify-content-between align-items-center mt-auto pt-2 border-top">
                    <span className="fw-bold fs-5 text-dark">₹{product.price?.toFixed(2)}</span>
                    <span className={`badge ${product.stockQuantity > 0 ? 'bg-success-subtle text-success border border-success-subtle' : 'bg-danger-subtle text-danger border border-danger-subtle'}`}>
                      {product.stockQuantity > 0 ? `In Stock (${product.stockQuantity})` : 'Out of Stock'}
                    </span>
                  </div>

                  <button
                    id={`addCart-${product.id}`}
                    className="btn btn-dark mt-3 w-100 py-2 font-medium"
                    onClick={() => handleAddToCart(product)}
                    disabled={product.stockQuantity <= 0}
                  >
                    {cartMsg[product.id]
                      ? cartMsg[product.id]
                      : product.stockQuantity <= 0
                      ? 'Out of Stock'
                      : 'Add to Cart'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Home;
