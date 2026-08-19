import { useRef, useState } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import SkyChunk, { CHUNK_LENGTH, ROOM_Z } from './SkyChunk';
import { useScene } from '../../../../context/SceneContext';
import '../../shaders/RevealBasicMaterial';
import { isTouchDevice } from '../../../../utils/deviceDetect';

/**
 * Reusable Button Component
 * Keeps the same hover/click behavior, but removes the "VIEW" text.
 */
const AwardButton = ({
    onClick,
    texture,
    paintedTexture,
    width,
    height,
    position,
    onHoverChange,
}) => {
    const isTouch = isTouchDevice();
    const meshRef = useRef();
    const buttonRevealRef = useRef();
    const paintedRef = useRef();
    const hideDelayRef = useRef();
    const [hovered, setHovered] = useState(false);

    useFrame((state, delta) => {
        if (!meshRef.current) return;

        const targetScale = hovered ? 1.05 : 1.0;
        const lerpFactor = 10 * delta;

        meshRef.current.scale.x = THREE.MathUtils.lerp(
            meshRef.current.scale.x,
            targetScale,
            lerpFactor
        );
        meshRef.current.scale.y = THREE.MathUtils.lerp(
            meshRef.current.scale.y,
            targetScale,
            lerpFactor
        );
        meshRef.current.scale.z = THREE.MathUtils.lerp(
            meshRef.current.scale.z,
            targetScale,
            lerpFactor
        );
    });

    const handlePointerOver = () => {
        if (isTouch) return;

        setHovered(true);
        document.body.style.cursor = 'pointer';
        onHoverChange?.(true);

        if (buttonRevealRef.current) {
            gsap.to(buttonRevealRef.current, {
                uProgress: 1.0,
                duration: 0.8,
                ease: 'power2.out',
                overwrite: true,
            });
        }

        if (hideDelayRef.current) hideDelayRef.current.kill();

        if (paintedRef.current) {
            paintedRef.current.visible = true;
            if (paintedRef.current.material) {
                paintedRef.current.material.opacity = 1;
            }
        }
    };

    const handlePointerOut = () => {
        if (isTouch) return;

        setHovered(false);
        document.body.style.cursor = 'auto';
        onHoverChange?.(false);

        if (buttonRevealRef.current) {
            gsap.to(buttonRevealRef.current, {
                uProgress: 0.0,
                duration: 0.5,
                ease: 'power2.out',
                overwrite: true,
            });
        }

        hideDelayRef.current = gsap.delayedCall(0.55, () => {
            if (paintedRef.current?.material) {
                paintedRef.current.material.opacity = 0;
            }
        });
    };

    return (
        <group ref={meshRef} position={position}>
            <mesh ref={paintedRef} position={[0, 0, -0.001]} visible>
                <planeGeometry args={[width, height]} />
                <meshBasicMaterial
                    color="#e0e0e0"
                    map={paintedTexture}
                    transparent
                    opacity={0}
                    side={THREE.DoubleSide}
                    alphaTest={0.5}
                    depthWrite={false}
                />
            </mesh>

            <mesh
                onClick={onClick}
                onPointerOver={handlePointerOver}
                onPointerOut={handlePointerOut}
            >
                <planeGeometry args={[width, height]} />
                <revealBasicMaterial
                    ref={buttonRevealRef}
                    map={texture}
                    transparent
                    side={THREE.DoubleSide}
                    alphaTest={0.1}
                    depthWrite={false}
                    uProgress={0.0}
                />
            </mesh>
        </group>
    );
};

// Story milestones configuration
const STORY_CYCLE_LENGTH = 160;
const MILESTONE_CORRIDOR_CLIP_Z = -8.0;

