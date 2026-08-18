import { useRef, useState, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';

// ==========================================
// CPS AVATAR FRAMES
// ==========================================

const TOTAL_FRAMES = 7;

const framePaths = Array.from(
    { length: TOTAL_FRAMES },
    (_, i) => `/textures/corridor/avatar_anim/${i + 1}.png`
);

/**
 * Avatar Component
 *
 * CPS version:
 * - 7 transparent PNG frames
 * - CPS shirt
 * - No glasses
 * - Ping-pong waving animation
 * - Dodge effect when camera approaches
 */
const Avatar = ({ position = [10, -20, 30] }) => {
    const meshRef = useRef();
    const groupRef = useRef();

    const { camera } = useThree();

    // Plane dimensions
    const [dimensions, setDimensions] = useState({
        width: 1.2,
        height: 2.4,
    });

    // ==========================================
    // LOAD PNG FRAMES
    // ==========================================

    const textures = useTexture(framePaths);

    // ==========================================
    // ANIMATION STATE
    // ==========================================

    const currentFrame = useRef(0);
    const isReversing = useRef(false);
    const frameTimer = useRef(0);

    // ==========================================
    // DODGE STATE
    // ==========================================

    const dodgeX = useRef(0);
    const targetDodgeX = useRef(0);

    const worldPosVec = useRef(
        new THREE.Vector3()
    );

    // ==========================================
    // CONFIGURE TEXTURES
    // ==========================================

    useEffect(() => {
        if (!textures || textures.length === 0) {
            return;
        }

        textures.forEach((texture) => {
            texture.colorSpace = THREE.SRGBColorSpace;

            texture.minFilter = THREE.LinearFilter;
            texture.magFilter = THREE.LinearFilter;

            texture.generateMipmaps = true;
            texture.needsUpdate = true;
        });

        // Calculate avatar aspect ratio
        const firstTexture = textures[0];

        if (firstTexture?.image) {
            const aspectRatio =
                firstTexture.image.width /
                firstTexture.image.height;

            const baseHeight = 2.3;

            setDimensions({
                width: baseHeight * aspectRatio,
                height: baseHeight,
            });
        }

        // Set first frame immediately
        if (
            meshRef.current &&
            textures[0]
        ) {
            meshRef.current.material.map =
                textures[0];

            meshRef.current.material.needsUpdate =
                true;
        }
    }, [textures]);

    // ==========================================
    // MAIN ANIMATION LOOP
    // ==========================================

    useFrame((state, delta) => {
        if (
            !groupRef.current ||
            !meshRef.current
        ) {
            return;
        }

        // ======================================
        // DODGE EFFECT
        // ======================================

        groupRef.current.getWorldPosition(
            worldPosVec.current
        );

        const distance =
            camera.position.z -
            worldPosVec.current.z;

        const DODGE_START = 3;
        const DODGE_PEAK = 0;
        const DODGE_END = -2;
        const DODGE_AMOUNT = -1.5;

        if (
            distance > DODGE_PEAK &&
            distance < DODGE_START
        ) {
            const t =
                (DODGE_START - distance) /
                (DODGE_START - DODGE_PEAK);

            targetDodgeX.current =
                DODGE_AMOUNT *
                easeOutQuad(t);
        } else if (
            distance <= DODGE_PEAK &&
            distance > DODGE_END
        ) {
            const t =
                (distance - DODGE_END) /
                (DODGE_PEAK - DODGE_END);

            targetDodgeX.current =
                DODGE_AMOUNT *
                easeOutQuad(t);
        } else {
            targetDodgeX.current = 0;
        }

        dodgeX.current =
            THREE.MathUtils.lerp(
                dodgeX.current,
                targetDodgeX.current,
                0.08
            );

        groupRef.current.position.x =
            position[0] + dodgeX.current;

        groupRef.current.position.y =
            position[1];

        // ======================================
        // WAVING ANIMATION
        // ======================================

        const FPS = 10;
        const frameDuration = 1 / FPS;

        frameTimer.current += delta;

        if (
            frameTimer.current >=
            frameDuration
        ) {
            frameTimer.current -=
                frameDuration;

            // Last frame reached
            if (
                currentFrame.current >=
                TOTAL_FRAMES - 1
            ) {
                isReversing.current = true;
            }

            // First frame reached
            if (
                currentFrame.current <= 0
            ) {
                isReversing.current = false;
            }

            // Ping-pong animation
            if (isReversing.current) {
                currentFrame.current -= 1;
            } else {
                currentFrame.current += 1;
            }

            // Safety clamp
            currentFrame.current =
                THREE.MathUtils.clamp(
                    currentFrame.current,
                    0,
                    TOTAL_FRAMES - 1
                );

            const texture =
                textures[currentFrame.current];

            if (
                texture &&
                meshRef.current?.material
            ) {
                meshRef.current.material.map =
                    texture;

                meshRef.current.material.needsUpdate =
                    true;
            }
        }
    });

    // ==========================================
    // RENDER
    // ==========================================

    return (
        <group
            ref={groupRef}
            position={position}
        >
            <mesh ref={meshRef}>
                <planeGeometry
                    args={[
                        dimensions.width,
                        dimensions.height,
                    ]}
                />

                <meshBasicMaterial
                    transparent={true}
                    alphaTest={0.01}
                    side={THREE.DoubleSide}
                    depthWrite={false}
                    toneMapped={false}
                />
            </mesh>
        </group>
    );
};

// ==========================================
// EASING
// ==========================================

const easeOutQuad = (t) =>
    t * (2 - t);

export default Avatar;