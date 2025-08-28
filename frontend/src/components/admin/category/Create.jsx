/* eslint-disable no-unused-vars */
import React, { useEffect, useState }                   from 'react';
import Layout                                           from '../../common/Layout';
import { Link, useNavigate }                            from 'react-router-dom';
import { Sidebar }                                      from '../../common/Sidebar';
import { useForm }                                      from 'react-hook-form';
import { adminToken, apiUrl }                           from '../../common/http';
import { toast }                                        from 'react-toastify';

const Create = () => {
    const [disable, setDisable] = useState(false);
    const navigate = useNavigate();

    const {
        register,
        handleSubmit,
        setError,
        formState: { errors },
    } = useForm();

    useEffect(() => {
        document.title = 'إضافة تصنيف جديد | لوحة التحكم';
        document.documentElement.lang = 'ar';
        document.documentElement.dir = 'rtl';

        const metaDesc = document.querySelector("meta[name='description']");
        if (metaDesc) {
        metaDesc.setAttribute("content", "صفحة لإضافة تصنيف جديد إلى المتجر.");
        } else {
        const newMeta = document.createElement("meta");
        newMeta.name = "description";
        newMeta.content = "صفحة لإضافة تصنيف جديد إلى المتجر.";
        document.head.appendChild(newMeta);
        }

        const metaKeywords = document.querySelector("meta[name='keywords']");
        if (!metaKeywords) {
        const keywordsMeta = document.createElement("meta");
        keywordsMeta.name = "keywords";
        keywordsMeta.content = "تصنيف, إدارة التصنيفات, لوحة التحكم, متجر إلكتروني";
        document.head.appendChild(keywordsMeta);
        }
    }, []);

    const saveCategory = async (data) => {
        setDisable(true);
        try {
        const res = await fetch(`${apiUrl}/categories`, {
            method              : 'POST',
            headers             : {
            'Content-type'      : 'application/json',
            'Accept'            : 'application/json',
            'Authorization'     : `Bearer ${adminToken()}`
            },
            body: JSON.stringify(data)
        });

        const result = await res.json();
        setDisable(false);

        if (result.status === 200) {
            toast.success(result.message || "تمت إضافة التصنيف بنجاح");
            navigate('/admin/categories');
        } else if (result.errors) {
            Object.keys(result.errors).forEach((field) => {
            setError(field, { message: result.errors[field][0] });
            });
        } else {
            toast.error("حدث خطأ غير متوقع، يرجى المحاولة لاحقًا.");
        }
        } catch (error) {
        setDisable(false);
        toast.error("تعذر الاتصال بالخادم، تحقق من الشبكة.");
        }
    };

    return (
        <Layout>
        <div className="container py-4">
            <div className="row">
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h4 className="h4 m-0">إضافة تصنيف جديد</h4>
                    <Link to="/admin/categories" className="btn btn-secondary">العودة</Link>
                </div>

                <div className="col-md-3">
                    <Sidebar />
                </div>

                <div className="col-md-9">
                    <form onSubmit={handleSubmit(saveCategory)}>
                        <div className="card shadow-sm border-0">
                            <div className="card-body p-4">
                                <div className="mb-3">
                                    <label className="form-label">اسم التصنيف</label>
                                    <input
                                    {...register('name', {
                                        required: 'اسم التصنيف مطلوب',
                                    })}
                                    type="text"
                                    className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                                    placeholder="مثال: إلكترونيات"
                                    />
                                    {errors.name && <p className="invalid-feedback">{errors.name.message}</p>}
                                </div>

                                <div className="mb-3">
                                    <label className="form-label">الحالة</label>
                                    <select
                                    {...register('status', {
                                        required: 'يرجى اختيار الحالة',
                                    })}
                                    className={`form-control ${errors.status ? 'is-invalid' : ''}`}
                                    >
                                    <option value="">اختر الحالة</option>
                                    <option value="1">نشط</option>
                                    <option value="0">محظور</option>
                                    </select>
                                    {errors.status && <p className="invalid-feedback">{errors.status.message}</p>}
                                </div>
                            </div>
                        </div>

                        <button disabled={disable} type="submit" className="btn btn-primary mt-3">
                            حفظ التصنيف
                        </button>
                    </form>
                </div>
            </div>
        </div>
        </Layout>
    );
};

export default Create;