const OVERLAY_DATA = {
    members: {
        id: 'members',
        layout: 'certificate_grid',
        title: 'Members',
        items: [
            {
                label: 'CPS ENSI Members',
                date: 'Current',
                image: '/textures/about/SOTD.webp',
                url: '#',
            },
        ],
        platformConfig: {
            label: 'COMMUNITY',
            color: '#1a1a1a',
            icon: '👥',
        },
    },
    events: {
        id: 'events',
        layout: 'certificate_grid',
        title: 'Events',
        items: [
            {
                label: 'CPS ENSI Events',
                date: 'Current',
                image: '/textures/about/SOTM.webp',
                url: '#',
            },
        ],
        platformConfig: {
            label: 'ACTIVITY',
            color: '#1a1a1a',
            icon: '🎉',
        },
    },
    mediaFollowers: {
        id: 'followers',
        layout: 'certificate_grid',
        title: 'Followers',
        items: [
            {
                label: 'CPS ENSI Social Reach',
                date: 'Current',
                image: '/textures/about/SOTY.webp',
                url: '#',
            },
        ],
        platformConfig: {
            label: 'REACH',
            color: '#1a1a1a',
            icon: '📣',
        },
    },
};

const InfiniteSkyManager = ({ scrollProgressRef }) => {
    const [activeChunks, setActiveChunks] = useState([-1, 0, 1, 2]);
    const [activeStoryCycles, setActiveStoryCycles] = useState([-1, 0, 1]);
    const worldRef = useRef();

    const getCurrentChunk = (worldZ) => Math.floor(worldZ / CHUNK_LENGTH);
    const getCurrentStoryCycle = (worldZ) =>
        Math.floor(worldZ / STORY_CYCLE_LENGTH);

    useFrame(() => {
        if (!worldRef.current) return;

        const scrollProgress = scrollProgressRef?.current || 0;

        worldRef.current.position.z = scrollProgress;

        const currentChunk = getCurrentChunk(scrollProgress);
        const shouldBeActiveChunks = [
            currentChunk - 1,
            currentChunk,
            currentChunk + 1,
            currentChunk + 2,
        ];

        const chunksNeedUpdate =
            shouldBeActiveChunks.some((c) => !activeChunks.includes(c)) ||
            activeChunks.some((c) => !shouldBeActiveChunks.includes(c));

        if (chunksNeedUpdate) {
            setActiveChunks(shouldBeActiveChunks);
        }

        const currentStoryCycle = getCurrentStoryCycle(scrollProgress);
        const shouldBeActiveCycles = [
            currentStoryCycle - 1,
            currentStoryCycle,
            currentStoryCycle + 1,
        ];

        const cyclesNeedUpdate =
            shouldBeActiveCycles.some((c) => !activeStoryCycles.includes(c)) ||
            activeStoryCycles.some((c) => !shouldBeActiveCycles.includes(c));

        if (cyclesNeedUpdate) {
            setActiveStoryCycles(shouldBeActiveCycles);
        }
    });

    return (
        <group ref={worldRef}>
            {activeChunks.map((chunkIndex) => (
                <SkyChunk
                    key={`sky-chunk-${chunkIndex}`}
                    chunkIndex={chunkIndex}
                    seed={42}
                    scrollProgressRef={scrollProgressRef}
                />
            ))}

            {activeStoryCycles.map((cycleIndex) => (
                <group key={`story-cycle-${cycleIndex}`}>
                    <IntroMilestone
                        z={-(cycleIndex * STORY_CYCLE_LENGTH + 15)}
                        scrollProgressRef={scrollProgressRef}
                    />

                    <AwardsMilestone
                        z={-(cycleIndex * STORY_CYCLE_LENGTH + 55)}
                        scrollProgressRef={scrollProgressRef}
                    />

                    <JourneyMilestone
                        z={-(cycleIndex * STORY_CYCLE_LENGTH + 95)}
                        scrollProgressRef={scrollProgressRef}
                    />
                </group>
            ))}
        </group>
    );
};

/**
 * INTRO
 * Replaced avatar texture with the CPS avatar image.
 */
