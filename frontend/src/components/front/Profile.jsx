import React, { useState, useEffect }               from 'react';
import Layout                                       from '../common/Layout';
import UserSidebar                                  from '../common/UserSidebar';
import { useForm }                                  from 'react-hook-form';
import { apiUrl, userToken }                        from '../common/http';
import { toast }                                    from 'react-toastify';
import Loader                                       from '../common/Loader';
import SEO                                          from '../common/SEO';

const Profile = () => {
    const [loading, setLoading] = useState(true);

    const {
        register,
        reset,
        setError,
        handleSubmit,
        formState: { errors },
    } = useForm();

    useEffect(() => {
        document.title = 'الملف الشخصي | حسابي';
        document.documentElement.lang = 'ar';
        document.documentElement.dir = 'rtl';

        const metaDesc = document.querySelector("meta[name='description']");
        if (!metaDesc) {
        const newMeta = document.createElement("meta");
        newMeta.name = "description";
        newMeta.content = "صفحة تعديل بيانات الملف الشخصي داخل لوحة المستخدم.";
        document.head.appendChild(newMeta);
        }

        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
        const res = await fetch(`${apiUrl}/get-profile-details`, {
            method              : 'GET',
            headers             : {
            'Content-type'      : 'application/json',
            'Accept'            : 'application/json',
            'Authorization'     : `Bearer ${userToken()}`
            }
        });
        const result = await res.json();
        setLoading(false);
        if (result.status === 200) {
            reset({
                name            : result.data.name,
                email           : result.data.email,
                phone           : result.data.phone,
                address         : result.data.address,
                city            : result.data.city,
                state           : result.data.state,
                zip             : result.data.zip,
                mobile          : result.data.mobile,
            });
        } else {
            toast.error("تعذر تحميل بيانات الملف الشخصي");
        }
        } catch (error) {
        setLoading(false);
        toast.error("حدث خطأ أثناء الاتصال بالخادم");
        }
    };

    const updateAccount = async (data) => {
        try {
        const res = await fetch(`${apiUrl}/update-profile`, {
            method              : 'POST',
            headers             : {
            'Content-type'      : 'application/json',
            'Accept'            : 'application/json',
            'Authorization'     : `Bearer ${userToken()}`
            },
            body: JSON.stringify(data)
        });
        const result = await res.json();
        if (result.status === 200) {
            toast.success("تم تحديث البيانات بنجاح");
        } else {
            const formErrors = result.errors;
            Object.keys(formErrors).forEach((field) => {
            setError(field, { message: formErrors[field][0] });
            });
        }
        } catch (error) {
        toast.error("فشل تحديث البيانات");
        }
    };

    return (
        <Layout>
        <SEO
            title="الملف الشخصي | حسابي"
            description="إدارة وتحديث بيانات حسابك."
            canonical={typeof window !== 'undefined' ? window.location.href : ''}
            noIndex
        />
        <div className="container py-4">
            <div className="row">
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h4 className="h4 m-0">الملف الشخصي</h4>
                </div>

                <div className="col-md-3">
                    <UserSidebar />
                </div>

                <div className="col-md-9">
                    {loading ? (
                        <Loader />
                    ) : (
                    <form onSubmit={handleSubmit(updateAccount)}>
                        <div className="card shadow-sm border-0">
                            <div className="card-body p-4">
                                <div className="row">
                                    <div className="mb-3 col-md-6">
                                        <label htmlFor="name" className="form-label">الاسم</label>
                                        <input
                                        {...register('name', { required: "الاسم مطلوب" })}
                                        type="text"
                                        id="name"
                                        className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                                        placeholder="أدخل اسمك"
                                        />
                                        {errors.name && <p className="text-danger">{errors.name.message}</p>}
                                    </div>

                                    <div className="mb-3 col-md-6">
                                        <label htmlFor="email" className="form-label">البريد الإلكتروني</label>
                                        <input
                                        {...register('email', { required: "البريد الإلكتروني مطلوب" })}
                                        type="email"
                                        id="email"
                                        className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                                        placeholder="أدخل بريدك الإلكتروني"
                                        />
                                        {errors.email && <p className="text-danger">{errors.email.message}</p>}
                                    </div>

                                    <div className="mb-3 col-md-6">
                                        <label htmlFor="phone" className="form-label">الهاتف</label>
                                        <input
                                        {...register('phone')}
                                        type="text"
                                        id="phone"
                                        className="form-control"
                                        placeholder="أدخل رقم هاتفك"
                                        />
                                    </div>

                                    <div className="mb-3 col-md-6">
                                        <label htmlFor="mobile" className="form-label">الموبايل</label>
                                        <input
                                        {...register('mobile', { required: "رقم الموبايل مطلوب" })}
                                        type="text"
                                        id="mobile"
                                        className={`form-control ${errors.mobile ? 'is-invalid' : ''}`}
                                        placeholder="أدخل رقم الموبايل"
                                        />
                                        {errors.mobile && <p className="text-danger">{errors.mobile.message}</p>}
                                    </div>

                                    <div className="mb-3 col-md-12">
                                        <label htmlFor="address" className="form-label">العنوان</label>
                                        <input
                                        {...register('address')}
                                        type="text"
                                        id="address"
                                        className="form-control"
                                        placeholder="أدخل العنوان"
                                        />
                                    </div>

                                    <div className="mb-3 col-md-6">
                                        <label htmlFor="city" className="form-label">المدينة</label>
                                        <input
                                        {...register('city')}
                                        type="text"
                                        id="city"
                                        className="form-control"
                                        placeholder="أدخل المدينة"
                                        />
                                    </div>

                                    <div className="mb-3 col-md-6">
                                        <label htmlFor="state" className="form-label">المحافظة</label>
                                        <input
                                        {...register('state')}
                                        type="text"
                                        id="state"
                                        className="form-control"
                                        placeholder="أدخل المحافظة"
                                        />
                                    </div>

                                    <div className="mb-3 col-md-6">
                                        <label htmlFor="zip" className="form-label">الرمز البريدي</label>
                                        <input
                                        {...register('zip', { required: "الرمز البريدي مطلوب" })}
                                        type="text"
                                        id="zip"
                                        className={`form-control ${errors.zip ? 'is-invalid' : ''}`}
                                        placeholder="أدخل الرمز البريدي"
                                        />
                                        {errors.zip && <p className="text-danger">{errors.zip.message}</p>}
                                    </div>
                                </div>
                            </div>
                        </div>
                        <button className="btn btn-primary mt-4 mb-5">تحديث البيانات</button>
                    </form>
                    )}
                </div>
            </div>
        </div>
        </Layout>
    );
};

export default Profile;