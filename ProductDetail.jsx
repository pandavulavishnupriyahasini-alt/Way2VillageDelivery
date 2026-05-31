import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { productsAPI, getImageUrl, DEFAULT_IMAGE } from '../services/api';
import { toast } from 'react-toastify';

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    setLoading(true);
    try {
      const res = await productsAPI.getOne(id);
      setProduct(res.data.product);
    } catch (err) {
      toast.error('Failed to load product');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-6">Loading...</div>;
  if (!product) return <div className="p-6">Product not found</div>;

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-1">
          <img
            src={getImageUrl(product.image)}
            alt={product.name}
            className="w-full rounded-lg object-cover h-64"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = DEFAULT_IMAGE;
            }}
          />
        </div>
        <div className="md:col-span-2">
          <h1 className="text-2xl font-bold">{product.name}</h1>
          <p className="text-gray-600 mt-2">{product.description}</p>
          <div className="mt-4">
            <span className="text-primary-600 font-medium text-lg">₹{product.price}</span>
            <span className="ml-4 text-sm text-gray-500">Stock: {product.stock}</span>
          </div>



          <div className="mt-6 text-sm text-gray-500">
            <div>Category: {product.category}</div>
            <div>Weight: {product.weight} kg</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