const IntroMilestone = ({ z, scrollProgressRef }) => {
    const avatarTexture = useLoader(
        THREE.TextureLoader,
        '/textures/about/avatar.png'
    );

    const groupRef = useRef();
    const titleRef = useRef();
    const brandRef = useRef();
    const avatarRef = useRef();
    const motto1Ref = useRef();
    const motto2Ref = useRef();

    const baseY = 2;
    const avatarAspectRatio = 2816 / 1536;
    const avatarWidth = 6;
    const avatarHeight = avatarWidth / avatarAspectRatio;

    avatarTexture.colorSpace = THREE.SRGBColorSpace;

    useFrame((state) => {
        if (!groupRef.current) return;

        const time = state.clock.elapsedTime;
        const scrollProgress = scrollProgressRef?.current || 0;
        const worldZ = ROOM_Z + scrollProgress + z;

        groupRef.current.visible = worldZ < MILESTONE_CORRIDOR_CLIP_Z;
        if (!groupRef.current.visible) return;

        const distanceZ = z + scrollProgress - 55;

        const spreadStart = -70;
        const spreadEnd = -50;
        let spreadFactor = 0;

        if (distanceZ > spreadStart && distanceZ < spreadEnd) {
            spreadFactor = (distanceZ - spreadStart) / (spreadEnd - spreadStart);
            spreadFactor = Math.min(1, Math.max(0, spreadFactor));
            spreadFactor = spreadFactor * spreadFactor;
        } else if (distanceZ >= spreadEnd) {
            spreadFactor = 1;
        }

        const maxSpread = 15;

        if (titleRef.current) {
            titleRef.current.position.x = -spreadFactor * maxSpread * 0.8;
        }

        if (brandRef.current) {
            brandRef.current.position.x = spreadFactor * maxSpread * 0.6;
        }

        if (avatarRef.current) {
            avatarRef.current.position.y =
                baseY + Math.sin(time * 0.8) * 0.15 + spreadFactor * 3;
            avatarRef.current.position.x = -spreadFactor * maxSpread * 0.3;
        }

        if (motto1Ref.current) {
            motto1Ref.current.position.x = spreadFactor * maxSpread * 0.7;
        }

        if (motto2Ref.current) {
            motto2Ref.current.position.x = -spreadFactor * maxSpread * 0.5;
        }
    });

    return (
        <group ref={groupRef} position={[0, 0, z]}>
            <Text
                ref={titleRef}
                position={[0, 5, 0.1]}
                fontSize={0.8}
                color="#1a1a1a"
                anchorX="center"
                anchorY="middle"
                font="/fonts/RubikScribble-Regular.ttf"
            >
                CPS ENSI
            </Text>

            <Text
                ref={brandRef}
                position={[0, 4.3, 0.1]}
                fontSize={0.45}
                color="#4a4a4a"
                anchorX="center"
                anchorY="middle"
                font="/fonts/CabinSketch-Regular.ttf"
            >
                EL CORAZON DE ENSI
            </Text>

            <mesh ref={avatarRef} position={[0, baseY, 0]}>
                <planeGeometry args={[avatarWidth, avatarHeight]} />
                <meshBasicMaterial
                    color="#e0e0e0"
                    map={avatarTexture}
                    transparent
                    side={THREE.DoubleSide}
                    depthWrite={false}
                />
            </mesh>

            <Text
                ref={motto1Ref}
                position={[0, 0, 0.1]}
                fontSize={0.28}
                color="#555555"
                anchorX="center"
                anchorY="middle"
                font="/fonts/CabinSketch-Regular.ttf"
            >
                {`#CPS_ENSI
#CPS_Coeur_De_l_ENSI`}
            </Text>

            <Text
                ref={motto2Ref}
                position={[0, -0.5, 0]}
                fontSize={0.28}
                color="#555555"
                anchorX="center"
                anchorY="middle"
                font="/fonts/CabinSketch-Regular.ttf"
            >
                #By_Lifting_Others_We_Rise
            </Text>
        </group>
    );
};

