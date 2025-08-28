import { useEffect } from 'react';

/**
 * SEO helper to inject <title>, meta description, canonical, and OG/Twitter tags
 * Usage:
 * <SEO title="Page title" description="Meta description" canonical={url} image={imageUrl} noIndex />
 */
const SEO = ({ title, description, canonical, image, noIndex = false, locale = 'ar_AR' }) => {
    useEffect(() => {
        // Title
        if (title) {
            document.title = title;
        }

        // Description
        if (description) {
            let meta = document.querySelector("meta[name='description']");
            if (!meta) {
                meta = document.createElement('meta');
                meta.setAttribute('name', 'description');
                document.head.appendChild(meta);
            }
            meta.setAttribute('content', description);
        }

        // robots
        let robots = document.querySelector("meta[name='robots']");
        if (!robots) {
            robots = document.createElement('meta');
            robots.setAttribute('name', 'robots');
            document.head.appendChild(robots);
        }
        robots.setAttribute('content', noIndex ? 'noindex, nofollow' : 'index, follow');

        // Canonical
        if (canonical) {
            let link = document.querySelector("link[rel='canonical']");
            if (!link) {
                link = document.createElement('link');
                link.setAttribute('rel', 'canonical');
                document.head.appendChild(link);
            }
            link.setAttribute('href', canonical);
        }

        // Open Graph
        const setOG = (property, content) => {
            if (!content) return;
            let tag = document.querySelector(`meta[property='${property}']`);
            if (!tag) {
                tag = document.createElement('meta');
                tag.setAttribute('property', property);
                document.head.appendChild(tag);
            }
            tag.setAttribute('content', content);
        };

        setOG('og:title', title || '');
        setOG('og:description', description || '');
        setOG('og:type', 'website');
        setOG('og:locale', locale);
        if (canonical) setOG('og:url', canonical);
        if (image) setOG('og:image', image);

        // Twitter
        const setTwitter = (name, content) => {
            if (!content) return;
            let tag = document.querySelector(`meta[name='${name}']`);
            if (!tag) {
                tag = document.createElement('meta');
                tag.setAttribute('name', name);
                document.head.appendChild(tag);
            }
            tag.setAttribute('content', content);
        };

        setTwitter('twitter:card', image ? 'summary_large_image' : 'summary');
        if (title) setTwitter('twitter:title', title);
        if (description) setTwitter('twitter:description', description);

    }, [title, description, canonical, image, noIndex, locale]);

    return null;
};

export default SEO;
