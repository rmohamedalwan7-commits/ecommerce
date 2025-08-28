import React, { useEffect }                     from 'react';
import Header                                   from './Header';
import Footer                                   from './Footer';

const Layout = ({ children }) => {
    useEffect(() => {
        document.documentElement.lang = 'ar';
        document.documentElement.dir = 'rtl';

        if (!document.title || document.title === '') {
        document.title = 'متجرك الإلكتروني | الصفحة الرئيسية';
        }

        const metaDesc = document.querySelector("meta[name='description']");
        if (!metaDesc) {
        const newMeta = document.createElement("meta");
        newMeta.name = "description";
        newMeta.content = "تسوّق أحدث المنتجات بأفضل جودة وخدمة عملاء مميزة من متجرك الإلكتروني.";
        document.head.appendChild(newMeta);
        }
    }, []);

    return (
        <div className="layout-wrapper bg-light">
        <Header />
        <main role="main" className="content-area py-4">
            {children}
        </main>
        <Footer />
        </div>
    );
};

export default Layout;
