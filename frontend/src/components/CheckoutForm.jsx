import React, { useContext, useEffect, useState }                           from 'react';
import { Link, useNavigate }                                                from 'react-router-dom';
import { CartContext }                                                      from './context/Cart';
import { useForm }                                                          from 'react-hook-form';
import { apiUrl, userToken }                                                from './common/http';
import { toast }                                                            from 'react-toastify';
import postalCodes                                                          from '../data/PostalCodes';
import { CardElement, useStripe, useElements }                              from '@stripe/react-stripe-js';


const CheckoutForm = () => {
    const [paymentMethod, setPaymentMethod]                                                 = useState('cod');
    const [loading, setLoading]                                                             = useState(false);
    const [paymentStatus, setPaymentStatus]                                                 = useState('');
    const { cartData, grandTotal, subTotal, shipping, fetchShippingCostByState }            = useContext(CartContext);
    const navigate                                                                          = useNavigate();
    const { register, handleSubmit, reset, setValue, watch, formState: { errors } }         = useForm();
    const selectedGovernorate                                                               = watch('state');
    const stripe                                                                            = useStripe();
    const elements                                                                          = useElements();

    const statusMap = {
    delivered                   : 'تم التسليم',
    shipped                     : 'تم الشحن',
    pending                     : 'قيد المراجعة',
    canceled                    : 'ملغي',
    'قيد المراجعة'             : 'قيد المراجعة',
    'تم الشحن'                 : 'تم الشحن',
    'تم التسليم'               : 'تم التسليم',
    'ملغي'                      : 'ملغي'
    };

    const paymentStatusMap = {
    paid                    : 'مدفوع',
    unpaid                  : 'غير مدفوع',
    cod                     : 'غير مدفوع',
    stripe                  : 'مدفوع',
    'مدفوع'                 : 'مدفوع',
    'غير مدفوع'             : 'غير مدفوع'
    };


    useEffect(() => {
        (async () => {
        try {
            const res = await fetch(`${apiUrl}/get-profile-details`, {
            method                          : 'GET',
            headers                         : {
                'Content-Type'              : 'application/json',
                'Accept'                    : 'application/json',
                ...(userToken() && { 'Authorization': `Bearer ${userToken()}` })
            }
            });
            const result = await res.json();
            if (result?.data) {
            reset({
                name                        : result.data.name          || '',
                email                       : result.data.email         || '',
                phone                       : result.data.phone         || '',
                address                     : result.data.address       || '',
                city                        : result.data.city          || '',
                state                       : result.data.state         || '',
                zip                         : result.data.zip           || '',
                mobile                      : result.data.mobile        || ''
            });

            if (result.data.state) {
                setValue('state', result.data.state);
                const cityData = postalCodes[result.data.state]?.find(c => c.city === result.data.city);
                if (cityData) setValue('zip', cityData.zip);
                fetchShippingCostByState(result.data.state);
            }
            }
        } catch (err) {
            console.error("خطأ في جلب بيانات المستخدم:", err);
        }
        })();
    }, []);


    const processOrder                  = async (data) => {
        setLoading(true);
        setPaymentStatus("");

        // تحقق مسبق قبل الإرسال: يجب اختيار المحافظة والمدينة وتوليد الرمز البريدي
        if (!data.state) {
            toast.error('يرجى اختيار المحافظة');
            setLoading(false);
            return;
        }
        if (!data.city) {
            toast.error('يرجى اختيار المدينة');
            setLoading(false);
            return;
        }
        if (!data.zip) {
            toast.error('يرجى التأكد من ظهور الرمز البريدي بعد اختيار المدينة');
            setLoading(false);
            return;
        }

        const paymentStatusValue        = paymentStatusMap[paymentMethod] || 'غير مدفوع';
        const statusValue               = statusMap.pending;

        if (paymentMethod === 'cod') {
            // الدفع عند الاستلام: حفظ الطلب مباشرة
            saveOrder(data, paymentStatusValue, statusValue);
            return;
        }

        // Stripe
        const response = await fetch(`${apiUrl}/create-payment-intent`, {
            method: "POST",
            headers: {
                'Content-type': 'application/json',
                'Accept': 'application/json',
                'Authorization' : `Bearer ${userToken()}`
            },
            body: JSON.stringify({ amount: grandTotal()*100 }), 
        });

        const result = await response.json();

        if (!result.clientSecret) {
            toast.error('تعذر إنشاء عملية الدفع. حاول لاحقًا.');
            setLoading(false);
            return;
        }

        if (!stripe || !elements) {
            toast.error('Stripe غير جاهز الآن. حاول لاحقًا.');
            setLoading(false);
            return;
        }

        const clientSecret = result.clientSecret;
        const cardElement = elements.getElement(CardElement);

        const paymentResult = await stripe.confirmCardPayment(clientSecret, {
            payment_method: {
                card: cardElement,
                billing_details: {
                    name: data.name,
                    email: data.email,
                    address: {
                        line1: data.address,
                        city: data.city,
                        state: data.state,
                        postal_code: data.zip,
                    },
                },
            },
        });

        if (paymentResult.error) {
            toast.error(`فشل الدفع: ${paymentResult.error.message}`);
            return;
        }

        if (paymentResult.paymentIntent.status === "succeeded") {
            saveOrder(data, paymentStatusMap.stripe, statusValue);
        }

    };

    const saveOrder         = (formData, paymentStatus, status) => {
        const newFormData   = {
        ...formData,
        grand_total         : grandTotal(),
        sub_total           : subTotal(),
        shipping            : shipping(),
        discount            : 0,
        payment_status      : paymentStatus,
        payment_method      : paymentMethod,
        status              : status,
        cart                : cartData
        };

        fetch(`${apiUrl}/save-order`, {
        method                                  : 'POST',
        headers                                 : {
            'Content-Type'                      : 'application/json',
            'Accept'                            : 'application/json',
            ...(userToken() && { 'Authorization': `Bearer ${userToken()}` })
        },
        body: JSON.stringify(newFormData)
        })
        .then(res => res.json())
        .then(result => {
            setLoading(false);
            if (result.status === 200) {
            localStorage.removeItem('cart');
            navigate(`/order/confirmation/${result.id}`);
            } else {
            if (result.errors) {
                if (result.errors.status) {
                toast.error("⚠ حالة الطلب غير صحيحة — يجب أن تكون: قيد المراجعة، تم الشحن، تم التسليم، أو ملغي");
                }
                if (result.errors.payment_status) {
                toast.error("⚠ حالة الدفع غير صحيحة — يجب أن تكون: مدفوع أو غير مدفوع");
                }
            } else {
                toast.error(result.message || 'حدث خطأ أثناء إتمام الطلب');
            }
            }
        })
        .catch(err => {
            console.error("فشل في إرسال الطلب:", err);
            toast.error('تعذر إتمام العملية، حاول لاحقًا');
        });
    };
    return (
        <>
            <div className="container pb-5">
                <div className="row">
                    <div className="col-md-12">
                        <nav aria-label="مسار التنقل">
                            <ol className="breadcrumb">
                                <li className="breadcrumb-item"><Link to="/">الرئيسية</Link></li>
                                <li className="breadcrumb-item active" aria-current="page">إتمام الشراء</li>
                            </ol>
                        </nav>
                    </div>
                </div>

                <form onSubmit={handleSubmit(processOrder)}>
                    <div className="row">
                        <div className="col-md-7">
                            <h1 className='border-bottom pb-3'><strong>تفاصيل الفاتورة</strong></h1>
                            <div className="row pt-3">
                                <div className="col-md-6 mb-3">
                                    <input
                                        {...register('name', {
                                        required: "⚠ الاسم مطلوب — اكتب اسمك الثلاثي كما في البطاقة، مثل: أحمد محمد علي"
                                        })}
                                        type="text"
                                        className={`form-control ${errors.name && 'is-invalid'}`}
                                        placeholder='الاسم الكامل'
                                    />
                                    {errors.name && <p className="invalid-feedback">{errors.name.message}</p>}
                                </div>

                                <div className="col-md-6 mb-3">
                                    <input
                                        {...register('email', {
                                        required: "⚠ البريد الإلكتروني مطلوب — مثال: example@domain.com",
                                        pattern: {
                                            value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                            message: "⚠ صيغة البريد غير صحيحة — مثال: name@example.com"
                                        }
                                        })}
                                        type="email"
                                        className={`form-control ${errors.email && 'is-invalid'}`}
                                        placeholder='البريد الإلكتروني'
                                    />
                                    {errors.email && <p className="invalid-feedback">{errors.email.message}</p>}
                                </div>

                                <div className="mb-3 col-12">
                                    <textarea
                                        {...register('address', {
                                        required: "⚠ العنوان يجب أن يحتوي على اسم شارع ورقم منزل أو عمارة"
                                        })}
                                        className={`form-control ${errors.address && 'is-invalid'}`}
                                        rows={3}
                                        placeholder='أدخل العنوان بالتفصيل'
                                    ></textarea>
                                    {errors.address && <p className="invalid-feedback">{errors.address.message}</p>}
                                </div>

                                <div className="col-md-6 mb-3">
                                    <select
                                        {...register('state', { required: "اختر المحافظة" })}
                                        className={`form-select ${errors.state && 'is-invalid'}`}
                                        onChange={(e) => {
                                        const gov = e.target.value;
                                        setValue('state', gov);
                                        setValue('city', '');
                                        setValue('zip', '');
                                        fetchShippingCostByState(gov);
                                        }}
                                    >
                                        <option value="">اختر المحافظة</option>
                                        {Object.keys(postalCodes).map((gov, i) => (
                                        <option key={i} value={gov}>{gov}</option>
                                        ))}
                                    </select>
                                    {errors.state && <p className="invalid-feedback">{errors.state.message}</p>}
                                </div>

                                <div className="col-md-6 mb-3">
                                    <select
                                        {...register('city', { required: "اختر المدينة" })}
                                        className={`form-select ${errors.city && 'is-invalid'}`}
                                        disabled={!selectedGovernorate}
                                        onChange={(e) => {
                                        const cityData = postalCodes[selectedGovernorate]?.find(c => c.city === e.target.value);
                                        if (cityData) setValue('zip', cityData.zip);
                                        }}
                                    >
                                        <option value="">اختر المدينة</option>
                                        {selectedGovernorate &&
                                        postalCodes[selectedGovernorate]?.map((c, i) => (
                                            <option key={i} value={c.city}>{c.city}</option>
                                        ))}
                                    </select>
                                    {errors.city && <p className="invalid-feedback">{errors.city.message}</p>}
                                </div>

                                <div className="col-md-6 mb-3">
                                    <input
                                        {...register('zip', {
                                        required: "⚠ الرمز البريدي مطلوب — مثال: 12345",
                                        pattern: {
                                            value: /^\d{5}$/,
                                            message: "⚠ الرمز البريدي يجب أن يتكون من 5 أرقام — مثال: 44629"
                                        }
                                        })}
                                        type="text"
                                        className={`form-control ${errors.zip && 'is-invalid'}`}
                                        placeholder='الرمز البريدي'
                                        readOnly
                                    />
                                    {errors.zip && <p className="invalid-feedback">{errors.zip.message}</p>}
                                </div>

                                <div className="col-md-6 mb-3">
                                    <input
                                        {...register('mobile', {
                                        required: "⚠ رقم الموبايل مطلوب — مثال: 01012345678",
                                        pattern: {
                                            value: /^01[0-9]{9}$/,
                                            message: "⚠ رقم الموبايل غير صحيح — يجب أن يبدأ بـ 01 ويتكون من 11 رقمًا"
                                        }
                                        })}
                                        type="text"
                                        className={`form-control ${errors.mobile && 'is-invalid'}`}
                                        placeholder='رقم الموبايل'
                                    />
                                    {errors.mobile && <p className="invalid-feedback">{errors.mobile.message}</p>}
                                </div>
                            </div>
                        </div>

                        <div className="col-md-5">
                            <h2 className='border-bottom pb-3'><strong>محتويات السلة</strong></h2>
                            <table className="table">
                                <tbody>
                                    {cartData && cartData.map(item => (
                                        <tr key={`cart-${item.id}`}>
                                        <td width={100}>
                                            <img src={item.image_url} width={120} alt={`صورة ${item.title}`} loading="lazy" style={{ height: 'auto', maxWidth: '100%' }} />
                                        </td>
                                        <td width={600}>
                                            <h3>{item.title}</h3>
                                            <div className='d-flex align-items-center pt-3'>
                                            <span>{item.price} ج.م</span>
                                            <div className='ps-3'>
                                                {item.size && <button className='btn btn-size'>{item.size}</button>}
                                            </div>
                                            <div className='ps-5'>× {item.qty}</div>
                                            </div>
                                        </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            <div className='row'>
                                <div className="col-md-12">
                                    <div className="d-flex justify-content-between border-bottom py-2">
                                        <div>الإجمالي الفرعي</div>
                                        <div>{subTotal()} ج.م</div>
                                    </div>
                                    <div className="d-flex justify-content-between border-bottom py-2">
                                        <div>تكلفة الشحن</div>
                                        <div>{shipping()} ج.م</div>
                                    </div>
                                    <div className="d-flex justify-content-between border-bottom py-2">
                                        <div>الإجمالي الكلي</div>
                                        <strong>{grandTotal()} ج.م</strong>
                                    </div>
                                </div>
                            </div>

                            <h2 className='border-bottom pt-4 pb-3'><strong>طريقة الدفع</strong></h2>
                            <div className='pt-2'>
                                <input
                                type="radio"
                                onChange={(e) => setPaymentMethod(e.target.value)}
                                checked={paymentMethod === 'stripe'}
                                value="stripe"
                                id="stripe"
                                />
                                <label htmlFor="stripe" className='form-label ps-2'>بطاقة عبر Stripe</label>

                                <input
                                type="radio"
                                onChange={(e) => setPaymentMethod(e.target.value)}
                                checked={paymentMethod === 'cod'}
                                value="cod"
                                id="cod"
                                className='ms-3'
                                />
                                <label htmlFor="cod" className='form-label ps-2'>الدفع عند الاستلام</label>
                            </div>
                            {
                                paymentMethod == "stripe" && <div className='border p-3'>
                                                                <CardElement />
                                                            </div>
                            }
                            <div className="d-flex py-3">
                                <button disabled={loading} type="submit" className='btn btn-primary w-100'>
                                { loading ? 'please wait ...' : 'Pay Now'}إتمام الدفع الآن
                                </button>
                            </div>
                            {paymentStatus && <p className='alert alert-info mt-3'>{paymentStatus}</p>}
                        </div>
                    </div>
                </form>
            </div>
        </>
    )
}

export default CheckoutForm
