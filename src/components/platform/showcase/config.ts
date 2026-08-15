export interface ShowcaseConfig {
  radius: number;
  cardSpacing: number;
  curvature: number;
  rotationDuration: number;
  rotationOvershoot: number;
  snapStrength: number;
  cameraDistance: number;
  cameraFollow: number;
  bloomIntensity: number;
  fogDensity: number;
  inactiveOpacity: number;
  inactiveBlur: number;
  autoplayDelay: number;
  videoBrightness: number;
  glowIntensity: number;
}

export const DEFAULT_CONFIG: ShowcaseConfig = {
  radius: 4.2,
  cardSpacing: 1,
  curvature: 0.06,
  rotationDuration: 1.4,
  rotationOvershoot: 0.09,
  snapStrength: 2.2,
  cameraDistance: 10.8,
  cameraFollow: 0.35,
  bloomIntensity: 0.4,
  fogDensity: 0.022,
  inactiveOpacity: 0.5,
  inactiveBlur: 1.4,
  autoplayDelay: 300,
  videoBrightness: 1.0,
  glowIntensity: 0.9,
};
