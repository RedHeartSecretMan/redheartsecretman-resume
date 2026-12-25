import * as THREE from 'three'

/**
 * Real-time photorealistic digital-human material upgrades for Three.js r169 WebGL2:
 *  - upgradeSkinMaterial:   MeshPhysicalMaterial + Pre-Integrated Wrap-Diffuse SSS,
 *                           backlight ear/nostril translucency, dual-scale skin pore
 *                           detail normal, T-zone sebum clearcoat, and soft facial sheen.
 *  - upgradeHairCardMaterial: MSAA alphaToCoverage hair cards with soft anisotropic warm sheen
 *                           and zero WebGL depth-sorting artifacts.
 *  - upgradeCorneaMaterial: Crystal-clear refractive optical cornea dome over inner iris.
 *  - upgradeTearlineMaterial: Wet glossy lower-lid tear meniscus strip.
 *  - upgradeKnitMaterial:   Charcoal ribbed knit sweater with physical wool/cotton fabric sheen.
 */

export function upgradeSkinMaterial(
  src: THREE.MeshStandardMaterial,
  sssMap: THREE.Texture | null,
  poreNormalMap: THREE.Texture | null,
  maxAniso: number
): THREE.MeshPhysicalMaterial {
  const mat = new THREE.MeshPhysicalMaterial({
    name: src.name || 'WangHaoSkinPhysical',
    color: src.color ? src.color.clone() : new THREE.Color('#ffffff'),
    map: src.map,
    normalMap: src.normalMap,
    normalScale: src.normalScale ? src.normalScale.clone().multiplyScalar(0.85) : new THREE.Vector2(0.85, 0.85),
    roughnessMap: src.roughnessMap,
    aoMap: src.aoMap,
    aoMapIntensity: 0.75,
    roughness: src.roughnessMap ? 1.0 : 0.56,
    metalness: 0.0,
    specularIntensity: 0.42,
    envMapIntensity: 0.32,
    // Whisper-subtle living epidermal glow (modulated spatially via sssMap.b; zero oily/Vaseline glare!)
    clearcoat: 0.045,
    clearcoatRoughness: 0.56,
    // Soft vellus peach-fuzz grazing scatter
    sheen: 0.11,
    sheenRoughness: 0.78,
    sheenColor: new THREE.Color('#e8c2ae'),
  })

  if (mat.map) {
    mat.map.anisotropy = maxAniso
    mat.map.needsUpdate = true
  }
  if (mat.normalMap) {
    mat.normalMap.anisotropy = maxAniso
    mat.normalMap.needsUpdate = true
  }
  if (sssMap) {
    sssMap.flipY = false // Match glTF UV orientation!
    sssMap.anisotropy = maxAniso
    sssMap.needsUpdate = true
  }
  if (poreNormalMap) {
    poreNormalMap.wrapS = THREE.RepeatWrapping
    poreNormalMap.wrapT = THREE.RepeatWrapping
    poreNormalMap.anisotropy = maxAniso
    poreNormalMap.needsUpdate = true
  }

  mat.customProgramCacheKey = () => 'wanghao-photoreal-skin-sss-v4'
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uSssMap = { value: sssMap }
    shader.uniforms.uHasSssMap = { value: sssMap ? 1.0 : 0.0 }
    shader.uniforms.uPoreNormalMap = { value: poreNormalMap }
    shader.uniforms.uHasPoreMap = { value: poreNormalMap ? 1.0 : 0.0 }
    shader.uniforms.uPoreRepeat = { value: 20.0 }
    shader.uniforms.uPoreStrength = { value: 0.28 }
    shader.uniforms.uSssStrength = { value: 0.74 }

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <common>',
      /* glsl */ `
      #include <common>
      uniform sampler2D uSssMap;
      uniform float uHasSssMap;
      uniform sampler2D uPoreNormalMap;
      uniform float uHasPoreMap;
      uniform float uPoreRepeat;
      uniform float uPoreStrength;
      uniform float uSssStrength;
      vec3 gSkinSss = vec3( 0.45, 0.50, 0.35 );
      `
    )

    // Sample anatomical SSS (R=scatter/thickness, G=pore mask, B=oil-sheen clearcoat mask) once per fragment
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <map_fragment>',
      /* glsl */ `
      #include <map_fragment>
      #ifdef USE_MAP
        if ( uHasSssMap > 0.5 ) {
          gSkinSss = texture2D( uSssMap, vMapUv ).rgb;
        }
      #endif
      `
    )

    // Blend tileable skin micro-pore detail normal in tangent space strictly over skin pixels (gSkinSss.g)
    shader.fragmentShader = shader.fragmentShader.replace(
      'mapN.xy *= normalScale;',
      /* glsl */ `
      mapN.xy *= normalScale;
      if ( uHasPoreMap > 0.5 && gSkinSss.g > 0.02 ) {
        vec3 poreN = texture2D( uPoreNormalMap, vNormalMapUv * uPoreRepeat ).xyz * 2.0 - 1.0;
        mapN.xy += poreN.xy * ( uPoreStrength * gSkinSss.g );
        mapN = normalize( mapN );
      }
      `
    )

    // Calibrate roughness for Concept-B soft satin photographic skin & velvety dark espresso crown hair (kills plastic/oily specular!)
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <roughnessmap_fragment>',
      /* glsl */ `
      #include <roughnessmap_fragment>
      float isSkinRough = smoothstep( 0.02, 0.25, gSkinSss.r );
      roughnessFactor = mix(
        clamp( roughnessFactor * 1.25 + 0.14, 0.64, 0.92 ),
        clamp( roughnessFactor * 1.18 + 0.12, 0.52, 0.88 ),
        isSkinRough
      );
      `
    )

    // Modulate clearcoat by anatomical T-zone/lip sebum map (gSkinSss.b; 0 on hair!)
    shader.fragmentShader = shader.fragmentShader.replace(
      'material.clearcoat = clearcoat;',
      /* glsl */ `
      material.clearcoat = clearcoat * gSkinSss.b;
      `
    )

    // Switch sheen seamlessly from deep espresso hair sheen to soft skin peach-fuzz across the hairline!
    shader.fragmentShader = shader.fragmentShader.replace(
      'material.sheenColor = sheenColor;',
      /* glsl */ `
      float isSkinPx = smoothstep( 0.02, 0.25, gSkinSss.r );
      material.sheenColor = mix( vec3( 0.16, 0.10, 0.07 ), sheenColor, isSkinPx );
      `
    )
    shader.fragmentShader = shader.fragmentShader.replace(
      'material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );',
      /* glsl */ `
      material.sheenRoughness = clamp( mix( 0.46, sheenRoughness, smoothstep( 0.02, 0.25, gSkinSss.r ) ), 0.07, 1.0 );
      `
    )

    // Pre-integrated wrap-diffuse hemoglobin SSS + backlit ear/nostril translucency in direct physical lighting
    shader.fragmentShader = shader.fragmentShader.replace(
      'reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );',
      /* glsl */ `
      float sssAmt = clamp( gSkinSss.r * uSssStrength, 0.0, 1.0 );
      if ( sssAmt > 0.01 ) {
        float rawNL = dot( geometryNormal, directLight.direction );
        float wR = saturate( ( rawNL + 0.46 * sssAmt ) / ( 1.0 + 0.46 * sssAmt ) );
        float wG = saturate( ( rawNL + 0.20 * sssAmt ) / ( 1.0 + 0.20 * sssAmt ) );
        float wB = saturate( ( rawNL + 0.08 * sssAmt ) / ( 1.0 + 0.08 * sssAmt ) );
        vec3 wrapIrr = mix( vec3( dotNL ), vec3( wR, wG, wB ), sssAmt * 0.68 ) * directLight.color;
        vec3 backH = normalize( directLight.direction + geometryNormal * 0.42 );
        float backTrans = pow( saturate( dot( geometryViewDir, -backH ) ), 3.0 ) * sssAmt * 0.34;
        vec3 sssWarm = vec3( 0.96, 0.30, 0.16 );
        reflectedLight.directDiffuse += ( wrapIrr + directLight.color * sssWarm * backTrans ) * BRDF_Lambert( material.diffuseColor );
      } else {
        reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
      }
      `
    )
  }

  mat.needsUpdate = true
  return mat
}

