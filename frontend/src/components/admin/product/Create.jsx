/* eslint-disable no-unused-vars */
import React, { useEffect, useState, useRef, useMemo } from 'react';
import Layout from '../../common/Layout';
import { Link, useNavigate } from 'react-router-dom';
import { Sidebar } from '../../common/Sidebar';
import { useForm } from 'react-hook-form';
import { adminToken, apiUrl } from '../../common/http';
import { toast } from 'react-toastify';
import JoditEditor from 'jodit-react';

const Create = ({ placeholder }) => {
    const editor = useRef(null);

    // المحتوى والحالة العامة
    const [content, setContent] = useState('');
    const [disable, setDisable] = useState(false);
    const navigate = useNavigate();

    // بيانات ديناميكية
    const [categories, setCategories] = useState([]);
    const [brands, setBrands] = useState([]);
    const [sizes, setSizes] = useState([]);
    const [sizesChecked, setSizesChecked] = useState([]);
    const [gallery, setGallery] = useState([]);
    const [galleryImages, setGalleryImages] = useState([]);

    // إعداد المحرر
    const config = useMemo(
        () => ({
        readonly: false,
        placeholder: placeholder || '',
        direction: 'rtl',
        language: 'ar',
        toolbarAdaptive: true,
        spellcheck: true
        }),
        [placeholder]
    );

    // react-hook-form
    const {
        register,
        handleSubmit,
        setError,
        formState: { errors }
    } = useForm();

    // جلب البيانات
    const fetchCategories = async () => {
        try {
        const res = await fetch(`${apiUrl}/categories`, {
            method: 'GET',
            headers: {
            'Content-type': 'application/json',
            Accept: 'application/json',
            Authorization: `Bearer ${adminToken()}`
            }
        });
        const result = await res.json();
        setCategories(result.data || []);
        } catch {
        toast.error('تعذر تحميل التصنيفات');
        }
    };

    const fetchBrands = async () => {
        try {
        const res = await fetch(`${apiUrl}/brands`, {
            method: 'GET',
            headers: {
            'Content-type': 'application/json',
            Accept: 'application/json',
            Authorization: `Bearer ${adminToken()}`
            }
        });
        const result = await res.json();
        setBrands(result.data || []);
        } catch {
        toast.error('تعذر تحميل العلامات التجارية');
        }
    };

    const fetchSizes = async () => {
        try {
        const res = await fetch(`${apiUrl}/sizes`, {
            method: 'GET',
            headers: {
            'Content-type': 'application/json',
            Accept: 'application/json',
            Authorization: `Bearer ${adminToken()}`
            }
        });
        const result = await res.json();
        setSizes(result.data || []);
        } catch {
        toast.error('تعذر تحميل المقاسات');
        }
    };

    // رفع صورة مؤقتة
    const handleFile = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const allowed = ['image/jpeg', 'image/png', 'image/jpg', 'image/gif'];
        if (!allowed.includes(file.type)) {
        toast.error('صيغة الصورة غير مدعومة');
        e.target.value = '';
        return;
        }
        if (file.size > 5 * 1024 * 1024) {
        toast.error('حجم الصورة يتجاوز 5 ميجابايت');
        e.target.value = '';
        return;
        }

        const formData = new FormData();
        formData.append('image', file);
        setDisable(true);

        try {
        const res = await fetch(`${apiUrl}/temp-images`, {
            method: 'POST',
            headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${adminToken()}`
            },
            body: formData
        });
        const result = await res.json();
        if (result?.data?.id && result?.data?.image_url) {
            setGallery((prev) => [...prev, result.data.id]);
            setGalleryImages((prev) => [...prev, result.data.image_url]);
            toast.success('تم رفع الصورة بنجاح');
        } else {
            toast.error(result?.message || 'تعذر رفع الصورة');
        }
        } catch {
        toast.error('فشل رفع الصورة');
        } finally {
        setDisable(false);
        e.target.value = '';
        }
    };

    // حذف صورة
    const deleteImage = (imageUrl) => {
        setGalleryImages((prevImgs) => {
        const idx = prevImgs.indexOf(imageUrl);
        if (idx === -1) return prevImgs;
        setGallery((prevIds) => prevIds.filter((_, i) => i !== idx));
        return prevImgs.filter((_, i) => i !== idx);
        });
    };

    // حفظ المنتج
    const saveProduct = async (data) => {
        if (!data?.sku) {
        setError('sku', { message: 'رمز المنتج مطلوب' });
        toast.error('يرجى إدخال رمز المنتج');
        return;
        }
        if (!['yes', 'no'].includes(String(data.is_featured))) {
        setError('is_featured', { message: 'القيمة يجب أن تكون نعم أو لا' });
        toast.error('القيمة يجب أن تكون نعم أو لا');
        return;
        }

        const payload = {
        title: data.title?.trim(),
        price: Number(data.price),
        compare_price: data.compare_price ? Number(data.compare_price) : undefined,
        category: Number(data.category),
        brand: data.brand ? Number(data.brand) : undefined,
        sku: data.sku?.trim(),
        qty: data.qty ? Number(data.qty) : undefined,
        description: content,
        short_description: data.short_description?.trim() || undefined,
        status: Number(data.status),
        is_featured: data.is_featured,
        barcode: data.barcode?.trim() || undefined,
        sizes: sizesChecked,
        gallery
        };

        setDisable(true);
        try {
        const res = await fetch(`${apiUrl}/products`, {
            method: 'POST',
            headers: {
            'Content-type': 'application/json',
            Accept: 'application/json',
            Authorization: `Bearer ${adminToken()}`
            },
            body: JSON.stringify(payload)
        });
        const result = await res.json();
        if (result.status === 200) {
            toast.success(result.message || 'تم حفظ المنتج بنجاح');
            navigate('/admin/products');
        } else if (result.errors) {
            Object.keys(result.errors).forEach((field) => {
            setError(field, { message: result.errors[field][0] });
            });
            toast.error('يرجى تصحيح الحقول المطلوبة');
        } else {
            toast.error(result.message || 'حدث خطأ أثناء حفظ المنتج');
        }
        } catch {
        toast.error('تعذر الاتصال بالخادم');
        } finally {
        setDisable(false);
        }
    };

    useEffect(() => {
        document.title = 'إضافة منتج جديد | لوحة التحكم';
        document.documentElement.lang = 'ar';
        document.documentElement.dir = 'rtl';
        fetchCategories();
        fetchBrands();
        fetchSizes();
    }, []);

    return (
        <Layout>
        <div className="container">
            <div className="row">
            <div className="d-flex justify-content-between mt-5 pb-3">
                <h4 className="h4 pb-0 mb-0">إضافة منتج جديد</h4>
                <Link to="/admin/products" className="btn btn-primary">عودة لقائمة المنتجات</Link>
            </div>

            <div className="col-md-3">
                <Sidebar />
            </div>

            <div className="col-md-9">
                <form onSubmit={handleSubmit(saveProduct)}>
                <div className="card shadow">
                    <div className="card-body p-4">

                    {/* اسم المنتج */}
                    <div className="mb-3">
                        <label className="form-label">اسم المنتج</label>
                        <input
                        {...register('title', { required: 'اسم المنتج مطلوب' })}
                        type="text"
                        className={`form-control ${errors.title ? 'is-invalid' : ''}`}
                        placeholder="أدخل اسم المنتج"
                        />
                        {errors.title && <p className="invalid-feedback">{errors.title.message}</p>}
                    </div>

                    {/* التصنيف والعلامة */}
                    <div className="row">
                        <div className="col-md-6">
                        <label className="form-label">التصنيف</label>
                        <select
                            {...register('category', { required: 'يرجى اختيار التصنيف' })}
                            className={`form-control ${errors.category ? 'is-invalid' : ''}`}
                        >
                            <option value="">اختر تصنيفًا</option>
                            {categories.map((cat) => (
                            <option key={cat.id} value={cat.id}>{cat.name}</option>
                            ))}
                        </select>
                        {errors.category && <p className="invalid-feedback">{errors.category.message}</p>}
                                            </div>
                    </div>

                    {/* رمز المنتج SKU */}
                    <div className="mb-3">
                        <label className="form-label">رمز المنتج (SKU)</label>
                        <input
                        {...register('sku', { required: 'رمز المنتج مطلوب' })}
                        type="text"
                        className={`form-control ${errors.sku ? 'is-invalid' : ''}`}
                        placeholder="مثال: PROD-001"
                        />
                        {errors.sku && <p className="invalid-feedback">{errors.sku.message}</p>}
                    </div>

                    {/* وصف مختصر */}
                    <div className="mb-3">
                        <label className="form-label">وصف مختصر</label>
                        <textarea
                        {...register('short_description')}
                        className="form-control"
                        placeholder="اكتب وصفًا مختصرًا للمنتج"
                        rows={3}
                        ></textarea>
                    </div>

                    {/* الوصف الكامل */}
                    <div className="mb-3">
                        <label className="form-label">الوصف الكامل</label>
                        <JoditEditor
                        ref={editor}
                        value={content}
                        config={config}
                        tabIndex={1}
                        onBlur={(newContent) => setContent(newContent)}
                        />
                    </div>

                    {/* التسعير */}
                    <h3 className="py-3 border-bottom mb-3">التسعير</h3>
                    <div className="row">
                        <div className="col-md-6">
                        <div className="mb-3">
                            <label className="form-label">السعر</label>
                            <input
                            {...register('price', { required: 'السعر مطلوب' })}
                            type="text"
                            className={`form-control ${errors.price ? 'is-invalid' : ''}`}
                            placeholder="مثال: 1500"
                            />
                            {errors.price && <p className="invalid-feedback">{errors.price.message}</p>}
                        </div>
                        </div>
                        <div className="col-md-6">
                        <div className="mb-3">
                            <label className="form-label">السعر قبل الخصم</label>
                            <input
                            {...register('compare_price')}
                            type="text"
                            placeholder="مثال: 1800"
                            className="form-control"
                            />
                        </div>
                        </div>
                    </div>

                    {/* المخزون */}
                    <h3 className="py-3 border-bottom mb-3">المخزون</h3>
                    <div className="row">
                        <div className="col-md-6">
                        <div className="mb-3">
                            <label className="form-label">الباركود</label>
                            <input
                            {...register('barcode')}
                            type="text"
                            placeholder="مثال: 1234567890123"
                            className="form-control"
                            />
                        </div>
                        </div>
                        <div className="col-md-6">
                        <div className="mb-3">
                            <label className="form-label">الكمية المتوفرة</label>
                            <input
                            {...register('qty')}
                            type="number"
                            min={0}
                            placeholder="مثال: 50"
                            className="form-control"
                            />
                        </div>
                        </div>
                    </div>

                    <div className="row">
                        <div className="col-md-6">
                        <div className="mb-3">
                            <label className="form-label">الحالة</label>
                            <select
                            {...register('status', { required: 'يرجى اختيار الحالة' })}
                            className={`form-control ${errors.status ? 'is-invalid' : ''}`}
                            >
                            <option value="">اختر الحالة</option>
                            <option value="1">نشط</option>
                            <option value="0">محظور</option>
                            </select>
                            {errors.status && <p className="invalid-feedback">{errors.status.message}</p>}
                        </div>
                        </div>
                        <div className="col-md-6">
                        <div className="mb-3">
                            <label className="form-label">هل المنتج مميز؟</label>
                            <select
                            {...register('is_featured', { required: 'يرجى تحديد ما إذا كان المنتج مميزاً' })}
                            className={`form-control ${errors.is_featured ? 'is-invalid' : ''}`}
                            >
                            <option value="yes">نعم</option>
                            <option value="no">لا</option>
                            </select>
                            {errors.is_featured && <p className="invalid-feedback">{errors.is_featured.message}</p>}
                        </div>
                        </div>
                    </div>

                    {/* المقاسات */}
                    <h3 className="py-3 border-bottom mb-3">المقاسات المتوفرة</h3>
                    <div className="mb-3">
                        {sizes && sizes.map((size) => (
                        <div className="form-check-inline ps-2" key={`psize-${size.id}`}>
                            <input
                            {...register('sizes')}
                            checked={sizesChecked.includes(size.id)}
                            onChange={(e) => {
                                if (e.target.checked) {
                                setSizesChecked((prev) => [...prev, size.id]);
                                } else {
                                setSizesChecked((prev) => prev.filter((sid) => sid !== size.id));
                                }
                            }}
                            className="form-check-input"
                            type="checkbox"
                            value={size.id}
                            id={`size-${size.id}`}
                            />
                            <label className="form-check-label ps-2" htmlFor={`size-${size.id}`}>
                            {size.name}
                            </label>
                        </div>
                        ))}
                    </div>

                    {/* المعرض */}
                    <h3 className="py-3 border-bottom mb-3">معرض الصور</h3>
                    <div className="mb-3">
                        <label className="form-label">رفع صورة</label>
                        <input
                        onChange={handleFile}
                        type="file"
                        accept="image/png,image/jpeg,image/jpg,image/gif"
                        className="form-control"
                        />
                    </div>
                    <div className="mb-3">
                        <div className="row">
                        {galleryImages && galleryImages.map((image, index) => (
                            <div className="col-md-3" key={`image-${index}`}>
                            <div className="card shadow-sm">
                                <img src={image} alt={`صورة المنتج ${index + 1}`} className="w-100" />
                            </div>
                            <button
                                type="button"
                                className="btn btn-danger mt-3 w-100"
                                onClick={() => deleteImage(image)}
                            >
                                حذف الصورة
                            </button>
                            </div>
                        ))}
                        </div>
                    </div>

                    {/* زر الحفظ */}
                    <button disabled={disable} type="submit" className="btn btn-primary mt-3 mb-5 w-100">
                        حفظ المنتج
                    </button>

                    </div>
                </div>
                </form>
            </div>
            </div>
        </div>
        </Layout>
    );
};

export default Create;