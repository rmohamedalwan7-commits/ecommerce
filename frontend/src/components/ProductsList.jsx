// src/components/ProductsList.jsx
import React, { useEffect, useState }                           from 'react';
import { Link }                                                 from 'react-router-dom';
import { apiUrl }                                               from './common/http';

const ProductsList = ({ type, title }) => {
    const [products, setProducts] = useState([]);

    const fetchProducts = async () => {
        try {
        const response = await fetch(`${apiUrl}/get-${type}-products`, {
            method                  : 'GET',
            headers                 : {
            'Content-Type'          : 'application/json',
            'Accept'                : 'application/json',
            },
        });

        if (!response.ok) {
            throw new Error(`خطأ في الاتصال بالسيرفر: ${response.status}`);
        }

        const result = await response.json();
        if (result?.data) {
            setProducts(result.data);
        }
        } catch (error) {
        console.error(`حدث خطأ أثناء جلب ${title}:`, error);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, [type]);

    return (
        <section className="section-2 py-5">
            <div className="container">
                <h2>{title}</h2>
                <div className="row mt-4">
                    {products.length > 0 ? (
                        products.map((product) => (
                        <div className="col-md-3 col-6" key={`product-${product.id}`}>
                            <div className="product card border-0">
                                <div className="card-img">
                                    <Link to={`/product/${product.id}`}>
                                    <img
                                        src={product.image_url}
                                        alt={product.title || 'منتج'}
                                        className="w-100"
                                    />
                                    </Link>
                                </div>
                                <div className="card-body pt-3">
                                    <Link to={`/product/${product.id}`}>{product.title}</Link>
                                    <div className="price mt-2">
                                    <span>${product.price}</span>
                                    {product.compare_price && (
                                        <span className="text-decoration-line-through ms-2 text-muted">
                                        ${product.compare_price}
                                        </span>
                                    )}
                                    </div>
                                </div>
                            </div>
                        </div>
                        ))
                    ) : (
                        <div className="col-12 text-center">
                        <p>لا توجد {title} حالياً.</p>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
};

export default ProductsList;
