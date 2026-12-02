export const START_PARTS = [
    {
        position: { x: 400, y: 230, z: 0 },
        rotation: { x: 290, y: 250, z: 20 },
        scale: 0.95,
    },
    {
        position: { x: -340, y: 230, z: 0 },
        rotation: { x: 230, y: 280, z: -10 },
        scale: 0.75,
    },
];

export const MERGE_STAGE = {
    position: { x: 0, y: -180 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: 1.3,
};

export const FINAL_STAGE = {
    anchor: { xRatio: 0.08, yRatio: 0.09 },
    rotation: { x: 40, y: 0, z: 0 },
    scale: 1,
};

export const MERGE_BRAND = {
    position: { x: 0, y: 180 },
    scale: 1,
};

export const FINAL_BRAND = {
    offset: { x: 70, y: -60 },
    scale: 1.0,
    responsiveScale: { min: 0.7, max: 1.0, baseWidth: 1200 },
};

export const BRAND_FADE = {
    start: 0.2,
    end: 0.8,
};

export const INTRO_OVERLAY_FADE = {
    start: 0,
    end: 0.2,
};

export const MERGE_PARTS = [
    {
        position: { x: -40.7, y: 40, z: 6 },
        rotation: { x: 0, y: 270, z: 270 },
        scale: 1,
    },
    {
        position: { x: 40.7, y: 40, z: 0 },
        rotation: { x: 0, y: 270, z: 270 },
        scale: 1,
    },
];

export const FINAL_PARTS = [
    {
        position: { x: -6, y: 73, z: 1 },
        rotation: { x: 15, y: 280, z: 290 },
        scale: { x: 0.42, y: 0.42, z: 0.42 },
    },
    {
        position: { x: 12.5, y: 73, z: 0 },
        rotation: { x: 15, y: 280, z: 290 },
        scale: { x: 0.40, y: 0.42, z: 0.45 },
    },
];
