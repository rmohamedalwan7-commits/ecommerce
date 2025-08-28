import React, { useEffect }                         from 'react';
import LogoWhite                                    from '../../assets/images/logo-white.png';

const Footer = () => {
    useEffect(() => {
        const footerTitle = document.querySelector("title");
        if (!footerTitle) {
        const titleTag = document.createElement("title");
        titleTag.innerText = "الصفحة الرئيسية | متجر إلكتروني";
        document.head.appendChild(titleTag);
        }

        const metaDesc = document.querySelector("meta[name='description']");
        if (!metaDesc) {
        const newMeta = document.createElement("meta");
        newMeta.name = "description";
        newMeta.content = "متجر إلكتروني يوفر أفضل المنتجات وخدمة عملاء مميزة، مع توصيل مجاني وضمان استرجاع المال.";
        document.head.appendChild(newMeta);
        }

        document.documentElement.lang = "ar";
        document.documentElement.dir = "rtl";
    }, []);

    return (
        <footer className="py-5 text-white bg-dark">
            <div className="container">
                <div className="row mb-5">
                    <div className="col-md-3 pb-4">
                        <img src={LogoWhite} alt="شعار المتجر" width={150} />
                        <div className="pt-3 pe-5">
                        متجرنا يوفر لك أفضل المنتجات بأعلى جودة وخدمة عملاء مميزة.
                        </div>
                    </div>

                    <div className="col-md-3 pb-4">
                        <h2 className="mb-3">الأقسام</h2>
                        <ul className="list-unstyled">
                            <li><a href="/category/kids" className="text-white text-decoration-none">أطفال</a></li>
                            <li><a href="/category/women" className="text-white text-decoration-none">نساء</a></li>
                            <li><a href="/category/men" className="text-white text-decoration-none">رجال</a></li>
                        </ul>
                    </div>

                <div className="col-md-3 pb-4">
                    <h2 className="mb-3">روابط سريعة</h2>
                    <ul className="list-unstyled">
                        <li><a href="/login" className="text-white text-decoration-none">تسجيل الدخول</a></li>
                        <li><a href="/register" className="text-white text-decoration-none">إنشاء حساب</a></li>
                    </ul>
                </div>

                <div className="col-md-3">
                    <h2 className="mb-3">تواصل معنا</h2>
                    <ul className="list-unstyled">
                        <li><a href="tel:+201234567890" className="text-white text-decoration-none">+20 123 456 7890</a></li>
                        <li><a href="mailto:info@example.com" className="text-white text-decoration-none">info@example.com</a></li>
                    </ul>
                </div>
                </div>

                <div className="row spotlight py-5 text-center">
                    <div className="col-md-4">
                        <div className="d-flex justify-content-center align-items-center py-3">
                            <i className="bi bi-truck" style={{ fontSize: '1.5rem' }}></i>
                            <h3 className="ps-2 mb-0">توصيل مجاني</h3>
                        </div>
                    </div>
                    <div className="col-md-4">
                        <div className="d-flex justify-content-center align-items-center py-3">
                            <i className="bi bi-cash" style={{ fontSize: '1.5rem' }}></i>
                            <h3 className="ps-2 mb-0">ضمان استرجاع المال</h3>
                        </div>
                    </div>
                    <div className="col-md-4">
                        <div className="d-flex justify-content-center align-items-center py-3">
                            <i className="bi bi-credit-card-2-back" style={{ fontSize: '1.5rem' }}></i>
                            <h3 className="ps-2 mb-0">دفع آمن</h3>
                        </div>
                    </div>
                </div>

                <div className="row">
                    <div className="col-md-12 text-center pt-4">
                        <p className="mb-0">&copy; 2024 جميع الحقوق محفوظة لمتجرك</p>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;