export function upgradeHairCardMaterial(
  src: THREE.MeshStandardMaterial,
  maxAniso: number,
  isLash = false
): THREE.MeshPhysicalMaterial {
  const mat = new THREE.MeshPhysicalMaterial({
    name: src.name || (isLash ? 'WangHaoEyelashesPhysical' : 'WangHaoHairCardsPhysical'),
    color: new THREE.Color('#ffffff'),
    map: src.map,
    normalMap: src.normalMap,
    normalScale: new THREE.Vector2(isLash ? 0.4 : 0.85, isLash ? 0.4 : 0.85),
    roughnessMap: src.roughnessMap,
    roughness: isLash ? 0.48 : src.roughnessMap ? 1.0 : 0.64,
    metalness: 0.0,
    specularIntensity: isLash ? 0.25 : 0.28,
    side: THREE.DoubleSide,
    // Hardware MSAA alphaToCoverage = silky translucent individual strands with ZERO depth-sorting glitches!
    transparent: false,
    alphaTest: isLash ? 0.22 : 0.26,
    alphaToCoverage: true,
    depthWrite: true,
    envMapIntensity: isLash ? 0.25 : 0.28,
    // Deep warm espresso hair-fiber grazing sheen (never washed-out grey!)
    sheen: isLash ? 0.08 : 0.20,
    sheenRoughness: isLash ? 0.55 : 0.46,
    sheenColor: new THREE.Color(isLash ? '#140e0b' : '#261811'),
  })

  if (mat.map) {
    mat.map.anisotropy = maxAniso
    mat.map.needsUpdate = true
  }
  if (mat.normalMap) {
    mat.normalMap.anisotropy = maxAniso
    mat.normalMap.needsUpdate = true
  }
  mat.needsUpdate = true
  return mat
}

