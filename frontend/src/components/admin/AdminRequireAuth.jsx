import { useContext, useEffect }                    from "react";
import { AdminAuthContext }                         from "../context/AdminAuth";
import { Navigate }                                 from "react-router-dom";

export const AdminRequireAuth = ({ children }) => {
    const { user } = useContext(AdminAuthContext);

    useEffect(() => {
        document.title = "تسجيل الدخول مطلوب | لوحة التحكم";
        document.documentElement.lang = "ar";
        document.documentElement.dir = "rtl";

        const metaDesc = document.querySelector("meta[name='description']");
        if (!metaDesc) {
        const newMeta = document.createElement("meta");
        newMeta.name = "description";
        newMeta.content = "يجب تسجيل الدخول للوصول إلى لوحة التحكم.";
        document.head.appendChild(newMeta);
        }
    }, []);

    if (!user) {
        return <Navigate to="/admin/login" replace />;
    }

    return children;
};
