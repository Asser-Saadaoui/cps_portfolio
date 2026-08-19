/**
 * CPS Gallery Content Data
 *
 * Floating TVs / monitors remain part of the original Studio scene.
 * Clicking a device displays one of the CPS gallery photos.
 *
 * Official CPS links:
 * Facebook: https://www.facebook.com/CPSENSI
 * LinkedIn: https://www.linkedin.com/company/cpsensi/posts/?feedView=all
 * Instagram: https://www.instagram.com/cps.ensi/
 * Email: cps@ensi-uma.tn
 */

export const CPS_SOCIAL_LINKS = {
    facebook: 'https://www.facebook.com/CPSENSI',

    linkedin:
        'https://www.linkedin.com/company/cpsensi/posts/?feedView=all',

    instagram:
        'https://www.instagram.com/cps.ensi/',

    email:
        'mailto:cps@ensi-uma.tn',
};


export const PLATFORM_CONFIG = {
    gallery: {
        color: '#e8e8e8',
        accentColor: '#cfcfcf',
        icon: '♡',
        label: 'CPS Gallery',
        shape: 'monitor',
    },
};


/**
 * Gallery images are located in:
 *
 * public/textures/gallery/
 *
 * gallery_01.webp
 * gallery_02.webp
 * gallery_03.webp
 * gallery_04.webp
 * gallery_05.webp
 * gallery_06.webp
 * gallery_07.webp
 * gallery_08.webp
 * gallery_09.webp
 * gallery_10.webp
 * gallery_11.webp
 * gallery_12.webp
 */

const createGalleryItem = (
    number,
    extension,
    device
) => {
    const paddedNumber =
        String(number).padStart(2, '0');

    const imagePath =
        `/textures/gallery/gallery_${paddedNumber}.${extension}`;

    return {
        id: `gallery-${paddedNumber}`,

        platform: 'gallery',

        device,

        title: '',
        description: '',
        date: '',

        // Photo displayed when the monitor is clicked
        image: imagePath,
        thumbnail: imagePath,

        // Existing overlay-compatible structure
        layout: 'certificate_grid',

        items: [
            {
                label: '',
                date: '',
                image: imagePath,
                url: imagePath,
            },
        ],

        // Keep the image itself as the main click content
        url: imagePath,

        // Official CPS links
        socialLinks: {
            facebook:
                CPS_SOCIAL_LINKS.facebook,

            linkedin:
                CPS_SOCIAL_LINKS.linkedin,

            instagram:
                CPS_SOCIAL_LINKS.instagram,

            email:
                CPS_SOCIAL_LINKS.email,
        },

        facebookUrl:
            CPS_SOCIAL_LINKS.facebook,

        linkedinUrl:
            CPS_SOCIAL_LINKS.linkedin,

        instagramUrl:
            CPS_SOCIAL_LINKS.instagram,

        emailUrl:
            CPS_SOCIAL_LINKS.email,
    };
};


export const CONTENT_DATA = [
    createGalleryItem(1, 'webp', 'tv'),
    createGalleryItem(2, 'webp', 'monitor'),
    createGalleryItem(3, 'webp', 'phone'),
    createGalleryItem(4, 'webp', 'monitor'),
    createGalleryItem(5, 'webp', 'tv'),
    createGalleryItem(6, 'webp', 'monitor'),
    createGalleryItem(7, 'webp', 'phone'),
    createGalleryItem(8, 'webp', 'monitor'),
    createGalleryItem(9, 'webp', 'tv'),
    createGalleryItem(10, 'webp', 'phone'),
    createGalleryItem(11, 'webp', 'monitor'),
    createGalleryItem(12, 'webp', 'tv'),
];


// Return gallery content
export const getContentByPlatform = (
    platform
) => {
    if (platform === 'all') {
        return CONTENT_DATA;
    }

    return CONTENT_DATA.filter(
        (item) =>
            item.platform === platform
    );
};


// Required by the existing Studio system
export const getLatestContent = () => {
    return CONTENT_DATA[0] || null;
};