// Monta teste/planeta/tres.js: só as partes do Three.js (licença MIT) que o planeta usa. A biblioteca não fica no projeto.
// Para refazer, numa pasta vazia: npm i three@0.188.0 esbuild, copie este arquivo para lá e rode
//   npx esbuild tres.entrada.mjs --bundle --minify --format=esm --target=es2020,safari15 --legal-comments=inline --outfile=tres.js
export { WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, InstancedMesh, Color, Vector2, Vector3, Matrix4, Quaternion, Euler, Object3D, Raycaster, DirectionalLight, HemisphereLight, MeshStandardMaterial, MeshBasicMaterial, ShaderMaterial, BufferGeometry, BufferAttribute, Float32BufferAttribute, PlaneGeometry, SphereGeometry, IcosahedronGeometry, CylinderGeometry, ConeGeometry, TorusGeometry, CapsuleGeometry, BoxGeometry, CircleGeometry, TubeGeometry, CatmullRomCurve3, CanvasTexture, Sprite, SpriteMaterial, PMREMGenerator, ACESFilmicToneMapping, SRGBColorSpace, PCFShadowMap, PCFSoftShadowMap, DoubleSide, BackSide, AdditiveBlending } from 'three';
export { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
