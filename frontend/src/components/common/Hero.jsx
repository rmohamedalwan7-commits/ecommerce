import React, { useEffect }                                         from 'react';
import { Swiper, SwiperSlide }                                      from 'swiper/react';
import { Autoplay, Pagination, Navigation, A11y }                   from 'swiper/modules';
import { Link }                                                     from 'react-router-dom';
import SliderOneImg                                                 from '../../assets/images/banner-1.jpg';
import SliderTwoImg                                                 from '../../assets/images/banner-2.jpg';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';

const slides = [
    {
        id              : 1,
        img             : SliderOneImg,
        alt             : 'بانر أزياء 1',
        title           : 'اكتشف تشكيلتنا الجديدة',
        subtitle        : 'موضة الموسم وصلت — عروض خاصة لفترة محدودة',
        cta             : { to: '/shop', label: 'تسوّق الآن' },
    },
    {
        id          : 2,
        img         : SliderTwoImg,
        alt         : 'بانر أزياء 2',
        title       : 'أناقة يومية بلا مجهود',
        subtitle    : 'اختر إطلالتك بثقة وجودة عالية',
        cta         : { to: '/shop?category=new', label: 'ابدأ التسوّق' },
    },
    ];

    const Hero = () => {
    useEffect(() => {
        document.documentElement.lang = 'ar';
        document.documentElement.dir = 'rtl';

        const metaDesc = document.querySelector("meta[name='description']");
        if (!metaDesc) {
        const newMeta = document.createElement("meta");
        newMeta.name = "description";
        newMeta.content = "تسوّق أحدث تشكيلات الأزياء والعروض الحصرية من متجرنا الإلكتروني.";
        document.head.appendChild(newMeta);
        }

        const titleTag = document.querySelector("title");
        if (!titleTag) {
        const newTitle = document.createElement("title");
        newTitle.innerText = "الرئيسية | متجر الأزياء";
        document.head.appendChild(newTitle);
        }
    }, []);

    return (
        <section className="hero section-1" aria-label="شرائح العروض الرئيسية">
        <Swiper
            modules         ={[Autoplay, Pagination, Navigation, A11y]}
            loop
            autoplay        ={{ delay: 4500, disableOnInteraction: false }}
            pagination      ={{ clickable: true }}
            navigation
            slidesPerView   ={1}
            spaceBetween    ={0}
            a11y            ={{ enabled: true }}
            breakpoints     ={{
            1024: { slidesPerView: 1, spaceBetween: 0 },
            }}
        >
            {slides.map((s, idx) => (
            <SwiperSlide key={s.id}>
                <div className="hero-slide position-relative">
                    <img
                        src         ={s.img}
                        alt         ={s.alt}
                        className   ="w-100"
                        style       ={{ height: '60vh', objectFit: 'cover' }}
                        loading     ={idx === 0 ? 'eager' : 'lazy'}
                        decoding    ="async"
                    />

                    <div
                        className="hero-overlay position-absolute top-50 start-50 translate-middle text-center text-white px-3"
                        style={{ maxWidth: 720 }}
                    >
                        <h1 className="display-6 fw-bold mb-3">{s.title}</h1>
                        <p className="lead mb-4">{s.subtitle}</p>
                        <Link to={s.cta.to} className="btn btn-light btn-lg">
                        {s.cta.label}
                        </Link>
                    </div>
                </div>
            </SwiperSlide>
            ))}
        </Swiper>
        </section>
    );
};

export default Hero;
