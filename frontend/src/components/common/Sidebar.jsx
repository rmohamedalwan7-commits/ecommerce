import React, { useContext, useEffect }                     from 'react';
import { AdminAuthContext }                                 from '../context/AdminAuth';
import { Link, useLocation }                                from 'react-router-dom';

export const Sidebar = () => {
    const { logout } = useContext(AdminAuthContext);
    const location = useLocation();

    useEffect(() => {
        document.documentElement.lang = 'ar';
        document.documentElement.dir = 'rtl';
    }, []);

    const links = [
        { to: '/admin/dashboard',           label: 'لوحة التحكم' },
        { to: '/admin/categories',          label: 'التصنيفات' },
        { to: '/admin/brands',              label: 'العلامات التجارية' },
        { to: '/admin/products',            label: 'المنتجات' },
        { to: '/admin/orders',              label: 'الطلبات' },
        { to: '/admin/users',               label: 'المستخدمون' },
        { to: '/admin/shipping',            label: 'إعدادات الشحن' },
        { to: '/admin/change-password',     label: 'تغيير كلمة المرور' },
    ];

    return (
        <aside className="card shadow mb-5 sidebar" aria-label="شريط التنقل الجانبي للوحة التحكم">
            <div className="card-body p-4">
                <ul className="list-unstyled">
                    {links.map((link, index) => (
                        <li key={index} className="mb-2">
                        <Link
                            to={link.to}
                            className={`text-decoration-none ${location.pathname === link.to ? 'fw-bold text-primary' : 'text-dark'}`}
                        >
                            {link.label}
                        </Link>
                        </li>
                    ))}
                    <li className="mt-4">
                        <button
                        onClick={logout}
                        className="btn btn-outline-danger w-100"
                        aria-label="تسجيل الخروج من لوحة التحكم"
                        >
                        تسجيل الخروج
                        </button>
                    </li>
                </ul>
            </div>
        </aside>
    );
};