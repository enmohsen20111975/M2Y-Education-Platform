/**
 * Google AdSense Integration
 * Reusable component for all web applications
 */

const AdSenseAds = {
    // AdSense Publisher ID
    publisherId: 'ca-pub-7305205048390136',

    // Ad configurations
    ads: {
        fluid: {
            slot: '9039009000',
            format: 'fluid',
            layoutKey: '-h2-i-1g-fs+z0'
        },
        inArticle: {
            slot: '3407693789',
            layout: 'in-article',
            format: 'fluid'
        },
        banner: {
            slot: '1575737361',
            format: 'auto',
            fullWidthResponsive: true
        }
    },

    /**
     * Initialize AdSense script
     */
    init: function () {
        // Skip AdSense on localhost or non-https to avoid 403s in development
        const isLocal = ['localhost', '127.0.0.1'].includes(location.hostname) || location.protocol !== 'https:';
        if (isLocal) {
            console.info('AdSense disabled in local/non-https environment');
            return false;
        }
        if (!document.querySelector('script[src*="adsbygoogle.js"]')) {
            const script = document.createElement('script');
            script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${this.publisherId}`;
            script.async = true;
            script.crossOrigin = 'anonymous';
            document.head.appendChild(script);
        }
        return true;
    },

    /**
     * Create fluid ad
     */
    createFluidAd: function () {
        const container = document.createElement('div');
        container.className = 'ad-container';
        container.innerHTML = `
            <ins class="adsbygoogle"
                 style="display:block"
                 data-ad-format="${this.ads.fluid.format}"
                 data-ad-layout-key="${this.ads.fluid.layoutKey}"
                 data-ad-client="${this.publisherId}"
                 data-ad-slot="${this.ads.fluid.slot}"></ins>
        `;
        return container;
    },

    /**
     * Create in-article ad
     */
    createInArticleAd: function () {
        const container = document.createElement('div');
        container.className = 'ad-container';
        container.innerHTML = `
            <ins class="adsbygoogle"
                 style="display:block; text-align:center;"
                 data-ad-layout="${this.ads.inArticle.layout}"
                 data-ad-format="${this.ads.inArticle.format}"
                 data-ad-client="${this.publisherId}"
                 data-ad-slot="${this.ads.inArticle.slot}"></ins>
        `;
        return container;
    },

    /**
     * Create banner ad
     */
    createBannerAd: function () {
        const container = document.createElement('div');
        container.className = 'ad-container';
        container.innerHTML = `
            <ins class="adsbygoogle"
                 style="display:block"
                 data-ad-client="${this.publisherId}"
                 data-ad-slot="${this.ads.banner.slot}"
                 data-ad-format="${this.ads.banner.format}"
                 data-full-width-responsive="true"></ins>
        `;
        return container;
    },

    /**
     * Push ads to AdSense
     */
    pushAds: function () {
        const ads = document.querySelectorAll('.adsbygoogle');
        ads.forEach(ad => {
            if (!ad.dataset.adsbygoogleStatus) {
                try {
                    (adsbygoogle = window.adsbygoogle || []).push({});
                } catch (e) {
                    console.error('AdSense error:', e);
                }
            }
        });
    },

    removeIfEmpty: function (container) {
        if (!container) return;
        const ins = container.querySelector('ins.adsbygoogle');
        const filled = ins?.dataset?.adsbygoogleStatus === 'done';
        const hasHeight = (ins?.offsetHeight || container.offsetHeight || 0) > 8;
        if (!filled && !hasHeight) {
            container.remove();
        }
    },

    /**
     * Insert ad at specific location
     */
    insertAd: function (targetElement, adType = 'banner', position = 'afterend') {
        let adElement;

        switch (adType) {
            case 'fluid':
                adElement = this.createFluidAd();
                break;
            case 'inArticle':
                adElement = this.createInArticleAd();
                break;
            case 'banner':
            default:
                adElement = this.createBannerAd();
                break;
        }

        if (targetElement && adElement) {
            targetElement.insertAdjacentElement(position, adElement);
            setTimeout(() => {
                this.pushAds();
                this.removeIfEmpty(adElement);
            }, 120);
            // Remove lingering empty slots if ad networks are blocked or unavailable
            setTimeout(() => this.removeIfEmpty(adElement), 4500);
        }
    },

    /**
     * Auto-insert ads in common locations
     */
    autoInsert: function () {
        // Insert banner ad after header
        const header = document.querySelector('header');
        if (header) {
            this.insertAd(header, 'banner', 'afterend');
        }

        // Insert in-article ad in main content area
        const mainContent = document.querySelector('main') || document.querySelector('.container');
        if (mainContent) {
            const firstSection = mainContent.querySelector('section');
            if (firstSection) {
                this.insertAd(firstSection, 'inArticle', 'afterend');
            }
        }

        // Insert fluid ad before footer
        const footer = document.querySelector('footer');
        if (footer) {
            this.insertAd(footer, 'fluid', 'beforebegin');
        }
    }
};

// Auto-initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        const enabled = AdSenseAds.init();
        // Auto-insert ads after a short delay to ensure page is fully loaded
        if (enabled) setTimeout(() => AdSenseAds.autoInsert(), 1000);
    });
} else {
    const enabled = AdSenseAds.init();
    if (enabled) setTimeout(() => AdSenseAds.autoInsert(), 1000);
}