/**
 * AWARDS / STATS
 * Replaced with:
 * - More Than Just a Club
 * - Members 120+
 * - Events 4
 * - Media Followers 8000+
 * Kept the same hover / reveal / click behavior.
 */
const AwardsMilestone = ({ z, scrollProgressRef }) => {
    const { openOverlay } = useScene();
    const isTouch = isTouchDevice();

    const groupRef = useRef();
    const membersRef = useRef();
    const eventsRef = useRef();
    const followersRef = useRef();

    const membersRevealRef = useRef();
    const membersPaintedRef = useRef();
    const membersHideDelayRef = useRef();

    const eventsRevealRef = useRef();
    const eventsPaintedRef = useRef();
    const eventsHideDelayRef = useRef();

    const followersRevealRef = useRef();
    const followersPaintedRef = useRef();
    const followersHideDelayRef = useRef();

    const followersTexture = useLoader(
        THREE.TextureLoader,
        '/textures/about/SOTY.webp'
    );
    const membersTexture = useLoader(
        THREE.TextureLoader,
        '/textures/about/SOTD.webp'
    );
    const eventsTexture = useLoader(
        THREE.TextureLoader,
        '/textures/about/SOTM.webp'
    );

    const followersPaintedTexture = useLoader(
        THREE.TextureLoader,
        isTouch ? '/textures/about/SOTY.webp' : '/textures/about/SOTY_painted.webp'
    );
    const membersPaintedTexture = useLoader(
        THREE.TextureLoader,
        isTouch ? '/textures/about/SOTD.webp' : '/textures/about/SOTD_painted.webp'
    );
    const eventsPaintedTexture = useLoader(
        THREE.TextureLoader,
        isTouch ? '/textures/about/SOTM.webp' : '/textures/about/SOTM_painted.webp'
    );

    const buttonTexture = useLoader(
        THREE.TextureLoader,
        '/textures/about/button.webp'
    );
    const buttonPaintedTexture = useLoader(
        THREE.TextureLoader,
        isTouch
            ? '/textures/about/button.webp'
            : '/textures/about/button_painted.webp'
    );

    [
        followersTexture,
        membersTexture,
        eventsTexture,
        followersPaintedTexture,
        membersPaintedTexture,
        eventsPaintedTexture,
        buttonTexture,
        buttonPaintedTexture,
    ].forEach((texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
    });

    const cardLegacyAspect = 2400 / 1760;
    const buttonLegacyAspect = 894 / 208;
    const cardHeight = 2.5;
    const buttonHeight = 0.35;
    const buttonWidth = buttonHeight * buttonLegacyAspect;
    const buttonY = -cardHeight / 2 - buttonHeight / 2 + 0.5;

    const makeCardHoverHandler =
        (revealRef, paintedRef, hideDelayRef) => (isHovered) => {
            if (isTouch) return;

            if (isHovered) {
                if (revealRef.current) {
                    gsap.to(revealRef.current, {
                        uProgress: 1.0,
                        duration: 0.8,
                        ease: 'power2.out',
                        overwrite: true,
                    });
                }

                if (hideDelayRef.current) hideDelayRef.current.kill();

                if (paintedRef.current) {
                    paintedRef.current.visible = true;
                    if (paintedRef.current.material) {
                        paintedRef.current.material.opacity = 1;
                    }
                }
            } else {
                if (revealRef.current) {
                    gsap.to(revealRef.current, {
                        uProgress: 0.0,
                        duration: 0.5,
                        ease: 'power2.out',
                        overwrite: true,
                    });
                }

                hideDelayRef.current = gsap.delayedCall(0.55, () => {
                    if (paintedRef.current?.material) {
                        paintedRef.current.material.opacity = 0;
                    }
                });
            }
        };

    useFrame(() => {
        if (!groupRef.current) return;

        const scrollProgress = scrollProgressRef?.current || 0;
        const worldZ = ROOM_Z + scrollProgress + z;

        groupRef.current.visible = worldZ < MILESTONE_CORRIDOR_CLIP_Z;
        if (!groupRef.current.visible) return;

        const distanceZ = z + scrollProgress - 55;

        const revealStart = -120;
        const revealEnd = -50;
        let revealFactor = 0;

        if (distanceZ > revealStart && distanceZ < revealEnd) {
            revealFactor = (distanceZ - revealStart) / (revealEnd - revealStart);
            revealFactor = Math.min(1, Math.max(0, revealFactor));
            revealFactor = revealFactor * revealFactor;
        } else if (distanceZ >= revealEnd) {
            revealFactor = 1;
        }

        const centerStart = -80;
        const centerEnd = -20;
        let centerFactor = 0;

        if (distanceZ > centerStart && distanceZ < centerEnd) {
            centerFactor = (distanceZ - centerStart) / (centerEnd - centerStart);
            centerFactor = Math.min(1, Math.max(0, centerFactor));
            centerFactor = 1 - Math.pow(1 - centerFactor, 2);
        } else if (distanceZ >= centerEnd) {
            centerFactor = 1;
        }

        const spreadX = 5;

        if (membersRef.current) {
            membersRef.current.position.x = -revealFactor * spreadX;
        }

        if (eventsRef.current) {
            eventsRef.current.position.x = revealFactor * spreadX;
        }

        if (followersRef.current) {
            followersRef.current.position.y = 0.5 + centerFactor * 2.5;
        }
    });

    return (
        <group ref={groupRef} position={[0, 2, z]}>
            <Text
                position={[0, 4, 0]}
                fontSize={0.82}
                lineHeight={0.9}
                color="#1a1a1a"
                anchorX="center"
                anchorY="middle"
                font="/fonts/RubikScribble-Regular.ttf"
            >
                {`MORE THAN
JUST A CLUB`}
            </Text>

            {/* MEMBERS */}
            <group ref={membersRef} position={[0, 0.5, -0.5]}>
                <mesh ref={membersPaintedRef} position={[0, 0, -0.001]} visible>
                    <planeGeometry args={[cardHeight * cardLegacyAspect, cardHeight]} />
                    <meshBasicMaterial
                        color="#e0e0e0"
                        map={membersPaintedTexture}
                        transparent
                        opacity={0}
                        side={THREE.DoubleSide}
                        alphaTest={0.5}
                    />
                </mesh>

                <mesh>
                    <planeGeometry args={[cardHeight * cardLegacyAspect, cardHeight]} />
                    <revealBasicMaterial
                        ref={membersRevealRef}
                        map={membersTexture}
                        transparent
                        side={THREE.DoubleSide}
                        uProgress={0.0}
                    />
                </mesh>

                <AwardButton
                    onClick={(e) => {
                        e.stopPropagation();
                        openOverlay(OVERLAY_DATA.members);
                    }}
                    texture={buttonTexture}
                    paintedTexture={buttonPaintedTexture}
                    width={buttonWidth}
                    height={buttonHeight}
                    position={[0, buttonY, 0.05]}
                    onHoverChange={makeCardHoverHandler(
                        membersRevealRef,
                        membersPaintedRef,
                        membersHideDelayRef
                    )}
                />

                <Text
                    position={[0, 0.95, 0.01]}
                    fontSize={0.45}
                    color="#1a1a1a"
                    anchorX="center"
                    anchorY="middle"
                    font="/fonts/CabinSketch-Bold.ttf"
                >
                    MEMBERS
                </Text>

                <Text
                    position={[-0.05, 0, 0.01]}
                    fontSize={0.8}
                    color="#1a1a1a"
                    anchorX="center"
                    anchorY="middle"
                    font="/fonts/CabinSketch-Bold.ttf"
                >
                    120+
                </Text>
            </group>

            {/* EVENTS */}
            <group ref={eventsRef} position={[0, 0.5, -0.2]}>
                <mesh ref={eventsPaintedRef} position={[0, 0, -0.001]} visible>
                    <planeGeometry args={[cardHeight * cardLegacyAspect, cardHeight]} />
                    <meshBasicMaterial
                        color="#e0e0e0"
                        map={eventsPaintedTexture}
                        transparent
                        opacity={0}
                        side={THREE.DoubleSide}
                        alphaTest={0.5}
                    />
                </mesh>

                <mesh>
                    <planeGeometry args={[cardHeight * cardLegacyAspect, cardHeight]} />
                    <revealBasicMaterial
                        ref={eventsRevealRef}
                        map={eventsTexture}
                        transparent
                        side={THREE.DoubleSide}
                        uProgress={0.0}
                    />
                </mesh>

                <AwardButton
                    onClick={(e) => {
                        e.stopPropagation();
                        openOverlay(OVERLAY_DATA.events);
                    }}
                    texture={buttonTexture}
                    paintedTexture={buttonPaintedTexture}
                    width={buttonWidth}
                    height={buttonHeight}
                    position={[0, buttonY, 0.05]}
                    onHoverChange={makeCardHoverHandler(
                        eventsRevealRef,
                        eventsPaintedRef,
                        eventsHideDelayRef
                    )}
                />

                <Text
                    position={[0, 0.95, 0.01]}
                    fontSize={0.45}
                    color="#1a1a1a"
                    anchorX="center"
                    anchorY="middle"
                    font="/fonts/CabinSketch-Bold.ttf"
                >
                    EVENTS
                </Text>

                <Text
                    position={[-0.05, 0, 0.01]}
                    fontSize={0.8}
                    color="#1a1a1a"
                    anchorX="center"
                    anchorY="middle"
                    font="/fonts/CabinSketch-Bold.ttf"
                >
                    4
                </Text>
            </group>

            {/* MEDIA FOLLOWERS */}
            <group ref={followersRef} position={[0, 0.5, 0]}>
                <mesh ref={followersPaintedRef} position={[0, 0, -0.001]} visible>
                    <planeGeometry args={[cardHeight * cardLegacyAspect, cardHeight]} />
                    <meshBasicMaterial
                        color="#e0e0e0"
                        map={followersPaintedTexture}
                        transparent
                        opacity={0}
                        side={THREE.DoubleSide}
                        alphaTest={0.5}
                    />
                </mesh>

                <mesh>
                    <planeGeometry args={[cardHeight * cardLegacyAspect, cardHeight]} />
                    <revealBasicMaterial
                        ref={followersRevealRef}
                        map={followersTexture}
                        transparent
                        side={THREE.DoubleSide}
                        uProgress={0.0}
                    />
                </mesh>

                <AwardButton
                    onClick={(e) => {
                        e.stopPropagation();
                        openOverlay(OVERLAY_DATA.mediaFollowers);
                    }}
                    texture={buttonTexture}
                    paintedTexture={buttonPaintedTexture}
                    width={buttonWidth}
                    height={buttonHeight}
                    position={[0, buttonY, 0.05]}
                    onHoverChange={makeCardHoverHandler(
                        followersRevealRef,
                        followersPaintedRef,
                        followersHideDelayRef
                    )}
                />

                <Text
                    position={[0, 0.92, 0.01]}
                    fontSize={0.32}
                    lineHeight={0.9}
                    color="#1a1a1a"
                    anchorX="center"
                    anchorY="middle"
                    font="/fonts/CabinSketch-Bold.ttf"
                >
                    {`FOLLOWERS`}
                </Text>

                <Text
                    position={[-0.05, 0, 0.01]}
                    fontSize={0.62}
                    color="#1a1a1a"
                    anchorX="center"
                    anchorY="middle"
                    font="/fonts/CabinSketch-Bold.ttf"
                >
                    8000+
                </Text>
            </group>
        </group>
    );
};

