import React, { useEffect, useState }                   from 'react';
import Layout                                           from '../../common/Layout';
import { Sidebar }                                      from '../../common/Sidebar';
import { useForm }                                      from 'react-hook-form';
import { adminToken, apiUrl }                           from '../../common/http';
import { toast }                                        from 'react-toastify';
import postalCodes                                      from '../../../data/PostalCodes';

const Shipping = () => {
    const [disable, setDisable] = useState(false);
    const [shippingMap, setShippingMap] = useState({});

    const {
        register,
        handleSubmit,
        reset,
        setValue,
        watch,
        formState: { errors },
    } = useForm({
        defaultValues: {
            state: '',
            shipping_charge: ''
        }
    });

    const selectedState = watch('state');

    useEffect(() => {
        document.title = 'إعدادات الشحن | لوحة التحكم';
        document.documentElement.lang = 'ar';
        document.documentElement.dir = 'rtl';

        const metaDesc = document.querySelector("meta[name='description']");
        if (!metaDesc) {
        const newMeta = document.createElement("meta");
        newMeta.name = "description";
        newMeta.content = "صفحة إدارة إعدادات الشحن داخل لوحة التحكم.";
        document.head.appendChild(newMeta);
        }

        // جلب الرسوم المخزّنة مسبقًا
        (async () => {
            try {
                const res = await fetch(`${apiUrl}/get-shipping`, {
                    method                              : 'GET',
                    headers                             : {
                        'Content-type'                  : 'application/json',
                        'Accept'                        : 'application/json',
                        'Authorization'                 : `Bearer ${adminToken()}`
                    }
                });
                const result = await res.json();
                if (result.status === 200) {
                    const map = {};
                    (result.data || []).forEach(row => {
                        map[row.state] = parseFloat(row.shipping_charge);
                    });
                    setShippingMap(map);
                } else {
                    toast.error('تعذر تحميل بيانات الشحن');
                }
            } catch (error) {
                toast.error('حدث خطأ أثناء الاتصال بالخادم');
            }
        })();
    }, []);

    // عند تغيير المحافظة، حدّث قيمة رسوم الشحن إن كانت محفوظة
    useEffect(() => {
        if (selectedState) {
            const existing = shippingMap[selectedState];
            setValue('shipping_charge', existing !== undefined ? existing : '');
        } else {
            setValue('shipping_charge', '');
        }
    }, [selectedState, shippingMap, setValue]);

    const saveShipping = async (data) => {
        setDisable(true);
        try {
        const payload = {
            state: data.state,
            shipping_charge: Number(data.shipping_charge)
        };
        if (!payload.state) {
            toast.error('يرجى اختيار المحافظة');
            setDisable(false);
            return;
        }
        if (isNaN(payload.shipping_charge)) {
            toast.error('رسوم الشحن يجب أن تكون رقمًا');
            setDisable(false);
            return;
        }

        const res = await fetch(`${apiUrl}/save-shipping`, {
            method                          : 'POST',
            headers                         : {
            'Content-type'                  : 'application/json',
            'Accept'                        : 'application/json',
            'Authorization'                 : `Bearer ${adminToken()}`
            },
            body: JSON.stringify(payload)
        });
        const result = await res.json();
        setDisable(false);
        if (result.status === 200) {
            toast.success('تم حفظ إعدادات الشحن بنجاح');
            setShippingMap(prev => ({ ...prev, [payload.state]: payload.shipping_charge }));
        } else {
            if (result.errors?.state) {
                toast.error('المحافظة مطلوبة');
            } else if (result.errors?.shipping_charge) {
                toast.error('رسوم الشحن مطلوبة ويجب أن تكون رقمًا');
            } else {
                toast.error('تعذر حفظ البيانات');
            }
        }
        } catch (error) {
        setDisable(false);
        toast.error('حدث خطأ أثناء الاتصال بالخادم');
        }
    };

    return (
        <Layout>
        <div className="container py-4">
            <div className="row">
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h4 className="h4 m-0">إعدادات الشحن</h4>
                </div>

                <div className="col-md-3">
                    <Sidebar />
                </div>

                <div className="col-md-9">
                    <form onSubmit={handleSubmit(saveShipping)}>
                        <div className="card shadow-sm border-0">
                            <div className="card-body p-4">
                                <div className="mb-3">
                                    <label className='form-label'>المحافظة</label>
                                    <select
                                        {...register('state', { required: 'المحافظة مطلوبة' })}
                                        className={`form-select ${errors.state ? 'is-invalid' : ''}`}
                                    >
                                        <option value="">اختر المحافظة</option>
                                        {Object.keys(postalCodes).map((gov, i) => (
                                            <option key={i} value={gov}>{gov}</option>
                                        ))}
                                    </select>
                                    {errors.state && (
                                        <p className='invalid-feedback'>{errors.state.message}</p>
                                    )}
                                </div>

                                <div className="mb-3">
                                    <label className='form-label'>رسوم الشحن</label>
                                    <input
                                    {...register('shipping_charge', { required: 'رسوم الشحن مطلوبة' })}
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    className={`form-control ${errors.shipping_charge ? 'is-invalid' : ''}`}
                                    placeholder='مثال: 50'
                                    />
                                    {errors.shipping_charge && (
                                    <p className='invalid-feedback'>{errors.shipping_charge.message}</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        <button disabled={disable} type='submit' className='btn btn-primary mt-4 w-100'>
                            حفظ الإعدادات
                        </button>
                    </form>
                </div>
            </div>
        </div>
        </Layout>
    );
};

export default Shipping;