export function upgradeCorneaMaterial(src: THREE.Material): THREE.MeshPhysicalMaterial {
  const mat = new THREE.MeshPhysicalMaterial({
    name: src.name || 'WangHaoCorneaOptical',
    color: new THREE.Color('#020305'),
    transparent: true,
    opacity: 0.055,
    depthWrite: false,
    roughness: 0.015,
    metalness: 0.0,
    ior: 1.376,
    clearcoat: 1.0,
    clearcoatRoughness: 0.012,
    reflectivity: 0.95,
    envMapIntensity: 1.9,
  })
  mat.needsUpdate = true
  return mat
}

export function upgradeTearlineMaterial(src: THREE.Material): THREE.MeshPhysicalMaterial {
  const mat = new THREE.MeshPhysicalMaterial({
    name: src.name || 'WangHaoTearMeniscus',
    color: new THREE.Color('#a07268'),
    transparent: true,
    opacity: 0.065,
    depthWrite: false,
    roughness: 0.06,
    metalness: 0.0,
    clearcoat: 0.45,
    clearcoatRoughness: 0.04,
    envMapIntensity: 0.45,
  })
  mat.needsUpdate = true
  return mat
}

export function upgradeKnitMaterial(
  src: THREE.MeshStandardMaterial,
  maxAniso: number
): THREE.MeshPhysicalMaterial {
  const mat = new THREE.MeshPhysicalMaterial({
    name: src.name || 'WangHaoKnitPhysical',
    color: src.color ? src.color.clone() : new THREE.Color('#ffffff'),
    map: src.map,
    normalMap: src.normalMap,
    normalScale: src.normalScale ? src.normalScale.clone() : new THREE.Vector2(1.0, 1.0),
    roughnessMap: src.roughnessMap,
    roughness: src.roughnessMap ? 1.0 : 0.88,
    metalness: 0.0,
    envMapIntensity: 0.42,
    // Soft wool/cotton knit micro-fiber grazing sheen (deep obsidian charcoal, never washed-out grey!)
    sheen: 0.30,
    sheenRoughness: 0.82,
    sheenColor: new THREE.Color('#282830'),
  })

  if (mat.map) {
    mat.map.anisotropy = maxAniso
    mat.map.needsUpdate = true
  }
  if (mat.normalMap) {
    mat.normalMap.anisotropy = maxAniso
    mat.normalMap.needsUpdate = true
  }
  mat.needsUpdate = true
  return mat
}

/**
 * Tactile Stop-Motion Handmade Polymer-Clay skin & hair shader:
 *  - Soft warm polymer-clay wrap-diffuse SSS & backlit ear translucency (via sssMap.r)
 *  - Authentic matte hand-sculpted clay normal/roughness (ZERO human pores, ZERO oily glare)
 *  - Smooth sheen switch from warm peach clay skin to sculpted charcoal clay hair & man bun
 */
