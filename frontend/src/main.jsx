import { StrictMode, useEffect }                    from 'react';
import { createRoot }                               from 'react-dom/client';
import App                                          from './App.jsx';
import { AdminAuthProvider }                        from './components/context/AdminAuth.jsx';
import { CartProvider }                             from './components/context/Cart.jsx';
import { AuthProvider }                             from './components/context/Auth.jsx';
import 'bootstrap/dist/css/bootstrap.min.css';
import './assets/scss/main.scss';


const RootWrapper = () => {
  useEffect(() => {
    document.documentElement.lang = 'ar';
    document.documentElement.dir = 'rtl';

    document.title = 'متجرك الإلكتروني | الصفحة الرئيسية';

    const metaDesc = document.querySelector("meta[name='description']");
    if (metaDesc) {
      metaDesc.setAttribute("content", "منصة عربية لعرض وشراء المنتجات بسهولة.");
    } else {
      const newMeta = document.createElement("meta");
      newMeta.name = "description";
      newMeta.content = "منصة عربية لعرض وشراء المنتجات بسهولة.";
      document.head.appendChild(newMeta);
    }

    const metaKeywords = document.querySelector("meta[name='keywords']");
    if (!metaKeywords) {
      const keywordsMeta = document.createElement("meta");
      keywordsMeta.name = "keywords";
      keywordsMeta.content = "منتجات, متجر إلكتروني, شراء, تسوق, عروض";
      document.head.appendChild(keywordsMeta);
    }
  }, []);

  return (
    <StrictMode>
      <AdminAuthProvider>
        <AuthProvider>
          <CartProvider>
            <App />
          </CartProvider>
        </AuthProvider>
      </AdminAuthProvider>
    </StrictMode>
  );
};

createRoot(document.getElementById('root')).render(<RootWrapper />);