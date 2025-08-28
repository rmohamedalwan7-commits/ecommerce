import React, { useEffect, useState }                           from 'react';
import Layout                                                   from '../common/Layout';
import UserSidebar                                              from '../common/UserSidebar';
import Loader                                                   from '../common/Loader';
import { useParams }                                            from 'react-router-dom';
import { apiUrl, userToken }                                    from '../common/http';

const OrderDetail = () => {
    const [order, setOrder]                             = useState({});
    const [items, setItems]                             = useState([]);
    const [loader, setLoader]                           = useState(false);
    const [errorMsg, setErrorMsg]                       = useState('');
    const params                                        = useParams();

    const statusMap = {
        pending         : 'قيد المراجعة',
        shipped         : 'تم الشحن',
        delivered       : 'تم التسليم',
        canceled        : 'ملغي'
    };

    const paymentStatusMap = {
        paid            : 'مدفوع',
        unpaid          : 'غير مدفوع'
    };

    useEffect(() => {
        document.title = 'تفاصيل الطلب | حسابي';
        document.documentElement.lang = 'ar';
        document.documentElement.dir = 'rtl';
        fetchOrder();
    }, []);

    const fetchOrder = async () => {
        setLoader(true);
        try {
        const res = await fetch(`${apiUrl}/get-order-details/${params.id}`, {
            method              : 'GET',
            headers             : {
            'Content-type'      : 'application/json',
            'Accept'            : 'application/json',
            'Authorization'     : `Bearer ${userToken()}`
            }
        });
        const result = await res.json();
        setLoader(false);
        if (result.status === 200) {
            setOrder(result.data);
            setItems(result.data.items);
        } else {
            setErrorMsg('تعذر تحميل تفاصيل الطلب');
        }
        } catch (error) {
        setLoader(false);
        setErrorMsg('حدث خطأ أثناء الاتصال بالخادم');
        }
    };


    return (
        <Layout>
        <div className="container py-4">
            <div className="row">
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h4 className="h4 m-0">تفاصيل الطلب</h4>
                    <button className="btn btn-primary" onClick={updateOrder}>
                        تحديث الحالة إلى "تم التسليم"
                    </button>
                </div>

                <div className="col-md-3">
                    <UserSidebar />
                </div>

                <div className="col-md-9">
                    <div className="card shadow-sm border-0">
                        <div className="card-body p-4">
                            {loader && <Loader />}
                            {!loader && (
                            <>
                                {errorMsg && (
                                <div className="alert alert-danger">{errorMsg}</div>
                                )}

                                <div className="row mb-4">
                                    <div className="col-md-4">
                                        <h5>رقم الطلب: #{order.id}</h5>
                                        <span className={`badge ${
                                        order.status === 'shipped' ? 'bg-info' :
                                        order.status === 'delivered' ? 'bg-success' :
                                        order.status === 'canceled' ? 'bg-danger' :
                                        order.status === 'pending' ? 'bg-warning' :
                                        'bg-secondary'
                                        }`}>
                                        {statusMap[order.status] || 'غير معروفة'}
                                        </span>
                                    </div>

                                    <div className="col-md-4">
                                        <div className="text-secondary">تاريخ الطلب</div>
                                        <h6 className="pt-2">{order.created_at}</h6>
                                    </div>

                                    <div className="col-md-4">
                                        <div className="text-secondary">حالة الدفع</div>
                                        <p>
                                            {
                                                order.payment_method == 'stripe' ? <span className="badge bg-success">Stripe</span> : <span className="badge bg-warning">COD</span>
                                            }
                                        </p>
                                    </div>
                                </div>

                                <div className="row mb-4">
                                    <div className="col-md-4">
                                        <strong>{order.name}</strong>
                                        <div>{order.email}</div>
                                        <div>{order.mobile}</div>
                                        <div>{order.address}، {order.city}، {order.state}، {order.zip}</div>
                                    </div>
                                    <div className="col-md-4">
                                        <div className="text-secondary pt-3">طريقة الدفع</div>
                                        <p>الدفع عند الاستلام (COD)</p>
                                    </div>
                                </div>

                                <div className="row">
                                    <h5 className="pb-2"><strong>المنتجات</strong></h5>
                                    {items.map(item => (
                                        <div key={item.id} className="row justify-content-end">
                                            <div className="col-lg-12">
                                                <div className="d-flex justify-content-between border-bottom pb-2 mb-2">
                                                    <div className="d-flex">
                                                        {item.product.image && (
                                                        <img width="70" className="me-3" src={item.product.image_url} alt={`صورة ${item.name}`} />
                                                        )}
                                                        <div className="d-flex flex-column">
                                                        <div className="mb-2"><span>{item.name}</span></div>
                                                        <div><button className="btn btn-outline-secondary btn-sm">{item.size}</button></div>
                                                        </div>
                                                    </div>
                                                    <div className="d-flex align-items-center">
                                                        <div>× {item.qty}</div>
                                                        <div className="ps-3">{item.price} ج.م</div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}

                                    <div className="row justify-content-end">
                                        <div className="col-lg-12">
                                            <div className="d-flex justify-content-between border-bottom pb-2 mb-2">
                                                <div>الإجمالي الفرعي</div>
                                                <div>{order.subtotal} ج.م</div>
                                            </div>
                                            <div className="d-flex justify-content-between border-bottom pb-2 mb-2">
                                                <div>الشحن</div>
                                                <div>{order.shipping} ج.م</div>
                                            </div>
                                            <div className="d-flex justify-content-between border-bottom pb-2 mb-2">
                                                <div><strong>الإجمالي الكلي</strong></div>
                                                <div><strong>{order.grand_total} ج.م</strong></div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
        </Layout>
    );
};

export default OrderDetail;
