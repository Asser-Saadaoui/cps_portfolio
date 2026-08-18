/**
 * CPS Gallery Content Data
 *
 * Floating TVs / monitors remain part of the original Studio scene.
 * Clicking a device displays one of the CPS gallery photos.
 *
 * Official CPS social links:
 * Facebook: https://www.facebook.com/CPSENSI
 * Instagram: https://www.instagram.com/cps.ensi/
 */

export const CPS_SOCIAL_LINKS = {
    facebook: 'https://www.facebook.com/CPSENSI',
    instagram: 'https://www.instagram.com/cps.ensi/',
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
 * gallery_01.jpg
 * gallery_02.jpg
 * gallery_03.jpg
 * gallery_04.jpg
 * gallery_05.jpg
 * gallery_06.jpg
 * gallery_07.jpg
 * gallery_08.jpg
 * gallery_09.jpg
 * gallery_10.jpg
 * gallery_11.jpg
 * gallery_12.png
 */

const createGalleryItem = (number, extension, device) => {
    const paddedNumber = String(number).padStart(2, '0');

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
            facebook: CPS_SOCIAL_LINKS.facebook,
            instagram: CPS_SOCIAL_LINKS.instagram,
        },

        facebookUrl: CPS_SOCIAL_LINKS.facebook,
        instagramUrl: CPS_SOCIAL_LINKS.instagram,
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
export const getContentByPlatform = (platform) => {
    if (platform === 'all') {
        return CONTENT_DATA;
    }

    return CONTENT_DATA.filter(
        (item) => item.platform === platform
    );
};


// Required by the existing Studio system
export const getLatestContent = () => {
    return CONTENT_DATA[0] || null;
};