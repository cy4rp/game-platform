export const cardVertexShader = /* glsl */ `
  uniform float uCurve;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 p = position;
    p.z += (p.x * p.x) * uCurve;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

export const cardFragmentShader = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uBrightness;
  uniform float uOpacity;
  uniform float uBlur;
  uniform float uAspect;
  uniform float uVideoAspect;
  uniform float uEdgeGlow;
  varying vec2 vUv;

  vec2 coverUv(vec2 uv) {
    float scale = uVideoAspect / uAspect;
    if (scale > 1.0) {
      uv.x = (uv.x - 0.5) / scale + 0.5;
    } else {
      uv.y = (uv.y - 0.5) * scale + 0.5;
    }
    return uv;
  }

  vec3 sampleBlurred(vec2 uv) {
    if (uBlur < 0.001) return texture2D(uMap, uv).rgb;
    float o = uBlur * 0.004;
    vec3 c = texture2D(uMap, uv).rgb * 0.4;
    c += texture2D(uMap, uv + vec2(o, 0.0)).rgb * 0.15;
    c += texture2D(uMap, uv - vec2(o, 0.0)).rgb * 0.15;
    c += texture2D(uMap, uv + vec2(0.0, o)).rgb * 0.15;
    c += texture2D(uMap, uv - vec2(0.0, o)).rgb * 0.15;
    return c;
  }

  float roundedRectSDF(vec2 p, vec2 halfSize, float r) {
    vec2 q = abs(p) - halfSize + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
    float radius = 0.09;
    float d = roundedRectSDF(p, vec2(uAspect * 0.5, 0.5), radius);

    float mask = 1.0 - smoothstep(-0.004, 0.004, d);
    if (mask < 0.01) discard;

    vec3 col = sampleBlurred(coverUv(vUv)) * uBrightness;

    float edge = smoothstep(-0.028, -0.008, d) * (1.0 - smoothstep(-0.008, 0.004, d));
    col += edge * vec3(0.75, 0.9, 1.0) * uEdgeGlow;

    gl_FragColor = vec4(col, uOpacity * mask);
  }
`;

export const glowVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const glowFragmentShader = /* glsl */ `
  uniform float uIntensity;
  varying vec2 vUv;

  void main() {
    float dist = length(vUv - 0.5) * 2.0;
    float glow = pow(max(1.0 - dist, 0.0), 2.2);
    vec3 col = mix(vec3(0.02, 0.16, 0.22), vec3(0.15, 0.55, 0.65), glow);
    gl_FragColor = vec4(col * glow * uIntensity, glow * uIntensity);
  }
`;

export const ringsVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const ringsFragmentShader = /* glsl */ `
  varying vec2 vUv;

  void main() {
    float dist = length(vUv - 0.5) * 2.0;
    float alpha = 0.0;
    alpha += (1.0 - smoothstep(0.0, 0.02, abs(dist - 0.42))) * 0.20;
    alpha += (1.0 - smoothstep(0.0, 0.02, abs(dist - 0.62))) * 0.14;
    alpha += (1.0 - smoothstep(0.0, 0.02, abs(dist - 0.82))) * 0.08;
    alpha *= smoothstep(1.0, 0.75, dist);
    gl_FragColor = vec4(vec3(0.7, 0.9, 1.0), alpha);
  }
`;
