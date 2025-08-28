import React, { useEffect, useState }           from 'react';
import Layout                                   from '../common/Layout';
import UserSidebar                              from '../common/UserSidebar';
import { apiUrl, userToken }                    from '../common/http';
import Loader                                   from '../common/Loader';
import Nostate                                  from '../common/Nostate';
import { Link }                                 from 'react-router-dom';

const MyOrders = () => {
    const [orders, setOrders]               = useState([]);
    const [loader, setLoader]               = useState(false);

    useEffect(() => {
        document.title = 'طلباتي | حسابي';
        document.documentElement.lang = 'ar';
        document.documentElement.dir = 'rtl';

        const metaDesc = document.querySelector("meta[name='description']");
        if (!metaDesc) {
        const newMeta = document.createElement("meta");
        newMeta.name = "description";
        newMeta.content = "صفحة عرض الطلبات الخاصة بالمستخدم داخل لوحة الحساب.";
        document.head.appendChild(newMeta);
        }

        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        setLoader(true);
        try {
        const res = await fetch(`${apiUrl}/get-orders`, {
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
            setOrders(result.data);
        } else {
            console.error("تعذر تحميل الطلبات");
        }
        } catch (error) {
        setLoader(false);
        console.error("حدث خطأ أثناء الاتصال بالخادم:", error);
        }
    };

    return (
        <Layout>
        <div className="container py-4">
            <div className="row">
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h4 className="h4 m-0">طلباتي</h4>
                </div>

                <div className="col-md-3">
                    <UserSidebar />
                </div>

                <div className="col-md-9">
                    <div className="card shadow-sm border-0">
                        <div className="card-body p-4">
                            {loader && <Loader />}
                            {!loader && orders.length === 0 && <Nostate text="لا توجد طلبات مسجلة" />}
                            {!loader && orders.length > 0 && (
                            <table className="table table-striped table-bordered">
                                <thead className="table-light">
                                    <tr>
                                        <th>رقم</th>
                                        <th>الاسم</th>
                                        <th>البريد الإلكتروني</th>
                                        <th>الإجمالي</th>
                                        <th>التاريخ</th>
                                        <th>الدفع</th>
                                        <th>الحالة</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {orders.map(order => (
                                        <tr key={`order-${order.id}`}>
                                        <td>
                                            <Link to={`/account/orders/details/${order.id}`} className="text-decoration-none">
                                            #{order.id}
                                            </Link>
                                        </td>
                                        <td>{order.name}</td>
                                        <td>{order.email}</td>
                                        <td>{order.grand_total} ج.م</td>
                                        <td>{order.created_at}</td>
                                        <td>
                                            {order.payment_status === 'مدفوع' ? (
                                            <span className="badge bg-success">مدفوع</span>
                                            ) : (
                                            <span className="badge bg-danger">غير مدفوع</span>
                                            )}
                                        </td>
                                        <td>
                                            {(!order.status || order.status === '') && <span className="badge bg-warning">قيد الانتظار</span>}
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

export default MyOrders;
