/* eslint-disable no-unused-vars */
import React, { useEffect, useState }                   from 'react';
import Layout                                           from '../../common/Layout';
import { Link }                                         from 'react-router-dom';
import { Sidebar }                                      from '../../common/Sidebar';
import { adminToken, apiUrl }                           from '../../common/http';
import Loader                                           from '../../common/Loader';
import Nostate                                          from '../../common/Nostate';
import { toast }                                        from 'react-toastify';

const Show = () => {
    const [brands, setBrands]       = useState([]);
    const [loader, setLoader]       = useState(false);

    useEffect(() => {
        document.title = 'إدارة العلامات التجارية | لوحة التحكم';
        document.documentElement.lang = 'ar';
        document.documentElement.dir = 'rtl';

        const metaDesc = document.querySelector("meta[name='description']");
        if (metaDesc) {
        metaDesc.setAttribute("content", "صفحة إدارة العلامات التجارية داخل لوحة التحكم.");
        } else {
        const newMeta = document.createElement("meta");
        newMeta.name = "description";
        newMeta.content = "صفحة إدارة العلامات التجارية داخل لوحة التحكم.";
        document.head.appendChild(newMeta);
        }

        const metaKeywords = document.querySelector("meta[name='keywords']");
        if (!metaKeywords) {
        const keywordsMeta = document.createElement("meta");
        keywordsMeta.name = "keywords";
        keywordsMeta.content = "علامات تجارية, إدارة, لوحة التحكم, متجر إلكتروني";
        document.head.appendChild(keywordsMeta);
        }

        fetchBrands();
    }, []);

    const fetchBrands = async () => {
        setLoader(true);
        try {
        const res = await fetch(`${apiUrl}/brands`, {
            method                      : 'GET',
            headers                     : {
            'Content-type'              : 'application/json',
            'Accept'                    : 'application/json',
            'Authorization'             : `Bearer ${adminToken()}`
            }
        });

        const result = await res.json();
        setLoader(false);

        if (result.status === 200) {
            setBrands(result.data);
        } else {
            toast.error("تعذر تحميل العلامات التجارية.");
        }
        } catch (error) {
        setLoader(false);
        toast.error("حدث خطأ أثناء الاتصال بالخادم.");
        }
    };

    const deleteBrand = async (id) => {
        if (confirm("هل أنت متأكد أنك تريد حذف هذه العلامة؟")) {
        try {
            const res = await fetch(`${apiUrl}/brands/${id}`, {
            method: 'DELETE',
            headers: {
                'Content-type': 'application/json',
                'Accept': 'application/json',
                'Authorization': `Bearer ${adminToken()}`
            }
            });

            const result = await res.json();

            if (result.status === 200) {
            setBrands(brands.filter(brand => brand.id !== id));
            toast.success(result.message || "تم حذف العلامة التجارية بنجاح");
            } else {
            toast.error("تعذر حذف العلامة التجارية.");
            }
        } catch (error) {
            toast.error("حدث خطأ أثناء الاتصال بالخادم.");
        }
        }
    };

    return (
        <Layout>
        <div className="container py-4">
            <div className="row">
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h4 className="h4 m-0">قائمة العلامات التجارية</h4>
                    <Link to="/admin/brands/create" className="btn btn-success">إضافة علامة جديدة</Link>
                </div>

                <div className="col-md-3">
                    <Sidebar />
                </div>

                <div className="col-md-9">
                    <div className="card shadow-sm border-0">
                        <div className="card-body p-4">
                            {loader && <Loader />}
                            {!loader && brands.length === 0 && <Nostate text="لا توجد علامات تجارية مسجلة" />}
                            {!loader && brands.length > 0 && (
                            <table className="table table-hover">
                                <thead>
                                <tr>
                                    <th width="50">#</th>
                                    <th>الاسم</th>
                                    <th width="100">الحالة</th>
                                    <th width="100">إجراءات</th>
                                </tr>
                                </thead>
                                <tbody>
                                {brands.map(brand => (
                                    <tr key={`brand-${brand.id}`}>
                                    <td>{brand.id}</td>
                                    <td>{brand.name}</td>
                                    <td>
                                        {brand.status === 1
                                        ? <span className="badge text-bg-success">نشط</span>
                                        : <span className="badge text-bg-danger">محظور</span>}
                                    </td>
                                    <td>
                                        <Link to={`/admin/brands/edit/${brand.id}`} className="text-primary me-2" title="تعديل">
                                        🖊️
                                        </Link>
                                        <button
                                        type="button"
                                        className="btn btn-link text-danger p-0"
                                        title="حذف"
                                        onClick={() => deleteBrand(brand.id)}
                                        >
                                        🗑️
                                        </button>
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

export default Show;
