import { useEffect, useRef } from 'react';
import { useScene } from '../context/SceneContext';

/**
 * useDocumentMeta
 *
 * Controls:
 * - Browser tab title
 * - Meta description
 * - Open Graph metadata
 * - Twitter/X metadata
 * - Canonical URL
 * - Browser URL/history
 * - Back/forward navigation between 3D rooms
 */

const BASE_URL = 'https://cps-weld.vercel.app';

const ROOM_META = {
    null: {
        path: '/',
        title: 'CPS ENSI | Events, Gallery & Community',
        description:
            'Official interactive website of CPS ENSI. Explore our events, photo gallery, club activities and community moments through an immersive 3D experience.',
    },

    about: {
        path: '/about',
        title: 'About CPS ENSI | CPS ENSI',
        description:
            'Discover CPS ENSI, our community, activities and the people behind the club through our interactive 3D experience.',
    },

    /**
     * IMPORTANT:
     * The internal room key remains "gallery",
     * but visually this room is OUR EVENTS.
     *
     * We keep /gallery for now so the existing routing
     * behavior remains unchanged.
     */
    gallery: {
        path: '/gallery',
        title: 'Our Events | CPS ENSI',
        description:
            'Explore CPS ENSI events including Integration Day, First Camp, Second Camp and Tribute Day through interactive event cards.',
    },

    /**
     * IMPORTANT:
     * The internal room key remains "studio",
     * but visually this room is THE GALLERY.
     *
     * The internal key is intentionally unchanged
     * to preserve the existing 3D navigation logic.
     */
    studio: {
        path: '/studio',
        title: 'The Gallery | CPS ENSI',
        description:
            'Explore CPS ENSI memories and community moments through our interactive floating photo gallery.',
    },

    contact: {
        path: '/contact',
        title: 'Contact | CPS ENSI',
        description:
            'Connect with CPS ENSI and find our official social media and contact information.',
    },
};


/**
 * Converts URL paths back to the internal room IDs.
 *
 * Internal IDs are preserved because the 3D project
 * still uses:
 *
 * gallery -> original GalleryRoom -> OUR EVENTS
 * studio  -> original StudioRoom  -> THE GALLERY
 */
const PATH_TO_ROOM = {
    '/': null,
    '/about': 'about',
    '/gallery': 'gallery',
    '/studio': 'studio',
    '/contact': 'contact',
};


/**
 * Returns the room corresponding to the initial URL.
 *
 * Example:
 *
 * /gallery -> gallery room
 * /studio  -> studio room
 */
export function getInitialRoomFromUrl() {
    const path =
        window.location.pathname.replace(/\/+$/, '') || '/';

    return PATH_TO_ROOM[path] !== undefined
        ? PATH_TO_ROOM[path]
        : null;
}


/**
 * Update a meta tag safely if it exists.
 */
function updateMeta(selector, value) {
    const element = document.querySelector(selector);

    if (element) {
        element.setAttribute('content', value);
    }
}


/**
 * Main document metadata hook.
 */
export function useDocumentMeta() {
    const {
        currentRoom,
        teleportTo,
        hasEntered,
    } = useScene();

    const isHandlingPopState = useRef(false);

    /**
     * Keeps track of the last room added
     * to browser history.
     */
    const lastPushedRoom = useRef(undefined);


    /**
     * Update metadata whenever the active room changes.
     */
    useEffect(() => {
        const roomKey =
            currentRoom === null
                ? 'null'
                : currentRoom;

        const meta =
            ROOM_META[roomKey] ||
            ROOM_META.null;


        // ---------------------------------------------
        // Browser tab title
        // ---------------------------------------------

        document.title = meta.title;


        // ---------------------------------------------
        // Standard SEO description
        // ---------------------------------------------

        updateMeta(
            'meta[name="description"]',
            meta.description
        );


        // ---------------------------------------------
        // Open Graph
        // Facebook / LinkedIn / Discord / WhatsApp
        // ---------------------------------------------

        updateMeta(
            'meta[property="og:title"]',
            meta.title
        );

        updateMeta(
            'meta[property="og:description"]',
            meta.description
        );

        updateMeta(
            'meta[property="og:url"]',
            `${BASE_URL}${meta.path}`
        );


        // ---------------------------------------------
        // Twitter / X
        // ---------------------------------------------

        updateMeta(
            'meta[name="twitter:title"]',
            meta.title
        );

        updateMeta(
            'meta[name="twitter:description"]',
            meta.description
        );


        // ---------------------------------------------
        // Canonical URL
        // ---------------------------------------------

        const canonicalTag =
            document.querySelector(
                'link[rel="canonical"]'
            );

        if (canonicalTag) {
            canonicalTag.setAttribute(
                'href',
                `${BASE_URL}${meta.path}`
            );
        }


        // ---------------------------------------------
        // Browser History API
        // ---------------------------------------------

        if (
            !isHandlingPopState.current &&
            lastPushedRoom.current !== currentRoom
        ) {
            /**
             * First page load:
             * replace the existing history entry.
             */
            if (
                lastPushedRoom.current === undefined
            ) {
                window.history.replaceState(
                    {
                        room: currentRoom,
                    },
                    '',
                    meta.path
                );
            }

            /**
             * Navigation after the first page load:
             * create a new history entry.
             */
            else {
                window.history.pushState(
                    {
                        room: currentRoom,
                    },
                    '',
                    meta.path
                );
            }

            lastPushedRoom.current =
                currentRoom;
        }


        isHandlingPopState.current = false;

    }, [currentRoom]);


    /**
     * Handle browser Back / Forward buttons.
     */
    useEffect(() => {
        const handlePopState = (event) => {
            isHandlingPopState.current = true;

            const targetRoom =
                event.state?.room ?? null;

            lastPushedRoom.current =
                targetRoom;


            /**
             * Return to the main corridor.
             */
            if (targetRoom === null) {
                const meta =
                    ROOM_META.null;

                document.title =
                    meta.title;

                updateMeta(
                    'meta[name="description"]',
                    meta.description
                );

                updateMeta(
                    'meta[property="og:title"]',
                    meta.title
                );

                updateMeta(
                    'meta[property="og:description"]',
                    meta.description
                );

                updateMeta(
                    'meta[property="og:url"]',
                    BASE_URL
                );

                updateMeta(
                    'meta[name="twitter:title"]',
                    meta.title
                );

                updateMeta(
                    'meta[name="twitter:description"]',
                    meta.description
                );

                const canonicalTag =
                    document.querySelector(
                        'link[rel="canonical"]'
                    );

                if (canonicalTag) {
                    canonicalTag.setAttribute(
                        'href',
                        `${BASE_URL}/`
                    );
                }
            }

            /**
             * Teleport to the requested room.
             */
            else if (hasEntered) {
                teleportTo(targetRoom);
            }
        };


        window.addEventListener(
            'popstate',
            handlePopState
        );


        return () => {
            window.removeEventListener(
                'popstate',
                handlePopState
            );
        };

    }, [teleportTo, hasEntered]);
}