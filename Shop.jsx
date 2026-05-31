import React, { useEffect, useState } from 'react';
import { productsAPI, getImageUrl, DEFAULT_IMAGE } from '../services/api';
import { toast } from 'react-toastify';

const Shop = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await productsAPI.getAll({ limit: 100 });
      setProducts(response.data.products || []);
    } catch (error) {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Shop</h1>

      {loading ? (
        <div>Loading...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((p) => (
            <div key={p._id} className="card p-4">
              <a href={`/product/${p._id}`} className="block">
                <img
                  src={getImageUrl(p.image)}
                  alt={p.name}
                  className="w-full h-40 object-cover rounded-md mb-3"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = DEFAULT_IMAGE;
                  }}
                />
              </a>
              <h3 className="font-semibold"><a href={`/product/${p._id}`}>{p.name}</a></h3>
              <p className="text-sm text-gray-600 mt-1 line-clamp-2">{p.description}</p>
              <div className="mt-3">
                <div className="text-primary-600 font-medium">₹{p.price}</div>
                <div className="text-sm text-gray-500">Stock: {p.stock}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Shop;
