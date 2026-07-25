import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getProductById, getReviews, addReview } from '../services/productService';
import { addToCart } from '../services/cartService';

function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [reviewMsg, setReviewMsg] = useState('');
  const [cartMsg, setCartMsg] = useState('');

  useEffect(() => {
    fetchProduct();
    fetchReviews();
  }, [id]);

  const fetchProduct = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getProductById(id);
      setProduct(res.data);
    } catch (err) {
      setError('Product not found.');
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const res = await getReviews(id);
      setReviews(res.data);
    } catch (err) {
      // reviews optional — ignore error
    }
  };

  const handleAddToCart = async () => {
    const userStr = localStorage.getItem('user');
    if (!userStr) {
      navigate('/login');
      return;
    }
    const user = JSON.parse(userStr);
    try {
      await addToCart(user.id, product.id, 1);
      setCartMsg('✅ Added to cart!');
      setTimeout(() => setCartMsg(''), 2500);
    } catch (err) {
      setCartMsg('❌ Failed to add to cart.');
      setTimeout(() => setCartMsg(''), 2500);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    if (!token || !userStr) {
      navigate('/login');
      return;
    }
    const user = JSON.parse(userStr);
    try {
      await addReview(id, { userId: user.id, rating, comment });
      setReviewMsg('Review submitted!');
      setComment('');
      setRating(5);
      fetchReviews();
      setTimeout(() => setReviewMsg(''), 2500);
    } catch (err) {
      setReviewMsg(err.response?.data?.message || 'Failed to submit review.');
      setTimeout(() => setReviewMsg(''), 2500);
    }
  };

  if (loading) {
    return (
      <div className="container mt-5 pt-4 text-center">
        <div className="spinner-border text-dark mt-5" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container mt-5 pt-4">
        <div className="alert alert-danger">{error || 'Product not found.'}</div>
        <button className="btn btn-outline-dark" onClick={() => navigate('/')}>
          ← Back to Products
        </button>
      </div>
    );
  }

  return (
    <div className="container mt-5 pt-4">
      <button className="btn btn-link text-dark text-decoration-none ps-0 mb-3" onClick={() => navigate(-1)}>
        ← Back
      </button>

      <div className="row g-4">
        {/* Image */}
        <div className="col-12 col-md-5">
          <div className="card border-0 shadow-sm">
            <img
              src={product.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80'}
              alt={product.name}
              className="card-img-top rounded"
              style={{ maxHeight: '380px', objectFit: 'cover' }}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80';
              }}
            />
          </div>
        </div>

        {/* Details */}
        <div className="col-12 col-md-7">
          {product.category && (
            <span className="badge bg-light text-secondary border mb-2 text-uppercase tracking-wider" style={{ fontSize: '0.75rem', fontWeight: 600 }}>{product.category}</span>
          )}
          <h2 className="fw-bold mb-2">{product.name}</h2>
          <h3 className="text-dark fw-bold mb-3">₹{product.price?.toFixed(2)}</h3>

          <p className="text-muted mb-4" style={{ lineHeight: '1.6' }}>
            {product.description || 'No description available.'}
          </p>

          <p className="mb-4">
            <span className="fw-semibold">Availability: </span>
            <span className={product.stockQuantity > 0 ? 'badge bg-success-subtle text-success border border-success-subtle ms-1' : 'badge bg-danger-subtle text-danger border border-danger-subtle ms-1'}>
              {product.stockQuantity > 0 ? `${product.stockQuantity} units in stock` : 'Out of stock'}
            </span>
          </p>

          {cartMsg && <div className="alert alert-info py-2 mb-3">{cartMsg}</div>}

          <button
            id="detailAddCart"
            className="btn btn-dark btn-lg px-5 py-2 fw-medium"
            onClick={handleAddToCart}
            disabled={product.stockQuantity <= 0}
          >
            {product.stockQuantity <= 0 ? 'Out of Stock' : 'Add to Cart'}
          </button>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="row mt-5">
        <div className="col-12">
          <h4 className="fw-bold mb-4 border-bottom pb-2">Customer Reviews</h4>

          {reviews.length === 0 ? (
            <p className="text-muted py-3">No reviews yet. Be the first to review!</p>
          ) : (
            <div className="mb-4">
              {reviews.map((rev, idx) => (
                <div key={idx} className="card mb-3 border shadow-sm">
                  <div className="card-body py-3">
                    <div className="d-flex align-items-center mb-2">
                      <div className="d-flex text-warning me-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <svg key={star} width="16" height="16" viewBox="0 0 24 24" fill={star <= rev.rating ? "#ffc107" : "#e4e5e9"} stroke="none">
                            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                          </svg>
                        ))}
                      </div>
                      <span className="text-muted small fw-medium">
                        {rev.rating} out of 5
                      </span>
                    </div>
                    <p className="mb-0 text-dark" style={{ fontSize: '0.92rem' }}>
                      {rev.comment}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Add Review Form */}
          <div className="card border shadow-sm">
            <div className="card-body p-4">
              <h6 className="fw-bold mb-3">Write a Review</h6>

              {reviewMsg && (
                <div className="alert alert-info py-2 mb-3">{reviewMsg}</div>
              )}

              <form onSubmit={handleReviewSubmit}>
                <div className="mb-3">
                  <label className="form-label fw-semibold d-block">Rating</label>
                  <div className="star-rating" style={{ fontSize: '2rem', cursor: 'pointer', display: 'inline-block' }}>
                    {[1, 2, 3, 4, 5].map((star) => {
                      const isStarred = star <= (hoverRating || rating);
                      return (
                        <span
                          key={star}
                          className="me-2 star-icon"
                          onClick={() => setRating(star)}
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(0)}
                          style={{
                            color: isStarred ? '#FFD700' : '#E0E0E0',
                            transition: 'color 0.15s ease-in-out, transform 0.15s ease-in-out',
                            display: 'inline-block',
                            transform: star <= (hoverRating || rating) ? 'scale(1.1)' : 'scale(1)'
                          }}
                        >
                          ★
                        </span>
                      );
                    })}
                    <span className="ms-2 text-muted" style={{ fontSize: '1rem', verticalAlign: 'middle' }}>
                      ({rating}/5 Star{rating > 1 ? 's' : ''})
                    </span>
                  </div>
                </div>
                <div className="mb-3">
                  <label htmlFor="reviewComment" className="form-label fw-semibold">Comment</label>
                  <textarea
                    id="reviewComment"
                    className="form-control"
                    rows={3}
                    placeholder="Write your review..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" id="reviewSubmitBtn" className="btn btn-dark">
                  Submit Review
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetail;
