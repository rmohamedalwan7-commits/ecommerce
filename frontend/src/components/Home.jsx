import React                            from 'react'
import Hero                             from './common/Hero';
import Layout                           from './common/Layout';
import ProductsList                     from '../components/ProductsList';
import SEO                              from './common/SEO';


const Home = () => {
    return (
        <>
            <Layout>
                <SEO
                    title="الرئيسية | متجر الأزياء"
                    description="تسوّق أحدث تشكيلات الأزياء والعروض الحصرية من متجرنا الإلكتروني."
                    canonical={typeof window !== 'undefined' ? window.location.href : ''}
                />
                <Hero />
                <ProductsList type="featured" title="المنتجات المميزة" />
                <ProductsList type="latest" title="المنتجات الجديدة" />
            </Layout>
            
        </>
    )
}

export default Home
