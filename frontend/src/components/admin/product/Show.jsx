/* eslint-disable no-unused-vars */
import React, { useEffect, useState }                       from 'react';
import Layout                                               from '../../common/Layout';
import { Link }                                             from 'react-router-dom';
import { Sidebar }                                          from '../../common/Sidebar';
import { adminToken, apiUrl }                               from '../../common/http';
import Loader                                               from '../../common/Loader';
import Nostate                                              from '../../common/Nostate';
import { toast }                                            from 'react-toastify';

const Show = () => {
    const [products, setProducts] = useState([]);
    const [loader, setLoader] = useState(false);

    useEffect(() => {
        document.title = 'إدارة المنتجات | لوحة التحكم';
        document.documentElement.lang = 'ar';
        document.documentElement.dir = 'rtl';

        const metaDesc = document.querySelector("meta[name='description']");
        if (!metaDesc) {
        const newMeta = document.createElement("meta");
        newMeta.name = "description";
        newMeta.content = "صفحة إدارة المنتجات داخل لوحة التحكم.";
        document.head.appendChild(newMeta);
        }

        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        setLoader(true);
        try {
        const res = await fetch(`${apiUrl}/products`, {
            method                  : 'GET',
            headers                 : {
            'Content-type'          : 'application/json',
            'Accept'                : 'application/json',
            'Authorization'         : `Bearer ${adminToken()}`
            }
        });
        const result = await res.json();
        setLoader(false);
        if (result.status === 200) {
            setProducts(result.data);
        } else {
            toast.error("تعذر تحميل المنتجات");
        }
        } catch (error) {
        setLoader(false);
        toast.error("حدث خطأ أثناء الاتصال بالخادم");
        }
    };

    const deleteProduct = async (id) => {
        if (confirm("هل أنت متأكد أنك تريد حذف المنتج؟")) {
        try {
            const res = await fetch(`${apiUrl}/products/${id}`, {
            method                          : 'DELETE',
            headers                         : {
                'Content-type'              : 'application/json',
                'Accept'                    : 'application/json',
                'Authorization'             : `Bearer ${adminToken()}`
            }
            });
            const result = await res.json();
            if (result.status === 200) {
            setProducts(products.filter(product => product.id !== id));
            toast.success("تم حذف المنتج بنجاح");
            } else {
            toast.error("تعذر حذف المنتج");
            }
        } catch (error) {
            toast.error("حدث خطأ أثناء الحذف");
        }
        }
    };

    return (
        <Layout>
        <div className="container py-4">
            <div className="row">
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h4 className="h4 m-0">قائمة المنتجات</h4>
                    <Link to="/admin/products/create" className='btn btn-primary'>إضافة منتج</Link>
                </div>

                <div className="col-md-3">
                    <Sidebar />
                </div>

                <div className="col-md-9">
                    <div className="card shadow-sm border-0">
                        <div className="card-body p-4">
                            {loader && <Loader />}
                            {!loader && products.length === 0 && <Nostate text="لا توجد منتجات مسجلة" />}
                            {!loader && products.length > 0 && (
                            <table className='table table-striped'>
                                <thead>
                                <tr>
                                    <th>رقم</th>
                                    <th>الصورة</th>
                                    <th>الاسم</th>
                                    <th>السعر</th>
                                    <th>الكمية</th>
                                    <th>الرمز (SKU)</th>
                                    <th>الحالة</th>
                                    <th>إجراءات</th>
                                </tr>
                                </thead>
                                <tbody>
                                {products.map(product => (
                                    <tr key={`product-${product.id}`}>
                                    <td>{product.id}</td>
                                    <td>
                                        <img
                                        src={product.image_url || "https://placehold.co/50x50"}
                                        alt={`صورة ${product.title}`}
                                        width={50}
                                        height={50}
                                        />
                                    </td>
                                    <td>{product.title}</td>
                                    <td>{product.price} ج.م</td>
                                    <td>{product.qty}</td>
                                    <td>{product.sku}</td>
                                    <td>
                                        {product.status === 1
                                        ? <span className='badge bg-success'>نشط</span>
                                        : <span className='badge bg-danger'>محظور</span>}
                                    </td>
                                    <td>
                                        <Link to={`/admin/products/edit/${product.id}`} className='btn btn-sm btn-outline-primary me-2'>
                                        تعديل
                                        </Link>
                                        <button
                                        type='button'
                                        className='btn btn-sm btn-outline-danger'
                                        onClick={() => deleteProduct(product.id)}
                                        >
                                        حذف
                                        </button>
                                    </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
        </Layout>
    );
};

export default Show;