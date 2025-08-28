import React, { useContext, useState }                              from 'react';
import Layout                                                       from './common/Layout';
import { Link }                                                     from 'react-router-dom';
import { CartContext }                                              from './context/Cart';
import SEO                                                          from './common/SEO';

const Cart = () => {
    const {
        cartData,
        grandTotal,
        shipping,
        subTotal,
        updateCartItem,
        deleteCartItem
    } = useContext(CartContext);

    const [qty, setQty] = useState({});

    const handleQty = (e, itemId) => {
        const newQty = e.target.value;
        setQty(prev => ({ ...prev, [itemId]: newQty }));
        updateCartItem(itemId, newQty);
    };

    return (
        <Layout>
        <SEO
            title="سلة المشتريات | اسم الموقع"
            description="راجع عناصر سلة المشتريات وأكمل عملية الشراء بسهولة."
            canonical={typeof window !== 'undefined' ? window.location.href : ''}
        />
        <main className="container pb-5" role="main">
            <div className="row">
            <div className="col-md-12">
                <nav aria-label="مسار التنقل" className="mb-3">
                <ol className="breadcrumb">
                    <li className="breadcrumb-item">
                    <Link to="/">الرئيسية</Link>
                    </li>
                    <li
                    className="breadcrumb-item active"
                    aria-current="page"
                    >
                    سلة المشتريات
                    </li>
                </ol>
                </nav>
            </div>

            <div className="col-md-12">
                <h1 className="border-bottom pb-3 fs-3">سلة المشتريات</h1>
                <section aria-labelledby="cart-table">
                <table className="table align-middle" id="cart-table">
                    <tbody>
                    {cartData.length === 0 && (
                        <tr>
                        <td
                            align="center"
                            colSpan={4}
                            style={{ height: 200 }}
                        >
                            سلة المشتريات فارغة
                        </td>
                        </tr>
                    )}

                    {cartData.map(item => (
                        <tr key={item.id}>
                        <td width={100}>
                            <img
                            src={item.image_url}
                            width={80}
                            height={80}
                            alt={`صورة المنتج ${item.title}`}
                            loading="lazy"
                            />
                        </td>
                        <td width={600}>
                            <h2 className="fs-5">{item.title}</h2>
                            <div className="d-flex align-items-center pt-3">
                            <span>{item.price} ج.م</span>
                            {item.size && (
                                <div className="ps-3">
                                <span className="badge bg-secondary">
                                    المقاس: {item.size}
                                </span>
                                </div>
                            )}
                            </div>
                        </td>
                        <td>
                            <label
                            htmlFor={`qty-${item.id}`}
                            className="visually-hidden"
                            >
                            الكمية
                            </label>
                            <input
                            id={`qty-${item.id}`}
                            style={{ width: '100px' }}
                            min={1}
                            max={10}
                            type="number"
                            value={qty[item.id] || item.qty}
                            className="form-control"
                            onChange={e => handleQty(e, item.id)}
                            />
                        </td>
                        <td>
                            <button
                            type="button"
                            onClick={() => deleteCartItem(item.id)}
                            className="btn btn-link text-danger p-0"
                            aria-label={`حذف ${item.title} من السلة`}
                            >
                            🗑 حذف
                            </button>
                        </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
                </section>
            </div>
            </div>

            {cartData.length > 0 && (
            <div className="row justify-content-end">
                <aside className="col-md-3" aria-label="ملخص الطلب">
                <div className="d-flex justify-content-between border-bottom py-2">
                    <span>الإجمالي الفرعي</span>
                    <strong>{subTotal()} ج.م</strong>
                </div>
                <div className="d-flex justify-content-between border-bottom py-2">
                    <span>الشحن</span>
                    <strong>{shipping()} ج.م</strong>
                </div>
                <div className="d-flex justify-content-between border-bottom py-2">
                    <span>الإجمالي الكلي</span>
                    <strong>{grandTotal()} ج.م</strong>
                </div>
                <div className="d-flex justify-content-end py-3">
                    <Link to="/checkout" className="btn btn-primary">
                    المتابعة لإتمام الشراء
                    </Link>
                </div>
                </aside>
            </div>
            )}
        </main>
        </Layout>
    );
};

export default Cart;