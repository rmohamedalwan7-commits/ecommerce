import React, { useEffect }                         from 'react';
import { Sidebar }                                  from './common/Sidebar';
import Layout                                       from './common/Layout';
import { Link }                                     from 'react-router-dom';

export const Sample = () => {
    useEffect(() => {
        document.title = 'لوحة التحكم | متجرك الإلكتروني';
        document.documentElement.lang = 'ar';
        document.documentElement.dir = 'rtl';

        const metaDesc = document.querySelector("meta[name='description']");
        if (metaDesc) {
        metaDesc.setAttribute("content", "صفحة لوحة التحكم لعرض المحتوى الإداري.");
        } else {
        const newMeta = document.createElement("meta");
        newMeta.name = "description";
        newMeta.content = "صفحة لوحة التحكم لعرض المحتوى الإداري.";
        document.head.appendChild(newMeta);
        }

        const metaKeywords = document.querySelector("meta[name='keywords']");
        if (!metaKeywords) {
        const keywordsMeta = document.createElement("meta");
        keywordsMeta.name = "keywords";
        keywordsMeta.content = "لوحة التحكم, إدارة, محتوى, متجر إلكتروني";
        document.head.appendChild(keywordsMeta);
        }
    }, []);

    return (
        <Layout>
        <div className="container py-4">
            <div className="row">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h4 className="h4 m-0">عنوان الصفحة</h4>
                <Link to="/admin/create" className="btn btn-success">
                إضافة جديد
                </Link>
            </div>

            <div className="col-md-3">
                <Sidebar />
            </div>

            <div className="col-md-9">
                <div className="card shadow-sm border-0">
                <div className="card-body p-4">
                    <p className="text-muted">هنا يمكنك عرض المحتوى أو البيانات الخاصة بهذه الصفحة.</p>
                </div>
                </div>
            </div>
            </div>
        </div>
        </Layout>
    );
};
