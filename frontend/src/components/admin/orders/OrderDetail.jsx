import React, { useEffect, useState }                       from 'react';
import Layout                                               from '../../common/Layout';
import { Link, useParams }                                  from 'react-router-dom';
import { Sidebar }                                          from '../../common/Sidebar';
import { adminToken, apiUrl }                               from '../../common/http';
import Loader                                               from '../../common/Loader';
import { useForm }                                          from 'react-hook-form';
import { toast }                                            from 'react-toastify';

const OrderDetail = () => {
    const [order, setOrder]                 = useState([]);
    const [items, setItems]                 = useState([]);
    const [loader, setLoader]               = useState(false);
    const params = useParams();

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm();

    // خرائط التحويل بين العربية والإنجليزية لقيم الحقول المستخدمة داخل select
    const toEnglishStatus = (value) => {
        const map = {
            'قيد المراجعة': 'pending',
            'تم الشحن': 'shipped',
            'تم التسليم': 'delivered',
            'ملغي': 'canceled'
        };
        return map[value] || 'pending';
    };

    const toEnglishPayment = (value) => {
        const map = {
            'مدفوع': 'paid',
            'غير مدفوع': 'unpaid'
        };
        return map[value] || 'unpaid';
    };

    useEffect(() => {
        document.title = `تفاصيل الطلب رقم #${params.id} | لوحة التحكم`;
        document.documentElement.lang = 'ar';
        document.documentElement.dir = 'rtl';

        const metaDesc = document.querySelector("meta[name='description']");
        if (metaDesc) {
        metaDesc.setAttribute("content", `عرض تفاصيل الطلب رقم ${params.id} داخل لوحة التحكم.`);
        } else {
        const newMeta = document.createElement("meta");
        newMeta.name = "description";
        newMeta.content = `عرض تفاصيل الطلب رقم ${params.id} داخل لوحة التحكم.`;
        document.head.appendChild(newMeta);
        }

        const metaKeywords = document.querySelector("meta[name='keywords']");
        if (!metaKeywords) {
        const keywordsMeta = document.createElement("meta");
        keywordsMeta.name = "keywords";
        keywordsMeta.content = "تفاصيل الطلب, إدارة الطلبات, لوحة التحكم, متجر إلكتروني";
        document.head.appendChild(keywordsMeta);
        }

        fetchOrder();
    }, []);

    const fetchOrder = async () => {
        setLoader(true);
        try {
        const res = await fetch(`${apiUrl}/orders/${params.id}`, {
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
            setOrder(result.data);
            setItems(result.data.items);
            reset({
            status: toEnglishStatus(result.data.status),
            payment_status: toEnglishPayment(result.data.payment_status),
            });
        } else {
            toast.error("تعذر تحميل بيانات الطلب.");
        }
        } catch (error) {
        setLoader(false);
        toast.error("حدث خطأ أثناء الاتصال بالخادم.");
        }
    };

    const updateOrder = async (data) => {
        setLoader(true);
        try {
        const res = await fetch(`${apiUrl}/update-order/${params.id}`, {
            method              : 'POST',
            headers             : {
            'Content-type'      : 'application/json',
            'Accept'            : 'application/json',
            'Authorization'     : `Bearer ${adminToken()}`
            },
            body: JSON.stringify(data)
        });

        const result = await res.json();
        setLoader(false);

        if (result.status === 200) {
            setOrder(result.data);
            reset({
            status: toEnglishStatus(result.data.status),
            payment_status: toEnglishPayment(result.data.payment_status),
            });
            toast.success(result.message || "تم تحديث الطلب بنجاح");
        } else {
            toast.error("تعذر تحديث الطلب.");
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
                    <h4 className="h4 m-0">تفاصيل الطلب</h4>
                    <Link to="/admin/orders" className="btn btn-secondary">العودة</Link>
                </div>

                <div className="col-md-3">
                    <Sidebar />
                </div>

                <div className="col-md-9">
                    <div className="row">
                        <div className="col-md-9">
                            <div className="card shadow-sm border-0 mb-4">
                                <div className="card-body p-4">
                                    {loader && <Loader />}
                                    {!loader && (
                                    <>
                                        <div className="row mb-4">
                                            <div className="col-md-4">
                                                <h5>رقم الطلب: #{order.id}</h5>
                                                <span className={`badge ${(!order.status || order.status === '' || order.status === 'قيد المراجعة') ? 'bg-warning' :
                                                order.status === 'تم الشحن' ? 'bg-info' :
                                                order.status === 'تم التسليم' ? 'bg-success' :
                                                'bg-danger'}`}>
                                                {(!order.status || order.status === '' || order.status === 'قيد المراجعة') && 'قيد الانتظار'}
                                                {order.status === 'تم الشحن' && 'تم الشحن'}
                                                {order.status === 'تم التسليم' && 'تم التوصيل'}
                                                {order.status === 'ملغي' && 'ملغي'}
                                                </span>
                                            </div>
                                            <div className="col-md-4">
                                                <div className="text-secondary">تاريخ الطلب</div>
                                                <h6 className='pt-2'>{order.created_at}</h6>
                                            </div>
                                            <div className="col-md-4">
                                                <div className="text-secondary">حالة الطلب</div>
                                                {(!order.status || order.status === '') && <span className="badge bg-warning">قيد الانتظار</span>}
                                                {order.status === 'قيد المراجعة' && <span className="badge bg-warning">قيد الانتظار</span>}
                                                {order.status === 'تم الشحن' && <span className="badge bg-info">تم الشحن</span>}
                                                {order.status === 'تم التسليم' && <span className="badge bg-success">تم التوصيل</span>}
                                                {order.status === 'ملغي' && <span className="badge bg-danger">ملغي</span>}
                                            </div>
                                            <div className="col-md-4">
                                                <div className="text-secondary">حالة الدفع</div>
                                                <span className={`badge ${order.payment_status === 'مدفوع' ? 'bg-success' : 'bg-danger'}`}>
                                                {order.payment_status === 'مدفوع' ? 'مدفوع' : 'غير مدفوع'}
                                                </span>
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
                                                <div className="text-secondary pt-5">Payment Method</div>
                                                <p>
                                                    {
                                                        order.payment_method == 'stripe' ? <span className="badge bg-success">Stripe</span> : <span className="badge bg-warning">COD</span>
                                                    }
                                                </p>
                                            </div>
                                        </div>

                                        <div className="row">
                                            <h5 className="pb-2"><strong>المنتجات داخل الطلب</strong></h5>
                                            {items.map((item) => (
                                                <div key={`item-${item.id}`} className="row justify-content-end">
                                                    <div className="col-lg-12">
                                                        <div className="d-flex justify-content-between border-bottom pb-2 mb-2">
                                                            <div className="d-flex">
                                                                {item.product.image && (
                                                                <img width="70" className="me-3" src={item.product.image_url} alt={`صورة ${item.name}`} />
                                                                )}
                                                                <div className="d-flex flex-column">
                                                                    <div className="mb-2"><span>{item.name}</span></div>
                                                                    <div><button className="btn btn-size">{item.size}</button></div>
                                                                </div>
                                                            </div>
                                                        <div className="d-flex">
                                                            <div>الكمية: {item.qty}</div>
                                                            <div className="ps-3">السعر: {item.price} ج.م</div>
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
                                                        <div>{order.grand_total} ج.م</div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="col-md-3">
                            <div className="card shadow-sm border-0">
                                <div className="card-body p-4">
                                    <form onSubmit={handleSubmit(updateOrder)}>
                                        <div className="mb-3">
                                            <label className='form-label' htmlFor="status">حالة الطلب</label>
                                            <select
                                                {...register('status', { required: true })}
                                                id='status'
                                                className='form-select'
                                                >
                                                <option value="pending">قيد الانتظار</option>
                                                <option value="shipped">تم الشحن</option>
                                                <option value="delivered">تم التوصيل</option>
                                                <option value="canceled">ملغي</option>
                                            </select>
                                        </div>

                                        <div className="mb-3">
                                            <label className='form-label' htmlFor="payment-status">حالة الدفع</label>
                                            <select
                                                {...register('payment_status', { required: true })}
                                                id='payment-status'
                                                className='form-select'
                                                >
                                                <option value="paid">مدفوع</option>
                                                <option value="unpaid">غير مدفوع</option>
                                            </select>
                                        </div>

                                        <button className="btn btn-primary w-100">تحديث الطلب</button>
                                    </form>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div> 
        </div> 
        </Layout>
    );
};

export default OrderDetail;

