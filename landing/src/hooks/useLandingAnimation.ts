import * as THREE from 'three';
import { RefObject, useEffect, useRef } from 'react';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';
import {
    BRAND_FADE,
    FINAL_BRAND,
    FINAL_PARTS,
    FINAL_STAGE,
    INTRO_OVERLAY_FADE,
    MERGE_BRAND,
    MERGE_PARTS,
    MERGE_STAGE,
    START_PARTS,
} from '../constants/sceneConfig';
import { Palette } from '../constants/palette';
import { clamp, degToRad, easeInOutCubic, lerp, scalePos, viewportScale } from '../utils/math';
import { prefersReducedMotion } from '../utils/scroll';

const initialRotations = START_PARTS.map(
    (p) => new THREE.Euler(degToRad(p.rotation.x), degToRad(p.rotation.y), degToRad(p.rotation.z), 'YXZ')
);

type Scale3 = { x: number; y: number; z: number };
const initialScales: Scale3[] = START_PARTS.map((p) =>
    typeof p.scale === 'number' ? { x: p.scale, y: p.scale, z: p.scale } : p.scale
);

type Params = {
    isEnabled: boolean;
    palette: Palette;
    stageRef: RefObject<HTMLDivElement | null>;
    brandRef: RefObject<HTMLDivElement | null>;
    indicatorRef: RefObject<HTMLDivElement | null>;
    introRef: RefObject<HTMLElement | null>;
    navbarRef: RefObject<HTMLElement | null>;
    navbarInnerRef: RefObject<HTMLDivElement | null>;
    onNavbarVisibleChange: (value: boolean) => void;
};