export function upgradeClaySkinMaterial(
  src: THREE.MeshStandardMaterial,
  sssMap: THREE.Texture | null,
  maxAniso: number
): THREE.MeshPhysicalMaterial {
  const mat = new THREE.MeshPhysicalMaterial({
    name: src.name || 'WangHaoClaySkinPhysical',
    color: src.color ? src.color.clone() : new THREE.Color('#ffffff'),
    map: src.map,
    normalMap: src.normalMap,
    normalScale: src.normalScale ? src.normalScale.clone().multiplyScalar(0.95) : new THREE.Vector2(0.95, 0.95),
    roughnessMap: src.roughnessMap,
    aoMap: src.aoMap,
    aoMapIntensity: 0.68,
    roughness: src.roughnessMap ? 1.0 : 0.64,
    metalness: 0.0,
    specularIntensity: 0.30,
    envMapIntensity: 0.34,
    clearcoat: 0.0,
    sheen: 0.14,
    sheenRoughness: 0.82,
    sheenColor: new THREE.Color('#f0c8b0'),
  })

  if (mat.map) {
    mat.map.anisotropy = maxAniso
    mat.map.needsUpdate = true
  }
  if (mat.normalMap) {
    mat.normalMap.anisotropy = maxAniso
    mat.normalMap.needsUpdate = true
  }
  if (sssMap) {
    sssMap.flipY = false
    sssMap.anisotropy = maxAniso
    sssMap.needsUpdate = true
  }

  mat.customProgramCacheKey = () => 'wanghao-clay-skin-sss-v1'
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uSssMap = { value: sssMap }
    shader.uniforms.uHasSssMap = { value: sssMap ? 1.0 : 0.0 }
    shader.uniforms.uSssStrength = { value: 0.62 }

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <common>',
      /* glsl */ `
      #include <common>
      uniform sampler2D uSssMap;
      uniform float uHasSssMap;
      uniform float uSssStrength;
      float gClaySss = 0.45;
      `
    )

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <map_fragment>',
      /* glsl */ `
      #include <map_fragment>
      #ifdef USE_MAP
        if ( uHasSssMap > 0.5 ) {
          gClaySss = texture2D( uSssMap, vMapUv ).r;
        }
      #endif
      `
    )

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <roughnessmap_fragment>',
      /* glsl */ `
      #include <roughnessmap_fragment>
      float isClaySkin = smoothstep( 0.04, 0.25, gClaySss );
      roughnessFactor = mix(
        clamp( roughnessFactor, 0.48, 0.64 ),
        clamp( roughnessFactor, 0.58, 0.76 ),
        isClaySkin
      );
      `
    )

    shader.fragmentShader = shader.fragmentShader.replace(
      'material.sheenColor = sheenColor;',
      /* glsl */ `
      float isClaySkinS = smoothstep( 0.04, 0.25, gClaySss );
      material.sheenColor = mix( vec3( 0.18, 0.17, 0.20 ), sheenColor, isClaySkinS );
      `
    )

    shader.fragmentShader = shader.fragmentShader.replace(
      'reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );',
      /* glsl */ `
      float sssAmt = clamp( gClaySss * uSssStrength, 0.0, 1.0 );
      if ( sssAmt > 0.01 ) {
        float rawNL = dot( geometryNormal, directLight.direction );
        float wR = saturate( ( rawNL + 0.44 * sssAmt ) / ( 1.0 + 0.44 * sssAmt ) );
        float wG = saturate( ( rawNL + 0.20 * sssAmt ) / ( 1.0 + 0.20 * sssAmt ) );
        float wB = saturate( ( rawNL + 0.09 * sssAmt ) / ( 1.0 + 0.09 * sssAmt ) );
        vec3 wrapIrr = mix( vec3( dotNL ), vec3( wR, wG, wB ), sssAmt * 0.62 ) * directLight.color;
        vec3 backH = normalize( directLight.direction + geometryNormal * 0.44 );
        float backTrans = pow( saturate( dot( geometryViewDir, -backH ) ), 3.0 ) * sssAmt * 0.28;
        vec3 clayWarm = vec3( 0.98, 0.36, 0.22 );
        reflectedLight.directDiffuse += ( wrapIrr + directLight.color * clayWarm * backTrans ) * BRDF_Lambert( material.diffuseColor );
      } else {
        reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
      }
      `
    )
  }

  mat.needsUpdate = true
  return mat
}

/**
 * Matte hand-sculpted dark charcoal clay sweatshirt with soft grazing edge lift
 * so full arms and waist rib folds separate cleanly from the obsidian darkroom.
 */
export function upgradeClayClothMaterial(
  src: THREE.MeshStandardMaterial,
  maxAniso: number
): THREE.MeshPhysicalMaterial {
  const mat = new THREE.MeshPhysicalMaterial({
    name: src.name || 'WangHaoClayClothPhysical',
    color: src.color ? src.color.clone() : new THREE.Color('#ffffff'),
    map: src.map,
    normalMap: src.normalMap,
    normalScale: src.normalScale ? src.normalScale.clone() : new THREE.Vector2(1.0, 1.0),
    roughnessMap: src.roughnessMap,
    aoMap: src.aoMap,
    aoMapIntensity: 0.72,
    roughness: src.roughnessMap ? 1.0 : 0.86,
    metalness: 0.0,
    specularIntensity: 0.22,
    envMapIntensity: 0.46,
    sheen: 0.26,
    sheenRoughness: 0.84,
    sheenColor: new THREE.Color('#343640'),
  })

  if (mat.map) {
    mat.map.anisotropy = maxAniso
    mat.map.needsUpdate = true
  }
  if (mat.normalMap) {
    mat.normalMap.anisotropy = maxAniso
    mat.normalMap.needsUpdate = true
  }
  mat.needsUpdate = true
  return mat
}
