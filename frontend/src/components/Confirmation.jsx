import React, { useEffect, useState }                       from 'react';
import Layout                                               from './common/Layout';
import { apiUrl, userToken }                                from './common/http';
import { Link, useParams }                                  from 'react-router-dom';
import SEO                                                  from './common/SEO';

const Confirmation = () => {
    const [order, setOrder]                 = useState(null);
    const [loading, setLoading]             = useState(true);
    const [items, setItems]                 = useState([]);
    const params                            = useParams();

    const fetchOrder = async () => {
        try {
        const res = await fetch(`${apiUrl}/get-order-details/${params.id}`, {
            method                                      : 'GET',
            headers                                     : {
            'Content-type'                              : 'application/json',
            'Accept'                                    : 'application/json',
            ...(userToken() && { 'Authorization'        : `Bearer ${userToken()}` })
            }
        });
        const result = await res.json();
        setLoading(false);
        if (result.status === 200) {
            setOrder(result.data);
            setItems(result.data.items);
        }
        } catch (error) {
        console.error("فشل في جلب بيانات الطلب:", error);
        setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrder();
    }, []);

    return (
        <Layout>
            <SEO
                title="تأكيد الطلب | اسم الموقع"
                description="تم استلام طلبك بنجاح. يمكنك متابعة تفاصيل الطلب من حسابك."
                canonical={typeof window !== 'undefined' ? window.location.href : ''}
                noIndex
            />
            <main className="container py-5" role="main">
                {loading && (
                <div className="text-center py-5">
                    <div className="spinner-border" role="status" aria-label="جاري التحميل">
                    <span className="visually-hidden">جارٍ التحميل...</span>
                    </div>
                </div>
                )}

                {!loading && order && (
                <section>
                    <div className="row">
                        <h1 className="text-center fw-bold text-success">شكرًا لك!</h1>
                        <p className="text-muted text-center">تم إرسال طلبك بنجاح.</p>
                    </div>

                    <div className="card shadow">
                        <div className="card-body">
                            <h2 className="fw-bold">ملخص الطلب</h2>
                            <hr />

                            <div className="row">
                                <div className="col-6">
                                    <p><strong>رقم الطلب: </strong> #{order.id}</p>
                                    <p><strong>التاريخ: </strong> {order.created_at}</p>
                                    <p>
                                        <strong>الحالة: </strong>
                                        {(!order.status || order.status === '') && <span className="badge bg-warning">قيد الانتظار</span>}
                                        {order.status === 'قيد المراجعة' && <span className="badge bg-warning">قيد الانتظار</span>}
                                        {order.status === 'تم الشحن' && <span className="badge bg-info">تم الشحن</span>}
                                        {order.status === 'تم التسليم' && <span className="badge bg-success">تم التوصيل</span>}
                                        {order.status === 'ملغي' && <span className="badge bg-danger">ملغي</span>}
                                    </p>
                                    <p><strong>طريقة الدفع: </strong>
                                        {order.payment_method == 'stripe' ? (
                                            <span className="badge bg-success">Stripe</span>
                                        ) : (
                                            <span className="badge bg-warning">COD</span>
                                        )}
                                    </p>
                                </div>
                                <div className="col-6">
                                    <p><strong>العميل: </strong>{order.name}</p>
                                    <p><strong>العنوان: </strong>{order.address}, {order.city} {order.state} {order.zip}</p>
                                    <p><strong>رقم التواصل: </strong>{order.mobile}</p>
                                </div>
                            </div>

                            <div className="row mt-4">
                                <div className="col-12">
                                    <table className="table table-striped table-bordered">
                                        <thead className="table-light">
                                            <tr>
                                                <th>المنتج</th>
                                                <th>الكمية</th>
                                                <th width="150">السعر</th>
                                                <th width="150">الإجمالي</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {items.map(item => (
                                                <tr key={item.id}>
                                                    <td>{item.name}</td>
                                                    <td>{item.qty}</td>
                                                    <td>{item.unit_price} ج.م</td>
                                                    <td>{item.price} ج.م</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                        <tfoot>
                                            <tr>
                                                <td className="text-end fw-bold" colSpan={3}>الإجمالي الفرعي</td>
                                                <td>{order.subtotal} ج.م</td>
                                            </tr>
                                            <tr>
                                                <td className="text-end fw-bold" colSpan={3}>الشحن</td>
                                                <td>{order.shipping} ج.م</td>
                                            </tr>
                                            <tr>
                                                <td className="text-end fw-bold" colSpan={3}>الإجمالي الكلي</td>
                                                <td>{order.grand_total} ج.م</td>
                                            </tr>
                                        </tfoot>
                                    </table>
                                </div>
                                <div className="text-center mt-3">
                                    <Link to={`/order/details/${order.id}`} className="btn btn-primary">عرض تفاصيل الطلب</Link>
                                    <Link to="/" className="btn btn-outline-secondary ms-2">متابعة التسوق</Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
                )}

                {!loading && !order && (
                <section className="row">
                    <h1 className="text-center fw-bold text-muted">لم يتم العثور على الطلب</h1>
                </section>
                )}
            </main>
        </Layout>
    );
};

export default Confirmation;