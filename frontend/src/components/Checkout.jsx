import React                                                                from 'react';
import Layout                                                               from './common/Layout';
import CheckoutForm                                                         from './CheckoutForm';
import { loadStripe }                                                       from '@stripe/stripe-js';
import { Elements }                                                         from '@stripe/react-stripe-js';
import { STRIPE_PUBLIC_KEY }                                                from './common/http';
import SEO                                                                  from './common/SEO';
const stripePromise                                                         = loadStripe(STRIPE_PUBLIC_KEY);

const Checkout = () => {
    

    return (
        <Layout>
            <SEO
                title="إتمام الشراء | اسم الموقع"
                description="أكمل عملية الشراء بأمان عبر Stripe أو الدفع عند الاستلام."
                canonical={typeof window !== 'undefined' ? window.location.href : ''}
                noIndex
            />
            <Elements stripe={stripePromise}>   
                <CheckoutForm/>
            </Elements>
        </Layout>
    );
};

export default Checkout;