import React, { useContext }                                from 'react';
import Layout                                               from './common/Layout';
import { useForm }                                          from 'react-hook-form';
import { Link, useNavigate }                                from 'react-router-dom';
import { apiUrl }                                           from './common/http';
import { toast }                                            from 'react-toastify';
import { AuthContext }                                      from './context/Auth';

const Login = () => {
    const {
        register,
        handleSubmit,
        formState: { errors },
        watch
    } = useForm();

    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const onSubmit = async (data) => {
        try {
            const res = await fetch(`${apiUrl}/login`, {
                method: 'POST',
                headers: {
                    'Content-type': 'application/json'
                },
                body: JSON.stringify(data)
            });

            const result = await res.json();

            if (result.status === 200) {
                const userInfo = {
                    token: result.token,
                    id: result.id,
                    name: result.name
                };
                localStorage.setItem('userInfo', JSON.stringify(userInfo));
                login(userInfo);
                navigate('/account');
            } else {
                toast.error(result.message || 'بيانات الدخول غير صحيحة');
            }
        } catch (error) {
            console.error('خطأ أثناء تسجيل الدخول:', error);
            toast.error('حدث خطأ أثناء الاتصال بالخادم، حاول مرة أخرى لاحقًا');
        }
    };

    return (
        <Layout>
            <main className="container d-flex justify-content-center py-5" role="main">
                <form onSubmit={handleSubmit(onSubmit)} noValidate className="w-100" style={{ maxWidth: '400px' }}>
                    <div className="card shadow border-0 login">
                        <div className="card-body p-4">
                            <h1 className="border-bottom pb-2 mb-3 fs-3">تسجيل الدخول</h1>

                            <div className="mb-3">
                                <label htmlFor="email" className="form-label">البريد الإلكتروني</label>
                                <input
                                    id="email"
                                    {...register("email", {
                                        required: "البريد الإلكتروني مطلوب",
                                        pattern: {
                                            value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                            message: "صيغة البريد الإلكتروني غير صحيحة"
                                        }
                                    })}
                                    type="email"
                                    className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                                    placeholder="أدخل بريدك الإلكتروني"
                                />
                                {errors.email && <p className="invalid-feedback">{errors.email.message}</p>}
                            </div>

                            <div className="mb-3">
                                <label htmlFor="password" className="form-label">كلمة المرور</label>
                                <input
                                    id="password"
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
                                    placeholder="أدخل كلمة المرور"
                                />
                                {errors.password && <p className="invalid-feedback">{errors.password.message}</p>}
                            </div>

                            <button type="submit" className="btn btn-primary w-100">دخول</button>

                            <div className="d-flex justify-content-center pt-4 pb-2">
                                ليس لديك حساب؟ &nbsp;
                                <Link to="/account/register">إنشاء حساب جديد</Link>
                            </div>
                        </div>
                    </div>
                </form>
            </main>
        </Layout>
    );
};

export default Login;
