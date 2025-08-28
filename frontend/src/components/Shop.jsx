import React, { useEffect, useState }                   from 'react';
import Layout                                           from './common/Layout';
import { Link, useSearchParams }                        from 'react-router-dom';
import { apiUrl }                                       from '../components/common/http';
import SEO                                              from './common/SEO';

const Shop = () => {
    const [categories, setCategories]           = useState([]);
    const [brands, setBrands]                   = useState([]);
    const [products, setProducts]               = useState([]);
    const [searchParams, setSearchParams]       = useSearchParams();

    const [catChecked, setCatChecked] = useState(() => {
        const category = searchParams.get('category');
        return category ? category.split(',') : [];
    });

    const [brandChecked, setBrandChecked] = useState(() => {
        const brand = searchParams.get('brand');
        return brand ? brand.split(',') : [];
    });

    const fetchProducts = () => {
        const search        = [];
        let params          = '';

        if (catChecked.length > 0) {
        search.push(['category', catChecked]);
        }
        if (brandChecked.length > 0) {
        search.push(['brand', brandChecked]);
        }

        if (search.length > 0) {
        params = new URLSearchParams(search);
        setSearchParams(params);
        } else {
        setSearchParams([]);
        }

        fetch(`${apiUrl}/get-products?${params}`, {
        method                              : 'GET',
        headers                             : {
            'Content-type'                  : 'application/json',
            Accept                          : 'application/json',
        },
        })
        .then(res => res.json())
        .then(result => {
            if (result.status === 200) {
            setProducts(result.data);
            } else {
            console.error('حدث خطأ أثناء جلب المنتجات');
            }
        });
    };


    const fetchCategories = () => {
        fetch(`${apiUrl}/get-categories`, {
        method                      : 'GET',
        headers                     : {
            'Content-type'          : 'application/json',
            Accept                  : 'application/json',
        },
        })
        .then(res => res.json())
        .then(result => {
            if (result.status === 200) {
            setCategories(result.data);
            } else {
            console.error('حدث خطأ أثناء جلب التصنيفات');
            }
        });
    };

    const fetchBrands = () => {
        fetch(`${apiUrl}/get-brands`, {
        method                  : 'GET',
        headers                 : {
            'Content-type'      : 'application/json',
            Accept              : 'application/json',
        },
        })
        .then(res => res.json())
        .then(result => {
            if (result.status === 200) {
            setBrands(result.data);
            } else {
            console.error('حدث خطأ أثناء جلب العلامات التجارية');
            }
        });
    };

    const handleCategory = e => {
        const { checked, value } = e.target;
        if (checked) {
        setCatChecked(prev => [...prev, value]);
        } else {
        setCatChecked(prev => prev.filter(id => id !== value));
        }
    };

    const handleBrand = e => {
        const { checked, value } = e.target;
        if (checked) {
        setBrandChecked(prev => [...prev, value]);
        } else {
        setBrandChecked(prev => prev.filter(id => id !== value));
        }
    };

    useEffect(() => {
        fetchCategories();
        fetchBrands();
        fetchProducts();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [catChecked, brandChecked]);

    return (
        <Layout>
            <div className="container">
                <nav aria-label="مسار الصفحات">
                <ol className="breadcrumb">
                    <li className="breadcrumb-item">
                    <Link to="/">الرئيسية</Link>
                    </li>
                    <li className="breadcrumb-item active" aria-current="page">
                    المتجر
                    </li>
                </ol>
                </nav>

                <div className="row">
                    <aside className="col-md-3">
                        <div className="card shadow border-0 mb-3">
                            <div className="card-body p-4">
                                <h3 className="mb-3">التصنيفات</h3>
                                <ul className="list-unstyled">
                                {categories.map(category => (
                                    <li key={`cat-${category.id}`} className="mb-2">
                                    <input
                                        id={`cat-${category.id}`}
                                        type="checkbox"
                                        value={category.id}
                                        defaultChecked={
                                        searchParams.get('category')
                                            ? searchParams
                                                .get('category')
                                                .includes(category.id)
                                            : false
                                        }
                                        onChange={handleCategory}
                                    />
                                    <label htmlFor={`cat-${category.id}`} className="ps-2">
                                        {category.name}
                                    </label>
                                    </li>
                                ))}
                                </ul>
                            </div>
                        </div>

                        <div className="card shadow border-0 mb-3">
                            <div className="card-body p-4">
                                <h3 className="mb-3">العلامات التجارية</h3>
                                <ul className="list-unstyled">
                                    {brands.map(brand => (
                                        <li key={`brand-${brand.id}`} className="mb-2">
                                        <input
                                            id={`brand-${brand.id}`}
                                            type="checkbox"
                                            value={brand.id}
                                            defaultChecked={
                                            searchParams.get('brand')
                                                ? searchParams.get('brand').includes(brand.id)
                                                : false
                                            }
                                            onChange={handleBrand}
                                        />
                                        <label htmlFor={`brand-${brand.id}`} className="ps-2">
                                            {brand.name}
                                        </label>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </aside>
                    <main className="col-md-9">
                        <SEO
                            title="تسوق | اسم الموقع"
                            description="تسوق أحدث المنتجات والعروض في متجرنا."
                            canonical={typeof window !== 'undefined' ? window.location.href : ''}
                        />
                        <div className="row pb-5">
                            {products.length > 0 ? (
                                products.map(product => (
                                <div
                                    className="col-md-4 col-6 mb-4"
                                    key={`product-${product.id}`}
                                >
                                    <div className="product card border-0 shadow-sm h-100">
                                        <div className="card-img">
                                            <Link to={`/product/${product.id}`}>
                                            <img
                                                src={product.image_url}
                                                alt={product.title}
                                                className="w-100"
                                                style={{ height: '260px', objectFit: 'cover' }}
                                            />
                                            </Link>
                                        </div>
                                        <div className="card-body pt-3">
                                            <Link
                                            to={`/product/${product.id}`}
                                            className="text-decoration-none fw-bold text-dark"
                                            >
                                            {product.title}
                                            </Link>
                                            <div className="price mt-2">
                                            {product.price} ج.م&nbsp;
                                            {product.compare_price && (
                                                <span className="text-decoration-line-through text-muted">
                                                {product.compare_price} ج.م
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            ))
                        ) : (
                            <p className="text-center">لا توجد منتجات متاحة حالياً</p>
                        )}
                        </div>
                    </main>
                </div>
            </div>
        </Layout>
    );
};

export default Shop;