/**
 * JOURNEY -> OUR EVENTS
 * Replaced island visuals:
 * - camps.png
 * - tribute.png
 * Removed date text overlays / date spaces.
 */
const JourneyMilestone = ({ z, scrollProgressRef }) => {
    const groupRef = useRef();
    const campsRef = useRef();
    const tributeRef = useRef();

    const campsTexture = useLoader(
        THREE.TextureLoader,
        '/textures/about/camps.png'
    );
    const tributeTexture = useLoader(
        THREE.TextureLoader,
        '/textures/about/tribute.png'
    );

    campsTexture.colorSpace = THREE.SRGBColorSpace;
    tributeTexture.colorSpace = THREE.SRGBColorSpace;

    const islandAspect = 2816 / 1536;
    const islandHeight = 4.5;

    useFrame((state) => {
        if (!groupRef.current) return;

        const scrollProgress = scrollProgressRef?.current || 0;
        const worldZ = ROOM_Z + scrollProgress + z;

        groupRef.current.visible = worldZ < MILESTONE_CORRIDOR_CLIP_Z;
        if (!groupRef.current.visible) return;

        const time = state.clock.elapsedTime;
        const distanceZ = z + scrollProgress - 55;

        const revealStart = -100;
        const revealEnd = -20;
        let revealFactor = 0;

        if (distanceZ > revealStart && distanceZ < revealEnd) {
            revealFactor = (distanceZ - revealStart) / (revealEnd - revealStart);
            revealFactor = Math.min(1, Math.max(0, revealFactor));
            revealFactor = 1 - Math.pow(1 - revealFactor, 2);
        } else if (distanceZ >= revealEnd) {
            revealFactor = 1;
        }

        if (campsRef.current) {
            const startY = -2;
            const endY = 1.5;
            const currentBaseY = startY + revealFactor * (endY - startY);

            campsRef.current.position.y =
                currentBaseY + Math.sin(time * 0.5) * 0.2;
            campsRef.current.rotation.z = Math.sin(time * 0.3) * 0.05;
        }

        if (tributeRef.current) {
            const startY = -1;
            const endY = 2.5;
            const currentBaseY = startY + revealFactor * (endY - startY);

            tributeRef.current.position.y =
                currentBaseY + Math.sin(time * 0.4 + 2) * 0.25;
            tributeRef.current.rotation.z = Math.sin(time * 0.2 + 1) * -0.05;
        }
    });

    return (
        <group ref={groupRef} position={[0, 0, z]}>
            <Text
                position={[0, 5, 0.3]}
                fontSize={1.2}
                color="#1a1a1a"
                anchorX="center"
                anchorY="middle"
                font="/fonts/RubikScribble-Regular.ttf"
            >
                OUR EVENTS
            </Text>

            <Text
                position={[0, 4.2, 0.3]}
                fontSize={0.35}
                color="#555555"
                anchorX="center"
                anchorY="middle"
                font="/fonts/CabinSketch-Regular.ttf"
            >
                Moments we created together
            </Text>

            <group ref={campsRef} position={[-3.5, -1, 0]}>
                <mesh>
                    <planeGeometry args={[islandHeight * islandAspect, islandHeight]} />
                    <meshBasicMaterial
                        color="#e0e0e0"
                        map={campsTexture}
                        transparent
                        side={THREE.DoubleSide}
                    />
                </mesh>
            </group>

            <group ref={tributeRef} position={[3.5, -2, 0.5]}>
                <mesh>
                    <planeGeometry args={[islandHeight * islandAspect, islandHeight]} />
                    <meshBasicMaterial
                        color="#e0e0e0"
                        map={tributeTexture}
                        transparent
                        side={THREE.DoubleSide}
                    />
                </mesh>
            </group>
        </group>
    );
};

export default InfiniteSkyManager;