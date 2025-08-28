import React, { useEffect }                     from 'react';
import Layout                                   from '../common/Layout';
import { Sidebar }                              from '../common/Sidebar';

const Dashboard = () => {
    useEffect(() => {
        document.title = 'لوحة التحكم | إدارة الموقع';
        document.documentElement.lang = 'ar';
        document.documentElement.dir = 'rtl';

        const metaDesc = document.querySelector("meta[name='description']");
        if (!metaDesc) {
        const newMeta = document.createElement("meta");
        newMeta.name = "description";
        newMeta.content = "صفحة لوحة التحكم لعرض إحصائيات المستخدمين والطلبات والمنتجات.";
        document.head.appendChild(newMeta);
        }
    }, []);

    return (
        <Layout>
        <div className="container py-4">
            <div className="row">
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h4 className="h4 m-0">لوحة التحكم</h4>
                </div>

                <div className="col-md-3">
                    <Sidebar />
                </div>

                <div className="col-md-9">
                    <div className="row">
                        <div className="col-md-4 mb-4">
                            <div className="card shadow-sm border-0">
                                <div className="card-body text-center">
                                    <h2 className="text-primary">0</h2>
                                    <span>عدد المستخدمين</span>
                                </div>
                                <div className="card-footer text-center">
                                    <a href="#" className="text-decoration-none">عرض المستخدمين</a>
                                </div>
                            </div>
                        </div>

                        <div className="col-md-4 mb-4">
                            <div className="card shadow-sm border-0">
                                <div className="card-body text-center">
                                    <h2 className="text-success">0</h2>
                                    <span>عدد الطلبات</span>
                                </div>
                                <div className="card-footer text-center">
                                    <a href="#" className="text-decoration-none">عرض الطلبات</a>
                                </div>
                            </div>
                        </div>

                        <div className="col-md-4 mb-4">
                            <div className="card shadow-sm border-0">
                                <div className="card-body text-center">
                                    <h2 className="text-warning">0</h2>
                                    <span>عدد المنتجات</span>
                                </div>
                                <div className="card-footer text-center">
                                    <a href="#" className="text-decoration-none">عرض المنتجات</a>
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

export default Dashboard;