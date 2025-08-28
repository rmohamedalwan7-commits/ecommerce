import React, { useEffect }                                     from 'react';
import Layout                                                   from './common/Layout';
import { useForm }                                              from 'react-hook-form';
import { Link, useNavigate }                                    from 'react-router-dom';
import { apiUrl }                                               from './common/http';
import { toast }                                                from 'react-toastify';

const Register = () => {
    const {
        register,
        handleSubmit,
        setError,
        formState: { errors },
        watch
    } = useForm();

    const navigate = useNavigate();

    useEffect(() => {
        document.title = 'إنشاء حساب جديد | متجرك الإلكتروني';
        document.documentElement.lang = 'ar';
        document.documentElement.dir = 'rtl';

        const metaDesc = document.querySelector("meta[name='description']");
        if (metaDesc) {
            metaDesc.setAttribute("content", "أنشئ حسابك الآن وابدأ التسوق بسهولة.");
        } else {
            const newMeta = document.createElement("meta");
            newMeta.name = "description";
            newMeta.content = "أنشئ حسابك الآن وابدأ التسوق بسهولة.";
            document.head.appendChild(newMeta);
        }

        const metaKeywords = document.querySelector("meta[name='keywords']");
        if (!metaKeywords) {
            const keywordsMeta = document.createElement("meta");
            keywordsMeta.name = "keywords";
            keywordsMeta.content = "تسجيل, حساب جديد, متجر إلكتروني, تسوق, عضوية";
            document.head.appendChild(keywordsMeta);
        }
    }, []);

    const onSubmit = async (data) => {
        try {
            const res = await fetch(`${apiUrl}/register`, {
                method: 'POST',
                headers: {
                    'Content-type': 'application/json',
                },
                body: JSON.stringify(data),
            });

            const result = await res.json();

            if (result.status === 200) {
                toast.success(result.message || "تم إنشاء الحساب بنجاح");
                navigate('/account/login');
            } else {
                const formErrors = result.errors;
                Object.keys(formErrors).forEach((field) => {
                    setError(field, { message: formErrors[field][0] });
                });
            }
        } catch (error) {
            toast.error("حدث خطأ أثناء إرسال البيانات، يرجى المحاولة لاحقًا.");
        }
    };

    return (
        <Layout>
            <div className="container d-flex justify-content-center py-5">
                <form onSubmit={handleSubmit(onSubmit)} className="w-100" style={{ maxWidth: '500px' }}>
                    <div className="card shadow border-0 login">
                        <div className="card-body p-4">
                            <h3 className='border-bottom pb-2 mb-3 text-center'>إنشاء حساب جديد</h3>

                            <div className="mb-3">
                                <label className='form-label'>الاسم الكامل</label>
                                <input
                                    {...register("name", {
                                        required: "الاسم مطلوب",
                                        minLength: { value: 3, message: "الاسم يجب أن يكون 3 أحرف على الأقل" }
                                    })}
                                    type="text"
                                    className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                                    placeholder="أدخل اسمك"
                                />
                                {errors.name && <p className='invalid-feedback'>{errors.name.message}</p>}
                            </div>

                            <div className="mb-3">
                                <label className='form-label'>البريد الإلكتروني</label>
                                <input
                                    {...register("email", {
                                        required: "البريد الإلكتروني مطلوب",
                                        pattern: {
                                            value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                            message: "البريد الإلكتروني غير صالح",
                                        },
                                    })}
                                    type="email"
                                    className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                                    placeholder="example@email.com"
                                />
                                {errors.email && <p className='invalid-feedback'>{errors.email.message}</p>}
                            </div>

                            <div className="mb-3">
                                <label className='form-label'>كلمة المرور</label>
                                <input
                                    {...register("password", {
                                        required: "كلمة المرور مطلوبة",
                                        minLength: {
                                            value: 6,
                                            message: "كلمة المرور يجب أن تكون 6 أحرف أو أكثر"
                                        },
                                        validate: {
                                            notNumbersOnly: (value) =>
                                                !/^\d+$/.test(value) || "كلمة المرور لا يمكن أن تكون أرقام فقط",
                                            hasLetter: (value) =>
                                                /[a-zA-Zأ-ي]/.test(value) || "كلمة المرور يجب أن تحتوي على حرف واحد على الأقل",
                                            hasNumber: (value) =>
                                                /\d/.test(value) || "كلمة المرور يجب أن تحتوي على رقم واحد على الأقل"
                                        }
                                    })}
                                    type="password"
                                    className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                                    placeholder="********"
                                />
                                {errors.password && <p className='invalid-feedback'>{errors.password.message}</p>}
                            </div>

                            <div className="mb-3">
                                <label className='form-label'>تأكيد كلمة المرور</label>
                                <input
                                    {...register("confirmPassword", {
                                        required: "تأكيد كلمة المرور مطلوب",
                                        validate: (value) =>
                                            value === watch('password') || "كلمة المرور غير متطابقة"
                                    })}
                                    type="password"
                                    className={`form-control ${errors.confirmPassword ? 'is-invalid' : ''}`}
                                    placeholder="أعد إدخال كلمة المرور"
                                />
                                {errors.confirmPassword && <p className='invalid-feedback'>{errors.confirmPassword.message}</p>}
                            </div>

                            <button type="submit" className="btn btn-primary w-100">تسجيل</button>

                            <div className="text-center pt-4 pb-2">
                                لديك حساب بالفعل؟ <Link to="/account/login">تسجيل الدخول</Link>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </Layout>
    );
};

export default Register;
