import React, { useContext, useEffect }             from 'react';
import { Link, useLocation }                        from 'react-router-dom';
import { AuthContext }                              from '../context/Auth';

const UserSidebar = () => {
    const { logout }        = useContext(AuthContext);
    const location          = useLocation();

    useEffect(() => {
        document.documentElement.lang = 'ar';
        document.documentElement.dir = 'rtl';
    }, []);

    const links = [
        { to: '/account',                   label: 'الملف الشخصي' },
        { to: '/account/orders',            label: 'طلباتي' },
        { to: '/account/change-password',   label: 'تغيير كلمة المرور' },
    ];

    return (
        <aside className="card shadow mb-5 sidebar" aria-label="شريط التنقل الجانبي لحساب المستخدم">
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
                        aria-label="تسجيل الخروج من الحساب"
                        >
                        تسجيل الخروج
                        </button>
                    </li>
                </ul>
            </div>
        </aside>
    );
};

export default UserSidebar;