export function useLandingAnimation({
    isEnabled,
    palette,
    stageRef,
    brandRef,
    indicatorRef,
    introRef,
    navbarRef,
    navbarInnerRef,
    onNavbarVisibleChange,
}: Params) {
    const finalStageRef = useRef(false);
    const navbarVisibleRef = useRef(false);
    const targetPosRef = useRef([
        { ...MERGE_PARTS[0].position },
        { ...MERGE_PARTS[1].position },
    ]);
    const targetRotDegRef = useRef([
        { ...MERGE_PARTS[0].rotation },
        { ...MERGE_PARTS[1].rotation },
    ]);
    const baseScaleRef = useRef<number[]>([1, 1]);

    useEffect(() => {
        if (!isEnabled) return;

        const stageEl = stageRef.current;
        const brandEl = brandRef.current;
        const indicatorEl = indicatorRef.current;
        const introEl = introRef.current;
        if (!stageEl || !brandEl || !indicatorEl || !introEl) return;

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setSize(window.innerWidth, window.innerHeight);
        stageEl.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 2000);
        camera.position.set(0, 70, 260);

        scene.add(new THREE.AmbientLight(0xffffff, 0.6));
        const keyLight = new THREE.DirectionalLight(0xffffff, 0.9);
        keyLight.position.set(140, 180, 220);
        scene.add(keyLight);
        const rimLight = new THREE.DirectionalLight(0xffffff, 0.55);
        rimLight.position.set(-220, 120, -180);
        scene.add(rimLight);
        const finalPoseLight = new THREE.DirectionalLight(0xfff6e6, 0);
        finalPoseLight.position.set(260, 280, 220);
        scene.add(finalPoseLight);
        scene.add(finalPoseLight.target);

        const loader = new STLLoader();
        const parts: THREE.Mesh[] = [];
        const sourceGeometries: THREE.BufferGeometry[] = [];
        const daStartColor = new THREE.Color(palette.LIGHT_GRAY);
        const daEndColor = new THREE.Color('#ffffff');
        let daMaterial: THREE.MeshStandardMaterial | null = null;

        function loadPart(path: string, color: string | number, index: number) {
            loader.load(
                path,
                (geometry) => {
                    geometry.computeVertexNormals();
                    geometry.computeBoundingBox();
                    const size = new THREE.Vector3();
                    geometry.boundingBox?.getSize(size);
                    const scale = 120 / Math.max(size.x, size.y, size.z);
                    baseScaleRef.current[index] = scale;
                    sourceGeometries[index] = geometry;

                    const material = new THREE.MeshStandardMaterial({
                        color,
                        metalness: 0.08,
                        roughness: 0.34,
                    });

                    if (index === 0) {
                        daMaterial = material;
                    }

                    const mesh = new THREE.Mesh(geometry, material);
                    const viewScale = viewportScale();
                    const startPos = scalePos(START_PARTS[index].position, viewScale);

                    const initScale = initialScales[index];
                    mesh.scale.set(scale * initScale.x * viewScale, scale * initScale.y * viewScale, scale * initScale.z * viewScale);
                    mesh.position.set(startPos.x, startPos.y, startPos.z);
                    mesh.setRotationFromEuler(initialRotations[index]);
                    parts[index] = mesh;
                    scene.add(mesh);
                },
                undefined,
                (err) => console.error('Failed to load', path, err)
            );
        }

        loadPart('/stl/DA.stl', palette.LIGHT_GRAY, 0);
        loadPart('/stl/DB.stl', palette.ORANGE, 1);

        const scrollRef = { value: 0 };
        const reducedMotion = prefersReducedMotion();
        let animEnd = 0;
        const readScrollSpaceVH = () => {
            try {
                const css = getComputedStyle(document.documentElement).getPropertyValue('--scroll-space-vh');
                const v = parseFloat(css);
                return Number.isFinite(v) && v > 0 ? v : 3.2;
            } catch (e) {
                return 3.2;
            }
        };
        const updateAnimEnd = () => {
            const vh = readScrollSpaceVH();
            animEnd = window.innerHeight * (vh - 1);
        };
        updateAnimEnd();
        let frame = 0;
        let isSleeping = false;
        let isAnimating = false;
        let hoverScaleCurrent = 1;
        let hoverScaleTarget = 1;
        let finalPoseLightIntensity = 0;

        const updateFinalStage = (value: boolean) => {
            if (finalStageRef.current === value) return;
            finalStageRef.current = value;
        };

        const updateNavbarVisible = (value: boolean) => {
            if (navbarVisibleRef.current === value) return;
            navbarVisibleRef.current = value;
            onNavbarVisibleChange(value);
        };

        const startLoop = () => {
            if (isAnimating) return;
            isAnimating = true;
            frame = requestAnimationFrame(animate);
        };

        const wakeOnInteraction = () => {
            if (isSleeping) {
                isSleeping = false;
                startLoop();
            }
        };

        const onScroll = () => {
            updateAnimEnd();
            const previous = scrollRef.value;
            scrollRef.value = animEnd > 0 ? clamp(window.scrollY / animEnd, 0, 1) : 0;

            if (isSleeping && Math.abs(scrollRef.value - previous) > 0.0005) {
                isSleeping = false;
                updateFinalStage(false);
                startLoop();
            }
        };

        const onResize = () => {
            renderer.setSize(window.innerWidth, window.innerHeight);
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            updateAnimEnd();

            if (isSleeping) {
                isSleeping = false;
                startLoop();
            }
        };

        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onResize);
        stageEl.addEventListener('mouseenter', wakeOnInteraction);
        stageEl.addEventListener('mouseleave', wakeOnInteraction);
        brandEl.addEventListener('mouseenter', wakeOnInteraction);
        brandEl.addEventListener('mouseleave', wakeOnInteraction);

        function updateLayout(headerT: number, brandOpacity: number) {
            const navbarInnerRect = navbarInnerRef.current?.getBoundingClientRect();
            const navbarRect = navbarRef.current?.getBoundingClientRect();
            const isHovering = stageEl?.classList.contains('is-hovered') || brandEl?.classList.contains('is-hovered');
            hoverScaleTarget = isHovering ? 1.08 : 1;
            hoverScaleCurrent = lerp(hoverScaleCurrent, hoverScaleTarget, 0.2);

            const vh = window.innerHeight;
            const vw = window.innerWidth;
            const vScale = viewportScale();

            // Navbar measurements — proportional fallbacks
            const navbarHeight = navbarInnerRect?.height ?? navbarRect?.height ?? clamp(vw * 0.05, 52, 130);
            const navLeft = navbarInnerRect?.left ?? navbarRect?.left ?? clamp(vw * 0.02, 12, 100);
            const navWidth = navbarInnerRect?.width ?? navbarRect?.width ?? vw * 0.96;

            // Model final position: proportional offset from navbar left edge
            // const finalStageX = navLeft + navWidth * 0.025;
            const finalStageX = navLeft + clamp(navWidth * 0.05, 20, 60);
            const finalStageY = navbarHeight / 2;

            // Offset from viewport center (elements are position:fixed at 50%/50%)
            const dxStage = finalStageX - vw / 2;
            const dyStage = finalStageY - vh / 2;

            // Model scale: proportional to navbarHeight / viewportHeight,
            // compensated for viewportScale() that also shrinks the 3D meshes.
            // This keeps model-to-navbar visual ratio constant across resolutions.
            const responsiveModelScale = clamp(3.0 * navbarHeight / (vScale * vh), 0.12, 0.5);

            const stageX = lerp(MERGE_STAGE.position.x, dxStage, headerT);
            const stageY = lerp(MERGE_STAGE.position.y, dyStage, headerT);
            const stageScale = lerp(MERGE_STAGE.scale, responsiveModelScale, headerT) * hoverScaleCurrent;
            const stageRotX = lerp(MERGE_STAGE.rotation.x, FINAL_STAGE.rotation.x, headerT);
            const stageRotY = lerp(MERGE_STAGE.rotation.y, FINAL_STAGE.rotation.y, headerT);
            const stageRotZ = lerp(MERGE_STAGE.rotation.z, FINAL_STAGE.rotation.z, headerT);

            // Brand final position: gap proportional to navbar height
            const brandGap = navbarHeight * 1.5;
            const brandTargetX = finalStageX + brandGap;
            const brandTargetY = finalStageY;
            const brandDx = brandTargetX - vw / 2;
            const brandDy = brandTargetY - vh / 2;
            const brandX = lerp(MERGE_BRAND.position.x, brandDx, headerT);
            const brandY = lerp(MERGE_BRAND.position.y, brandDy, headerT);

            // Brand scale: CSS font-size handles responsive sizing via clamp()
            const brandScale = lerp(MERGE_BRAND.scale, FINAL_BRAND.scale, headerT) * hoverScaleCurrent;

            stageEl!.style.transform = `translate(-50%, -50%) translate(${stageX}px, ${stageY}px) rotateX(${stageRotX}deg) rotateY(${stageRotY}deg) rotateZ(${stageRotZ}deg) scale(${stageScale})`;
            brandEl!.style.transform = `translate(-50%, -50%) translate(${brandX}px, ${brandY}px) scale(${brandScale})`;
            brandEl!.style.opacity = brandOpacity.toString();
            indicatorEl!.style.opacity = indicatorEl?.dataset.opacity || '0';
        }

        const animate = () => {
            if (isSleeping) {
                isAnimating = false;
                return;
            }

            const mergeSplit = 0.4;
            const postMergeHold = 0.075;
            const mergeT = Math.min(scrollRef.value / mergeSplit, 1);
            const mergeEased = easeInOutCubic(mergeT);
            const headerStart = mergeSplit + postMergeHold;
            const headerRaw = clamp((scrollRef.value - headerStart) / (1 - headerStart), 0, 1);
            const headerT = easeInOutCubic(headerRaw);
            const isAtFinalStage = headerRaw >= 0.999;
            const holdProgress = 0;
            // The idle wobble; the rest only moves with the scroll.
            const time = reducedMotion ? 0 : performance.now() * 0.0006;
            const viewScale = viewportScale();
            const spinT = 1 - mergeEased;
            const rotationFactor = isAtFinalStage ? 0 : spinT * spinT + (1 - headerRaw) * holdProgress * 0.06;
            const brandOpacity = easeInOutCubic(
                clamp((headerRaw - BRAND_FADE.start) / (BRAND_FADE.end - BRAND_FADE.start), 0, 1)
            );

            const daFadeT = easeInOutCubic(clamp((scrollRef.value - mergeSplit) / (1 - mergeSplit), 0, 1));
            if (daMaterial) {
                daMaterial.color.lerpColors(daStartColor, daEndColor, daFadeT);
            }

            const spinEuler = new THREE.Euler();
            const spinQuat = new THREE.Quaternion();
            const targetEuler = new THREE.Euler();
            const targetQuat = new THREE.Quaternion();
            const startQuat = new THREE.Quaternion();
            let maxDistanceToFinal = 0;
            const assembledCenter = new THREE.Vector3();
            let assembledCount = 0;

            parts.forEach((mesh, i) => {
                if (!mesh) return;
                const dir = i === 0 ? -1 : 1;
                const mergeTarget = {
                    position: scalePos(targetPosRef.current[i], viewScale),
                    rotation: targetRotDegRef.current[i],
                    scale:
                        typeof MERGE_PARTS[i].scale === 'number'
                            ? { x: MERGE_PARTS[i].scale, y: MERGE_PARTS[i].scale, z: MERGE_PARTS[i].scale }
                            : MERGE_PARTS[i].scale,
                };
                const finalTarget = {
                    position: scalePos(FINAL_PARTS[i].position, viewScale),
                    rotation: FINAL_PARTS[i].rotation,
                    scale:
                        typeof FINAL_PARTS[i].scale === 'number'
                            ? { x: FINAL_PARTS[i].scale, y: FINAL_PARTS[i].scale, z: FINAL_PARTS[i].scale }
                            : FINAL_PARTS[i].scale,
                };

                const startPos = scalePos(START_PARTS[i].position, viewScale);

                const mergedX = lerp(startPos.x, mergeTarget.position.x, mergeEased);
                const mergedY = lerp(startPos.y, mergeTarget.position.y, mergeEased);
                const mergedZ = lerp(startPos.z, mergeTarget.position.z, mergeEased);

                const finalX = lerp(mergedX, finalTarget.position.x, headerT);
                const finalY = lerp(mergedY, finalTarget.position.y, headerT);
                const finalZ = lerp(mergedZ, finalTarget.position.z, headerT);

                mesh.position.set(finalX, finalY, finalZ);
                assembledCenter.add(mesh.position);
                assembledCount += 1;

                const dxFinal = finalX - finalTarget.position.x;
                const dyFinal = finalY - finalTarget.position.y;
                const dzFinal = finalZ - finalTarget.position.z;
                const distanceToFinal = Math.sqrt(dxFinal * dxFinal + dyFinal * dyFinal + dzFinal * dzFinal);
                maxDistanceToFinal = Math.max(maxDistanceToFinal, distanceToFinal);

                const spinX = (scrollRef.value * Math.PI * 1.4 + Math.sin(time * 0.8 + i) * 0.12) * rotationFactor;
                const spinY = (scrollRef.value * Math.PI * 1.8 + dir * (1 - mergeT) * 0.5) * rotationFactor;
                const spinZ = (scrollRef.value * Math.PI * 1.2 + Math.cos(time * 0.5 + i) * 0.1) * rotationFactor;

                spinEuler.set(spinX, spinY, spinZ, 'YXZ');
                spinQuat.setFromEuler(spinEuler);

                const rotMerge = mergeTarget.rotation;
                const rotFinal = finalTarget.rotation;

                startQuat.setFromEuler(initialRotations[i]);

                targetEuler.set(degToRad(rotMerge.y), degToRad(rotMerge.x), degToRad(rotMerge.z), 'YXZ');
                targetQuat.setFromEuler(targetEuler);

                const finalEuler = new THREE.Euler(degToRad(rotFinal.y), degToRad(rotFinal.x), degToRad(rotFinal.z), 'YXZ');
                const finalQuat = new THREE.Quaternion().setFromEuler(finalEuler);

                const mergeQuat = new THREE.Quaternion().copy(startQuat).slerp(targetQuat, mergeEased);
                const baseQuat = new THREE.Quaternion().copy(mergeQuat).slerp(finalQuat, headerT);
                const spunQuat = new THREE.Quaternion().copy(baseQuat).slerp(spinQuat.multiply(baseQuat), rotationFactor);
                mesh.quaternion.copy(spunQuat);

                const startScale = initialScales[i];
                const mergedScale = {
                    x: lerp(startScale.x, mergeTarget.scale.x, mergeT),
                    y: lerp(startScale.y, mergeTarget.scale.y, mergeT),
                    z: lerp(startScale.z, mergeTarget.scale.z, mergeT),
                };
                const finalScale = {
                    x: lerp(mergedScale.x, finalTarget.scale.x, headerT),
                    y: lerp(mergedScale.y, finalTarget.scale.y, headerT),
                    z: lerp(mergedScale.z, finalTarget.scale.z, headerT),
                };
                mesh.scale.set(
                    baseScaleRef.current[i] * finalScale.x * viewScale,
                    baseScaleRef.current[i] * finalScale.y * viewScale,
                    baseScaleRef.current[i] * finalScale.z * viewScale
                );
            });

            if (assembledCount > 0) {
                assembledCenter.divideScalar(assembledCount);
                finalPoseLight.target.position.copy(assembledCenter);
                finalPoseLight.target.updateMatrixWorld();
            }

            const finalPoseThreshold = 3.5 * viewScale;
            const isAtFinalPartsCoordinates = assembledCount > 0 && maxDistanceToFinal <= finalPoseThreshold;
            const finalPoseLightTarget = isAtFinalPartsCoordinates ? 2 : 0;
            finalPoseLightIntensity = lerp(finalPoseLightIntensity, finalPoseLightTarget, 0.08);
            finalPoseLight.intensity = finalPoseLightIntensity;

            const indicatorOpacity = clamp(1 - mergeT / 0.5, 0, 1);
            const introOpacity = 1 - easeInOutCubic(
                clamp(
                    (scrollRef.value - INTRO_OVERLAY_FADE.start) /
                        (INTRO_OVERLAY_FADE.end - INTRO_OVERLAY_FADE.start),
                    0,
                    1
                )
            );
            if (indicatorRef.current) {
                indicatorRef.current.style.opacity = indicatorOpacity.toString();
                indicatorRef.current.dataset.opacity = indicatorOpacity.toString();
            }
            if (introRef.current) {
                introRef.current.style.opacity = introOpacity.toString();
                introRef.current.style.transform = `translate(-50%, calc(-50% + ${lerp(0, -28, 1 - introOpacity)}px))`;
            }

            updateNavbarVisible(headerRaw >= 0.82);
            updateFinalStage(isAtFinalStage);
            updateLayout(headerT, brandOpacity);
            renderer.render(scene, camera);

            if (isAtFinalStage) {
                const isHoverTransitionRunning = Math.abs(hoverScaleCurrent - hoverScaleTarget) > 0.0008;
                const isFinalLightTransitionRunning = Math.abs(finalPoseLightIntensity - finalPoseLightTarget) > 0.0015;
                const shouldStayAwake = hoverScaleTarget !== 1 || isHoverTransitionRunning || isFinalLightTransitionRunning;

                if (!shouldStayAwake) {
                    isSleeping = true;
                    isAnimating = false;
                    return;
                }
            }

            frame = requestAnimationFrame(animate);
        };

        const normalizeAssemblyOrigin = () => {
            const assemblyBounds = new THREE.Box3();
            sourceGeometries.forEach((geometry) => {
                geometry.computeBoundingBox();
                if (geometry.boundingBox) {
                    assemblyBounds.union(geometry.boundingBox);
                }
            });

            if (assemblyBounds.isEmpty()) return;

            const center = assemblyBounds.getCenter(new THREE.Vector3());
            sourceGeometries.forEach((geometry) => {
                geometry.translate(-center.x, -center.y, -center.z);
                geometry.computeBoundingBox();
            });
        };

        loader.manager.onLoad = () => {
            normalizeAssemblyOrigin();
            onScroll();
            startLoop();
        };

        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onResize);
            stageEl.removeEventListener('mouseenter', wakeOnInteraction);
            stageEl.removeEventListener('mouseleave', wakeOnInteraction);
            brandEl.removeEventListener('mouseenter', wakeOnInteraction);
            brandEl.removeEventListener('mouseleave', wakeOnInteraction);
            renderer.dispose();
            stageEl.removeChild(renderer.domElement);
        };
    }, [
        isEnabled,
        brandRef,
        indicatorRef,
        introRef,
        navbarInnerRef,
        navbarRef,
        onNavbarVisibleChange,
        palette.LIGHT_GRAY,
        palette.ORANGE,
        stageRef,
    ]);
}
