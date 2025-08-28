import React, { useEffect, useState }                   from 'react';
import Layout                                           from '../../common/Layout';
import { Sidebar }                                      from '../../common/Sidebar';
import { Link }                                         from 'react-router-dom';
import { adminToken, apiUrl }                           from '../../common/http';
import Loader                                           from '../../common/Loader';
import Nostate                                          from '../../common/Nostate';

const ShowOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loader, setLoader] = useState(false);

    useEffect(() => {
        document.title = 'إدارة الطلبات | لوحة التحكم';
        document.documentElement.lang = 'ar';
        document.documentElement.dir = 'rtl';

        const metaDesc = document.querySelector("meta[name='description']");
        if (metaDesc) {
        metaDesc.setAttribute("content", "صفحة إدارة الطلبات داخل لوحة التحكم.");
        } else {
        const newMeta = document.createElement("meta");
        newMeta.name = "description";
        newMeta.content = "صفحة إدارة الطلبات داخل لوحة التحكم.";
        document.head.appendChild(newMeta);
        }

        const metaKeywords = document.querySelector("meta[name='keywords']");
        if (!metaKeywords) {
        const keywordsMeta = document.createElement("meta");
        keywordsMeta.name = "keywords";
        keywordsMeta.content = "طلبات, إدارة الطلبات, لوحة التحكم, متجر إلكتروني";
        document.head.appendChild(keywordsMeta);
        }

        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        setLoader(true);
        try {
        const res = await fetch(`${apiUrl}/orders`, {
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
            setOrders(result.data);
        } else {
            toast.error("تعذر تحميل الطلبات.");
        }
        } catch (error) {
        setLoader(false);
        toast.error("حدث خطأ أثناء الاتصال بالخادم.");
        }
    };

    return (
        <Layout>
        <div className="container py-4">
            <div className="row">
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h4 className="h4 m-0">قائمة الطلبات</h4>
                </div>

                <div className="col-md-3">
                    <Sidebar />
                </div>

                <div className="col-md-9">
                    <div className="card shadow-sm border-0">
                        <div className="card-body p-4">
                            {loader && <Loader />}
                            {!loader && orders.length === 0 && <Nostate text="لا توجد طلبات مسجلة" />}
                            {!loader && orders.length > 0 && (
                            <table className="table table-striped">
                                <thead>
                                <tr>
                                    <th>#</th>
                                    <th>العميل</th>
                                    <th>البريد الإلكتروني</th>
                                    <th>المبلغ</th>
                                    <th>تاريخ الطلب</th>
                                    <th>الدفع</th>
                                    <th>الحالة</th>
                                </tr>
                                </thead>
                                <tbody>
                                {orders.map((order) => (
                                    <tr key={`order-${order.id}`}>
                                        <td>
                                            <Link to={`/admin/orders/${order.id}`}>{order.id}</Link>
                                        </td>
                                        <td>{order.name}</td>
                                        <td>{order.email}</td>
                                        <td>{order.grand_total} ج.م</td>
                                        <td>{order.created_at}</td>
                                        <td>
                                            <span className={`badge ${order.payment_status === 'مدفوع' ? 'bg-success' : 'bg-danger'}`}>
                                            {order.payment_status === 'مدفوع' ? 'مدفوع' : 'غير مدفوع'}
                                            </span>
                                        </td>
                                        <td>
                                            {(!order.status || order.status === '') && (<span className="badge bg-warning">قيد الانتظار</span>)}
                                            {order.status === 'قيد المراجعة' && <span className="badge bg-warning">قيد الانتظار</span>}
                                            {order.status === 'تم الشحن' && <span className="badge bg-info">تم الشحن</span>}
                                            {order.status === 'تم التسليم' && <span className="badge bg-success">تم التوصيل</span>}
                                            {order.status === 'ملغي' && <span className="badge bg-danger">ملغي</span>}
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

export default ShowOrders;