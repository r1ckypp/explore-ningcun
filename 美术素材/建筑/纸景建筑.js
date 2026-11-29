// 像素锚点对应门前地面。span、front 和 roofDepth 使用宁村场景单位。
export const buildingLayouts = {
  '灰瓦老宅': {left: 139, right: 1443, pivotX: 781, baseline: 902, eave: 495, ridge: 163, span: 2.65, front: 0.92, roofDepth: 0.62, heightScale: 1},
  '临街布篷铺': {left: 211, right: 1365, pivotX: 775, baseline: 910, eave: 440, ridge: 102, span: 2.65, front: 0.94, roofDepth: 0.6, heightScale: 1},
  '三层平顶民居': {left: 238, right: 888, pivotX: 550, baseline: 1304, eave: 428, ridge: 155, span: 2.35, front: 0.96, roofDepth: 1.34, heightScale: 1},
  '两层街屋': {left: 249, right: 1066, pivotX: 642, baseline: 1142, eave: 354, ridge: 135, span: 2.55, front: 0.96, roofDepth: 0.97, heightScale: 1},
  '庙院正殿': {left: 238, right: 1577, pivotX: 912, baseline: 788, eave: 413, ridge: 137, span: 5.48, front: 1.55, roofDepth: 1.04, heightScale: 1},
  '庙前台门': {left: 155, right: 1381, pivotX: 763, baseline: 962, eave: 386, ridge: 135, span: 4.29, front: 0.04, roofDepth: 0.58, heightScale: 0.78},
  '码头理货棚': {left: 112, right: 1568, pivotX: 805, baseline: 861, eave: 387, ridge: 103, span: 3.45, front: 0.9, roofDepth: 0.74, heightScale: 1},
};

// 原点在建筑占地中心，正面朝 +Z。像素坐标按原图从左上角量起。
// 墙面竖直，屋面向后折；两面在街景镜头中的投影与原画连续。
export async function loadPaperBuilding(T, name, imageUrl) {
  const asset = buildingLayouts[name];
  if (!asset) throw new Error('未知建筑：' + name);
  const texture = await new T.TextureLoader().loadAsync(imageUrl ?? new URL(name + '.png', import.meta.url).href);
  texture.colorSpace = T.SRGBColorSpace;
  const { width, height } = texture.image;
  const units = asset.span / (asset.right - asset.left);
  const pitch = 42 * Math.PI / 180;
  const left = -asset.pivotX * units;
  const right = left + width * units;
  const bands = [height, asset.eave, asset.ridge, 0];
  const vertices = [], uvs = [], indices = [];
  for (const [i, row] of bands.entries()) {
    const riseOnImage = (asset.baseline - row) * units * asset.heightScale;
    const roofFraction = Math.max(0, Math.min(1, (asset.eave - row) / (asset.eave - asset.ridge)));
    const setback = roofFraction * asset.roofDepth;
    const y = (riseOnImage - setback * Math.sin(pitch)) / Math.cos(pitch);
    const z = asset.front - setback;
    vertices.push(left, y, z, right, y, z);
    uvs.push(0, 1 - row / height, 1, 1 - row / height);
    if (i > 0) {
      const k = i * 2;
      indices.push(k - 2, k - 1, k, k, k - 1, k + 1);
    }
  }
  const meshGeometry = new T.BufferGeometry();
  meshGeometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  meshGeometry.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2));
  meshGeometry.setIndex(indices);
  meshGeometry.computeVertexNormals();
  const material = new T.MeshLambertMaterial({map: texture, side: T.DoubleSide, alphaTest: 0.48});
  const mesh = new T.Mesh(meshGeometry, material);
  mesh.name = name;
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}
