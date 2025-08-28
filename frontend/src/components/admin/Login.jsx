/* eslint-disable no-unused-vars */
import React, { useContext, useEffect }                         from 'react';
import Layout                                                   from '../common/Layout';
import { useForm }                                              from 'react-hook-form';
import { apiUrl }                                               from '../common/http';
import { toast }                                                from 'react-toastify';
import { useNavigate }                                          from 'react-router-dom';
import { AdminAuthContext }                                     from '../context/AdminAuth';

const Login = () => {
    const { login }     = useContext(AdminAuthContext);
    const navigate      = useNavigate();

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm();

    useEffect(() => {
        document.title = 'تسجيل دخول المدير | لوحة التحكم';
        document.documentElement.lang = 'ar';
        document.documentElement.dir = 'rtl';

        const metaDesc = document.querySelector("meta[name='description']");
        if (!metaDesc) {
        const newMeta = document.createElement("meta");
        newMeta.name = "description";
        newMeta.content = "صفحة تسجيل دخول المدير للوصول إلى لوحة التحكم.";
        document.head.appendChild(newMeta);
        }
    }, []);

    const onSubmit = async (data) => {
        try {
        const res = await fetch(`${apiUrl}/admin/login`, {
            method              : 'POST',
            headers             : {
            'Content-type'      : 'application/json'
            },
            body: JSON.stringify(data)
        });

        const result = await res.json();

        if (result.status === 200) {
            const adminInfo = {
            token: result.token,
            id: result.id,
            name: result.name
            };
            localStorage.setItem('adminInfo', JSON.stringify(adminInfo));
            login(adminInfo);
            toast.success("تم تسجيل الدخول بنجاح");
            navigate('/admin/dashboard');
        } else {
            toast.error(result.message || "فشل تسجيل الدخول");
        }
        } catch (error) {
        toast.error("حدث خطأ أثناء الاتصال بالخادم");
        }
    };

    return (
        <Layout>
        <div className="container d-flex justify-content-center py-5">
            <form onSubmit={handleSubmit(onSubmit)} className="w-100" style={{ maxWidth: '500px' }}>
                <div className="card shadow border-0">
                    <div className="card-body p-4">
                        <h3 className="mb-4 text-center">تسجيل دخول المدير</h3>

                        <div className="mb-3">
                            <label className='form-label'>البريد الإلكتروني</label>
                            <input
                            {...register("email", {
                                required: "البريد الإلكتروني مطلوب",
                                pattern: {
                                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                message: "البريد الإلكتروني غير صالح"
                                }
                            })}
                            type="email"
                            className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                            placeholder='example@domain.com'
                            />
                            {errors.email && <p className='invalid-feedback'>{errors.email.message}</p>}
                        </div>

                        <div className="mb-3">
                            <label className='form-label'>كلمة المرور</label>
                            <input
                            {...register("password", {
                                required: "كلمة المرور مطلوبة"
                            })}
                            type="password"
                            className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                            placeholder='••••••••'
                            />
                            {errors.password && <p className='invalid-feedback'>{errors.password.message}</p>}
                        </div>

                        <button type="submit" className="btn btn-primary w-100">تسجيل الدخول</button>
                    </div>
                </div>
            </form>
        </div>
        </Layout>
    );
};

export default Login;
